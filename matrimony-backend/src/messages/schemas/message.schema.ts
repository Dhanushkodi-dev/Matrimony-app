import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type MessageDocument = HydratedDocument<Message>;

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
})
export class Message {
  _id: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Match',
    required: true,
    index: true,
  })
  matchId: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  senderId: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  receiverId: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  content: string;

  @Prop({
    type: String,
    enum: Object.values(MessageType),
    default: MessageType.TEXT,
  })
  type: MessageType;

  @Prop({
    type: Boolean,
    default: false,
    index: true,
  })
  isRead: boolean;

  @Prop({
    type: Date,
    default: null,
  })
  deliveredAt?: Date | null;

  @Prop({
    type: Date,
    default: null,
  })
  readAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);

// Index for chronological retrieval of conversation messages
MessageSchema.index({ matchId: 1, createdAt: -1 });

// Index for unread messages count query
MessageSchema.index({ receiverId: 1, isRead: 1 });

// TTL index: Automatically delete messages from the database after 6 hours (6 * 3600 = 21,600 seconds)
MessageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 21600 });

