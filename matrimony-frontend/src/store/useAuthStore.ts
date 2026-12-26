import { create } from 'zustand';
import type { User } from '../types';
import { secureStorage } from '../utils/secureStorage';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (partial: Partial<User>) => void;
}

const initialToken = localStorage.getItem('token') || null;

// Retrieve and decrypt persisted profile data from localStorage
const getInitialUser = (): User | null => {
  if (!initialToken) return null;
  const decryptedUser = secureStorage.getItem<User>('auth_user');
  if (decryptedUser) return decryptedUser;

  // Fallback demo user if token exists but no profile was encrypted yet
  return {
    id: 'user-default',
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
  };
};

export const useAuthStore = create<AuthState>((set) => ({
  user: getInitialUser(),
  token: initialToken,
  isAuthenticated: Boolean(initialToken),

  login: (user, token) => {
    localStorage.setItem('token', token);
    // Persist profile data in localStorage with encryption
    secureStorage.setItem('auth_user', user);
    set({ user, token, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('token');
    // Clear encrypted profile data
    secureStorage.removeItem('auth_user');
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateUser: (partial) =>
    set((state) => {
      if (!state.user) return { user: null };
      const updatedUser = { ...state.user, ...partial };
      // Keep encrypted profile data in sync with updates
      secureStorage.setItem('auth_user', updatedUser);
      return { user: updatedUser };
    }),
}));

export default useAuthStore;
