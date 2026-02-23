export interface ExamConfig {
  mcqCount: number;
  shortAnswerCount: number;
  trueFalseCount: number;
  difficulty: 'easy' | 'medium' | 'hard';
  documentIds?: string[];
}

export interface Exam {
  id: string;
  title: string;
  config: ExamConfig;
  status: 'generating' | 'completed' | 'failed';
  question_count?: number;
  created_at: string;
}

export interface ExamQuestion {
  id: string;
  exam_id: string;
  question_type: 'mcq' | 'short_answer' | 'true_false';
  question_number: number;
  question_text: string;
  options: string[] | null;
  correct_answer: string;
  explanation: string | null;
  points: number;
}

export interface ExamAttempt {
  id: string;
  exam_id: string;
  started_at: string;
  submitted_at: string | null;
  score: number | null;
  max_score: number | null;
  answers: ExamAnswer[];
  questions?: ExamQuestion[];
  exam_title?: string;
}

export interface ExamAnswer {
  questionId: string;
  answer: string;
  isCorrect?: boolean;
  pointsAwarded?: number;
}
