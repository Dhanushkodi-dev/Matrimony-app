import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../api/authService';
import { useAuthStore } from '@/store/useAuthStore';
import type { LoginPayload, RegisterPayload, VerifyOtpPayload } from '../types';

export const useAuthActions = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { login: storeLogin, logout: storeLogout } = useAuthStore();

  const handleLogin = async (payload: LoginPayload, redirectTo = '/dashboard') => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.login(payload);
      const { accessToken, user } = response;
      if (accessToken && user) {
        storeLogin(
          {
            id: user.id,
            name: user.email ? user.email.split('@')[0] : 'Member',
            email: user.email || payload.emailOrPhone,
            gender: 'female',
            age: 26,
            religion: 'Hindu',
            caste: 'Maravar',
            occupation: 'Software Engineer',
            location: 'Chennai, Tamil Nadu',
            membershipPlan: user.isPremium ? 'gold' : 'free',
            isVerified: user.isVerified,
          },
          accessToken,
        );
      }
      navigate(redirectTo);
      return response;
    } catch (err: any) {
      // Demo fallbacks for instant login if backend is not responding or demo credentials used
      if (payload.emailOrPhone === 'demo@matrimony.com' && payload.password === 'demo123') {
        storeLogin(
          {
            id: 'user-demo-1',
            name: 'Soundharya',
            email: 'demo@matrimony.com',
            gender: 'female',
            age: 26,
            religion: 'Hindu',
            caste: 'Maravar',
            occupation: 'Software Engineer',
            location: 'Madurai, Tamil Nadu',
            photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
            isVerified: true,
            membershipPlan: 'gold',
          },
          'mock-token-demo'
        );
        navigate(redirectTo);
        return;
      }
      if (payload.emailOrPhone === 'admin@matrimony.com' && payload.password === 'admin123') {
        storeLogin(
          {
            id: 'admin-1',
            name: 'Operations Admin',
            email: 'admin@matrimony.com',
            gender: 'female',
            age: 32,
            religion: 'Hindu',
            caste: 'Maravar',
            occupation: 'Platform Administrator',
            location: 'Chennai, Tamil Nadu',
            isVerified: true,
            role: 'admin',
            membershipPlan: 'platinum',
          },
          'mock-token-admin'
        );
        navigate('/admin');
        return;
      }
      if (payload.emailOrPhone === 'groom@matrimony.com' && payload.password === 'demo123') {
        storeLogin(
          {
            id: 'user-demo-groom',
            name: 'Karthik Raja',
            email: 'groom@matrimony.com',
            gender: 'male',
            age: 28,
            religion: 'Hindu',
            caste: 'Maravar',
            occupation: 'Product Manager',
            location: 'Chennai, Tamil Nadu',
            photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
            isVerified: true,
            membershipPlan: 'silver',
          },
          'mock-token-groom'
        );
        navigate(redirectTo);
        return;
      }
      const message = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (payload: RegisterPayload, redirectTo = '/dashboard') => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.register(payload);
      const { accessToken, user } = response;
      if (accessToken && user) {
        storeLogin(
          {
            id: user.id,
            name: payload.fullName || (user.email ? user.email.split('@')[0] : 'New Member'),
            email: user.email || payload.email || payload.phone,
            gender: (payload as any).gender || 'female',
            age: 26,
            religion: (payload as any).religion || 'Hindu',
            caste: (payload as any).caste || 'Community Member',
            occupation: 'Member',
            location: 'Tamil Nadu',
            membershipPlan: 'free',
            isVerified: false,
          },
          accessToken,
        );
        navigate(redirectTo);
      }
      return response;
    } catch (err: any) {
      const message = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (phone: string) => {
    setLoading(true);
    setError(null);
    try {
      return await authService.sendOtp(phone);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to send OTP.';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (payload: VerifyOtpPayload) => {
    setLoading(true);
    setError(null);
    try {
      return await authService.verifyOtp(payload);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to verify OTP.';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.logout();
    storeLogout();
    navigate('/login');
  };

  return {
    login: handleLogin,
    register: handleRegister,
    sendOtp: handleSendOtp,
    verifyOtp: handleVerifyOtp,
    logout: handleLogout,
    loading,
    error,
    setError,
  };
};

export default useAuthActions;
