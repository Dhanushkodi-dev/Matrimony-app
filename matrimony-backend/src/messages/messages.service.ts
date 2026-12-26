import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Model, Types } from 'mongoose';
import { Message, MessageDocument, MessageType } from './schemas/message.schema.js';
import { Match, MatchDocument } from './schemas/match.schema.js';
import { Profile, ProfileDocument } from '../profiles/schemas/profile.schema.js';
import { User, UserDocument, UserRole } from '../users/schemas/user.schema.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { NotificationType } from '../notifications/schemas/notification.schema.js';

@Injectable()
export class MessagesService implements OnModuleInit {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    @InjectModel(Message.name)
    private readonly messageModel: Model<MessageDocument>,
    @InjectModel(Match.name)
    private readonly matchModel: Model<MatchDocument>,
    @InjectModel(Profile.name)
    private readonly profileModel: Model<ProfileDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly notificationsService: NotificationsService,
  ) {}

  async onModuleInit() {
    try {
      // Sync MongoDB indexes including the 6-hour TTL index (expireAfterSeconds: 21600)
      await this.messageModel.syncIndexes();
      this.logger.log('Message TTL indexes synchronized (6-hour auto-expiry).');
    } catch (err) {
      this.logger.warn('Failed to sync message indexes:', err);
    }
  }

  /**
   * Periodic auto-purge cron: removes messages older than 6 hours from the database
   */
  @Cron(CronExpression.EVERY_10_MINUTES)
  async purgeExpiredMessages(): Promise<number> {
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
    const result = await this.messageModel
      .deleteMany({ createdAt: { $lt: sixHoursAgo } })
      .exec();
    if (result.deletedCount > 0) {
      this.logger.log(
        `[Auto-Purge] Deleted ${result.deletedCount} expired messages older than 6 hours from database.`,
      );
    }
    return result.deletedCount;
  }

  /**
   * Find or create a match between two users to immediately start a conversation
   */
  async startDirectMatch(
    currentUserId: Types.ObjectId | string,
    targetUserIdOrProfileId: string,
  ): Promise<MatchDocument> {
    const currentObjectId = new Types.ObjectId(currentUserId);
    let targetObjectId = new Types.ObjectId(targetUserIdOrProfileId);

    // If target is a profile ID, resolve to user ID
    let targetUser = await this.userModel.findById(targetObjectId).exec();
    let targetProfile: ProfileDocument | null = null;

    if (!targetUser) {
      targetProfile = await this.profileModel.findById(targetObjectId).exec();
      if (targetProfile && targetProfile.userId) {
        targetObjectId = new Types.ObjectId(targetProfile.userId);
        targetUser = await this.userModel.findById(targetObjectId).exec();
      }
    }

    if (!targetProfile) {
      targetProfile = await this.profileModel.findOne({ userId: targetObjectId }).exec();
    }

    if (!targetUser && targetProfile) {
      const idStr = targetObjectId.toString();
      const digits = idStr.replace(/[^0-9]/g, '').slice(-8).padStart(8, '7');
      const phone = `+9198${digits}`;
      try {
        targetUser = await this.userModel.create({
          _id: targetObjectId,
          phone,
          email: `user_${idStr.slice(-6)}@matrimony.com`,
          passwordHash: '$2b$10$demopasswordhashfortestingpurposesonly',
          role: UserRole.USER,
          isActive: true,
          isVerified: true,
          isBlocked: false,
        });
      } catch {
        targetUser = await this.userModel.findById(targetObjectId).exec();
      }
    }

    if (!targetUser || targetUser.isBlocked || targetUser.isActive === false) {
      throw new NotFoundException('Member not found or account is unavailable');
    }

    if (currentObjectId.equals(targetObjectId)) {
      throw new BadRequestException('Cannot start a chat with yourself');
    }

    // Find existing match
    let match = await this.matchModel
      .findOne({
        $or: [
          { user1: currentObjectId, user2: targetObjectId },
          { user1: targetObjectId, user2: currentObjectId },
        ],
      })
      .exec();

    if (!match) {
      match = await this.matchModel.create({
        user1: currentObjectId,
        user2: targetObjectId,
        matchedAt: new Date(),
        isActive: true,
      });
    } else if (!match.isActive) {
      match.isActive = true;
      await match.save();
    }

    return match;
  }

  /**
   * Save and persist a message to MongoDB
   */
  async sendMessage(
    senderUserId: Types.ObjectId | string,
    matchId: string,
    content: string,
    type: MessageType = MessageType.TEXT,
  ): Promise<MessageDocument> {
    if (!content || !content.trim()) {
      throw new BadRequestException('Message content cannot be empty');
    }

    const matchObjectId = new Types.ObjectId(matchId);
    const senderObjectId = new Types.ObjectId(senderUserId);

    const match = await this.matchModel.findById(matchObjectId).exec();
    if (!match || !match.isActive) {
      throw new NotFoundException('Match not found or conversation is inactive');
    }

    // Verify sender is a participant
    const isUser1 = match.user1.equals(senderObjectId);
    const isUser2 = match.user2.equals(senderObjectId);

    if (!isUser1 && !isUser2) {
      throw new ForbiddenException('You are not authorized to send messages in this conversation');
    }

    const receiverObjectId = isUser1 ? match.user2 : match.user1;

    // Check if receiver is blocked
    const receiverUser = await this.userModel.findById(receiverObjectId).exec();
    if (!receiverUser || receiverUser.isBlocked) {
      throw new ForbiddenException('Cannot send message to this user');
    }

    // Persist message directly into MongoDB messages collection
    const message = await this.messageModel.create({
      matchId: matchObjectId,
      senderId: senderObjectId,
      receiverId: receiverObjectId,
      content: content.trim(),
      type,
      isRead: false,
      deliveredAt: new Date(),
    });

    // Notify receiver
    const senderProfile = await this.profileModel.findOne({ userId: senderObjectId }).exec();
    const senderName = senderProfile?.fullName || 'Someone';
    await this.notificationsService.createNotification(
      receiverObjectId,
      NotificationType.MESSAGE,
      `New message from ${senderName}: "${content.length > 40 ? content.slice(0, 37) + '...' : content}"`,
      senderObjectId,
    );

    return message;
  }

  /**
   * Get all messages for a match from MongoDB (chronological order)
   */
  async getMessagesByMatch(
    userId: Types.ObjectId | string,
    matchId: string,
    limit = 100,
  ): Promise<{
    match: MatchDocument;
    messages: MessageDocument[];
    otherParticipant: {
      userId: string;
      profile: ProfileDocument | null;
    };
  }> {
    const matchObjectId = new Types.ObjectId(matchId);
    const userObjectId = new Types.ObjectId(userId);

    const match = await this.matchModel.findById(matchObjectId).exec();
    if (!match) {
      throw new NotFoundException('Conversation not found');
    }

    const isUser1 = match.user1.equals(userObjectId);
    const isUser2 = match.user2.equals(userObjectId);

    if (!isUser1 && !isUser2) {
      throw new ForbiddenException('You are not a participant in this conversation');
    }

    const otherUserId = isUser1 ? match.user2 : match.user1;
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
    const [messages, rawProfile] = await Promise.all([
      this.messageModel
        .find({ matchId: matchObjectId, createdAt: { $gte: sixHoursAgo } })
        .sort({ createdAt: 1 })
        .limit(limit)
        .exec(),
      this.profileModel.findOne({ userId: otherUserId }).exec(),
    ]);

    const otherProfile = rawProfile || (await this.profileModel.findById(otherUserId).exec());

    return {
      match,
      messages,
      otherParticipant: {
        userId: otherUserId.toString(),
        profile: otherProfile,
      },
    };
  }

  /**
   * Mark all unread messages in a match as read in MongoDB
   */
  async markMessagesAsRead(
    userId: Types.ObjectId | string,
    matchId: string,
  ): Promise<{ modifiedCount: number }> {
    const userObjectId = new Types.ObjectId(userId);
    const matchObjectId = new Types.ObjectId(matchId);

    const result = await this.messageModel
      .updateMany(
        {
          matchId: matchObjectId,
          receiverId: userObjectId,
          isRead: false,
        },
        {
          $set: { isRead: true, readAt: new Date() },
        },
      )
      .exec();

    return { modifiedCount: result.modifiedCount };
  }

  /**
   * List all conversations for the user with latest message and unread count
   */
  async getUserConversations(userId: Types.ObjectId | string) {
    const userObjectId = new Types.ObjectId(userId);
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);

    // Find all matches where user is participant
    const matches = await this.matchModel
      .find({
        $or: [{ user1: userObjectId }, { user2: userObjectId }],
        isActive: true,
      })
      .sort({ updatedAt: -1 })
      .exec();

    const conversations = await Promise.all(
      matches.map(async (match) => {
        const otherUserId = match.user1.equals(userObjectId) ? match.user2 : match.user1;

        const [latestMessage, unreadCount, rawProfile] = await Promise.all([
          this.messageModel
            .findOne({ matchId: match._id, createdAt: { $gte: sixHoursAgo } })
            .sort({ createdAt: -1 })
            .exec(),
          this.messageModel
            .countDocuments({
              matchId: match._id,
              receiverId: userObjectId,
              isRead: false,
              createdAt: { $gte: sixHoursAgo },
            })
            .exec(),
          this.profileModel.findOne({ userId: otherUserId }).exec(),
        ]);

        const otherProfile = rawProfile || (await this.profileModel.findById(otherUserId).exec());

        return {
          matchId: match._id.toString(),
          matchedAt: match.matchedAt,
          otherUser: {
            id: otherUserId.toString(),
            fullName: otherProfile?.fullName || 'Member',
            photos: otherProfile?.photos || [],
            city: otherProfile?.city,
            occupation: otherProfile?.occupation,
          },
          latestMessage: latestMessage
            ? {
                id: latestMessage._id.toString(),
                content: latestMessage.content,
                senderId: latestMessage.senderId.toString(),
                isRead: latestMessage.isRead,
                createdAt: latestMessage.createdAt,
              }
            : null,
          unreadCount,
        };
      }),
    );

    // Sort conversations with latest messages first
    return conversations.sort((a, b) => {
      const timeA = a.latestMessage?.createdAt?.getTime() || a.matchedAt.getTime();
      const timeB = b.latestMessage?.createdAt?.getTime() || b.matchedAt.getTime();
      return timeB - timeA;
    });
  }
}
