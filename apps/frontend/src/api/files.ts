import apiClient from './client';

export interface FilePreview {
  records: Record<string, unknown>[];
  format: string;
  totalRecords: number;
  fields: string[];
}

export const filesApi = {
  preview: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient
      .post<FilePreview>('/files/preview', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
};
