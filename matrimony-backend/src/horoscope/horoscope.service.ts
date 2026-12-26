import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Gender, Profile, ProfileDocument } from '../profiles/schemas/profile.schema.js';
import {
  PoruthamCalculator,
  PoruthamResult,
  NAKSHATRAS,
  RASHIS,
} from './porutham-calculator.js';

export class HoroscopeUpdateDto {
  dateOfBirth?: Date | string;
  birthTime?: string;
  birthPlace?: string;
  nakshatra?: string;
  rashi?: string;
  lagnam?: string;
  gothram?: string;
  manglikStatus?: string;
  doshamDetails?: string;
}

@Injectable()
export class HoroscopeService {
  constructor(
    @InjectModel(Profile.name)
    private readonly profileModel: Model<ProfileDocument>,
  ) {}

  /**
   * Get Nakshatras and Rashis master list
   */
  getMasterData() {
    return {
      nakshatras: NAKSHATRAS,
      rashis: RASHIS,
    };
  }

  /**
   * Get logged-in user's horoscope
   */
  async getMyHoroscope(userId: Types.ObjectId | string) {
    const profile = await this.profileModel.findOne({ userId: new Types.ObjectId(userId) }).exec();
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return {
      fullName: profile.fullName,
      gender: profile.gender,
      dateOfBirth: profile.dateOfBirth,
      horoscopeDetails: profile.horoscopeDetails || {},
    };
  }

  /**
   * Update logged-in user's horoscope details
   */
  async updateMyHoroscope(
    userId: Types.ObjectId | string,
    dto: HoroscopeUpdateDto,
  ) {
    const profile = await this.profileModel.findOne({ userId: new Types.ObjectId(userId) }).exec();
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    if (!profile.horoscopeDetails) {
      profile.horoscopeDetails = {} as any;
    }

    if (dto.nakshatra) profile.horoscopeDetails.nakshatra = dto.nakshatra;
    if (dto.rashi) profile.horoscopeDetails.rashi = dto.rashi;
    if (dto.birthTime) (profile.horoscopeDetails as any).birthTime = dto.birthTime;
    if (dto.birthPlace) (profile.horoscopeDetails as any).birthPlace = dto.birthPlace;
    if (dto.gothram) (profile.horoscopeDetails as any).gothram = dto.gothram;
    if (dto.manglikStatus) (profile.horoscopeDetails as any).manglikStatus = dto.manglikStatus;
    if (dto.doshamDetails) (profile.horoscopeDetails as any).doshamDetails = dto.doshamDetails;

    await profile.save();

    return {
      success: true,
      message: 'Horoscope details updated successfully',
      horoscopeDetails: profile.horoscopeDetails,
    };
  }

  /**
   * Match user's horoscope against a target profile
   */
  async matchProfiles(
    userId: Types.ObjectId | string,
    targetProfileId: string,
  ): Promise<PoruthamResult> {
    const [userProfile, targetProfile] = await Promise.all([
      this.profileModel.findOne({ userId: new Types.ObjectId(userId) }).exec(),
      this.profileModel.findById(new Types.ObjectId(targetProfileId)).exec(),
    ]);

    if (!userProfile) {
      throw new NotFoundException('Your profile was not found');
    }
    if (!targetProfile) {
      throw new NotFoundException('Target profile not found');
    }

    const isUserFemale = userProfile.gender === Gender.FEMALE;

    const bride = isUserFemale ? userProfile : targetProfile;
    const groom = isUserFemale ? targetProfile : userProfile;

    const brideNakshatra = bride.horoscopeDetails?.nakshatra || 'Rohini';
    const brideRashi = bride.horoscopeDetails?.rashi || 'Vrishabha';
    const groomNakshatra = groom.horoscopeDetails?.nakshatra || 'Mrigashira';
    const groomRashi = groom.horoscopeDetails?.rashi || 'Mithuna';

    return PoruthamCalculator.calculate(
      brideNakshatra,
      groomNakshatra,
      brideRashi,
      groomRashi,
    );
  }

  /**
   * Custom direct calculator between any two nakshatras/rashis
   */
  matchCustom(
    brideNakshatra: string,
    groomNakshatra: string,
    brideRashi?: string,
    groomRashi?: string,
  ): PoruthamResult {
    return PoruthamCalculator.calculate(
      brideNakshatra,
      groomNakshatra,
      brideRashi,
      groomRashi,
    );
  }
}
