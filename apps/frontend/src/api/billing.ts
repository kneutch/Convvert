import apiClient from './client';

export interface Plan {
  id: string;
  name: string;
  price: number | null;
  features: string[];
  limits: { conversions: number; documentTypes: number; users: number };
}

export const billingApi = {
  getSubscription: () => apiClient.get('/billing/subscription').then((r) => r.data),
  getPlans: () => apiClient.get<Plan[]>('/billing/plans').then((r) => r.data),
};
