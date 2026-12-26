import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type ReportDocument = HydratedDocument<Report>;

export enum ReportReason {
  FAKE_PROFILE = 'fake_profile',
  INAPPROPRIATE_CONTENT = 'inappropriate_content',
  HARASSMENT = 'harassment',
  SPAM = 'spam',
  FRAUD_SCAM = 'fraud_scam',
  OTHER = 'other',
}

export enum ReportStatus {
  PENDING = 'pending',
  INVESTIGATING = 'investigating',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed',
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
})
export class Report {
  _id: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  reporterId: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  reportedUserId: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(ReportReason),
    required: true,
    index: true,
  })
  reason: ReportReason;

  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  details: string;

  @Prop({
    type: String,
    enum: Object.values(ReportStatus),
    default: ReportStatus.PENDING,
    index: true,
  })
  status: ReportStatus;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  adminNotes?: string | null;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    default: null,
  })
  resolvedBy?: Types.ObjectId | null;

  @Prop({
    type: Date,
    default: null,
  })
  resolvedAt?: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const ReportSchema = SchemaFactory.createForClass(Report);

ReportSchema.index({ status: 1, createdAt: -1 });
ReportSchema.index({ reportedUserId: 1 });
ReportSchema.index({ reporterId: 1, reportedUserId: 1 });
