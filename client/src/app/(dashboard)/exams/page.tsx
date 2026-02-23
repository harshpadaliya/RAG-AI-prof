'use client';

import Link from 'next/link';
import { Plus, GraduationCap, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useExams } from '@/lib/hooks/useExams';
import { EmptyState } from '@/components/shared/EmptyState';
import { ListSkeleton } from '@/components/shared/LoadingSkeleton';

const statusConfig = {
  generating: { label: 'Generating', icon: Loader2, variant: 'secondary' as const },
  completed: { label: 'Ready', icon: CheckCircle, variant: 'default' as const },
  failed: { label: 'Failed', icon: XCircle, variant: 'destructive' as const },
};

export default function ExamsPage() {
  const { data, isLoading } = useExams();
  const exams = data?.exams || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Practice Exams</h1>
          <p className="text-muted-foreground">Generate and take practice exams</p>
        </div>
        <Link href="/exams/generate">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Generate Exam
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <ListSkeleton count={3} />
      ) : exams.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No exams yet"
          description="Generate practice exams from your uploaded course materials."
          action={
            <Link href="/exams/generate">
              <Button>Generate Your First Exam</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {exams.map((exam) => {
            const status = statusConfig[exam.status];
            const StatusIcon = status.icon;
            return (
              <Link key={exam.id} href={`/exams/${exam.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{exam.title}</CardTitle>
                      <Badge variant={status.variant}>
                        <StatusIcon
                          className={`h-3 w-3 mr-1 ${exam.status === 'generating' ? 'animate-spin' : ''}`}
                        />
                        {status.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-3 text-xs text-muted-foreground">
                      <span>{exam.question_count || 0} questions</span>
                      <span>Difficulty: {exam.config.difficulty}</span>
                      <span>{new Date(exam.created_at).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
