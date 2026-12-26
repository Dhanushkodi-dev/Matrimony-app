import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Interest,
  InterestDocument,
  InterestStatus,
} from './schemas/interest.schema.js';
import { Match, MatchDocument } from '../messages/schemas/match.schema.js';
import { Profile, ProfileDocument } from '../profiles/schemas/profile.schema.js';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { NotificationType } from '../notifications/schemas/notification.schema.js';

@Injectable()
export class InterestsService {
  constructor(
    @InjectModel(Interest.name)
    private readonly interestModel: Model<InterestDocument>,
    @InjectModel(Match.name)
    private readonly matchModel: Model<MatchDocument>,
    @InjectModel(Profile.name)
    private readonly profileModel: Model<ProfileDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly notificationsService: NotificationsService,
  ) {}

  /**
   * Send a matrimonial interest to a target user
   */
  async sendInterest(
    fromUserId: Types.ObjectId | string,
    toUserId: string,
    message?: string,
  ): Promise<InterestDocument> {
    const fromId = new Types.ObjectId(fromUserId);
    let toId = new Types.ObjectId(toUserId);

    let toUser = await this.userModel.findById(toId).exec();
    let targetProfile: ProfileDocument | null = null;

    if (!toUser) {
      // Check if caller passed a Profile ID instead of User ID
      targetProfile = await this.profileModel.findById(toId).exec();
      if (targetProfile && targetProfile.userId) {
        toId = new Types.ObjectId(targetProfile.userId);
        toUser = await this.userModel.findById(toId).exec();
      }
    }

    if (!targetProfile) {
      targetProfile = await this.profileModel.findOne({ userId: toId }).exec();
    }

    // If toUser is still not found in users collection, but target profile exists (e.g. seeded demo profile)
    if (!toUser && targetProfile) {
      const idStr = toId.toString();
      const digits = idStr.replace(/[^0-9]/g, '').slice(-8).padStart(8, '7');
      const phone = `+9198${digits}`;
      try {
        toUser = await this.userModel.create({
          _id: toId,
          phone,
          email: `user_${idStr.slice(-6)}@matrimony.com`,
          passwordHash: '$2b$10$demopasswordhashfortestingpurposesonly',
          role: UserRole.USER,
          isActive: true,
          isVerified: true,
          isBlocked: false,
        });
      } catch {
        toUser = await this.userModel.findById(toId).exec();
      }
    }

    if (!toUser || toUser.isBlocked || toUser.isActive === false) {
      throw new NotFoundException('Recipient member not found or account is unavailable');
    }

    if (fromId.equals(toId)) {
      throw new BadRequestException('You cannot express matrimonial interest in your own profile');
    }

    // Check existing interest from user to target
    const existing = await this.interestModel.findOne({ fromUser: fromId, toUser: toId }).exec();

    if (existing) {
      if (existing.status === InterestStatus.PENDING) {
        throw new ConflictException('Interest already sent and is pending response');
      }
      if (existing.status === InterestStatus.ACCEPTED) {
        throw new ConflictException('Interest has already been accepted');
      }
      // If previously declined or withdrawn, allow re-expressing interest
      existing.status = InterestStatus.PENDING;
      existing.message = message || null;
      await existing.save();

      // Notify recipient
      const senderProfile = await this.profileModel.findOne({ userId: fromId }).exec();
      const senderName = senderProfile?.fullName || 'Someone';
      await this.notificationsService.createNotification(
        toId,
        NotificationType.INTEREST_RECEIVED,
        `${senderName} expressed matrimonial interest in your profile.`,
        fromId,
      );

      return existing;
    }

    // Create new interest
    const interest = await this.interestModel.create({
      fromUser: fromId,
      toUser: toId,
      status: InterestStatus.PENDING,
      message: message || null,
    });

    // Notify recipient
    const senderProfile = await this.profileModel.findOne({ userId: fromId }).exec();
    const senderName = senderProfile?.fullName || 'Someone';
    await this.notificationsService.createNotification(
      toId,
      NotificationType.INTEREST_RECEIVED,
      `${senderName} expressed matrimonial interest in your profile.`,
      fromId,
    );

    return interest;
  }

