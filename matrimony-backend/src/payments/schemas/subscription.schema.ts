import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type SubscriptionDocument = HydratedDocument<Subscription>;

export enum SubscriptionPlan {
  FREE = 'free',
  SILVER = 'silver',
  GOLD = 'gold',
  PLATINUM = 'platinum',
}

@Schema({ _id: false })
export class SubscriptionFeatures {
  @Prop({ type: Number, default: 5 })
  dailyInterests: number;

  @Prop({ type: Number, default: 20 })
  dailyViews: number;

  @Prop({ type: Number, default: 0 })
  messageLimit: number;

  @Prop({ type: Number, default: 50 })
  searchLimit: number;

  @Prop({ type: Boolean, default: false })
  canSeeViewers: boolean;
}

export const SubscriptionFeaturesSchema = SchemaFactory.createForClass(SubscriptionFeatures);

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
})
export class Subscription {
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
    enum: Object.values(SubscriptionPlan),
    default: SubscriptionPlan.FREE,
    index: true,
  })
  plan: SubscriptionPlan;

  @Prop({
    type: Date,
    required: true,
    default: Date.now,
  })
  startDate: Date;

  @Prop({
    type: Date,
    required: true,
    index: true,
  })
  endDate: Date;

  @Prop({
    type: SubscriptionFeaturesSchema,
    default: () => ({}),
  })
  features: SubscriptionFeatures;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  paymentId?: string | null;

  @Prop({
    type: Number,
    required: true,
    default: 0,
  })
  amount: number;

  createdAt?: Date;
  updatedAt?: Date;
}

export const SubscriptionSchema = SchemaFactory.createForClass(Subscription);

// Query indexes
SubscriptionSchema.index({ userId: 1, endDate: -1 });
SubscriptionSchema.index({ plan: 1 });
