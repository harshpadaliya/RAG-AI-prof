'use client';

import { useState, useEffect } from 'react';
import { MessageSquare, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatMessageList } from './ChatMessageList';
import { ChatInput } from './ChatInput';
import { EmptyState } from '@/components/shared/EmptyState';
import { useStreamingChat, type ChatMessage } from '@/lib/hooks/useStreamingChat';
import { createChatSession, listChatSessions, getChatSession } from '@/lib/api/chat';
import { toast } from 'sonner';

export function ChatContainer() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<any[]>([]);

  const { messages, setMessages, isLoading, sendMessage, stop } =
    useStreamingChat(sessionId);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await listChatSessions();
      setSessions(data.sessions);
    } catch {
      // ignore
    }
  };

  const handleNewSession = async () => {
    try {
      const session = await createChatSession();
      setSessionId(session.id);
      setMessages([]);
      loadSessions();
    } catch {
      toast.error('Failed to create chat session');
    }
  };

  const handleSelectSession = async (id: string) => {
    try {
      const data = await getChatSession(id);
      setSessionId(id);
      setMessages(
        data.messages.map((m: any) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          sources: m.sources,
        }))
      );
    } catch {
      toast.error('Failed to load session');
    }
  };

  const handleSend = async (content: string) => {
    if (!sessionId) {
      try {
        const session = await createChatSession();
        setSessionId(session.id);
        loadSessions();
        // Small delay to let state update
        setTimeout(() => sendMessage(content), 100);
      } catch {
        toast.error('Failed to create session');
      }
    } else {
      sendMessage(content);
    }
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] gap-0">
      {/* Session sidebar */}
      <div className="hidden md:flex w-64 flex-col border-r">
        <div className="p-3">
          <Button onClick={handleNewSession} className="w-full" size="sm">
            <Plus className="mr-2 h-4 w-4" />
            New Chat
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.map((s) => (
            <button
              key={s.id}
              onClick={() => handleSelectSession(s.id)}
              className={`w-full text-left rounded-lg px-3 py-2 text-sm transition-colors truncate ${
                s.id === sessionId
                  ? 'bg-accent text-accent-foreground'
                  : 'hover:bg-accent/50 text-muted-foreground'
              }`}
            >
              {s.title || 'New conversation'}
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        {messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <EmptyState
              icon={MessageSquare}
              title="Start a conversation"
              description="Ask questions about your uploaded course materials. The AI will use RAG to find relevant information and help you learn."
            />
          </div>
        ) : (
          <ChatMessageList messages={messages} />
        )}
        <ChatInput
          onSend={handleSend}
          onStop={stop}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
