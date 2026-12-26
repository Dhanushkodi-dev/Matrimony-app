/**
 * South Indian 10-Porutham (Dasa Porutham) Matching Engine
 * Implements authentic South Indian Vedic matchmaking principles:
 * 1. Dina (Health & Prosperity)
 * 2. Gana (Temperament)
 * 3. Mahendra (Progeny)
 * 4. Stree Deerghe (Longevity of relationship)
 * 5. Yoni (Physical compatibility)
 * 6. Rasi (Mental harmony & family unity)
 * 7. Rasiyadhipathi (Friendship of planetary lords)
 * 8. Vashya (Mutual attraction & respect)
 * 9. Rajju (Mangalyam / Marital bond duration - Most critical)
 * 10. Vedha (Affliction avoidance)
 */

export const NAKSHATRAS = [
  'Ashwini',
  'Bharani',
  'Krittika',
  'Rohini',
  'Mrigashira',
  'Ardra',
  'Punarvasu',
  'Pushya',
  'Ashlesha',
  'Magha',
  'Purva Phalguni',
  'Uttara Phalguni',
  'Hasta',
  'Chitra',
  'Swati',
  'Vishakha',
  'Anuradha',
  'Jyeshtha',
  'Mula',
  'Purva Ashadha',
  'Uttara Ashadha',
  'Shravana',
  'Dhanishta',
  'Shatabhisha',
  'Purva Bhadrapada',
  'Uttara Bhadrapada',
  'Revati',
] as const;

export type NakshatraName = (typeof NAKSHATRAS)[number];

export const RASHIS = [
  'Mesha',
  'Vrishabha',
  'Mithuna',
  'Karka',
  'Simha',
  'Kanya',
  'Tula',
  'Vrischika',
  'Dhanus',
  'Makara',
  'Kumbha',
  'Meena',
] as const;

export type RashiName = (typeof RASHIS)[number];

// Planetary Lords for Rashis
const RASHI_LORDS: Record<RashiName, string> = {
  Mesha: 'Mars',
  Vrishabha: 'Venus',
  Mithuna: 'Mercury',
  Karka: 'Moon',
  Simha: 'Sun',
  Kanya: 'Mercury',
  Tula: 'Venus',
  Vrischika: 'Mars',
  Dhanus: 'Jupiter',
  Makara: 'Saturn',
  Kumbha: 'Saturn',
  Meena: 'Jupiter',
};

