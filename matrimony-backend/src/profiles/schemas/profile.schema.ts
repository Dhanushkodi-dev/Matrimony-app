import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type ProfileDocument = HydratedDocument<Profile>;

export enum ProfileFor {
  SELF = 'self',
  SON = 'son',
  DAUGHTER = 'daughter',
  BROTHER = 'brother',
  SISTER = 'sister',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHER = 'other',
}

export enum Religion {
  HINDU = 'Hindu',
  MUSLIM = 'Muslim',
  CHRISTIAN = 'Christian',
  SIKH = 'Sikh',
  JAIN = 'Jain',
  BUDDHIST = 'Buddhist',
  PARSI = 'Parsi',
  JEWISH = 'Jewish',
  OTHER = 'Other',
}

export enum FamilyType {
  JOINT = 'joint',
  NUCLEAR = 'nuclear',
}

export enum MaritalStatus {
  NEVER_MARRIED = 'never_married',
  DIVORCED = 'divorced',
  WIDOWED = 'widowed',
  AWAITING_DIVORCE = 'awaiting_divorce',
  SEPARATED = 'separated',
}

// Target Community constants (initially focused on Hindu - Maravar community)
export const TARGET_COMMUNITY = {
  RELIGION: Religion.HINDU,
  CASTE: 'Maravar',
  STATE: 'Tamil Nadu',
  MOTHER_TONGUE: 'Tamil',
} as const;

// Traditional Maravar sub-castes
export const MARAVAR_SUB_CASTES = [
  'Kondayamkottai',
  'Sembanad',
  'Appanad Kondayamkottai',
  'Karana Maravar',
  'Rajakula Maravar',
  'Kasukara Maravar',
  'Kurumba Maravar',
  'Uppukottai Maravar',
  'Other Maravar',
] as const;

export type MaravarSubCaste = (typeof MARAVAR_SUB_CASTES)[number];

// Traditional Kilai (clans/maternal lineage) followed by Maravars for gotra/exogamy
export const MARAVAR_KILAIS = [
  'Marapu Kilai',
  'Vettuvan Kilai',
  'Seyyan Kilai',
  'Vippan Kilai',
  'Sedar Kilai',
  'Alagu Kilai',
  'Kothali Kilai',
  'Nattar Kilai',
  'Sembiya Kilai',
  'Vanthai Kilai',
  'Achan Kilai',
  'Thondaiman Kilai',
  'Other Kilai',
] as const;

export type MaravarKilai = (typeof MARAVAR_KILAIS)[number];

export const INDIAN_LANGUAGES = [
  // 22 Official Scheduled Languages of India
  'Assamese',
  'Bengali',
  'Bodo',
  'Dogri',
  'Gujarati',
  'Hindi',
  'Kannada',
  'Kashmiri',
  'Konkani',
  'Maithili',
  'Malayalam',
  'Manipuri',
  'Marathi',
  'Nepali',
  'Odia',
  'Punjabi',
  'Sanskrit',
  'Santali',
  'Sindhi',
  'Tamil',
  'Telugu',
  'Urdu',
  // Additional recognized regional languages & dialects
  'English',
  'Awadhi',
  'Badaga',
  'Bhojpuri',
  'Bhili',
  'Chhattisgarhi',
  'Garhwali',
  'Garo',
  'Gondi',
  'Haryanvi',
  'Himachali',
  'Ho',
  'Kanauji',
  'Khandesi',
  'Khasi',
  'Kodava',
  'Kokborok',
  'Kumaoni',
  'Kurukh',
  'Kutchi',
  'Ladakhi',
  'Lepcha',
  'Magahi',
  'Malvi',
  'Marwari',
  'Mizo',
  'Mundari',
  'Rajasthani',
  'Sambalpuri',
  'Saurashtra',
  'Tripuri',
  'Tulu',
  'Other',
] as const;

export type IndianLanguage = (typeof INDIAN_LANGUAGES)[number];

@Schema({ _id: false })
export class HoroscopeDetails {
  @Prop({ type: String, trim: true, default: null })
  rashi?: string | null;

  @Prop({ type: String, trim: true, default: null })
  nakshatra?: string | null;

  @Prop({ type: Boolean, default: false })
  manglik: boolean;
}

export const HoroscopeDetailsSchema = SchemaFactory.createForClass(HoroscopeDetails);

