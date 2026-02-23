import { query } from '../../config/database.js';
import { extractText } from './parser.js';
import { chunkText } from './chunker.js';
import { embedBatch } from './embedder.js';

export async function processDocument(documentId: string): Promise<void> {
  try {
    // Mark as processing
    await query(
      `UPDATE documents SET status = 'processing' WHERE id = $1`,
      [documentId]
    );

    // Get document info
    const docResult = await query(
      `SELECT storage_path, mime_type, original_name FROM documents WHERE id = $1`,
      [documentId]
    );
    const doc = docResult.rows[0];
    if (!doc) throw new Error('Document not found');

    console.log(`Processing document: ${doc.original_name}`);

    // Extract text
    const text = await extractText(doc.storage_path, doc.mime_type);
    if (!text.trim()) {
      throw new Error('No text content extracted from document');
    }

    console.log(`Extracted ${text.length} characters`);

    // Chunk text
    const chunks = chunkText(text);
    console.log(`Created ${chunks.length} chunks`);

    if (chunks.length === 0) {
      throw new Error('No chunks created from document');
    }

    // Embed chunks in batches of 10
    const BATCH_SIZE = 10;
    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);
      const texts = batch.map((c) => c.content);
      const embeddings = await embedBatch(texts);

      // Insert chunks with embeddings
      for (let j = 0; j < batch.length; j++) {
        const chunk = batch[j];
        const embedding = embeddings[j];
        const vectorStr = `[${embedding.join(',')}]`;

        await query(
          `INSERT INTO document_chunks (document_id, chunk_index, content, token_count, embedding, metadata)
           VALUES ($1, $2, $3, $4, $5::vector, $6)`,
          [
            documentId,
            chunk.index,
            chunk.content,
            chunk.tokenCount,
            vectorStr,
            JSON.stringify(chunk.metadata),
          ]
        );
      }

      console.log(`Embedded batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(chunks.length / BATCH_SIZE)}`);
    }

    // Update document status
    await query(
      `UPDATE documents SET status = 'completed', chunk_count = $1 WHERE id = $2`,
      [chunks.length, documentId]
    );

    console.log(`Document processing completed: ${doc.original_name} (${chunks.length} chunks)`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Document processing failed for ${documentId}:`, message);

    await query(
      `UPDATE documents SET status = 'failed', error_message = $1 WHERE id = $2`,
      [message, documentId]
    );
  }
}
