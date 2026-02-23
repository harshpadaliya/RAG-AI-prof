'use client';

import { FileText, Trash2, Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useDeleteDocument } from '@/lib/hooks/useDocuments';
import { toast } from 'sonner';
import type { Document } from '@/types/document';

const statusConfig = {
  pending: { label: 'Pending', icon: Clock, variant: 'secondary' as const },
  processing: { label: 'Processing', icon: Loader2, variant: 'default' as const },
  completed: { label: 'Ready', icon: CheckCircle, variant: 'default' as const },
  failed: { label: 'Failed', icon: XCircle, variant: 'destructive' as const },
};

export function DocumentCard({ doc }: { doc: Document }) {
  const deleteMutation = useDeleteDocument();
  const status = statusConfig[doc.status];
  const StatusIcon = status.icon;

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(doc.id);
      toast.success('Document deleted');
    } catch (error) {
      toast.error('Failed to delete document');
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-4">
        <div className="rounded-lg bg-muted p-2">
          <FileText className="h-6 w-6 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{doc.original_name}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-muted-foreground">{formatSize(doc.file_size_bytes)}</span>
            {doc.chunk_count > 0 && (
              <span className="text-xs text-muted-foreground">
                {doc.chunk_count} chunks
              </span>
            )}
          </div>
          {doc.error_message && (
            <p className="text-xs text-destructive mt-1">{doc.error_message}</p>
          )}
        </div>
        <Badge variant={status.variant} className="shrink-0">
          <StatusIcon
            className={`h-3 w-3 mr-1 ${doc.status === 'processing' ? 'animate-spin' : ''}`}
          />
          {status.label}
        </Badge>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleDelete}
          disabled={deleteMutation.isPending}
        >
          <Trash2 className="h-4 w-4 text-muted-foreground" />
        </Button>
      </CardContent>
    </Card>
  );
}