  /**
   * Respond to an interest: accept, decline, or withdraw
   */
  async respondToInterest(
    currentUserId: Types.ObjectId | string,
    interestId: string,
    action: 'accept' | 'decline' | 'withdraw',
  ): Promise<{ interest: InterestDocument; match?: MatchDocument | null }> {
    const interest = await this.interestModel.findById(new Types.ObjectId(interestId)).exec();
    if (!interest) {
      throw new NotFoundException('Interest request not found');
    }

    const currentId = new Types.ObjectId(currentUserId);

    if (action === 'withdraw') {
      if (!interest.fromUser.equals(currentId)) {
        throw new ForbiddenException('Only the sender can withdraw this interest');
      }
      interest.status = InterestStatus.WITHDRAWN;
      await interest.save();
      return { interest };
    }

    // For accept or decline, current user must be the recipient
    if (!interest.toUser.equals(currentId)) {
      throw new ForbiddenException('Only the recipient can accept or decline this interest');
    }

    if (action === 'decline') {
      interest.status = InterestStatus.DECLINED;
      await interest.save();

      const recipientProfile = await this.profileModel.findOne({ userId: currentId }).exec();
      const recipientName = recipientProfile?.fullName || 'A member';
      await this.notificationsService.createNotification(
        interest.fromUser,
        NotificationType.INTEREST_DECLINED,
        `${recipientName} has respectfully declined your interest request.`,
        currentId,
      );

      return { interest };
    }

    if (action === 'accept') {
      interest.status = InterestStatus.ACCEPTED;
      await interest.save();

      // Create a mutual Match document if it doesn't already exist
      let match = await this.matchModel
        .findOne({
          $or: [
            { user1: interest.fromUser, user2: interest.toUser },
            { user1: interest.toUser, user2: interest.fromUser },
          ],
        })
        .exec();

      if (!match) {
        match = await this.matchModel.create({
          user1: interest.fromUser,
          user2: interest.toUser,
          matchedAt: new Date(),
          isActive: true,
        });
      }

      // Notify the sender
      const recipientProfile = await this.profileModel.findOne({ userId: currentId }).exec();
      const recipientName = recipientProfile?.fullName || 'A member';
      await this.notificationsService.createNotification(
        interest.fromUser,
        NotificationType.INTEREST_ACCEPTED,
        `Congratulations! ${recipientName} accepted your interest. You can now chat!`,
        currentId,
      );

      return { interest, match };
    }

    throw new BadRequestException('Invalid action. Must be accept, decline, or withdraw.');
  }

  /**
   * Get sent interests with profile details
   */
  async getSentInterests(
    userId: Types.ObjectId | string,
    status?: InterestStatus,
    page = 1,
    limit = 10,
  ) {
    const userObjectId = new Types.ObjectId(userId);
    const filter: Record<string, any> = { fromUser: userObjectId };
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;
    const [interests, total] = await Promise.all([
      this.interestModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.interestModel.countDocuments(filter).exec(),
    ]);

    // Populate target profiles
    const populated = await Promise.all(
      interests.map(async (item) => {
        const profile = await this.profileModel.findOne({ userId: item.toUser }).exec();
        return {
          id: item._id.toString(),
          status: item.status,
          message: item.message,
          createdAt: item.createdAt,
          targetUser: {
            id: item.toUser.toString(),
            profile,
          },
        };
      }),
    );

    return {
      interests: populated,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Get received interests with profile details
   */
  async getReceivedInterests(
    userId: Types.ObjectId | string,
    status?: InterestStatus,
    page = 1,
    limit = 10,
  ) {
    const userObjectId = new Types.ObjectId(userId);
    const filter: Record<string, any> = { toUser: userObjectId };
    if (status) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;
    const [interests, total] = await Promise.all([
      this.interestModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.interestModel.countDocuments(filter).exec(),
    ]);

    const populated = await Promise.all(
      interests.map(async (item) => {
        const profile = await this.profileModel.findOne({ userId: item.fromUser }).exec();
        return {
          id: item._id.toString(),
          status: item.status,
          message: item.message,
          createdAt: item.createdAt,
          senderUser: {
            id: item.fromUser.toString(),
            profile,
          },
        };
      }),
    );

    return {
      interests: populated,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Get interest status between current user and a target user
   */
  async getInterestStatusBetween(
    currentUserId: Types.ObjectId | string,
    targetUserId: string,
  ) {
    const currentId = new Types.ObjectId(currentUserId);
    const targetId = new Types.ObjectId(targetUserId);

    const [sent, received] = await Promise.all([
      this.interestModel.findOne({ fromUser: currentId, toUser: targetId }).exec(),
      this.interestModel.findOne({ fromUser: targetId, toUser: currentId }).exec(),
    ]);

    return {
      sentInterest: sent
        ? { id: sent._id.toString(), status: sent.status, createdAt: sent.createdAt }
        : null,
      receivedInterest: received
        ? { id: received._id.toString(), status: received.status, createdAt: received.createdAt }
        : null,
    };
  }
}
