import { create } from 'zustand';
import type { Conversion } from '@convvert/shared';

interface FilePreview {
  records: Record<string, unknown>[];
  format: string;
  totalRecords: number;
  fields: string[];
}

interface ConversionState {
  filePreview: FilePreview | null;
  selectedFile: File | null;
  selectedTemplateId: string | null;
  outputFormat: string;
  currentConversion: Conversion | null;
  setFilePreview: (preview: FilePreview | null) => void;
  setSelectedFile: (file: File | null) => void;
  setSelectedTemplateId: (id: string | null) => void;
  setOutputFormat: (format: string) => void;
  setCurrentConversion: (conversion: Conversion | null) => void;
  reset: () => void;
}

export const useConversionStore = create<ConversionState>((set) => ({
  filePreview: null,
  selectedFile: null,
  selectedTemplateId: null,
  outputFormat: 'json',
  currentConversion: null,

  setFilePreview: (preview) => set({ filePreview: preview }),
  setSelectedFile: (file) => set({ selectedFile: file }),
  setSelectedTemplateId: (id) => set({ selectedTemplateId: id }),
  setOutputFormat: (format) => set({ outputFormat: format }),
  setCurrentConversion: (conversion) => set({ currentConversion: conversion }),
  reset: () =>
    set({
      filePreview: null,
      selectedFile: null,
      selectedTemplateId: null,
      outputFormat: 'json',
      currentConversion: null,
    }),
}));
