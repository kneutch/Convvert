import apiClient from './client';
import type { User, Role } from '@convvert/shared';

export const usersApi = {
  getAll: () => apiClient.get<User[]>('/users').then((r) => r.data),
  getById: (id: string) => apiClient.get<User>(`/users/${id}`).then((r) => r.data),
  invite: (data: { email: string; firstName: string; lastName: string; role: Role }) =>
    apiClient.post('/users/invite', data).then((r) => r.data),
  update: (id: string, data: { firstName?: string; lastName?: string; role?: Role; isActive?: boolean }) =>
    apiClient.patch(`/users/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete(`/users/${id}`),
};
