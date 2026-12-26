/**
 * Centralized API endpoints constants
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    SEND_OTP: '/auth/send-otp',
    VERIFY_OTP: '/auth/verify-otp',
    ME: '/auth/me',
  },
  PROFILES: {
    BASE: '/profiles',
    ME: '/profiles/me',
    COMPLETION_TIPS: '/profiles/completion-tips',
    BY_ID: (id: string) => `/profiles/${id}`,
  },
  SEARCH: {
    BASE: '/search',
    RECOMMENDED: '/search/recommended',
  },
  INTERESTS: {
    BASE: '/interests',
    SENT: '/interests/sent',
    RECEIVED: '/interests/received',
    STATUS: (targetUserId: string) => `/interests/status/${targetUserId}`,
    RESPOND: (id: string) => `/interests/${id}`,
  },
  SHORTLISTS: {
    BASE: '/shortlists',
    CHECK: (profileId: string) => `/shortlists/check/${profileId}`,
    BY_PROFILE_ID: (profileId: string) => `/shortlists/${profileId}`,
  },
  HOROSCOPE: {
    MASTER_DATA: '/horoscope/master-data',
    ME: '/horoscope/me',
    MATCH: (targetProfileId: string) => `/horoscope/match/${targetProfileId}`,
    CALCULATE: '/horoscope/calculate',
  },
  MESSAGES: {
    START: (targetUserId: string) => `/messages/start/${targetUserId}`,
    CONVERSATIONS: '/messages/conversations',
    BY_MATCH_ID: (matchId: string) => `/messages/${matchId}`,
    READ: (matchId: string) => `/messages/${matchId}/read`,
  },
  NOTIFICATIONS: {
    BASE: '/notifications',
    UNREAD_COUNT: '/notifications/unread-count',
    READ: (id: string) => `/notifications/${id}/read`,
    READ_ALL: '/notifications/read-all',
  },
  ADMIN: {
    STATS: '/admin/stats',
    USERS: '/admin/users',
    USER_DETAILS: (id: string) => `/admin/users/${id}`,
    USER_STATUS: (id: string) => `/admin/users/${id}/status`,
    PENDING_PROFILES: '/admin/profiles/pending',
    REVIEW_PROFILE: (id: string) => `/admin/profiles/${id}/review`,
    REPORTS: '/admin/reports',
    RESOLVE_REPORT: (id: string) => `/admin/reports/${id}`,
    AUDIT_LOGS: '/admin/audit-logs',
  },
  REPORTS: {
    BASE: '/reports',
  },
  DASHBOARD: {
    SUMMARY: '/dashboard/summary',
  },
} as const;

export default API_ENDPOINTS;