@Schema({ _id: false })
export class PartnerPreferences {
  @Prop({ type: Number, default: null })
  minAge?: number | null;

  @Prop({ type: Number, default: null })
  maxAge?: number | null;

  @Prop({ type: Number, default: null })
  minHeight?: number | null;

  @Prop({ type: Number, default: null })
  maxHeight?: number | null;

  @Prop({ type: [String], default: () => [TARGET_COMMUNITY.RELIGION] })
  religions: string[];

  @Prop({ type: [String], default: () => [TARGET_COMMUNITY.CASTE] })
  castes: string[];

  @Prop({ type: [String], default: [] })
  educations: string[];

  @Prop({ type: Number, default: null })
  minIncome?: number | null;

  @Prop({ type: Number, default: null })
  maxIncome?: number | null;

  @Prop({ type: [String], default: () => [TARGET_COMMUNITY.STATE] })
  locations: string[];
}

export const PartnerPreferencesSchema = SchemaFactory.createForClass(PartnerPreferences);

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
})
export class Profile {
  _id: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true,
  })
  userId: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(ProfileFor),
    required: true,
  })
  profileFor: ProfileFor;

  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  fullName: string;

  @Prop({
    type: Date,
    required: true,
    index: true,
  })
  dateOfBirth: Date;

  @Prop({
    type: String,
    enum: Object.values(Gender),
    required: true,
  })
  gender: Gender;

  @Prop({
    type: String,
    enum: Object.values(Religion),
    default: TARGET_COMMUNITY.RELIGION,
    required: true,
    index: true,
  })
  religion: Religion;

  @Prop({
    type: String,
    trim: true,
    index: true,
    default: TARGET_COMMUNITY.CASTE,
  })
  caste?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  subCaste?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  gotra?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  kilai?: string | null;

  @Prop({
    type: String,
    enum: INDIAN_LANGUAGES,
    default: TARGET_COMMUNITY.MOTHER_TONGUE,
    required: true,
  })
  motherTongue: IndianLanguage;

  @Prop({
    type: String,
    default: MaritalStatus.NEVER_MARRIED,
  })
  maritalStatus?: string;

  @Prop({
    type: Number,
    default: null,
  })
  height?: number | null;

  @Prop({
    type: Number,
    default: null,
  })
  weight?: number | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  complexion?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  education?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  occupation?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  employedIn?: string | null;

  @Prop({
    type: Number,
    index: true,
    default: 0,
  })
  annualIncome: number;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  fatherName?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  fatherOccupation?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  motherName?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  motherOccupation?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  siblings?: string | null;

  @Prop({
    type: String,
    enum: Object.values(FamilyType),
    default: null,
  })
  familyType?: FamilyType | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  familyStatus?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: null,
  })
  familyValues?: string | null;

  @Prop({
    type: String,
    trim: true,
    index: true,
    default: null,
  })
  city?: string | null;

  @Prop({
    type: String,
    trim: true,
    index: true,
    default: TARGET_COMMUNITY.STATE,
  })
  state?: string | null;

  @Prop({
    type: String,
    trim: true,
    default: 'India',
  })
  country: string;

  @Prop({
    type: [String],
    default: [],
    validate: [
      {
        validator: (val: string[]) => !val || val.length <= 10,
        message: '{PATH} exceeds the limit of 10 photos',
      },
    ],
  })
  photos: string[];

  @Prop({
    type: HoroscopeDetailsSchema,
    default: () => ({}),
  })
  horoscopeDetails: HoroscopeDetails;

  @Prop({
    type: String,
    trim: true,
    default: '',
  })
  aboutMe: string;

  @Prop({
    type: PartnerPreferencesSchema,
    default: () => ({}),
  })
  partnerPreferences: PartnerPreferences;

  @Prop({
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  })
  profileCompletePercent: number;

  @Prop({
    type: Boolean,
    default: false,
    index: true,
  })
  isApproved: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const ProfileSchema = SchemaFactory.createForClass(Profile);

// Targeted compound indexes for Hindu-Maravar matchmaking queries
ProfileSchema.index({ religion: 1, caste: 1 });
ProfileSchema.index({ caste: 1, subCaste: 1 });
ProfileSchema.index({ caste: 1, kilai: 1 });
ProfileSchema.index({ state: 1, city: 1 });
ProfileSchema.index({ isApproved: 1, gender: 1, caste: 1 });
