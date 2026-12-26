import { apiClient } from '@/services/apiClient';
import { API_ENDPOINTS } from '@/constants/endpoints';
import type { SearchProfilesResponse } from '../types';

export const searchService = {
  search: async (params?: Record<string, any>): Promise<SearchProfilesResponse> => {
    return apiClient.get<SearchProfilesResponse>(API_ENDPOINTS.SEARCH.BASE, { params });
  },

  getRecommended: async (limit = 8): Promise<{ profiles: any[] }> => {
    return apiClient.get<{ profiles: any[] }>(API_ENDPOINTS.SEARCH.RECOMMENDED, { params: { limit } });
  },
};

export default searchService;
