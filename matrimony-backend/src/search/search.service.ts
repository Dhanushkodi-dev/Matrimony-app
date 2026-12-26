import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { IsOptional } from 'class-validator';
import { Gender, Profile, ProfileDocument } from '../profiles/schemas/profile.schema.js';

export class AdvancedSearchQuery {
  @IsOptional()
  q?: string;

  @IsOptional()
  search?: string;

  @IsOptional()
  keyword?: string;

  @IsOptional()
  gender?: string;

  @IsOptional()
  minAge?: string | number;

  @IsOptional()
  maxAge?: string | number;

  @IsOptional()
  religion?: string;

  @IsOptional()
  religions?: string;

  @IsOptional()
  caste?: string;

  @IsOptional()
  subCaste?: string;

  @IsOptional()
  gotra?: string;

  @IsOptional()
  motherTongue?: string;

  @IsOptional()
  maritalStatus?: string;

  @IsOptional()
  minHeight?: string | number;

  @IsOptional()
  maxHeight?: string | number;

  @IsOptional()
  education?: string;

  @IsOptional()
  occupation?: string;

  @IsOptional()
  minIncome?: string | number;

  @IsOptional()
  maxIncome?: string | number;

  @IsOptional()
  incomeIndex?: string | number;

  @IsOptional()
  state?: string;

  @IsOptional()
  city?: string;

  @IsOptional()
  hasPhoto?: string | boolean;

  @IsOptional()
  manglikStatus?: string;

  @IsOptional()
  sortBy?: 'newest' | 'ageAsc' | 'ageDesc' | 'incomeDesc';

  @IsOptional()
  page?: string | number;

  @IsOptional()
  limit?: string | number;
}

@Injectable()
export class SearchService {
  constructor(
    @InjectModel(Profile.name)
    private readonly profileModel: Model<ProfileDocument>,
  ) { }

