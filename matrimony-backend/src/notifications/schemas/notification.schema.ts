import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type NotificationDocument = HydratedDocument<Notification>;

export enum NotificationType {
  INTEREST_RECEIVED = 'interest_received',
  INTEREST_ACCEPTED = 'interest_accepted',
  INTEREST_DECLINED = 'interest_declined',
  PROFILE_VIEW = 'profile_view',
  MESSAGE = 'message',
  MATCH = 'match',
  PROFILE_APPROVED = 'profile_approved',
  PROFILE_REJECTED = 'profile_rejected',
  SHORTLIST = 'shortlist',
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
})
export class Notification {
  _id: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(NotificationType),
    required: true,
    index: true,
  })
  type: NotificationType;

  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  content: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    default: null,
  })
  relatedUser?: Types.ObjectId | null;

  @Prop({
    type: Boolean,
    default: false,
    index: true,
  })
  isRead: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);

// Query indexes for user notifications
NotificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });
NotificationSchema.index({ userId: 1, createdAt: -1 });