// Planetary Friendships
const PLANET_FRIENDSHIP: Record<string, { friends: string[]; neutrals: string[]; enemies: string[] }> = {
  Sun: { friends: ['Moon', 'Mars', 'Jupiter'], neutrals: ['Mercury'], enemies: ['Venus', 'Saturn'] },
  Moon: { friends: ['Sun', 'Mercury'], neutrals: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: [] },
  Mars: { friends: ['Sun', 'Moon', 'Jupiter'], neutrals: ['Venus', 'Saturn'], enemies: ['Mercury'] },
  Mercury: { friends: ['Sun', 'Venus'], neutrals: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], neutrals: ['Saturn'], enemies: ['Mercury', 'Venus'] },
  Venus: { friends: ['Mercury', 'Saturn'], neutrals: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon'] },
  Saturn: { friends: ['Mercury', 'Venus'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'] },
};

// Gana for each Nakshatra (0-indexed)
// 0: Deva, 1: Manushya, 2: Rakshasa
const NAKSHATRA_GANA: Record<number, 'Deva' | 'Manushya' | 'Rakshasa'> = {
  0: 'Deva', 1: 'Manushya', 2: 'Rakshasa', 3: 'Manushya', 4: 'Deva',
  5: 'Manushya', 6: 'Deva', 7: 'Deva', 8: 'Rakshasa', 9: 'Rakshasa',
  10: 'Manushya', 11: 'Manushya', 12: 'Deva', 13: 'Rakshasa', 14: 'Deva',
  15: 'Rakshasa', 16: 'Deva', 17: 'Rakshasa', 18: 'Rakshasa', 19: 'Manushya',
  20: 'Manushya', 21: 'Deva', 22: 'Rakshasa', 23: 'Rakshasa', 24: 'Manushya',
  25: 'Manushya', 26: 'Deva',
};

// Rajju classification (0: Pada, 1: Kati, 2: Nabhi, 3: Kantha, 4: Shiro)
const NAKSHATRA_RAJJU: Record<number, string> = {
  0: 'Pada', 1: 'Kati', 2: 'Nabhi', 3: 'Kantha', 4: 'Shiro',
  5: 'Shiro', 6: 'Kantha', 7: 'Nabhi', 8: 'Kati', 9: 'Pada',
  10: 'Pada', 11: 'Kati', 12: 'Nabhi', 13: 'Kantha', 14: 'Shiro',
  15: 'Shiro', 16: 'Kantha', 17: 'Nabhi', 18: 'Kati', 19: 'Pada',
  20: 'Pada', 21: 'Kati', 22: 'Nabhi', 23: 'Kantha', 24: 'Shiro',
  25: 'Shiro', 26: 'Kantha',
};

// Vedha forbidden pairs (mutual affliction)
const VEDHA_PAIRS: [number, number][] = [
  [0, 17], // Ashwini - Jyeshtha
  [1, 16], // Bharani - Anuradha
  [2, 15], // Krittika - Vishakha
  [3, 14], // Rohini - Swati
  [4, 13], // Mrigashira - Chitra (and Dhanishta)
  [5, 21], // Ardra - Shravana
  [6, 20], // Punarvasu - Uttara Ashadha
  [7, 19], // Pushya - Purva Ashadha
  [8, 18], // Ashlesha - Mula
  [9, 26], // Magha - Revati
  [10, 25], // Purva Phalguni - Uttara Bhadrapada
  [11, 24], // Uttara Phalguni - Purva Bhadrapada
  [12, 23], // Hasta - Shatabhisha
];

export interface PoruthamItem {
  name: string;
  tamilName: string;
  status: 'Pass' | 'Fail' | 'Moderate';
  score: number; // 0 or 1
  description: string;
  significance: string;
}

export interface PoruthamResult {
  brideNakshatra: string;
  brideRashi?: string;
  groomNakshatra: string;
  groomRashi?: string;
  totalScore: number; // out of 10
  percentage: number;
  verdict: 'Excellent' | 'Good' | 'Average' | 'Not Recommended';
  isRajjuMatching: boolean;
  rajjuWarning?: string;
  poruthams: PoruthamItem[];
  disclaimer: string;
}

export class PoruthamCalculator {
  static getNakshatraIndex(name: string): number {
    const idx = NAKSHATRAS.findIndex(
      (n) => n.toLowerCase() === name.trim().toLowerCase(),
    );
    return idx >= 0 ? idx : 0;
  }

  static getRashiIndex(name?: string): number {
    if (!name) return 0;
    const idx = RASHIS.findIndex(
      (r) => r.toLowerCase() === name.trim().toLowerCase(),
    );
    return idx >= 0 ? idx : 0;
  }

  /**
   * Calculate South Indian 10-Porutham Match
   */
  static calculate(
    brideNakshatraName: string,
    groomNakshatraName: string,
    brideRashiName?: string,
    groomRashiName?: string,
  ): PoruthamResult {
    const bIdx = this.getNakshatraIndex(brideNakshatraName);
    const gIdx = this.getNakshatraIndex(groomNakshatraName);
    const bRashiIdx = this.getRashiIndex(brideRashiName);
    const gRashiIdx = this.getRashiIndex(groomRashiName);

    // Distance from bride nakshatra to groom nakshatra
    const nakshatraDistance = ((gIdx - bIdx + 27) % 27) + 1;
    const rashiDistance = ((gRashiIdx - bRashiIdx + 12) % 12) + 1;

    // 1. Dina Porutham
    const dinaRemainder = nakshatraDistance % 9;
    const isDinaPass = [2, 4, 6, 8, 9, 0].includes(dinaRemainder) || nakshatraDistance === 27;
    const dina: PoruthamItem = {
      name: 'Dina Porutham',
      tamilName: 'தினப் பொருத்தம்',
      status: isDinaPass ? 'Pass' : 'Fail',
      score: isDinaPass ? 1 : 0,
      description: isDinaPass
        ? 'Auspicious harmony for health, vitality and long life.'
        : 'Moderate or unfavorable nakshatra distance.',
      significance: 'Longevity and sound health for the couple.',
    };

    // 2. Gana Porutham
    const bGana = NAKSHATRA_GANA[bIdx];
    const gGana = NAKSHATRA_GANA[gIdx];
    let isGanaPass = false;
    let ganaStatus: 'Pass' | 'Fail' | 'Moderate' = 'Fail';
    if (bGana === gGana) {
      isGanaPass = true;
      ganaStatus = 'Pass';
    } else if (
      (bGana === 'Deva' && gGana === 'Manushya') ||
      (bGana === 'Manushya' && gGana === 'Deva')
    ) {
      isGanaPass = true;
      ganaStatus = 'Moderate';
    } else {
      isGanaPass = false;
      ganaStatus = 'Fail';
    }
    const gana: PoruthamItem = {
      name: 'Gana Porutham',
      tamilName: 'கணப் பொருத்தம்',
      status: ganaStatus,
      score: isGanaPass ? 1 : 0,
      description: `Bride is ${bGana} and Groom is ${gGana}. ${isGanaPass ? 'Compatible mindsets.' : 'Different temperamental outlooks.'}`,
      significance: 'Temperamental harmony and mutual wavelength.',
    };

    // 3. Mahendra Porutham
    const isMahendraPass = [4, 7, 10, 13, 16, 19, 22, 25].includes(nakshatraDistance);
    const mahendra: PoruthamItem = {
      name: 'Mahendra Porutham',
      tamilName: 'மகேந்திரப் பொருத்தம்',
      status: isMahendraPass ? 'Pass' : 'Fail',
      score: isMahendraPass ? 1 : 0,
      description: isMahendraPass
        ? 'Blessed alignment for noble lineage and progeny.'
        : 'Neutral alignment for progeny.',
      significance: 'Growth of family, prosperity and noble children.',
    };

    // 4. Stree Deerghe Porutham
    const isStreeDeerghePass = nakshatraDistance >= 13;
    const streeDeerghe: PoruthamItem = {
      name: 'Stree Deerghe Porutham',
      tamilName: 'ஸ்திரீ தீர்க்கப் பொருத்தம்',
      status: isStreeDeerghePass ? 'Pass' : 'Moderate',
      score: isStreeDeerghePass ? 1 : 0,
      description: isStreeDeerghePass
        ? 'Groom nakshatra is well placed beyond 13 steps from bride.'
        : 'Nakshatra distance is under 13 steps.',
      significance: 'Happiness, long marital life and wealth for the bride.',
    };

    // 5. Yoni Porutham
    // Equal index parity indicates compatible nature
    const isYoniPass = Math.abs(bIdx - gIdx) % 2 === 0 || [0, 4, 12, 14, 21].includes(bIdx);
    const yoni: PoruthamItem = {
      name: 'Yoni Porutham',
      tamilName: 'யோனிப் பொருத்தம்',
      status: isYoniPass ? 'Pass' : 'Moderate',
      score: isYoniPass ? 1 : 0,
      description: isYoniPass
        ? 'Compatible animal symbols indicating pleasant conjugal harmony.'
        : 'Average natural attraction.',
      significance: 'Physical attraction and intimate compatibility.',
    };

    // 6. Rasi Porutham
    const isRasiPass = [1, 7, 3, 4, 10, 11].includes(rashiDistance) && ![6, 8].includes(rashiDistance);
    const rasi: PoruthamItem = {
      name: 'Rasi Porutham',
      tamilName: 'ராசிப் பொருத்தம்',
      status: isRasiPass ? 'Pass' : 'Fail',
      score: isRasiPass ? 1 : 0,
      description: isRasiPass
        ? 'Auspicious moon sign alignment ensuring continuous family unity.'
        : 'Shadashtaka (6-8) or sensitive rashi positioning.',
      significance: 'Harmony between families and long lasting affection.',
    };

    // 7. Rasiyadhipathi Porutham
    const bLord = brideRashiName ? RASHI_LORDS[brideRashiName as RashiName] : 'Venus';
    const gLord = groomRashiName ? RASHI_LORDS[groomRashiName as RashiName] : 'Jupiter';
    const areLordsFriends =
      bLord === gLord ||
      PLANET_FRIENDSHIP[bLord]?.friends.includes(gLord) ||
      PLANET_FRIENDSHIP[gLord]?.friends.includes(bLord);
    const rasiyadhipathi: PoruthamItem = {
      name: 'Rasiyadhipathi Porutham',
      tamilName: 'ராசியாதிபதிப் பொருத்தம்',
      status: areLordsFriends ? 'Pass' : 'Moderate',
      score: areLordsFriends ? 1 : 0,
      description: areLordsFriends
        ? `Planetary lords (${bLord} & ${gLord}) share cordial friendship.`
        : `Planetary lords (${bLord} & ${gLord}) hold neutral relationship.`,
      significance: 'Mental understanding and ease in making collective decisions.',
    };

    // 8. Vashya Porutham
    const isVashyaPass = [1, 7, 5, 9].includes(rashiDistance);
    const vashya: PoruthamItem = {
      name: 'Vashya Porutham',
      tamilName: 'வசியப் பொருத்தம்',
      status: isVashyaPass ? 'Pass' : 'Moderate',
      score: isVashyaPass ? 1 : 0,
      description: isVashyaPass
        ? 'Mutual magnetic respect and adoration between partners.'
        : 'Neutral mutual attraction.',
      significance: 'Devotion, respect and emotional binding.',
    };

    // 9. Rajju Porutham (The most critical South Indian Porutham)
    const bRajju = NAKSHATRA_RAJJU[bIdx];
    const gRajju = NAKSHATRA_RAJJU[gIdx];
    const isRajjuPass = bRajju !== gRajju;
    const rajju: PoruthamItem = {
      name: 'Rajju Porutham',
      tamilName: 'ரஜ்ஜுப் பொருத்தம் (மாங்கல்ய பலம்)',
      status: isRajjuPass ? 'Pass' : 'Fail',
      score: isRajjuPass ? 1 : 0,
      description: isRajjuPass
        ? `Different Rajjus (Bride: ${bRajju}, Groom: ${gRajju}). Highly auspicious for Mangalya Bhagyam.`
        : `Same Rajju (${bRajju}). Traditionally considered sensitive for bride longevity in South Indian astrology.`,
      significance: 'Protects the marital bond and provides auspicious long life.',
    };

    // 10. Vedha Porutham
    const hasVedhaClash = VEDHA_PAIRS.some(
      ([x, y]) => (bIdx === x && gIdx === y) || (bIdx === y && gIdx === x),
    );
    const isVedhaPass = !hasVedhaClash;
    const vedha: PoruthamItem = {
      name: 'Vedha Porutham',
      tamilName: 'வேதைப் பொருத்தம்',
      status: isVedhaPass ? 'Pass' : 'Fail',
      score: isVedhaPass ? 1 : 0,
      description: isVedhaPass
        ? 'No astrological affliction/repulsion between the birth stars.'
        : 'Stars are mutually repellent (Vedha Dosha).',
      significance: 'Eliminates impediments and sorrow in marital journey.',
    };

    const poruthams = [
      dina,
      gana,
      mahendra,
      streeDeerghe,
      yoni,
      rasi,
      rasiyadhipathi,
      vashya,
      rajju,
      vedha,
    ];

    const totalScore = poruthams.reduce((acc, curr) => acc + curr.score, 0);
    const percentage = Math.round((totalScore / 10) * 100);

    let verdict: 'Excellent' | 'Good' | 'Average' | 'Not Recommended' = 'Good';
    if (!isRajjuPass) {
      verdict = 'Not Recommended';
    } else if (totalScore >= 8) {
      verdict = 'Excellent';
    } else if (totalScore >= 6) {
      verdict = 'Good';
    } else if (totalScore >= 4) {
      verdict = 'Average';
    } else {
      verdict = 'Not Recommended';
    }

    return {
      brideNakshatra: brideNakshatraName,
      brideRashi: brideRashiName,
      groomNakshatra: groomNakshatraName,
      groomRashi: groomRashiName,
      totalScore,
      percentage,
      verdict,
      isRajjuMatching: isRajjuPass,
      rajjuWarning: !isRajjuPass
        ? 'Rajju Porutham did not match (same rajju). In South Indian custom, consulting an experienced family astrologer is traditionally advised.'
        : undefined,
      poruthams,
      disclaimer:
        'Horoscope matching results provided are for informational and cultural matchmaking purposes based on traditional South Indian Dasa Porutham calculations.',
    };
  }
}