  /**
   * Advanced server-side search with MongoDB indexing
   */
  async search(query: AdvancedSearchQuery) {
    const page = parseInt(String(query.page || 1), 10) || 1;
    const limit = parseInt(String(query.limit || 12), 10) || 12;
    const skip = (page - 1) * limit;

    // By rule: Only approved profiles appear in public search
    const filter: Record<string, any> = { isApproved: true };

    // Gender filter
    if (query.gender) {
      filter.gender = query.gender.toLowerCase();
    }

    // Age calculation using dateOfBirth
    if (query.minAge || query.maxAge) {
      const now = new Date();
      filter.dateOfBirth = {};

      if (query.maxAge) {
        const maxAgeNum = parseInt(String(query.maxAge), 10);
        const minBirthDate = new Date(now.getFullYear() - maxAgeNum - 1, now.getMonth(), now.getDate());
        filter.dateOfBirth.$gte = minBirthDate;
      }
      if (query.minAge) {
        const minAgeNum = parseInt(String(query.minAge), 10);
        const maxBirthDate = new Date(now.getFullYear() - minAgeNum, now.getMonth(), now.getDate());
        filter.dateOfBirth.$lte = maxBirthDate;
      }
    }

    // Keyword search (q, keyword, or search)
    const keyword = query.q || query.keyword || query.search;
    if (keyword && String(keyword).trim()) {
      const kwRegex = new RegExp(String(keyword).trim(), 'i');
      filter.$or = [
        { fullName: kwRegex },
        { occupation: kwRegex },
        { city: kwRegex },
        { caste: kwRegex },
        { education: kwRegex },
      ];
    }

    // Religion & Caste filters (supports single string, comma-separated, or array)
    const religionInput = query.religion || query.religions;
    if (religionInput && religionInput !== 'All') {
      if (Array.isArray(religionInput)) {
        filter.religion = { $in: religionInput.map((r) => new RegExp(String(r).trim(), 'i')) };
      } else if (String(religionInput).includes(',')) {
        const list = String(religionInput).split(',').map((r) => r.trim()).filter(Boolean);
        filter.religion = { $in: list.map((r) => new RegExp(r, 'i')) };
      } else {
        filter.religion = new RegExp(String(religionInput).trim(), 'i');
      }
    }

    if (query.caste && query.caste !== 'All') {
      filter.caste = new RegExp(String(query.caste).trim(), 'i');
    }
    if (query.subCaste && query.subCaste !== 'All') {
      filter.subCaste = new RegExp(String(query.subCaste).trim(), 'i');
    }
    if (query.gotra && query.gotra !== 'All') {
      filter.gotra = new RegExp(String(query.gotra).trim(), 'i');
    }
    if (query.motherTongue && query.motherTongue !== 'All') {
      filter.motherTongue = new RegExp(String(query.motherTongue).trim(), 'i');
    }

    // Marital Status (supports string or comma-separated list)
    if (query.maritalStatus) {
      if (Array.isArray(query.maritalStatus)) {
        filter.maritalStatus = { $in: query.maritalStatus };
      } else if (String(query.maritalStatus).includes(',')) {
        const list = String(query.maritalStatus).split(',').map((s) => s.trim()).filter(Boolean);
        filter.maritalStatus = { $in: list };
      } else {
        filter.maritalStatus = query.maritalStatus;
      }
    }

    // Height filter (cm)
    if (query.minHeight || query.maxHeight) {
      filter.height = {};
      if (query.minHeight) filter.height.$gte = Number(query.minHeight);
      if (query.maxHeight) filter.height.$lte = Number(query.maxHeight);
    }

    // Income filter (from direct min/max or incomeIndex)
    const incomeRanges = [
      { min: 0, max: 0 },
      { min: 300000, max: 500000 },
      { min: 500000, max: 1000000 },
      { min: 1000000, max: 2000000 },
      { min: 2000000, max: 5000000 },
      { min: 5000000, max: 0 },
    ];
    if (query.incomeIndex && Number(query.incomeIndex) > 0) {
      const idx = Number(query.incomeIndex);
      const range = incomeRanges[idx];
      if (range) {
        if (!filter.annualIncome) filter.annualIncome = {};
        if (range.min > 0) filter.annualIncome.$gte = range.min;
        if (range.max > 0) filter.annualIncome.$lte = range.max;
      }
    } else if (query.minIncome || query.maxIncome) {
      filter.annualIncome = {};
      if (query.minIncome) filter.annualIncome.$gte = Number(query.minIncome);
      if (query.maxIncome) filter.annualIncome.$lte = Number(query.maxIncome);
    }

    // Location
    if (query.state && query.state !== 'All') {
      filter.state = new RegExp(String(query.state).trim(), 'i');
    }
    if (query.city && query.city !== 'All') {
      filter.city = new RegExp(String(query.city).trim(), 'i');
    }

    // Photos
    if (query.hasPhoto === true || query.hasPhoto === 'true') {
      filter['photos.0'] = { $exists: true };
    }

    // Manglik status
    if (query.manglikStatus) {
      filter['horoscopeDetails.manglikStatus'] = query.manglikStatus;
    }

    // Sorting
    const sort: Record<string, 1 | -1> = {};
    if (query.sortBy === 'ageAsc') {
      sort.dateOfBirth = -1; // later birth date = younger
    } else if (query.sortBy === 'ageDesc') {
      sort.dateOfBirth = 1;
    } else if (query.sortBy === 'incomeDesc') {
      sort.annualIncome = -1;
    } else {
      sort.createdAt = -1; // newest first
    }

    const [profiles, total] = await Promise.all([
      this.profileModel.find(filter).sort(sort).skip(skip).limit(limit).exec(),
      this.profileModel.countDocuments(filter).exec(),
    ]);
    console.log("asdsad", filter, sort, skip, limit, total);
    return {
      profiles,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  }

  /**
   * Smart recommendations based on user's partner preferences
   */
  async getRecommendedProfiles(userId: Types.ObjectId | string, limit = 8) {
    const userProfile = await this.profileModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .exec();

    const targetGender =
      userProfile?.gender === Gender.FEMALE ? Gender.MALE : Gender.FEMALE;

    const baseFilter: Record<string, any> = {
      isApproved: true,
      gender: targetGender,
    };

    if (userProfile?.userId) {
      baseFilter.userId = { $ne: userProfile.userId };
    }

    // Fetch candidate profiles
    const candidates = await this.profileModel
      .find(baseFilter)
      .sort({ createdAt: -1 })
      .limit(limit * 3)
      .exec();

    if (!userProfile) {
      return candidates.slice(0, limit);
    }

    const prefs = (userProfile.partnerPreferences || {}) as Record<string, any>;

    // Rank candidates by preference compatibility score
    const scored = candidates.map((candidate) => {
      let score = 50; // base score

      // Caste match
      const preferredCastes: string[] = prefs.castes || (prefs.caste ? [prefs.caste] : []);
      if (candidate.caste && preferredCastes.some((c: string) => c.toLowerCase() === candidate.caste?.toLowerCase())) {
        score += 15;
      }

      // Religion match
      const preferredReligions: string[] = prefs.religions || (prefs.religion ? [prefs.religion] : []);
      if (candidate.religion && preferredReligions.some((r: string) => r.toLowerCase() === candidate.religion?.toLowerCase())) {
        score += 10;
      }

      // Location match
      const preferredLocations: string[] = prefs.locations || (prefs.state ? [prefs.state] : []);
      if (candidate.state && preferredLocations.some((loc: string) => loc.toLowerCase() === candidate.state?.toLowerCase())) {
        score += 10;
      }

      // Age within preferred range
      const minAge = prefs.minAge;
      const maxAge = prefs.maxAge;
      if (candidate.dateOfBirth && (minAge || maxAge)) {
        const candidateAge = Math.floor(
          (Date.now() - new Date(candidate.dateOfBirth).getTime()) / (365.25 * 24 * 60 * 60 * 1000),
        );
        const withinMin = minAge ? candidateAge >= minAge : true;
        const withinMax = maxAge ? candidateAge <= maxAge : true;
        if (withinMin && withinMax) {
          score += 10;
        }
      }

      // Photo bonus
      if (candidate.photos && candidate.photos.length > 0) {
        score += 5;
      }

      return {
        ...candidate.toObject(),
        matchScore: Math.min(score, 98),
      };
    });

    scored.sort((a, b) => b.matchScore - a.matchScore);
    return scored.slice(0, limit);
  }
}
