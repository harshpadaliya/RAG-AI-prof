'use client';

import { CheckCircle, XCircle, Trophy } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { QuestionRenderer } from './QuestionRenderer';
import type { ExamAttempt, ExamQuestion } from '@/types/exam';

interface ExamResultsProps {
  attempt: ExamAttempt;
  questions: ExamQuestion[];
}

export function ExamResults({ attempt, questions }: ExamResultsProps) {
  const score = attempt.score ?? 0;
  const maxScore = attempt.max_score ?? 1;
  const percentage = Math.round((score / maxScore) * 100);
  const answersMap = new Map(attempt.answers.map((a) => [a.questionId, a]));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Score Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-muted p-3">
              <Trophy className={`h-8 w-8 ${percentage >= 70 ? 'text-yellow-500' : 'text-muted-foreground'}`} />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">
                {score} / {maxScore} points
              </h2>
              <p className="text-muted-foreground">{percentage}% correct</p>
              <Progress value={percentage} className="h-2 mt-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Answer Summary */}
      <div className="flex gap-4">
        <Card className="flex-1">
          <CardContent className="pt-4 flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <div>
              <p className="text-lg font-semibold">
                {attempt.answers.filter((a) => a.isCorrect).length}
              </p>
              <p className="text-xs text-muted-foreground">Correct</p>
            </div>
          </CardContent>
        </Card>
        <Card className="flex-1">
          <CardContent className="pt-4 flex items-center gap-2">
            <XCircle className="h-5 w-5 text-red-500" />
            <div>
              <p className="text-lg font-semibold">
                {attempt.answers.filter((a) => !a.isCorrect).length}
              </p>
              <p className="text-xs text-muted-foreground">Incorrect</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Question Review */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Question Review</h3>
        <div className="space-y-4">
          {questions.map((q) => {
            const userAnswer = answersMap.get(q.id);
            return (
              <QuestionRenderer
                key={q.id}
                question={q}
                answer={userAnswer?.answer}
                onAnswer={() => {}}
                showCorrect
                disabled
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
