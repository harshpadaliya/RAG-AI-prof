'use client';

import { use } from 'react';
import { useSearchParams } from 'next/navigation';
import { useExam } from '@/lib/hooks/useExams';
import { ExamTaker } from '@/components/exams/ExamTaker';
import { ListSkeleton } from '@/components/shared/LoadingSkeleton';

export default function TakeExamPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = use(params);
  const searchParams = useSearchParams();
  const attemptId = searchParams.get('attemptId');
  const { data: exam, isLoading } = useExam(examId);

  if (isLoading) return <div className="p-6"><ListSkeleton /></div>;
  if (!exam || !attemptId) return <div className="p-6">Exam or attempt not found</div>;

  return (
    <div className="p-6">
      <ExamTaker
        examId={examId}
        attemptId={attemptId}
        questions={exam.questions || []}
      />
    </div>
  );
}
