'use client';

import { useDocuments } from '@/lib/hooks/useDocuments';
import { DocumentCard } from './DocumentCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { ListSkeleton } from '@/components/shared/LoadingSkeleton';
import { FileText } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function DocumentList() {
  const { data, isLoading, error } = useDocuments();

  if (isLoading) return <ListSkeleton count={4} />;

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 p-4 text-center text-destructive">
        Failed to load documents: {error.message}
      </div>
    );
  }

  const documents = data?.documents || [];

  if (documents.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No documents yet"
        description="Upload your course materials to get started with AI-powered learning."
        action={
          <Link href="/materials/upload">
            <Button>Upload Documents</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {documents.map((doc) => (
        <DocumentCard key={doc.id} doc={doc} />
      ))}
    </div>
  );
}
