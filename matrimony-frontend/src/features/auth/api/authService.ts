import { apiClient } from '@/services/apiClient';
import { API_ENDPOINTS } from '@/constants/endpoints';
import type { LoginPayload, RegisterPayload, VerifyOtpPayload, AuthResponse } from '../types';

export const authService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const data = await apiClient.post<AuthResponse>(API_ENDPOINTS.AUTH.LOGIN, payload);
    if (data.accessToken) {
      localStorage.setItem('token', data.accessToken);
    }
    return data;
  },

  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const data = await apiClient.post<AuthResponse>(API_ENDPOINTS.AUTH.REGISTER, payload);
    if (data.accessToken) {
      localStorage.setItem('token', data.accessToken);
    }
    return data;
  },

  sendOtp: async (phone: string): Promise<{ success: boolean; message: string; otp?: string }> => {
    return apiClient.post(API_ENDPOINTS.AUTH.SEND_OTP, { phone });
  },

  verifyOtp: async (payload: VerifyOtpPayload): Promise<AuthResponse> => {
    const data = await apiClient.post<AuthResponse>(API_ENDPOINTS.AUTH.VERIFY_OTP, payload);
    if (data.accessToken) {
      localStorage.setItem('token', data.accessToken);
    }
    return data;
  },

  getMe: async (): Promise<any> => {
    return apiClient.get(API_ENDPOINTS.AUTH.ME);
  },

  logout: (): void => {
    localStorage.removeItem('token');
  },
};

export default authService;
