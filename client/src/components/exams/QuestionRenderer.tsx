'use client';

import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { ExamQuestion } from '@/types/exam';

interface QuestionRendererProps {
  question: ExamQuestion;
  answer?: string;
  onAnswer: (answer: string) => void;
  showCorrect?: boolean;
  disabled?: boolean;
}

const typeLabels = {
  mcq: 'Multiple Choice',
  short_answer: 'Short Answer',
  true_false: 'True/False',
};

export function QuestionRenderer({
  question,
  answer,
  onAnswer,
  showCorrect,
  disabled,
}: QuestionRendererProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">
            Question {question.question_number}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{typeLabels[question.question_type]}</Badge>
            <Badge variant="secondary">{question.points} pt{question.points !== 1 ? 's' : ''}</Badge>
          </div>
        </div>
        <p className="text-sm mt-2">{question.question_text}</p>
      </CardHeader>
      <CardContent>
        {question.question_type === 'mcq' && question.options && (
          <RadioGroup
            value={answer || ''}
            onValueChange={onAnswer}
            disabled={disabled}
            className="space-y-2"
          >
            {question.options.map((option, i) => {
              const letter = option.charAt(0);
              return (
                <div key={i} className="flex items-center space-x-2">
                  <RadioGroupItem value={letter} id={`${question.id}-${i}`} />
                  <Label
                    htmlFor={`${question.id}-${i}`}
                    className={`cursor-pointer ${
                      showCorrect && letter === question.correct_answer
                        ? 'text-green-600 font-semibold'
                        : showCorrect && letter === answer && letter !== question.correct_answer
                          ? 'text-red-600 line-through'
                          : ''
                    }`}
                  >
                    {option}
                  </Label>
                </div>
              );
            })}
          </RadioGroup>
        )}

        {question.question_type === 'true_false' && (
          <RadioGroup
            value={answer || ''}
            onValueChange={onAnswer}
            disabled={disabled}
            className="space-y-2"
          >
            {['True', 'False'].map((val) => (
              <div key={val} className="flex items-center space-x-2">
                <RadioGroupItem value={val} id={`${question.id}-${val}`} />
                <Label
                  htmlFor={`${question.id}-${val}`}
                  className={`cursor-pointer ${
                    showCorrect && val === question.correct_answer
                      ? 'text-green-600 font-semibold'
                      : showCorrect && val === answer && val !== question.correct_answer
                        ? 'text-red-600 line-through'
                        : ''
                  }`}
                >
                  {val}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )}

        {question.question_type === 'short_answer' && (
          <Textarea
            value={answer || ''}
            onChange={(e) => onAnswer(e.target.value)}
            placeholder="Type your answer..."
            disabled={disabled}
            rows={3}
          />
        )}

        {showCorrect && question.explanation && (
          <div className="mt-3 rounded-lg bg-muted p-3">
            <p className="text-xs font-medium text-muted-foreground mb-1">Explanation</p>
            <p className="text-sm">{question.explanation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
