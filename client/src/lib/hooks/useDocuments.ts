'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { listDocuments, getDocument, deleteDocument, uploadDocuments } from '@/lib/api/documents';

export function useDocuments() {
  return useQuery({
    queryKey: ['documents'],
    queryFn: listDocuments,
    refetchInterval: (query) => {
      // Poll while any document is processing
      const docs = query.state.data?.documents;
      if (docs?.some((d) => d.status === 'pending' || d.status === 'processing')) {
        return 3000;
      }
      return false;
    },
  });
}

export function useDocument(id: string) {
  return useQuery({
    queryKey: ['documents', id],
    queryFn: () => getDocument(id),
    enabled: !!id,
    refetchInterval: (query) => {
      const doc = query.state.data;
      if (doc?.status === 'pending' || doc?.status === 'processing') {
        return 2000;
      }
      return false;
    },
  });
}

export function useUploadDocuments() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (files: File[]) => uploadDocuments(files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents'] });
    },
  });
}
