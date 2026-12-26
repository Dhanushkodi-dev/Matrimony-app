export interface DashboardKPIs {
  profileViews: number;
  profileViewsChange: string;
  interestsReceived: number;
  pendingInterests: number;
  interestsSent: number;
  shortlistedCount: number;
  unreadMessages: number;
  unreadNotifications: number;
  matchCompatibility: number;
}

export interface WeeklyActivityPoint {
  day: string;
  views: number;
  interests: number;
}

export interface RecentDashboardMatch {
  id: string;
  fullName: string;
  age: number;
  city: string;
  caste?: string;
  occupation?: string;
  photos: string[];
  compatibility: number;
}

export interface DashboardSummary {
  userProfile?: {
    id?: string;
    fullName?: string;
    gender?: string;
    city?: string;
    photoUrl?: string;
    completeness: {
      percentage: number;
      tips: string[];
    };
  };
  kpis: DashboardKPIs;
  weeklyActivity: WeeklyActivityPoint[];
  recentMatches: RecentDashboardMatch[];
}
