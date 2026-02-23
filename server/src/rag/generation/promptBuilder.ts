import { RetrievedChunk } from '../../types/index.js';

const SYSTEM_PROMPT = `You are an AI professor helping students learn from their course materials.
You answer questions accurately based on the provided context from their uploaded documents.

Rules:
- Answer ONLY based on the provided context. If the context doesn't contain enough information, say so clearly.
- Cite your sources by referencing the document names when using information from them.
- Use clear, educational language appropriate for students.
- When explaining concepts, provide examples when helpful.
- Format your responses with markdown for readability.
- For math and formulas, use LaTeX notation enclosed in $ or $$.`;

export function buildChatPrompt(
  question: string,
  retrievedChunks: RetrievedChunk[],
  conversationHistory: { role: string; content: string }[]
): { system: string; messages: { role: 'user' | 'assistant'; content: string }[] } {
  const contextBlock = retrievedChunks
    .map(
      (chunk, i) =>
        `[Source ${i + 1}: ${chunk.documentName}]\n${chunk.content}`
    )
    .join('\n\n---\n\n');

  const messages: { role: 'user' | 'assistant'; content: string }[] = [];

  // Add conversation history (last 10 messages)
  const recentHistory = conversationHistory.slice(-10);
  for (const msg of recentHistory) {
    messages.push({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    });
  }

  // Add the current question with context
  const userMessage = `Context from course materials:
---
${contextBlock}
---

Student question: ${question}

Please answer based on the context above. Cite the source documents when referencing specific information.`;

  messages.push({ role: 'user', content: userMessage });

  return { system: SYSTEM_PROMPT, messages };
}

export function buildExamPrompt(
  context: string,
  config: {
    mcqCount: number;
    shortAnswerCount: number;
    trueFalseCount: number;
    difficulty: string;
  }
): string {
  const totalQuestions = config.mcqCount + config.shortAnswerCount + config.trueFalseCount;

  return `You are an expert exam creator. Generate a practice exam based on the following course material.

Context from course materials:
---
${context}
---

Generate exactly ${totalQuestions} questions with the following breakdown:
- ${config.mcqCount} Multiple Choice Questions (MCQ) with 4 options each (A, B, C, D)
- ${config.shortAnswerCount} Short Answer Questions
- ${config.trueFalseCount} True/False Questions

Difficulty level: ${config.difficulty}

IMPORTANT: Respond ONLY with valid JSON in this exact format (no markdown, no code fences):
{
  "questions": [
    {
      "type": "mcq",
      "question": "What is...?",
      "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
      "correct_answer": "A",
      "explanation": "Because..."
    },
    {
      "type": "short_answer",
      "question": "Explain...",
      "correct_answer": "The answer is...",
      "explanation": "This is important because..."
    },
    {
      "type": "true_false",
      "question": "Statement to evaluate",
      "correct_answer": "True",
      "explanation": "This is true because..."
    }
  ]
}

Make questions that test genuine understanding of the material, not just memorization. Vary difficulty within the ${config.difficulty} level.`;
}
