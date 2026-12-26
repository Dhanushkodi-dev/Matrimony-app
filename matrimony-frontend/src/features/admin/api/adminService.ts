import { apiClient } from '@/services/apiClient';
import { API_ENDPOINTS } from '@/constants/endpoints';
import type { AdminStats, AdminUserItem } from '../types';

export const adminService = {
  getStats: async (): Promise<AdminStats> => {
    return apiClient.get(API_ENDPOINTS.ADMIN.STATS);
  },

  getUsers: async (params?: Record<string, any>): Promise<{ users: AdminUserItem[]; total: number }> => {
    return apiClient.get(API_ENDPOINTS.ADMIN.USERS, { params });
  },

  getUserDetails: async (id: string): Promise<any> => {
    return apiClient.get(API_ENDPOINTS.ADMIN.USER_DETAILS(id));
  },

  updateUserStatus: async (
    id: string,
    payload: { isBlocked?: boolean; isActive?: boolean; reason?: string }
  ): Promise<any> => {
    return apiClient.patch(API_ENDPOINTS.ADMIN.USER_STATUS(id), payload);
  },

  getPendingProfiles: async (page = 1): Promise<{ profiles: any[]; total: number }> => {
    return apiClient.get(API_ENDPOINTS.ADMIN.PENDING_PROFILES, { params: { page } });
  },

  reviewProfile: async (
    id: string,
    action: 'approve' | 'reject' | 'request_changes',
    notes?: string
  ): Promise<any> => {
    return apiClient.patch(API_ENDPOINTS.ADMIN.REVIEW_PROFILE(id), { action, notes });
  },

  getReports: async (status?: string, page = 1): Promise<{ reports: any[]; total: number }> => {
    return apiClient.get(API_ENDPOINTS.ADMIN.REPORTS, { params: { status, page } });
  },

  resolveReport: async (id: string, payload: Record<string, any>): Promise<any> => {
    return apiClient.patch(API_ENDPOINTS.ADMIN.RESOLVE_REPORT(id), payload);
  },

  getAuditLogs: async (page = 1): Promise<{ logs: any[]; total: number }> => {
    return apiClient.get(API_ENDPOINTS.ADMIN.AUDIT_LOGS, { params: { page } });
  },
};

export default adminService;
