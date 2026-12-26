import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type ShortlistDocument = HydratedDocument<Shortlist>;

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
})
export class Shortlist {
  _id: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Profile',
    required: true,
    index: true,
  })
  profileId: Types.ObjectId;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  notes?: string | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const ShortlistSchema = SchemaFactory.createForClass(Shortlist);

// Enforce unique shortlist per user and profile to prevent duplicates
ShortlistSchema.index({ userId: 1, profileId: 1 }, { unique: true });
ShortlistSchema.index({ userId: 1, createdAt: -1 });
