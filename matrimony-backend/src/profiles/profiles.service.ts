import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Gender,
  Profile,
  ProfileDocument,
  ProfileFor,
  Religion,
  TARGET_COMMUNITY,
} from './schemas/profile.schema.js';

export interface SectionScore {
  score: number;
  maxScore: number;
  completed: boolean;
  missingFields: string[];
}

export interface ProfileCompletenessResult {
  percentage: number;
  missingFields: string[];
  tips: string[];
  breakdown: {
    basicInfo: SectionScore;
    educationCareer: SectionScore;
    family: SectionScore;
    photos: SectionScore;
    aboutMe: SectionScore;
    partnerPreferences: SectionScore;
  };
}

export interface ProfileFilterQuery {
  religion?: string;
  caste?: string;
  city?: string;
  state?: string;
  motherTongue?: string;
  hasPhoto?: string | boolean;
  minAge?: string | number;
  maxAge?: string | number;
  gender?: string;
  page?: string | number;
  limit?: string | number;
}

@Injectable()
export class ProfilesService implements OnModuleInit {
  constructor(
    @InjectModel(Profile.name)
    private readonly profileModel: Model<ProfileDocument>,
  ) {}

  async onModuleInit() {
    await this.seedSampleProfiles();
  }

  /**
   * Seed realistic sample profiles in MongoDB Atlas if none exist
   */
  private async seedSampleProfiles() {
    try {
      const count = await this.profileModel.countDocuments().exec();
      if (count === 0) {
        const sampleProfiles = [
          {
            userId: new Types.ObjectId(),
            profileFor: ProfileFor.SELF,
            fullName: 'Soundharya Thevar',
            dateOfBirth: new Date('1998-06-12'),
            gender: Gender.FEMALE,
            religion: Religion.HINDU,
            caste: 'Maravar',
            subCaste: 'Kondayamkottai',
            gotra: 'Marapu Kilai',
            kilai: 'Marapu Kilai',
            motherTongue: 'Tamil',
            maritalStatus: 'never_married',
            height: 165,
            weight: 56,
            education: 'B.E. Computer Science, Anna University',
            occupation: 'Software Engineer',
            employedIn: 'private',
            annualIncome: 1400000,
            city: 'Madurai',
            state: 'Tamil Nadu',
            country: 'India',
            photos: [
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
            ],
            aboutMe:
              'A modern software professional with deep cultural roots in Madurai. Looking for a well-educated, understanding partner who values family traditions.',
            profileCompletePercent: 95,
            isApproved: true,
          },
          {
            userId: new Types.ObjectId(),
            profileFor: ProfileFor.SELF,
            fullName: 'Karthik Raja',
            dateOfBirth: new Date('1995-03-24'),
            gender: Gender.MALE,
            religion: Religion.HINDU,
            caste: 'Maravar',
            subCaste: 'Sembanad',
            gotra: 'Vettuvan Kilai',
            kilai: 'Vettuvan Kilai',
            motherTongue: 'Tamil',
            maritalStatus: 'never_married',
            height: 178,
            weight: 72,
            education: 'MBA, IIM Kozhikode',
            occupation: 'Product Manager',
            employedIn: 'private',
            annualIncome: 2400000,
            city: 'Chennai',
            state: 'Tamil Nadu',
            country: 'India',
            photos: [
              'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=500&auto=format&fit=crop&q=80',
            ],
            aboutMe:
              'Passionate about technology, travel, and fitness. Seeking a compatible life partner who shares similar aspirations and cultural values.',
            profileCompletePercent: 90,
            isApproved: true,
          },
          {
            userId: new Types.ObjectId(),
            profileFor: ProfileFor.SELF,
            fullName: 'Ananya Meenakshi',
            dateOfBirth: new Date('1999-11-05'),
            gender: Gender.FEMALE,
            religion: Religion.HINDU,
            caste: 'Maravar',
            subCaste: 'Appanad Kondayamkottai',
            gotra: 'Seyyan Kilai',
            kilai: 'Seyyan Kilai',
            motherTongue: 'Tamil',
            maritalStatus: 'never_married',
            height: 162,
            weight: 52,
            education: 'M.Sc. Data Analytics',
            occupation: 'Data Scientist',
            employedIn: 'private',
            annualIncome: 1600000,
            city: 'Coimbatore',
            state: 'Tamil Nadu',
            country: 'India',
            photos: [
              'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=80',
            ],
            aboutMe:
              'Cheerful, ambitious, and deeply connected to traditional Tamil heritage. Looking for an open-minded partner with strong family values.',
            profileCompletePercent: 88,
            isApproved: true,
          },
          {
            userId: new Types.ObjectId(),
            profileFor: ProfileFor.SELF,
            fullName: 'Vijay Sethupathi',
            dateOfBirth: new Date('1994-08-18'),
            gender: Gender.MALE,
            religion: Religion.HINDU,
            caste: 'Maravar',
            subCaste: 'Karana Maravar',
            gotra: 'Vippan Kilai',
            kilai: 'Vippan Kilai',
            motherTongue: 'Tamil',
            maritalStatus: 'never_married',
            height: 180,
            weight: 76,
            education: 'B.Tech + MS Electronics',
            occupation: 'Senior Hardware Architect',
            employedIn: 'private',
            annualIncome: 2800000,
            city: 'Tirunelveli',
            state: 'Tamil Nadu',
            country: 'India',
            photos: [
              'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&auto=format&fit=crop&q=80',
            ],
            aboutMe:
              'Senior engineer based in Tirunelveli/Bangalore. Respects family harmony, mutual growth, and balanced living.',
            profileCompletePercent: 92,
            isApproved: true,
          },
        ];

        await this.profileModel.insertMany(sampleProfiles);
      }
    } catch {
      // Ignore initial seeding race condition
    }
  }

