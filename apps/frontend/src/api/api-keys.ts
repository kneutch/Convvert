import apiClient from './client';
import type { ApiKey } from '@convvert/shared';

export const apiKeysApi = {
  getAll: () => apiClient.get<ApiKey[]>('/api-keys').then((r) => r.data),
  create: (data: { name: string; expiresAt?: string }) =>
    apiClient.post<ApiKey & { key: string }>('/api-keys', data).then((r) => r.data),
  revoke: (id: string) => apiClient.patch(`/api-keys/${id}/revoke`).then((r) => r.data),
  remove: (id: string) => apiClient.delete(`/api-keys/${id}`),
};
