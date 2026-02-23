import { Request } from 'express';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export interface DocumentRow {
  id: string;
  uploaded_by: string;
  filename: string;
  original_name: string;
  mime_type: string;
  file_size_bytes: number;
  storage_path: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error_message: string | null;
  chunk_count: number;
  created_at: Date;
}

export interface DocumentChunkRow {
  id: string;
  document_id: string;
  chunk_index: number;
  content: string;
  token_count: number;
  embedding: string;
  metadata: Record<string, any>;
  created_at: Date;
}

export interface ChatSessionRow {
  id: string;
  user_id: string;
  title: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface ChatMessageRow {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  sources: any[] | null;
  created_at: Date;
}

export interface ExamRow {
  id: string;
  created_by: string;
  title: string;
  config: ExamConfig;
  status: 'generating' | 'completed' | 'failed';
  created_at: Date;
}

export interface ExamConfig {
  mcqCount: number;
  shortAnswerCount: number;
  trueFalseCount: number;
  difficulty: 'easy' | 'medium' | 'hard';
  documentIds?: string[];
}

export interface ExamQuestionRow {
  id: string;
  exam_id: string;
  question_type: 'mcq' | 'short_answer' | 'true_false';
  question_number: number;
  question_text: string;
  options: string[] | null;
  correct_answer: string;
  explanation: string | null;
  points: number;
  created_at: Date;
}

export interface ExamAttemptRow {
  id: string;
  exam_id: string;
  user_id: string;
  started_at: Date;
  submitted_at: Date | null;
  score: number | null;
  max_score: number | null;
  answers: ExamAnswer[];
  created_at: Date;
}

export interface ExamAnswer {
  questionId: string;
  answer: string;
  isCorrect?: boolean;
  pointsAwarded?: number;
}

export interface RetrievedChunk {
  id: string;
  content: string;
  score: number;
  documentId: string;
  documentName: string;
  chunkIndex: number;
  metadata: Record<string, any>;
}

export interface Source {
  chunkId: string;
  documentName: string;
  score: number;
}