  /**
   * Search and filter profiles from MongoDB Atlas
   */
  async findAll(query: ProfileFilterQuery) {
    const filter: Record<string, any> = {};

    if (query.religion && query.religion !== 'All') {
      filter.religion = new RegExp(query.religion, 'i');
    }

    if (query.caste && query.caste.trim()) {
      filter.caste = new RegExp(query.caste.trim(), 'i');
    }

    if (query.city && query.city.trim()) {
      filter.city = new RegExp(query.city.trim(), 'i');
    }

    if (query.state && query.state.trim()) {
      filter.state = new RegExp(query.state.trim(), 'i');
    }

    if (query.motherTongue && query.motherTongue !== 'All') {
      filter.motherTongue = new RegExp(query.motherTongue, 'i');
    }

    if (query.gender) {
      filter.gender = query.gender;
    }

    if (query.hasPhoto === true || query.hasPhoto === 'true') {
      filter['photos.0'] = { $exists: true };
    }

    // Age filter via dateOfBirth
    if (query.minAge || query.maxAge) {
      const now = new Date();
      const minAge = Number(query.minAge) || 18;
      const maxAge = Number(query.maxAge) || 70;

      const minDob = new Date(now.getFullYear() - maxAge - 1, now.getMonth(), now.getDate());
      const maxDob = new Date(now.getFullYear() - minAge, now.getMonth(), now.getDate());

      filter.dateOfBirth = { $gte: minDob, $lte: maxDob };
    }

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
    const skip = (page - 1) * limit;

    const [profiles, total] = await Promise.all([
      this.profileModel.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }).exec(),
      this.profileModel.countDocuments(filter).exec(),
    ]);

    return {
      profiles,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Find profile by profile ID or user ID
   */
  async findOne(id: string | Types.ObjectId): Promise<ProfileDocument> {
    if (!id || (typeof id === 'string' && !Types.ObjectId.isValid(id))) {
      throw new NotFoundException('Profile not found');
    }

    const profile = await this.profileModel
      .findOne({
        $or: [{ _id: id }, { userId: id }],
      })
      .populate('userId', 'phone email isVerified isPremium')
      .exec();

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }
    return profile;
  }

  /**
   * Find profile by user ID
   */
  async findByUserId(userId: string | Types.ObjectId): Promise<ProfileDocument> {
    if (!userId || (typeof userId === 'string' && !Types.ObjectId.isValid(userId))) {
      throw new NotFoundException('Profile not found for this user');
    }

    const profile = await this.profileModel
      .findOne({ userId })
      .populate('userId', 'phone email isVerified isPremium')
      .exec();

    if (!profile) {
      throw new NotFoundException('Profile not found for this user');
    }
    return profile;
  }

  /**
   * Create or update profile in MongoDB Atlas
   */
  async createOrUpdate(
    userId: string | Types.ObjectId,
    dto: Partial<Profile>,
  ): Promise<ProfileDocument> {
    let profile = await this.profileModel.findOne({ userId }).exec();

    if (!profile) {
      profile = new this.profileModel({
        userId,
        ...dto,
        profileFor: dto.profileFor || ProfileFor.SELF,
        religion: dto.religion || TARGET_COMMUNITY.RELIGION,
        caste: dto.caste || TARGET_COMMUNITY.CASTE,
        motherTongue: dto.motherTongue || TARGET_COMMUNITY.MOTHER_TONGUE,
        state: dto.state || TARGET_COMMUNITY.STATE,
      });
    } else {
      Object.assign(profile, dto);
    }

    const { percentage } = this.calculateProfileCompleteness(profile);
    profile.profileCompletePercent = percentage;

    return profile.save();
  }

  /**
   * Calculate profile completeness score and generate Indian-context friendly tips.
   */
  calculateProfileCompleteness(
    profile: Partial<Profile> | Record<string, any> | null | undefined,
  ): ProfileCompletenessResult {
    const data = profile || {};
    const missingFields: string[] = [];
    const tips: string[] = [];

    // 1) Basic info (20%)
    const basicFields = [
      { key: 'fullName', label: 'Full Name', value: data.fullName },
      { key: 'dateOfBirth', label: 'Date of Birth', value: data.dateOfBirth },
      { key: 'gender', label: 'Gender', value: data.gender },
      { key: 'religion', label: 'Religion', value: data.religion },
      { key: 'caste', label: 'Caste', value: data.caste },
      { key: 'motherTongue', label: 'Mother Tongue', value: data.motherTongue },
    ];

    const basicMissing = basicFields
      .filter((f) => !f.value || (typeof f.value === 'string' && f.value.trim() === ''))
      .map((f) => f.key);

    const basicFilledCount = basicFields.length - basicMissing.length;
    const basicScore = Math.round((basicFilledCount / basicFields.length) * 20);
    const basicCompleted = basicMissing.length === 0;

    if (!basicCompleted) {
      missingFields.push(...basicMissing);
      tips.push(
        'Complete your basic info (name, birth date, religion, caste, mother tongue) for accurate community and horoscope matchmaking',
      );
    }

    // 2) Education & Career (20%)
    const eduFields = [
      { key: 'education', label: 'Education', value: data.education },
      { key: 'occupation', label: 'Occupation', value: data.occupation },
      { key: 'annualIncome', label: 'Annual Income', value: data.annualIncome },
    ];

    const eduMissing = eduFields
      .filter((f) => {
        if (f.value === undefined || f.value === null) return true;
        if (typeof f.value === 'string' && f.value.trim() === '') return true;
        if (typeof f.value === 'number' && f.value <= 0) return true;
        return false;
      })
      .map((f) => f.key);

    const eduFilledCount = eduFields.length - eduMissing.length;
    const eduScore = Math.round((eduFilledCount / eduFields.length) * 20);
    const eduCompleted = eduMissing.length === 0;

    if (!eduCompleted) {
      missingFields.push(...eduMissing);
      tips.push('Add your education details to attract more interest');
    }

    // 3) Family (15%)
    const familyFields = [
      { key: 'fatherName', label: 'Father Name', value: data.fatherName },
      { key: 'motherName', label: 'Mother Name', value: data.motherName },
      { key: 'familyType', label: 'Family Type', value: data.familyType },
      { key: 'siblings', label: 'Siblings', value: data.siblings },
    ];

    const familyMissing = familyFields
      .filter((f) => !f.value || (typeof f.value === 'string' && f.value.trim() === ''))
      .map((f) => f.key);

    const familyFilledCount = familyFields.length - familyMissing.length;
    const familyScore = Math.round((familyFilledCount / familyFields.length) * 15);
    const familyCompleted = familyMissing.length === 0;

    if (!familyCompleted) {
      missingFields.push(...familyMissing);
      tips.push(
        'Add your family details to build trust with prospective families — in Indian matrimony, family background is the top decision factor',
      );
    }

    // 4) Photos (20%)
    const hasPhotos =
      Array.isArray(data.photos) &&
      data.photos.filter((p: string) => Boolean(p && p.trim())).length >= 1;
    const photosScore = hasPhotos ? 20 : 0;
    const photosMissing = hasPhotos ? [] : ['photos'];

    if (!hasPhotos) {
      missingFields.push('photos');
      tips.push('Add your photo to get 3x more profile views');
    }

    // 5) About Me (10%)
    const aboutMeText = typeof data.aboutMe === 'string' ? data.aboutMe.trim() : '';
    const hasAboutMe = aboutMeText.length >= 50;
    const aboutMeScore = hasAboutMe ? 10 : 0;
    const aboutMeMissing = hasAboutMe ? [] : ['aboutMe'];

    if (!hasAboutMe) {
      missingFields.push('aboutMe');
      tips.push(
        'Write at least 50 characters in About Me to share your personality, values, and life partner expectations',
      );
    }

    // 6) Partner Preferences (15%)
    const pref = data.partnerPreferences || {};
    const hasPartnerPreferences = Boolean(
      pref.minAge ||
        pref.maxAge ||
        pref.minHeight ||
        pref.maxHeight ||
        (Array.isArray(pref.religions) && pref.religions.length > 0) ||
        (Array.isArray(pref.castes) && pref.castes.length > 0) ||
        (Array.isArray(pref.educations) && pref.educations.length > 0) ||
        pref.minIncome ||
        pref.maxIncome ||
        (Array.isArray(pref.locations) && pref.locations.length > 0),
    );

    const partnerScore = hasPartnerPreferences ? 15 : 0;
    const partnerMissing = hasPartnerPreferences ? [] : ['partnerPreferences'];

    if (!hasPartnerPreferences) {
      missingFields.push('partnerPreferences');
      tips.push('Fill your partner preferences to get better matches');
    }

    const percentage = Math.min(
      100,
      basicScore + eduScore + familyScore + photosScore + aboutMeScore + partnerScore,
    );

    return {
      percentage,
      missingFields,
      tips,
      breakdown: {
        basicInfo: {
          score: basicScore,
          maxScore: 20,
          completed: basicCompleted,
          missingFields: basicMissing,
        },
        educationCareer: {
          score: eduScore,
          maxScore: 20,
          completed: eduCompleted,
          missingFields: eduMissing,
        },
        family: {
          score: familyScore,
          maxScore: 15,
          completed: familyCompleted,
          missingFields: familyMissing,
        },
        photos: {
          score: photosScore,
          maxScore: 20,
          completed: hasPhotos,
          missingFields: photosMissing,
        },
        aboutMe: {
          score: aboutMeScore,
          maxScore: 10,
          completed: hasAboutMe,
          missingFields: aboutMeMissing,
        },
        partnerPreferences: {
          score: partnerScore,
          maxScore: 15,
          completed: hasPartnerPreferences,
          missingFields: partnerMissing,
        },
      },
    };
  }

  /**
   * Fetch profile by user ID, calculate completeness, persist updated percent, and return tips.
   */
  async getCompletionTips(userId: string | Types.ObjectId): Promise<ProfileCompletenessResult> {
    const profile = await this.profileModel.findOne({ userId }).exec();

    if (!profile) {
      return this.calculateProfileCompleteness({});
    }

    const completeness = this.calculateProfileCompleteness(profile);

    if (profile.profileCompletePercent !== completeness.percentage) {
      profile.profileCompletePercent = completeness.percentage;
      await profile.save();
    }

    return completeness;
  }
}
