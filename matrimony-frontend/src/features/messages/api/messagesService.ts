import { apiClient } from '@/services/apiClient';
import { API_ENDPOINTS } from '@/constants/endpoints';
import type { Conversation, MessageItem } from '../types';

export const messagesService = {
  startConversation: async (targetUserId: string): Promise<{ conversation: Conversation }> => {
    return apiClient.post(API_ENDPOINTS.MESSAGES.START(targetUserId));
  },

  getConversations: async (): Promise<{ conversations: Conversation[] }> => {
    return apiClient.get(API_ENDPOINTS.MESSAGES.CONVERSATIONS);
  },

  getMessages: async (matchId: string, limit = 100): Promise<{ messages: MessageItem[] }> => {
    return apiClient.get(API_ENDPOINTS.MESSAGES.BY_MATCH_ID(matchId), { params: { limit } });
  },

  sendMessage: async (matchId: string, content: string): Promise<{ message: MessageItem }> => {
    return apiClient.post(API_ENDPOINTS.MESSAGES.BY_MATCH_ID(matchId), { content });
  },

  markAsRead: async (matchId: string): Promise<any> => {
    return apiClient.patch(API_ENDPOINTS.MESSAGES.READ(matchId));
  },
};

export default messagesService;
