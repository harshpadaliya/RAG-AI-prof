'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { QuestionRenderer } from './QuestionRenderer';
import { ExamTimer } from './ExamTimer';
import { useExamStore } from '@/lib/stores/useExamStore';
import { useSubmitAttempt } from '@/lib/hooks/useExams';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { ExamQuestion } from '@/types/exam';

interface ExamTakerProps {
  examId: string;
  attemptId: string;
  questions: ExamQuestion[];
}

export function ExamTaker({ examId, attemptId, questions }: ExamTakerProps) {
  const router = useRouter();
  const { answers, setAnswer, startTime, getAnswersList } = useExamStore();
  const submitAttempt = useSubmitAttempt();
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / questions.length) * 100;

  const handleSubmit = async () => {
    const answersList = getAnswersList();
    if (answersList.length < questions.length) {
      const unanswered = questions.length - answersList.length;
      if (!confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) {
        return;
      }
    }

    try {
      await submitAttempt.mutateAsync({
        examId,
        attemptId,
        answers: answersList,
      });
      toast.success('Exam submitted!');
      router.push(`/exams/${examId}/results?attemptId=${attemptId}`);
    } catch (error) {
      toast.error('Failed to submit exam');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Question {currentIndex + 1} of {questions.length}
        </div>
        {startTime && <ExamTimer startTime={startTime} />}
      </div>

      <Progress value={progress} className="h-2" />

      {/* Question */}
      <QuestionRenderer
        question={currentQuestion}
        answer={answers[currentQuestion.id]}
        onAnswer={(val) => setAnswer(currentQuestion.id, val)}
      />

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
        >
          Previous
        </Button>

        <div className="flex gap-1">
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrentIndex(i)}
              className={`h-8 w-8 rounded text-xs font-medium transition-colors ${
                i === currentIndex
                  ? 'bg-primary text-primary-foreground'
                  : answers[q.id]
                    ? 'bg-primary/20 text-primary'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {currentIndex < questions.length - 1 ? (
          <Button onClick={() => setCurrentIndex((i) => i + 1)}>Next</Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={submitAttempt.isPending}
            variant="default"
          >
            {submitAttempt.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Submit Exam
          </Button>
        )}
      </div>
    </div>
  );
}
