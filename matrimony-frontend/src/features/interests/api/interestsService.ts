import { apiClient } from '@/services/apiClient';
import { API_ENDPOINTS } from '@/constants/endpoints';
import type { InterestAction, InterestsListResponse } from '../types';

export const interestsService = {
  sendInterest: async (toUserId: string, message?: string): Promise<any> => {
    return apiClient.post(API_ENDPOINTS.INTERESTS.BASE, { toUserId, message });
  },

  getSent: async (status?: string, page = 1): Promise<InterestsListResponse> => {
    return apiClient.get<InterestsListResponse>(API_ENDPOINTS.INTERESTS.SENT, {
      params: { status, page },
    });
  },

  getReceived: async (status?: string, page = 1): Promise<InterestsListResponse> => {
    return apiClient.get<InterestsListResponse>(API_ENDPOINTS.INTERESTS.RECEIVED, {
      params: { status, page },
    });
  },

  getStatusBetween: async (targetUserId: string): Promise<any> => {
    return apiClient.get(API_ENDPOINTS.INTERESTS.STATUS(targetUserId));
  },

  respond: async (id: string, action: InterestAction): Promise<any> => {
    return apiClient.patch(API_ENDPOINTS.INTERESTS.RESPOND(id), { action });
  },
};

export default interestsService;
