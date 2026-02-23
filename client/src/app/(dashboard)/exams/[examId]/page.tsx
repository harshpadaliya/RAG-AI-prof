'use client';

import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Play, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useExam, useStartAttempt } from '@/lib/hooks/useExams';
import { useExamStore } from '@/lib/stores/useExamStore';
import { ListSkeleton } from '@/components/shared/LoadingSkeleton';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function ExamDetailPage({ params }: { params: Promise<{ examId: string }> }) {
  const { examId } = use(params);
  const router = useRouter();
  const { data: exam, isLoading } = useExam(examId);
  const startAttempt = useStartAttempt();
  const { startExam } = useExamStore();

  const handleStart = async () => {
    try {
      const attempt = await startAttempt.mutateAsync(examId);
      startExam();
      router.push(`/exams/${examId}/take?attemptId=${attempt.id}`);
    } catch (error) {
      toast.error('Failed to start exam');
    }
  };

  if (isLoading) return <div className="p-6"><ListSkeleton /></div>;
  if (!exam) return <div className="p-6">Exam not found</div>;

  const totalPoints = exam.questions?.reduce((sum: number, q: any) => sum + q.points, 0) || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/exams">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{exam.title}</h1>
          <p className="text-muted-foreground">
            Created on {new Date(exam.created_at).toLocaleDateString()}
          </p>
        </div>
      </div>

      {exam.status === 'generating' ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-3 text-primary" />
              <p className="font-medium">Generating exam questions...</p>
              <p className="text-sm text-muted-foreground">This may take a minute</p>
            </div>
          </CardContent>
        </Card>
      ) : exam.status === 'failed' ? (
        <Card className="border-destructive">
          <CardContent className="py-8 text-center">
            <p className="text-destructive font-medium">Exam generation failed</p>
            <p className="text-sm text-muted-foreground mt-1">
              Try generating a new exam
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{exam.questions?.length || 0}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">Total Points</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{totalPoints}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">Difficulty</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant="outline" className="text-base capitalize">
                  {exam.config.difficulty}
                </Badge>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">Types</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1">
                {exam.config.mcqCount > 0 && <Badge variant="secondary">{exam.config.mcqCount} MCQ</Badge>}
                {exam.config.shortAnswerCount > 0 && <Badge variant="secondary">{exam.config.shortAnswerCount} Short</Badge>}
                {exam.config.trueFalseCount > 0 && <Badge variant="secondary">{exam.config.trueFalseCount} T/F</Badge>}
              </CardContent>
            </Card>
          </div>

          <Button
            size="lg"
            onClick={handleStart}
            disabled={startAttempt.isPending}
          >
            {startAttempt.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Play className="mr-2 h-4 w-4" />
            )}
            Take Exam
          </Button>
        </>
      )}
    </div>
  );
}
