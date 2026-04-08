import apiClient from './client';
import type { AuthTokens } from '@convvert/shared';

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  tenantName: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  tenantId: string;
  tenant: { id: string; name: string; slug: string; plan: string };
}

export const authApi = {
  register: (payload: RegisterPayload) =>
    apiClient.post<AuthTokens>('/auth/register', payload).then((r) => r.data),

  login: (payload: LoginPayload) =>
    apiClient.post<AuthTokens>('/auth/login', payload).then((r) => r.data),

  logout: () => apiClient.post('/auth/logout'),

  getMe: () => apiClient.get<UserProfile>('/auth/me').then((r) => r.data),

  refresh: () => apiClient.post<AuthTokens>('/auth/refresh').then((r) => r.data),
};
