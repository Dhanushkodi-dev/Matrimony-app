import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema.js';
import { Profile, ProfileDocument } from '../profiles/schemas/profile.schema.js';
import { Interest, InterestDocument, InterestStatus } from '../interests/schemas/interest.schema.js';
import { Report, ReportDocument, ReportStatus } from './schemas/report.schema.js';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { NotificationType } from '../notifications/schemas/notification.schema.js';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Profile.name) private readonly profileModel: Model<ProfileDocument>,
    @InjectModel(Interest.name) private readonly interestModel: Model<InterestDocument>,
    @InjectModel(Report.name) private readonly reportModel: Model<ReportDocument>,
    @InjectModel(AuditLog.name) private readonly auditLogModel: Model<AuditLogDocument>,
    private readonly notificationsService: NotificationsService,
  ) {}

  /**
   * Helper to write audit logs
   */
  async recordAudit(
    adminId: Types.ObjectId | string,
    action: string,
    targetType: string,
    targetId: string,
    details: Record<string, any> = {},
    ipAddress?: string,
  ) {
    return this.auditLogModel.create({
      adminId: new Types.ObjectId(adminId),
      action,
      targetType,
      targetId,
      details,
      ipAddress: ipAddress || null,
    });
  }

  /**
   * Admin Dashboard Metrics & Statistics
   */
  async getDashboardStats() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalUsers,
      newUsers,
      pendingProfiles,
      approvedProfiles,
      activeUsers,
      blockedUsers,
      totalInterests,
      acceptedInterests,
      pendingReports,
    ] = await Promise.all([
      this.userModel.countDocuments().exec(),
      this.userModel.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }).exec(),
      this.profileModel.countDocuments({ isApproved: false }).exec(),
      this.profileModel.countDocuments({ isApproved: true }).exec(),
      this.userModel.countDocuments({ isActive: true, isBlocked: false }).exec(),
      this.userModel.countDocuments({ isBlocked: true }).exec(),
      this.interestModel.countDocuments().exec(),
      this.interestModel.countDocuments({ status: InterestStatus.ACCEPTED }).exec(),
      this.reportModel.countDocuments({ status: ReportStatus.PENDING }).exec(),
    ]);

    return {
      totalUsers,
      newUsers,
      pendingProfiles,
      approvedProfiles,
      activeUsers,
      blockedUsers,
      totalInterests,
      acceptedInterests,
      pendingReports,
    };
  }

  /**
   * Search & List users with profile details
   */
  async getUsers(query: {
    search?: string;
    role?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const page = query.page || 1;
    const limit = query.limit || 15;
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};

    if (query.role) {
      filter.role = query.role;
    }

    if (query.status === 'blocked') {
      filter.isBlocked = true;
    } else if (query.status === 'active') {
      filter.isActive = true;
      filter.isBlocked = false;
    } else if (query.status === 'inactive') {
      filter.isActive = false;
    }

    if (query.search) {
      const searchRegex = new RegExp(query.search.trim(), 'i');
      filter.$or = [{ phone: searchRegex }, { email: searchRegex }];
    }

    const [users, total] = await Promise.all([
      this.userModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);

    // Attach profile information
    const userProfiles = await Promise.all(
      users.map(async (user) => {
        const profile = await this.profileModel.findOne({ userId: user._id }).exec();
        return {
          id: user._id.toString(),
          phone: user.phone,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          isBlocked: user.isBlocked,
          isVerified: user.isVerified,
          isPremium: user.isPremium,
          createdAt: user.createdAt,
          lastLogin: user.lastLogin,
          profile: profile
            ? {
                id: profile._id.toString(),
                fullName: profile.fullName,
                photos: profile.photos,
                gender: profile.gender,
                caste: profile.caste,
                city: profile.city,
                isApproved: profile.isApproved,
                completeness: profile.profileCompletePercent,
              }
            : null,
        };
      }),
    );

    return {
      users: userProfiles,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Get single user detailed view
   */
  async getUserDetails(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    const user = await this.userModel.findById(userObjectId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const [profile, reportsAgainst, interestsSentCount, interestsReceivedCount] =
      await Promise.all([
        this.profileModel.findOne({ userId: userObjectId }).exec(),
        this.reportModel.find({ reportedUserId: userObjectId }).exec(),
        this.interestModel.countDocuments({ fromUser: userObjectId }).exec(),
        this.interestModel.countDocuments({ toUser: userObjectId }).exec(),
      ]);

    return {
      user,
      profile,
      reportsAgainst,
      stats: {
        interestsSentCount,
        interestsReceivedCount,
      },
    };
  }

  /**
   * Suspend, block, or activate user account
   */
  async updateUserStatus(
    adminId: Types.ObjectId | string,
    userId: string,
    statusDto: { isBlocked?: boolean; isActive?: boolean; role?: UserRole; reason?: string },
    ip?: string,
  ) {
    const userObjectId = new Types.ObjectId(userId);
    const user = await this.userModel.findById(userObjectId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (typeof statusDto.isBlocked === 'boolean') user.isBlocked = statusDto.isBlocked;
    if (typeof statusDto.isActive === 'boolean') user.isActive = statusDto.isActive;
    if (statusDto.role) user.role = statusDto.role;

    await user.save();

    await this.recordAudit(
      adminId,
      'UPDATE_USER_STATUS',
      'user',
      userId,
      { changes: statusDto },
      ip,
    );

    return {
      success: true,
      message: 'User status updated successfully',
      user: {
        id: user._id,
        isBlocked: user.isBlocked,
        isActive: user.isActive,
        role: user.role,
      },
    };
  }

  /**
   * Pending profiles queue for moderation
   */
  async getPendingProfiles(page = 1, limit = 15) {
    const skip = (page - 1) * limit;
    const filter = { isApproved: false };

    const [profiles, total] = await Promise.all([
      this.profileModel
        .find(filter)
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'phone email createdAt isVerified')
        .exec(),
      this.profileModel.countDocuments(filter).exec(),
    ]);

    return {
      profiles,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Review and approve/reject/request changes on profile
   */
  async reviewProfile(
    adminId: Types.ObjectId | string,
    profileId: string,
    action: 'approve' | 'reject' | 'request_changes',
    notes?: string,
    ip?: string,
  ) {
    const profile = await this.profileModel.findById(new Types.ObjectId(profileId)).exec();
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    if (action === 'approve') {
      profile.isApproved = true;
      await profile.save();

      await this.notificationsService.createNotification(
        profile.userId,
        NotificationType.PROFILE_APPROVED,
        'Congratulations! Your matrimony profile has been verified and approved by admin. It is now visible in search.',
      );
    } else if (action === 'reject') {
      profile.isApproved = false;
      await profile.save();

      await this.notificationsService.createNotification(
        profile.userId,
        NotificationType.PROFILE_REJECTED,
        `Your profile verification was declined: ${notes || 'Information provided requires verification'}.`,
      );
    } else if (action === 'request_changes') {
      await this.notificationsService.createNotification(
        profile.userId,
        NotificationType.PROFILE_REJECTED,
        `Admin requested updates to your profile: ${notes || 'Please update your details to proceed with approval.'}`,
      );
    }

    await this.recordAudit(
      adminId,
      `PROFILE_${action.toUpperCase()}`,
      'profile',
      profileId,
      { notes, action },
      ip,
    );

    return {
      success: true,
      message: `Profile marked as ${action}`,
      profile,
    };
  }

  /**
   * Get reports filed by users
   */
  async getReports(status?: ReportStatus, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const filter: Record<string, any> = {};
    if (status) filter.status = status;

    const [reports, total] = await Promise.all([
      this.reportModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('reporterId', 'phone email')
        .populate('reportedUserId', 'phone email')
        .exec(),
      this.reportModel.countDocuments(filter).exec(),
    ]);

    return {
      reports,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Resolve or dismiss report with optional user penalty
   */
  async resolveReport(
    adminId: Types.ObjectId | string,
    reportId: string,
    dto: {
      status: ReportStatus;
      adminNotes?: string;
      actionOnUser?: 'none' | 'warn' | 'suspend' | 'block';
    },
    ip?: string,
  ) {
    const report = await this.reportModel.findById(new Types.ObjectId(reportId)).exec();
    if (!report) {
      throw new NotFoundException('Report not found');
    }

    report.status = dto.status;
    report.adminNotes = dto.adminNotes || null;
    report.resolvedBy = new Types.ObjectId(adminId);
    report.resolvedAt = new Date();
    await report.save();

    // Punitive action on reported user if requested
    if (dto.actionOnUser === 'block') {
      await this.userModel
        .findByIdAndUpdate(report.reportedUserId, { isBlocked: true })
        .exec();
    } else if (dto.actionOnUser === 'suspend') {
      await this.userModel
        .findByIdAndUpdate(report.reportedUserId, { isActive: false })
        .exec();
    }

    await this.recordAudit(
      adminId,
      'RESOLVE_REPORT',
      'report',
      reportId,
      { status: dto.status, actionOnUser: dto.actionOnUser, notes: dto.adminNotes },
      ip,
    );

    return {
      success: true,
      message: 'Report resolved successfully',
      report,
    };
  }

  /**
   * Submit report by any logged in user
   */
  async createReport(
    reporterId: Types.ObjectId | string,
    dto: { reportedUserId: string; reason: any; details: string },
  ) {
    const reporterObjectId = new Types.ObjectId(reporterId);
    const reportedObjectId = new Types.ObjectId(dto.reportedUserId);

    if (reporterObjectId.equals(reportedObjectId)) {
      throw new BadRequestException('You cannot report yourself');
    }

    return this.reportModel.create({
      reporterId: reporterObjectId,
      reportedUserId: reportedObjectId,
      reason: dto.reason,
      details: dto.details,
      status: ReportStatus.PENDING,
    });
  }

  /**
   * Get audit log history
   */
  async getAuditLogs(page = 1, limit = 25) {
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      this.auditLogModel
        .find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('adminId', 'phone email')
        .exec(),
      this.auditLogModel.countDocuments().exec(),
    ]);

    return {
      logs,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }
}
