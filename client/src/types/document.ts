export interface Document {
  id: string;
  filename: string;
  original_name: string;
  mime_type: string;
  file_size_bytes: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error_message: string | null;
  chunk_count: number;
  created_at: string;
}
