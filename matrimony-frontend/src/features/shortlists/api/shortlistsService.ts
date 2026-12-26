import { apiClient } from '@/services/apiClient';
import { API_ENDPOINTS } from '@/constants/endpoints';
import type { ShortlistsResponse } from '../types';

export const shortlistsService = {
  getMyShortlists: async (page = 1): Promise<ShortlistsResponse> => {
    return apiClient.get<ShortlistsResponse>(API_ENDPOINTS.SHORTLISTS.BASE, {
      params: { page },
    });
  },

  checkStatus: async (profileId: string): Promise<{ isShortlisted: boolean }> => {
    return apiClient.get(API_ENDPOINTS.SHORTLISTS.CHECK(profileId));
  },

  addToShortlist: async (profileId: string, notes?: string): Promise<any> => {
    return apiClient.post(API_ENDPOINTS.SHORTLISTS.BY_PROFILE_ID(profileId), { notes });
  },

  removeFromShortlist: async (profileId: string): Promise<any> => {
    return apiClient.delete(API_ENDPOINTS.SHORTLISTS.BY_PROFILE_ID(profileId));
  },
};

export default shortlistsService;
