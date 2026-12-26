import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Shortlist, ShortlistDocument } from './schemas/shortlist.schema.js';
import { Profile, ProfileDocument } from '../profiles/schemas/profile.schema.js';

@Injectable()
export class ShortlistsService {
  constructor(
    @InjectModel(Shortlist.name)
    private readonly shortlistModel: Model<ShortlistDocument>,
    @InjectModel(Profile.name)
    private readonly profileModel: Model<ProfileDocument>,
  ) {}

  /**
   * Add a profile to user's shortlist
   */
  async addToShortlist(
    userId: Types.ObjectId | string,
    profileId: string,
    notes?: string,
  ): Promise<ShortlistDocument> {
    const profileObjectId = new Types.ObjectId(profileId);
    const userObjectId = new Types.ObjectId(userId);

    // Verify profile exists
    const profile = await this.profileModel.findById(profileObjectId).exec();
    if (!profile) {
      throw new NotFoundException('Profile to shortlist not found');
    }

    // Check if already shortlisted
    const existing = await this.shortlistModel
      .findOne({ userId: userObjectId, profileId: profileObjectId })
      .exec();

    if (existing) {
      throw new ConflictException('Profile is already in your shortlist');
    }

    return this.shortlistModel.create({
      userId: userObjectId,
      profileId: profileObjectId,
      notes: notes || null,
    });
  }

  /**
   * Remove a profile from user's shortlist
   */
  async removeFromShortlist(
    userId: Types.ObjectId | string,
    profileId: string,
  ): Promise<{ success: boolean; message: string }> {
    const profileObjectId = new Types.ObjectId(profileId);
    const userObjectId = new Types.ObjectId(userId);

    const result = await this.shortlistModel
      .findOneAndDelete({ userId: userObjectId, profileId: profileObjectId })
      .exec();

    if (!result) {
      throw new NotFoundException('Profile was not found in your shortlist');
    }

    return { success: true, message: 'Profile removed from shortlist' };
  }

  /**
   * Check if a profile is shortlisted by the user
   */
  async isShortlisted(
    userId: Types.ObjectId | string,
    profileId: string,
  ): Promise<{ isShortlisted: boolean }> {
    const count = await this.shortlistModel
      .countDocuments({
        userId: new Types.ObjectId(userId),
        profileId: new Types.ObjectId(profileId),
      })
      .exec();

    return { isShortlisted: count > 0 };
  }

  /**
   * Get all shortlisted profiles with pagination
   */
  async getMyShortlists(
    userId: Types.ObjectId | string,
    page = 1,
    limit = 10,
  ): Promise<{
    shortlists: Array<{
      id: string;
      profile: ProfileDocument;
      notes?: string | null;
      createdAt: Date;
    }>;
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const userObjectId = new Types.ObjectId(userId);

    const [items, total] = await Promise.all([
      this.shortlistModel
        .find({ userId: userObjectId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('profileId')
        .exec(),
      this.shortlistModel.countDocuments({ userId: userObjectId }).exec(),
    ]);

    const shortlists = items
      .filter((item) => Boolean(item.profileId))
      .map((item) => ({
        id: item._id.toString(),
        profile: item.profileId as unknown as ProfileDocument,
        notes: item.notes,
        createdAt: item.createdAt || new Date(),
      }));

    return {
      shortlists,
      total,
      page,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }
}
