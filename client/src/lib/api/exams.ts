import { apiClient } from './client';
import type { Exam, ExamConfig, ExamAttempt } from '@/types/exam';

export async function generateExam(
  title: string,
  config: ExamConfig
): Promise<Exam> {
  return apiClient('/api/exams/generate', {
    method: 'POST',
    body: JSON.stringify({ title, config }),
  });
}

export async function listExams(): Promise<{ exams: Exam[] }> {
  return apiClient('/api/exams');
}

export async function getExam(id: string): Promise<Exam & { questions: any[] }> {
  return apiClient(`/api/exams/${id}`);
}

export async function startExamAttempt(examId: string): Promise<ExamAttempt> {
  return apiClient(`/api/exams/${examId}/attempts`, { method: 'POST' });
}

export async function submitExamAttempt(
  examId: string,
  attemptId: string,
  answers: { questionId: string; answer: string }[]
): Promise<ExamAttempt> {
  return apiClient(`/api/exams/${examId}/attempts/${attemptId}`, {
    method: 'PATCH',
    body: JSON.stringify({ answers }),
  });
}

export async function getExamAttempt(
  examId: string,
  attemptId: string
): Promise<ExamAttempt> {
  return apiClient(`/api/exams/${examId}/attempts/${attemptId}`);
}
