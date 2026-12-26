import { describe, expect, it } from 'vitest';
import { ProfilesService } from './profiles.service.js';
import { Gender, Religion } from './schemas/profile.schema.js';

describe('ProfilesService - calculateProfileCompleteness', () => {
  const service = new ProfilesService({} as any);

  it('should return 0% and all tips for an empty profile', () => {
    const result = service.calculateProfileCompleteness({});

    expect(result.percentage).toBe(0);
    expect(result.missingFields).toContain('photos');
    expect(result.missingFields).toContain('aboutMe');
    expect(result.missingFields).toContain('partnerPreferences');
    expect(result.tips).toContain('Add your photo to get 3x more profile views');
    expect(result.tips).toContain('Fill your partner preferences to get better matches');
    expect(result.tips).toContain('Add your education details to attract more interest');
  });

  it('should return 100% and zero missing fields for a fully completed profile', () => {
    const fullProfile = {
      fullName: 'Senthil Kumar',
      dateOfBirth: new Date('1995-05-15'),
      gender: Gender.MALE,
      religion: Religion.HINDU,
      caste: 'Maravar',
      motherTongue: 'Tamil',
      education: 'B.E. Computer Science',
      occupation: 'Senior Software Engineer',
      annualIncome: 1800000,
      fatherName: 'Murugan',
      motherName: 'Meenakshi',
      familyType: 'nuclear',
      siblings: '1 sister married',
      photos: ['https://res.cloudinary.com/demo/image1.jpg'],
      aboutMe:
        'I am a software professional rooted in traditional values, looking for a caring and understanding life partner to share a meaningful journey.',
      partnerPreferences: {
        minAge: 23,
        maxAge: 28,
        religions: ['Hindu'],
        castes: ['Maravar'],
      },
    };

    const result = service.calculateProfileCompleteness(fullProfile);

    expect(result.percentage).toBe(100);
    expect(result.missingFields.length).toBe(0);
    expect(result.tips.length).toBe(0);
    expect(result.breakdown.basicInfo.completed).toBe(true);
    expect(result.breakdown.basicInfo.score).toBe(20);
    expect(result.breakdown.educationCareer.score).toBe(20);
    expect(result.breakdown.family.score).toBe(15);
    expect(result.breakdown.photos.score).toBe(20);
    expect(result.breakdown.aboutMe.score).toBe(10);
    expect(result.breakdown.partnerPreferences.score).toBe(15);
  });

  it('should accurately calculate partial weights and return missing tips', () => {
    const partialProfile = {
      // Basic info: 20%
      fullName: 'Kavitha Murugan',
      dateOfBirth: new Date('1997-08-20'),
      gender: Gender.FEMALE,
      religion: Religion.HINDU,
      caste: 'Maravar',
      motherTongue: 'Tamil',
      // Education & Career: 20%
      education: 'M.Sc. Mathematics',
      occupation: 'Assistant Professor',
      annualIncome: 750000,
      // Family: 15%
      fatherName: 'Murugan',
      motherName: 'Lakshmi',
      familyType: 'joint',
      siblings: 'None',
      // Photos missing (0%)
      photos: [],
      // About Me < 50 chars (0%)
      aboutMe: 'Simple and kind.',
      // Partner Preferences missing (0%)
      partnerPreferences: {},
    };

    const result = service.calculateProfileCompleteness(partialProfile);

    // Expected: 20 (basic) + 20 (edu) + 15 (family) = 55%
    expect(result.percentage).toBe(55);
    expect(result.missingFields).toContain('photos');
    expect(result.missingFields).toContain('aboutMe');
    expect(result.missingFields).toContain('partnerPreferences');
    expect(result.tips).toContain('Add your photo to get 3x more profile views');
    expect(result.tips).toContain('Fill your partner preferences to get better matches');
  });
});
