'use client';

import { use } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useExam, useExamAttempt } from '@/lib/hooks/useExams';
import { ExamResults } from '@/components/exams/ExamResults';
import { ListSkeleton } from '@/components/shared/LoadingSkeleton';

export default function ExamResultsPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = use(params);
  const searchParams = useSearchParams();
  const attemptId = searchParams.get('attemptId') || '';
  const { data: exam, isLoading: examLoading } = useExam(examId);
  const { data: attempt, isLoading: attemptLoading } = useExamAttempt(examId, attemptId);

  if (examLoading || attemptLoading) return <div className="p-6"><ListSkeleton /></div>;
  if (!exam || !attempt) return <div className="p-6">Results not found</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href={`/exams/${examId}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Exam Results</h1>
          <p className="text-muted-foreground">{exam.title}</p>
        </div>
      </div>
      <ExamResults attempt={attempt} questions={exam.questions || []} />
    </div>
  );
}
