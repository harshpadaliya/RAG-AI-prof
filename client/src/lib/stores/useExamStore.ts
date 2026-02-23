'use client';

import { create } from 'zustand';
import type { ExamAnswer } from '@/types/exam';

interface ExamSessionStore {
  answers: Record<string, string>;
  startTime: number | null;
  timeLimit: number | null; // in seconds

  setAnswer: (questionId: string, answer: string) => void;
  startExam: (timeLimit?: number) => void;
  getAnswersList: () => ExamAnswer[];
  reset: () => void;
}

export const useExamStore = create<ExamSessionStore>((set, get) => ({
  answers: {},
  startTime: null,
  timeLimit: null,

  setAnswer: (questionId, answer) =>
    set((state) => ({
      answers: { ...state.answers, [questionId]: answer },
    })),

  startExam: (timeLimit) =>
    set({
      answers: {},
      startTime: Date.now(),
      timeLimit: timeLimit ?? null,
    }),

  getAnswersList: () => {
    const { answers } = get();
    return Object.entries(answers).map(([questionId, answer]) => ({
      questionId,
      answer,
    }));
  },

  reset: () =>
    set({
      answers: {},
      startTime: null,
      timeLimit: null,
    }),
}));
