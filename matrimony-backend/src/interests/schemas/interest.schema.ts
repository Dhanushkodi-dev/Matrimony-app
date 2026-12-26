import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type InterestDocument = HydratedDocument<Interest>;

export enum InterestStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  REJECTED = 'rejected',
  WITHDRAWN = 'withdrawn',
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
})
export class Interest {
  _id: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  fromUser: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  toUser: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(InterestStatus),
    default: InterestStatus.PENDING,
    index: true,
  })
  status: InterestStatus;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  message?: string | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const InterestSchema = SchemaFactory.createForClass(Interest);

// Compound unique index to prevent duplicate interest requests
InterestSchema.index({ fromUser: 1, toUser: 1 }, { unique: true });

// Query indexes
InterestSchema.index({ toUser: 1, status: 1 });
InterestSchema.index({ fromUser: 1, status: 1 });
InterestSchema.index({ createdAt: -1 });
