export interface ChatSession {
  id: string;
  title: string | null;
  last_message?: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  sources: Source[] | null;
  created_at: string;
}

export interface Source {
  chunkId: string;
  documentName: string;
  score: number;
}
