'use client';

import { FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Source } from '@/types/chat';

export function SourceCitation({ sources }: { sources: Source[] }) {
  if (!sources || sources.length === 0) return null;

  // Deduplicate by document name
  const uniqueSources = Array.from(
    new Map(sources.map((s) => [s.documentName, s])).values()
  );

  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      <span className="text-xs text-muted-foreground self-center">Sources:</span>
      {uniqueSources.map((source) => (
        <Badge key={source.chunkId} variant="outline" className="text-xs gap-1">
          <FileText className="h-3 w-3" />
          {source.documentName}
        </Badge>
      ))}
    </div>
  );
}
