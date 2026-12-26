import { useAuthStore } from '../store/useAuthStore';
import { useAuthActions } from '@/features/auth/hooks/useAuthActions';

export const useAuth = () => {
  const { user, token, isAuthenticated, login, logout, updateUser } = useAuthStore();
  const authActions = useAuthActions();

  return {
    user,
    token,
    isAuthenticated,
    login,
    logout,
    updateUser,
    ...authActions,
  };
};

export default useAuth;
