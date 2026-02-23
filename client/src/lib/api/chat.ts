import { apiClient } from './client';
import type { ChatSession } from '@/types/chat';

export async function createChatSession(title?: string): Promise<ChatSession> {
  return apiClient('/api/chat/sessions', {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
}

export async function listChatSessions(): Promise<{ sessions: ChatSession[] }> {
  return apiClient('/api/chat/sessions');
}

export async function getChatSession(id: string) {
  return apiClient(`/api/chat/sessions/${id}`);
}

export async function deleteChatSession(id: string): Promise<void> {
  return apiClient(`/api/chat/sessions/${id}`, { method: 'DELETE' });
}
