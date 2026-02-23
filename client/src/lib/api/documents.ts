import { apiClient, API_URL } from './client';
import type { Document } from '@/types/document';

export async function uploadDocuments(files: File[]): Promise<{ documents: Document[] }> {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));

  const token = localStorage.getItem('accessToken');
  const res = await fetch(`${API_URL}/api/documents`, {
    method: 'POST',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Upload failed' }));
    throw new Error(error.error || 'Upload failed');
  }

  return res.json();
}

export async function listDocuments(): Promise<{ documents: Document[] }> {
  return apiClient('/api/documents');
}

export async function getDocument(id: string): Promise<Document> {
  return apiClient(`/api/documents/${id}`);
}

export async function deleteDocument(id: string): Promise<void> {
  return apiClient(`/api/documents/${id}`, { method: 'DELETE' });
}
