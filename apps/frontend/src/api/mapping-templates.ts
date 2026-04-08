import apiClient from './client';
import type { MappingTemplate } from '@convvert/shared';

export const mappingTemplatesApi = {
  getAll: () => apiClient.get<MappingTemplate[]>('/mapping-templates').then((r) => r.data),
  getById: (id: string) =>
    apiClient.get<MappingTemplate>(`/mapping-templates/${id}`).then((r) => r.data),
  create: (data: unknown) =>
    apiClient.post<MappingTemplate>('/mapping-templates', data).then((r) => r.data),
  update: (id: string, data: unknown) =>
    apiClient.patch<MappingTemplate>(`/mapping-templates/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete(`/mapping-templates/${id}`),
};
