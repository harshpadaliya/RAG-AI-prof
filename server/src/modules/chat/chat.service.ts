import { query } from '../../config/database.js';
import { retrieveChunks } from '../../rag/retrieval/retriever.js';
import { buildChatPrompt } from '../../rag/generation/promptBuilder.js';
import { streamChat } from '../../rag/generation/llmClient.js';
import { AppError } from '../../middleware/errorHandler.js';
import { Source, RetrievedChunk } from '../../types/index.js';

export async function createSession(userId: string, title?: string) {
  const result = await query(
    `INSERT INTO chat_sessions (user_id, title)
     VALUES ($1, $2)
     RETURNING *`,
    [userId, title || null]
  );
  return result.rows[0];
}

export async function listSessions(userId: string) {
  const result = await query(
    `SELECT cs.*,
            (SELECT content FROM chat_messages cm
             WHERE cm.session_id = cs.id
             ORDER BY cm.created_at DESC LIMIT 1) as last_message
     FROM chat_sessions cs
     WHERE cs.user_id = $1
     ORDER BY cs.updated_at DESC`,
    [userId]
  );
  return result.rows;
}

export async function getSession(userId: string, sessionId: string) {
  const sessionResult = await query(
    `SELECT * FROM chat_sessions WHERE id = $1 AND user_id = $2`,
    [sessionId, userId]
  );

  if (sessionResult.rows.length === 0) {
    throw new AppError('Chat session not found', 404);
  }

  const messagesResult = await query(
    `SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC`,
    [sessionId]
  );

  return {
    ...sessionResult.rows[0],
    messages: messagesResult.rows,
  };
}

export async function deleteSession(userId: string, sessionId: string) {
  const result = await query(
    `DELETE FROM chat_sessions WHERE id = $1 AND user_id = $2 RETURNING id`,
    [sessionId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Chat session not found', 404);
  }

  return { message: 'Session deleted' };
}

export async function* processMessage(
  userId: string,
  sessionId: string,
  userMessage: string
): AsyncGenerator<{ type: 'token' | 'sources' | 'done'; data: any }> {
  // Verify session belongs to user
  const sessionResult = await query(
    `SELECT * FROM chat_sessions WHERE id = $1 AND user_id = $2`,
    [sessionId, userId]
  );

  if (sessionResult.rows.length === 0) {
    throw new AppError('Chat session not found', 404);
  }

  // Save user message
  await query(
    `INSERT INTO chat_messages (session_id, role, content)
     VALUES ($1, 'user', $2)`,
    [sessionId, userMessage]
  );

  // Get conversation history
  const historyResult = await query(
    `SELECT role, content FROM chat_messages
     WHERE session_id = $1
     ORDER BY created_at ASC`,
    [sessionId]
  );
  const history = historyResult.rows.slice(0, -1); // Exclude the message we just added

  // Retrieve relevant chunks
  const retrievedChunks = await retrieveChunks(userMessage, { userId });

  // Build sources
  const sources: Source[] = retrievedChunks.map((chunk: RetrievedChunk) => ({
    chunkId: chunk.id,
    documentName: chunk.documentName,
    score: chunk.score,
  }));

  // Yield sources early
  yield { type: 'sources', data: sources };

  // Build prompt and stream response
  const { system, messages } = buildChatPrompt(userMessage, retrievedChunks, history);
  let fullResponse = '';

  for await (const token of streamChat({ system, messages })) {
    fullResponse += token;
    yield { type: 'token', data: token };
  }

  // Save assistant message
  await query(
    `INSERT INTO chat_messages (session_id, role, content, sources)
     VALUES ($1, 'assistant', $2, $3)`,
    [sessionId, fullResponse, JSON.stringify(sources)]
  );

  // Update session title if first message
  if (history.length === 0) {
    const title = userMessage.length > 50 ? userMessage.substring(0, 50) + '...' : userMessage;
    await query(
      `UPDATE chat_sessions SET title = $1, updated_at = NOW() WHERE id = $2`,
      [title, sessionId]
    );
  } else {
    await query(
      `UPDATE chat_sessions SET updated_at = NOW() WHERE id = $1`,
      [sessionId]
    );
  }

  yield { type: 'done', data: null };
}
