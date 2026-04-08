import apiClient from './client';

export interface TenantStats {
  conversions: number;
  documentTypes: number;
  users: number;
  recentConversions: unknown[];
}

export const tenantsApi = {
  getCurrent: () => apiClient.get('/tenants/current').then((r) => r.data),
  getStats: () => apiClient.get<TenantStats>('/tenants/stats').then((r) => r.data),
  update: (data: { name?: string }) =>
    apiClient.patch('/tenants/current', data).then((r) => r.data),
};
