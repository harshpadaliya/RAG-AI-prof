import { NextRequest } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { messages, sessionId } = body;

  // Get the latest user message
  const lastMessage = messages?.[messages.length - 1];
  if (!lastMessage || lastMessage.role !== 'user') {
    return new Response('No user message found', { status: 400 });
  }

  // Forward auth header
  const authHeader = req.headers.get('authorization') ||
    `Bearer ${req.cookies.get('accessToken')?.value || ''}`;

  // Get token from the custom header sent by the client
  const tokenFromHeader = req.headers.get('authorization');

  const response = await fetch(
    `${API_URL}/api/chat/sessions/${sessionId}/messages`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(tokenFromHeader ? { Authorization: tokenFromHeader } : {}),
      },
      body: JSON.stringify({ message: lastMessage.content }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    return new Response(error, { status: response.status });
  }

  // Forward the SSE stream
  return new Response(response.body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
