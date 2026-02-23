'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DocumentUploader } from '@/components/materials/DocumentUploader';

export default function UploadPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/materials">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Upload Documents</h1>
          <p className="text-muted-foreground">Add course materials for AI-powered learning</p>
        </div>
      </div>
      <div className="max-w-2xl">
        <DocumentUploader />
      </div>
    </div>
  );
}
