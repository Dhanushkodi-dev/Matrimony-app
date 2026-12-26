import type { BackendProfile, Profile, User } from '@/types';

export type InterestState = 'none' | 'pending' | 'matched';

export interface ProfileCardData {
  id: string;
  userId?: string;
  name: string;
  age: number;
  height?: string;
  city: string;
  state?: string;
  caste: string;
  subCaste?: string;
  religion?: string;
  education: string;
  occupation?: string;
  photoUrl?: string;
  matchScore?: number;
  isVerified?: boolean;
  isPremiumUser?: boolean;
  interestStatus?: InterestState;
  isShortlisted?: boolean;
}

export interface ProfileSectionBreakdown {
  score: number;
  maxScore: number;
  completed: boolean;
  missingFields: string[];
}

export interface ProfileCompletionResponse {
  percentage: number;
  missingFields: string[];
  tips: string[];
  breakdown?: {
    basicInfo?: ProfileSectionBreakdown;
    educationCareer?: ProfileSectionBreakdown;
    family?: ProfileSectionBreakdown;
    photos?: ProfileSectionBreakdown;
    aboutMe?: ProfileSectionBreakdown;
    partnerPreferences?: ProfileSectionBreakdown;
  };
}

export type { BackendProfile, Profile, User };
