import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type MatchDocument = HydratedDocument<Match>;

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
})
export class Match {
  _id: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  user1: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  user2: Types.ObjectId;

  @Prop({
    type: Date,
    default: Date.now,
  })
  matchedAt: Date;

  @Prop({
    type: Boolean,
    default: true,
    index: true,
  })
  isActive: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const MatchSchema = SchemaFactory.createForClass(Match);

// Unique compound indexes for bidirectional matching
MatchSchema.index({ user1: 1, user2: 1 }, { unique: true });
MatchSchema.index({ user2: 1, user1: 1 });
MatchSchema.index({ user1: 1, isActive: 1 });
MatchSchema.index({ user2: 1, isActive: 1 });
