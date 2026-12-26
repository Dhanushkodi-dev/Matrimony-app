import {
  BadRequestException,
  ConflictException,
  Injectable,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import bcrypt from 'bcryptjs';
import { Model } from 'mongoose';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema.js';
import { OtpLog, OtpLogDocument } from './schemas/otp-log.schema.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { SendOtpDto, VerifyOtpDto } from './dto/otp.dto.js';

export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    phone: string;
    email?: string | null;
    role: string;
    isPremium: boolean;
    isVerified: boolean;
  };
}

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(OtpLog.name) private readonly otpLogModel: Model<OtpLogDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async onModuleInit() {
    await this.seedDefaultAccounts();
  }

  /**
   * Seed default demo and admin accounts if they do not exist
   */
  private async seedDefaultAccounts() {
    try {
      // 1. Admin Account
      const adminExists = await this.userModel.findOne({ email: 'admin@matrimony.com' }).exec();
      if (!adminExists) {
        const passwordHash = await bcrypt.hash('admin123', 10);
        await this.userModel.create({
          phone: '+919999900001',
          email: 'admin@matrimony.com',
          passwordHash,
          role: UserRole.ADMIN,
          isVerified: true,
          isPremium: true,
          isActive: true,
        });
      }

      // 2. Demo User Account
      const demoExists = await this.userModel.findOne({ email: 'demo@matrimony.com' }).exec();
      if (!demoExists) {
        const passwordHash = await bcrypt.hash('demo123', 10);
        await this.userModel.create({
          phone: '+919876543210',
          email: 'demo@matrimony.com',
          passwordHash,
          role: UserRole.USER,
          isVerified: true,
          isPremium: true,
          isActive: true,
        });
      }
    } catch {
      // Ignore unique constraint / race condition errors during startup
    }
  }

  /**
   * Register a new user with phone, password, and optional email
   */
  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existingPhone = await this.userModel.findOne({ phone: dto.phone.trim() }).exec();
    if (existingPhone) {
      throw new ConflictException('Phone number is already registered');
    }

    if (dto.email) {
      const existingEmail = await this.userModel.findOne({ email: dto.email.toLowerCase().trim() }).exec();
      if (existingEmail) {
        throw new ConflictException('Email address is already registered');
      }
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      phone: dto.phone.trim(),
      email: dto.email ? dto.email.toLowerCase().trim() : null,
      passwordHash,
      role: dto.role || UserRole.USER,
      isVerified: false,
      isPremium: false,
      isActive: true,
    });

    return this.generateAuthResponse(user);
  }

  /**
   * Login with email or phone + password
   */
  async login(dto: LoginDto): Promise<AuthResponse> {
    const identifier = (dto.emailOrPhone || dto.email || dto.phone || '').trim();
    if (!identifier) {
      throw new BadRequestException('Email or phone number is required');
    }

    // Look up by email or phone
    const user = await this.userModel
      .findOne({
        $or: [
          { email: identifier.toLowerCase() },
          { phone: identifier },
        ],
      })
      .exec();

    if (!user) {
      throw new UnauthorizedException('Invalid credentials: User not found');
    }

    if (user.isBlocked) {
      throw new UnauthorizedException('Your account has been blocked. Please contact support.');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Your account is deactivated.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials: Password incorrect');
    }

    // Update lastLogin
    user.lastLogin = new Date();
    await user.save();

    return this.generateAuthResponse(user);
  }

  /**
   * Send 6-digit OTP to phone number
   */
  async sendOtp(dto: SendOtpDto): Promise<{ message: string; otp?: string; expiresAt: Date }> {
    const phone = dto.phone.trim();
    // In development / testing, generate a reliable OTP (e.g. 123456 or random 6-digit)
    const otp = process.env.NODE_ENV === 'production'
      ? Math.floor(100000 + Math.random() * 900000).toString()
      : '123456';

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    await this.otpLogModel.create({
      phone,
      otp,
      expiresAt,
      attempts: 0,
      isUsed: false,
    });

    return {
      message: `OTP sent successfully to ${phone}`,
      otp: process.env.NODE_ENV === 'production' ? undefined : otp, // Provide in dev for easy testing
      expiresAt,
    };
  }

  /**
   * Verify OTP and log in / register the user
   */
  async verifyOtp(dto: VerifyOtpDto): Promise<AuthResponse> {
    const phone = dto.phone.trim();
    const otp = dto.otp.trim();

    // Look up latest unused, unexpired OTP record
    const otpRecord = await this.otpLogModel
      .findOne({
        phone,
        isUsed: false,
        expiresAt: { $gt: new Date() },
      })
      .sort({ createdAt: -1 })
      .exec();

    if (!otpRecord) {
      throw new BadRequestException('Invalid or expired OTP. Please request a new OTP.');
    }

    if (otpRecord.otp !== otp) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      throw new BadRequestException('Incorrect OTP. Please try again.');
    }

    // Mark OTP as used
    otpRecord.isUsed = true;
    await otpRecord.save();

    // Check if user already exists with this phone
    let user = await this.userModel.findOne({ phone }).exec();

    if (!user) {
      // First time OTP login: auto-create verified user
      const defaultPassword = await bcrypt.hash(Math.random().toString(36), 10);
      user = await this.userModel.create({
        phone,
        passwordHash: defaultPassword,
        role: UserRole.USER,
        isVerified: true,
        isPremium: false,
        isActive: true,
        lastLogin: new Date(),
      });
    } else {
      user.isVerified = true;
      user.lastLogin = new Date();
      await user.save();
    }

    return this.generateAuthResponse(user);
  }

  /**
   * Helper to sign JWT and format response
   */
  private generateAuthResponse(user: UserDocument): AuthResponse {
    const payload = {
      sub: user._id.toString(),
      phone: user.phone,
      role: user.role,
      isPremium: user.isPremium,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user._id.toString(),
        phone: user.phone,
        email: user.email,
        role: user.role,
        isPremium: user.isPremium,
        isVerified: user.isVerified,
      },
    };
  }
}
