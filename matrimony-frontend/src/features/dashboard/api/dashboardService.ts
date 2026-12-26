import { apiClient } from '@/services/apiClient';
import { API_ENDPOINTS } from '@/constants/endpoints';
import type { DashboardSummary } from '../types';

export const dashboardService = {
  /**
   * Fetches the complete aggregated dashboard summary from the backend
   */
  getSummary: async (): Promise<DashboardSummary> => {
    return apiClient.get<DashboardSummary>(API_ENDPOINTS.DASHBOARD.SUMMARY);
  },
};

export default dashboardService;
