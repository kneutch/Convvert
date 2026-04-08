import apiClient from './client';
import type { DocumentType } from '@convvert/shared';

export const documentTypesApi = {
  getAll: () => apiClient.get<DocumentType[]>('/document-types').then((r) => r.data),
  getById: (id: string) => apiClient.get<DocumentType>(`/document-types/${id}`).then((r) => r.data),
  create: (data: { name: string; description?: string }) =>
    apiClient.post<DocumentType>('/document-types', data).then((r) => r.data),
  update: (id: string, data: { name?: string; description?: string }) =>
    apiClient.patch<DocumentType>(`/document-types/${id}`, data).then((r) => r.data),
  remove: (id: string) => apiClient.delete(`/document-types/${id}`),
  getFields: (id: string) =>
    apiClient.get(`/document-types/${id}/fields`).then((r) => r.data),
  upsertFields: (id: string, fields: unknown[]) =>
    apiClient.put(`/document-types/${id}/fields`, { fields }).then((r) => r.data),
};
