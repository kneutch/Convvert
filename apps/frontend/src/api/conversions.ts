import apiClient from './client';
import type { Conversion } from '@convvert/shared';

export const conversionsApi = {
  getAll: () => apiClient.get<Conversion[]>('/conversions').then((r) => r.data),
  getById: (id: string) => apiClient.get<Conversion>(`/conversions/${id}`).then((r) => r.data),
  create: (mappingTemplateId: string, outputFormat: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('mappingTemplateId', mappingTemplateId);
    formData.append('outputFormat', outputFormat);
    return apiClient
      .post<Conversion>('/conversions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  download: (id: string) =>
    apiClient
      .get(`/conversions/${id}/download`, { responseType: 'blob' })
      .then((r) => r.data as Blob),
};
