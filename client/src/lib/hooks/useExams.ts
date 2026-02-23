'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  listExams,
  getExam,
  generateExam,
  startExamAttempt,
  submitExamAttempt,
  getExamAttempt,
} from '@/lib/api/exams';
import type { ExamConfig } from '@/types/exam';

export function useExams() {
  return useQuery({
    queryKey: ['exams'],
    queryFn: listExams,
    refetchInterval: (query) => {
      const exams = query.state.data?.exams;
      if (exams?.some((e) => e.status === 'generating')) {
        return 3000;
      }
      return false;
    },
  });
}

export function useExam(id: string) {
  return useQuery({
    queryKey: ['exams', id],
    queryFn: () => getExam(id),
    enabled: !!id,
    refetchInterval: (query) => {
      const exam = query.state.data;
      if (exam?.status === 'generating') {
        return 2000;
      }
      return false;
    },
  });
}

export function useGenerateExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ title, config }: { title: string; config: ExamConfig }) =>
      generateExam(title, config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
  });
}

export function useStartAttempt() {
  return useMutation({
    mutationFn: (examId: string) => startExamAttempt(examId),
  });
}

export function useSubmitAttempt() {
  return useMutation({
    mutationFn: ({
      examId,
      attemptId,
      answers,
    }: {
      examId: string;
      attemptId: string;
      answers: { questionId: string; answer: string }[];
    }) => submitExamAttempt(examId, attemptId, answers),
  });
}

export function useExamAttempt(examId: string, attemptId: string) {
  return useQuery({
    queryKey: ['exams', examId, 'attempts', attemptId],
    queryFn: () => getExamAttempt(examId, attemptId),
    enabled: !!examId && !!attemptId,
  });
}
