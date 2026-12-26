/**
 * Centralized API entry point
 * Delegates to ApiClient singleton and Feature-Module Services
 */
import { apiClient, ApiClient } from './apiClient';
import { authService } from '@/features/auth/api/authService';
import { profilesService } from '@/features/profiles/api/profilesService';
import { searchService } from '@/features/search/api/searchService';
import { interestsService } from '@/features/interests/api/interestsService';
import { shortlistsService } from '@/features/shortlists/api/shortlistsService';
import { horoscopeService } from '@/features/horoscope/api/horoscopeService';
import { messagesService } from '@/features/messages/api/messagesService';
import { adminService } from '@/features/admin/api/adminService';
import { API_ENDPOINTS } from '@/constants/endpoints';

export { apiClient, ApiClient };

// Authentication API
export const authApi = authService;

// Profiles API
export const profilesApi = profilesService;

// Search & Recommendations API
export const searchApi = searchService;

// Interests API
export const interestsApi = interestsService;

// Shortlists API
export const shortlistsApi = shortlistsService;

// Horoscope & South Indian Porutham API
export const horoscopeApi = horoscopeService;

// Messaging API
export const messagesApi = messagesService;

// Admin API
export const adminApi = adminService;

// Notifications API
export const notificationsApi = {
  getNotifications: async (page = 1) => {
    return apiClient.get(API_ENDPOINTS.NOTIFICATIONS.BASE, { params: { page } });
  },

  getUnreadCount: async () => {
    return apiClient.get(API_ENDPOINTS.NOTIFICATIONS.UNREAD_COUNT);
  },

  markAsRead: async (id: string) => {
    return apiClient.patch(API_ENDPOINTS.NOTIFICATIONS.READ(id));
  },

  markAllAsRead: async () => {
    return apiClient.patch(API_ENDPOINTS.NOTIFICATIONS.READ_ALL);
  },
};

// Reports API
export const reportsApi = {
  submitReport: async (payload: {
    reportedUserId: string;
    reason: string;
    details: string;
  }) => {
    return apiClient.post(API_ENDPOINTS.REPORTS.BASE, payload);
  },
};

export default apiClient;
