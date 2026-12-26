import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type AuditLogDocument = HydratedDocument<AuditLog>;

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
})
export class AuditLog {
  _id: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  adminId: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    index: true,
  })
  action: string;

  @Prop({
    type: String,
    required: true,
    index: true,
  })
  targetType: string; // 'user' | 'profile' | 'report' | 'system'

  @Prop({
    type: String,
    required: true,
    index: true,
  })
  targetId: string;

  @Prop({
    type: Object,
    default: () => ({}),
  })
  details: Record<string, any>;

  @Prop({
    type: String,
    default: null,
  })
  ipAddress?: string | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);

AuditLogSchema.index({ action: 1, createdAt: -1 });
AuditLogSchema.index({ adminId: 1, createdAt: -1 });
AuditLogSchema.index({ createdAt: -1 });
