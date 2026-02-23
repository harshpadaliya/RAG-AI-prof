import { Ollama } from 'ollama';
import { env } from '../../config/env.js';

const ollama = new Ollama({ host: env.OLLAMA_BASE_URL });

export async function embedText(text: string): Promise<number[]> {
  if (env.LLM_PROVIDER === 'ollama') {
    const response = await ollama.embed({
      model: env.OLLAMA_EMBED_MODEL,
      input: text,
    });
    return response.embeddings[0];
  }

  throw new Error(`Embedding provider '${env.LLM_PROVIDER}' not yet implemented`);
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  if (env.LLM_PROVIDER === 'ollama') {
    const response = await ollama.embed({
      model: env.OLLAMA_EMBED_MODEL,
      input: texts,
    });
    return response.embeddings;
  }

  throw new Error(`Embedding provider '${env.LLM_PROVIDER}' not yet implemented`);
}
