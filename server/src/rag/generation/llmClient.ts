import { Ollama } from 'ollama';
import { env } from '../../config/env.js';

const ollama = new Ollama({ host: env.OLLAMA_BASE_URL });

export interface LLMStreamOptions {
  model?: string;
  system?: string;
  messages: { role: 'user' | 'assistant' | 'system'; content: string }[];
  temperature?: number;
}

export interface LLMGenerateOptions {
  model?: string;
  system?: string;
  prompt: string;
  temperature?: number;
}

export async function* streamChat(options: LLMStreamOptions): AsyncGenerator<string> {
  const { model, system, messages, temperature = 0.7 } = options;

  if (env.LLM_PROVIDER === 'ollama') {
    const ollamaMessages = [];
    if (system) {
      ollamaMessages.push({ role: 'system' as const, content: system });
    }
    ollamaMessages.push(
      ...messages.map((m) => ({
        role: m.role as 'user' | 'assistant' | 'system',
        content: m.content,
      }))
    );

    const response = await ollama.chat({
      model: model || env.OLLAMA_CHAT_MODEL,
      messages: ollamaMessages,
      stream: true,
      options: { temperature },
    });

    for await (const chunk of response) {
      if (chunk.message?.content) {
        yield chunk.message.content;
      }
    }
  } else {
    throw new Error(`LLM provider '${env.LLM_PROVIDER}' not yet implemented`);
  }
}

export async function generateCompletion(options: LLMGenerateOptions): Promise<string> {
  const { model, system, prompt, temperature = 0.3 } = options;

  if (env.LLM_PROVIDER === 'ollama') {
    const messages = [];
    if (system) {
      messages.push({ role: 'system' as const, content: system });
    }
    messages.push({ role: 'user' as const, content: prompt });

    const response = await ollama.chat({
      model: model || env.OLLAMA_CHAT_MODEL,
      messages,
      stream: false,
      options: { temperature },
    });

    return response.message.content;
  }

  throw new Error(`LLM provider '${env.LLM_PROVIDER}' not yet implemented`);
}
