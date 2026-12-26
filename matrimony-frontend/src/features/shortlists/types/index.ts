import type { BackendProfile } from '@/types';

export interface ShortlistItem {
  _id: string;
  user: string;
  profile: BackendProfile;
  notes?: string;
  createdAt: string;
}

export interface ShortlistsResponse {
  shortlists: ShortlistItem[];
  total: number;
}
