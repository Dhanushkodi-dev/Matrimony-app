export interface PoruthamItem {
  name: string;
  tamilName: string;
  status: 'Pass' | 'Fail' | 'Moderate';
  score: number;
  description: string;
  significance: string;
}

export interface PoruthamResult {
  brideNakshatra: string;
  brideRashi?: string;
  groomNakshatra: string;
  groomRashi?: string;
  totalScore: number;
  percentage: number;
  verdict: string;
  isRajjuMatching: boolean;
  rajjuWarning?: string;
  poruthams: PoruthamItem[];
  disclaimer: string;
}

export interface HoroscopeMatchPayload {
  brideNakshatra: string;
  groomNakshatra: string;
  brideRashi?: string;
  groomRashi?: string;
}
