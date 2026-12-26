import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc, ret: Record<string, any>) => {
      delete ret.passwordHash;
      return ret;
    },
  },
})
export class User {
  _id: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    unique: true,
    index: true,
    trim: true,
  })
  phone: string;

  @Prop({
    type: String,
    trim: true,
    lowercase: true,
    sparse: true,
    index: true,
    default: null,
  })
  email?: string | null;

  @Prop({
    type: String,
    required: true,
  })
  passwordHash: string;

  @Prop({
    type: Boolean,
    default: false,
  })
  isVerified: boolean;

  @Prop({
    type: Boolean,
    default: false,
  })
  isPremium: boolean;

  @Prop({
    type: Date,
    default: null,
  })
  premiumExpiry?: Date | null;

  @Prop({
    type: String,
    enum: Object.values(UserRole),
    default: UserRole.USER,
  })
  role: UserRole;

  @Prop({
    type: Date,
    default: null,
  })
  lastLogin?: Date | null;

  @Prop({
    type: Boolean,
    default: true,
  })
  isActive: boolean;

  @Prop({
    type: Boolean,
    default: false,
  })
  isBlocked: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Ensure unique index on phone
UserSchema.index({ phone: 1 }, { unique: true });
