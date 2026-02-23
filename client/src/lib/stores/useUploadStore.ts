'use client';

import { create } from 'zustand';

interface UploadFile {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'error';
  error?: string;
}

interface UploadStore {
  files: UploadFile[];
  addFiles: (files: File[]) => void;
  updateFile: (index: number, update: Partial<UploadFile>) => void;
  removeFile: (index: number) => void;
  clearFiles: () => void;
}

export const useUploadStore = create<UploadStore>((set) => ({
  files: [],
  addFiles: (files) =>
    set((state) => ({
      files: [
        ...state.files,
        ...files.map((file) => ({ file, progress: 0, status: 'pending' as const })),
      ],
    })),
  updateFile: (index, update) =>
    set((state) => ({
      files: state.files.map((f, i) => (i === index ? { ...f, ...update } : f)),
    })),
  removeFile: (index) =>
    set((state) => ({
      files: state.files.filter((_, i) => i !== index),
    })),
  clearFiles: () => set({ files: [] }),
}));
