'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExamGeneratorForm } from '@/components/exams/ExamGeneratorForm';

export default function GenerateExamPage() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/exams">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Generate Practice Exam</h1>
          <p className="text-muted-foreground">
            Configure and generate a practice exam from your course materials
          </p>
        </div>
      </div>
      <ExamGeneratorForm />
    </div>
  );
}
