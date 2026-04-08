import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, UserProfile } from '../api/auth';

interface AuthState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    tenantName: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      accessToken: null,

      login: async (email, password) => {
        const tokens = await authApi.login({ email, password });
        localStorage.setItem('access_token', tokens.accessToken);
        set({ isAuthenticated: true, accessToken: tokens.accessToken });
        await get().loadUser();
      },

      register: async (data) => {
        const tokens = await authApi.register(data);
        localStorage.setItem('access_token', tokens.accessToken);
        set({ isAuthenticated: true, accessToken: tokens.accessToken });
        await get().loadUser();
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch {
          // ignore
        }
        localStorage.removeItem('access_token');
        set({ isAuthenticated: false, user: null, accessToken: null });
      },

      loadUser: async () => {
        try {
          const user = await authApi.getMe();
          set({ user });
        } catch {
          set({ isAuthenticated: false, user: null, accessToken: null });
          localStorage.removeItem('access_token');
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        accessToken: state.accessToken,
      }),
    },
  ),
);
