import type { BackendProfile } from '@/types';

export interface AdminStats {
  users?: {
    total: number;
    active: number;
    blocked: number;
    premium: number;
  };
  profiles?: {
    total: number;
    pendingApproval: number;
    completed: number;
  };
  interests?: {
    total: number;
    accepted: number;
  };
  reports?: {
    pending: number;
  };
}

export interface AdminUserItem {
  _id: string;
  phone?: string;
  email?: string;
  role: string;
  isActive: boolean;
  isBlocked: boolean;
  isVerified: boolean;
  isPremium: boolean;
  createdAt: string;
}
