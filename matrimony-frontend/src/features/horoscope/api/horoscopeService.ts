import { apiClient } from '@/services/apiClient';
import { API_ENDPOINTS } from '@/constants/endpoints';
import type { PoruthamResult, HoroscopeMatchPayload } from '../types';

export const horoscopeService = {
  getMasterData: async (): Promise<{ nakshatras: string[]; rashis: string[] }> => {
    return apiClient.get(API_ENDPOINTS.HOROSCOPE.MASTER_DATA);
  },

  getMyHoroscope: async (): Promise<any> => {
    return apiClient.get(API_ENDPOINTS.HOROSCOPE.ME);
  },

  updateMyHoroscope: async (payload: Record<string, any>): Promise<any> => {
    return apiClient.post(API_ENDPOINTS.HOROSCOPE.ME, payload);
  },

  matchWithProfile: async (targetProfileId: string): Promise<PoruthamResult> => {
    return apiClient.post(API_ENDPOINTS.HOROSCOPE.MATCH(targetProfileId));
  },

  calculateCustomMatch: async (payload: HoroscopeMatchPayload): Promise<PoruthamResult> => {
    return apiClient.post(API_ENDPOINTS.HOROSCOPE.CALCULATE, payload);
  },
};

export default horoscopeService;
