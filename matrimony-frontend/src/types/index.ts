export interface User {
  id: string;
  name: string;
  email: string;
  gender: 'male' | 'female' | 'other';
  age: number;
  religion?: string;
  caste?: string;
  motherTongue?: string;
  occupation?: string;
  location?: string;
  photoUrl?: string;
  bio?: string;
  isVerified?: boolean;
  role?: string;
  membershipPlan?: 'free' | 'silver' | 'gold' | 'platinum';
}

export interface Profile extends User {
  education?: string;
  height?: string;
  maritalStatus?: 'never_married' | 'divorced' | 'widowed';
  annualIncome?: string;
  familyType?: 'nuclear' | 'joint';
  hobbies?: string[];
  partnerPreferences?: {
    ageRange?: [number, number];
    religion?: string[];
    education?: string[];
    location?: string[];
  };
}

export interface BackendProfile {
  _id: string;
  id?: string;
  userId?: {
    _id: string;
    phone?: string;
    email?: string;
    isVerified?: boolean;
    isPremium?: boolean;
  } | string | null;
  profileFor: 'self' | 'son' | 'daughter' | 'brother' | 'sister';
  fullName: string;
  dateOfBirth: string | Date;
  gender: 'male' | 'female' | 'other';
  religion: string;
  caste?: string | null;
  subCaste?: string | null;
  gotra?: string | null;
  kilai?: string | null;
  motherTongue: string;
  maritalStatus?: string;
  height?: number | null;
  weight?: number | null;
  complexion?: string | null;
  education?: string | null;
  occupation?: string | null;
  employedIn?: string | null;
  annualIncome?: number;
  fatherName?: string | null;
  fatherOccupation?: string | null;
  motherName?: string | null;
  motherOccupation?: string | null;
  siblings?: string | null;
  familyType?: 'joint' | 'nuclear' | null;
  familyStatus?: string | null;
  familyValues?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string;
  photos?: string[];
  horoscopeDetails?: {
    rashi?: string | null;
    nakshatra?: string | null;
    manglik?: boolean;
  };
  aboutMe?: string;
  partnerPreferences?: {
    minAge?: number | null;
    maxAge?: number | null;
    minHeight?: number | null;
    maxHeight?: number | null;
    religions?: string[];
    castes?: string[];
    educations?: string[];
    minIncome?: number | null;
    maxIncome?: number | null;
    locations?: string[];
  };
  profileCompletePercent?: number;
  isApproved?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Interest {
  id: string;
  senderId: string;
  receiverId: string;
  senderName: string;
  senderPhoto?: string;
  senderAge?: number;
  senderLocation?: string;
  status: 'pending' | 'accepted' | 'declined';
  sentAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  period: string;
  features: string[];
  popular?: boolean;
}
