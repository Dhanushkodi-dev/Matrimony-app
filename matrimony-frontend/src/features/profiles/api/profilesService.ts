import { apiClient } from '@/services/apiClient';
import { API_ENDPOINTS } from '@/constants/endpoints';
import type { BackendProfile, ProfileCompletionResponse } from '../types';

export const profilesService = {
  getCompletionTips: async (): Promise<ProfileCompletionResponse> => {
    return apiClient.get<ProfileCompletionResponse>(API_ENDPOINTS.PROFILES.COMPLETION_TIPS);
  },

  getMyProfile: async (): Promise<{ profile: BackendProfile }> => {
    return apiClient.get<{ profile: BackendProfile }>(API_ENDPOINTS.PROFILES.ME);
  },

  saveMyProfile: async (profileData: Record<string, any>): Promise<{ success: boolean; profile: BackendProfile }> => {
    return apiClient.post(API_ENDPOINTS.PROFILES.BASE, profileData);
  },

  getById: async (id: string): Promise<{ profile: BackendProfile; isShortlisted?: boolean; interestStatus?: string }> => {
    return apiClient.get(API_ENDPOINTS.PROFILES.BY_ID(id));
  },

  search: async (params?: Record<string, any>): Promise<{ profiles: BackendProfile[]; total: number }> => {
    return apiClient.get(API_ENDPOINTS.SEARCH.BASE, { params });
  },
};

export default profilesService;
