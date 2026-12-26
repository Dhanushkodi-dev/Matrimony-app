import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type OtpLogDocument = HydratedDocument<OtpLog>;

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
})
export class OtpLog {
  _id: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    index: true,
    trim: true,
  })
  phone: string;

  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  otp: string;

  @Prop({
    type: Date,
    required: true,
    index: true,
  })
  expiresAt: Date;

  @Prop({
    type: Number,
    default: 0,
  })
  attempts: number;

  @Prop({
    type: Boolean,
    default: false,
  })
  isUsed: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const OtpLogSchema = SchemaFactory.createForClass(OtpLog);

// Query index for checking latest OTP for a phone number
OtpLogSchema.index({ phone: 1, createdAt: -1 });

// TTL index to automatically remove expired OTP logs from MongoDB
OtpLogSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 86400 }); // Retain for 24h for audit/rate-limiting then auto purge
