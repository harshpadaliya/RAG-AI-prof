'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useGenerateExam } from '@/lib/hooks/useExams';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  mcqCount: z.number().min(0).max(20),
  shortAnswerCount: z.number().min(0).max(10),
  trueFalseCount: z.number().min(0).max(10),
  difficulty: z.enum(['easy', 'medium', 'hard']),
});

type FormData = z.infer<typeof schema>;

export function ExamGeneratorForm() {
  const router = useRouter();
  const generateExam = useGenerateExam();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      mcqCount: 5,
      shortAnswerCount: 2,
      trueFalseCount: 3,
      difficulty: 'medium',
    },
  });

  const difficulty = watch('difficulty');

  const onSubmit = async (data: FormData) => {
    try {
      const exam = await generateExam.mutateAsync({
        title: data.title,
        config: {
          mcqCount: data.mcqCount,
          shortAnswerCount: data.shortAnswerCount,
          trueFalseCount: data.trueFalseCount,
          difficulty: data.difficulty,
        },
      });
      toast.success('Exam generation started!');
      router.push(`/exams/${exam.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate exam');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 max-w-lg">
      <div className="space-y-2">
        <Label htmlFor="title">Exam Title</Label>
        <Input
          id="title"
          placeholder="e.g., Midterm Practice - Chapter 5"
          {...register('title')}
        />
        {errors.title && (
          <p className="text-xs text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="mcqCount">MCQ Questions</Label>
          <Input
            id="mcqCount"
            type="number"
            min={0}
            max={20}
            {...register('mcqCount')}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="shortAnswerCount">Short Answer</Label>
          <Input
            id="shortAnswerCount"
            type="number"
            min={0}
            max={10}
            {...register('shortAnswerCount')}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="trueFalseCount">True/False</Label>
          <Input
            id="trueFalseCount"
            type="number"
            min={0}
            max={10}
            {...register('trueFalseCount')}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Difficulty</Label>
        <Select
          value={difficulty}
          onValueChange={(val) => setValue('difficulty', val as 'easy' | 'medium' | 'hard')}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        type="submit"
        disabled={generateExam.isPending}
        className="w-full"
      >
        {generateExam.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Generating...
          </>
        ) : (
          'Generate Exam'
        )}
      </Button>
    </form>
  );
}
