import { useEffect } from 'react';
import { useAuthStore } from '../store/auth.store';

export function useAuth() {
  const { isAuthenticated, user, login, register, logout, loadUser } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token && isAuthenticated && !user) {
      loadUser();
    }
  }, [isAuthenticated, user, loadUser]);

  return { isAuthenticated, user, login, register, logout };
}
