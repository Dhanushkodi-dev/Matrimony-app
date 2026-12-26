import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Notification,
  NotificationDocument,
  NotificationType,
} from './schemas/notification.schema.js';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private readonly notificationModel: Model<NotificationDocument>,
  ) {}

  /**
   * Create and persist a notification in DB
   */
  async createNotification(
    userId: Types.ObjectId | string,
    type: NotificationType,
    content: string,
    relatedUserId?: Types.ObjectId | string | null,
  ): Promise<NotificationDocument> {
    return this.notificationModel.create({
      userId: new Types.ObjectId(userId),
      type,
      content,
      relatedUser: relatedUserId ? new Types.ObjectId(relatedUserId) : null,
      isRead: false,
    });
  }

  /**
   * Get notifications for a user
   */
  async getUserNotifications(
    userId: Types.ObjectId | string,
    page = 1,
    limit = 20,
  ): Promise<{
    notifications: NotificationDocument[];
    total: number;
    unreadCount: number;
    page: number;
    totalPages: number;
  }> {
    const userObjectId = new Types.ObjectId(userId);
    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      this.notificationModel
        .find({ userId: userObjectId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('relatedUser', 'phone email')
        .exec(),
      this.notificationModel.countDocuments({ userId: userObjectId }).exec(),
      this.notificationModel
        .countDocuments({ userId: userObjectId, isRead: false })
        .exec(),
    ]);

    return {
      notifications,
      total,
      unreadCount,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Get unread count only
   */
  async getUnreadCount(userId: Types.ObjectId | string): Promise<{ count: number }> {
    const count = await this.notificationModel
      .countDocuments({
        userId: new Types.ObjectId(userId),
        isRead: false,
      })
      .exec();

    return { count };
  }

  /**
   * Mark single notification as read
   */
  async markAsRead(
    userId: Types.ObjectId | string,
    notificationId: string,
  ): Promise<NotificationDocument | null> {
    return this.notificationModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(notificationId),
          userId: new Types.ObjectId(userId),
        },
        { $set: { isRead: true } },
        { new: true },
      )
      .exec();
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(
    userId: Types.ObjectId | string,
  ): Promise<{ success: boolean; modifiedCount: number }> {
    const result = await this.notificationModel
      .updateMany(
        { userId: new Types.ObjectId(userId), isRead: false },
        { $set: { isRead: true } },
      )
      .exec();

    return { success: true, modifiedCount: result.modifiedCount };
  }
}
