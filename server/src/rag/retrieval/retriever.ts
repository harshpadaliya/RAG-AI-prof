import { query } from '../../config/database.js';
import { embedText } from '../ingestion/embedder.js';
import { RetrievedChunk } from '../../types/index.js';

export async function retrieveChunks(
  questionText: string,
  options: {
    userId: string;
    limit?: number;
    scoreThreshold?: number;
    documentIds?: string[];
  }
): Promise<RetrievedChunk[]> {
  const { userId, limit = 8, scoreThreshold = 0.6, documentIds } = options;

  // Embed the query
  const queryEmbedding = await embedText(questionText);
  const vectorStr = `[${queryEmbedding.join(',')}]`;

  // Build query based on whether specific documents are requested
  let sql: string;
  let params: any[];

  if (documentIds && documentIds.length > 0) {
    sql = `
      SELECT dc.id, dc.content, dc.metadata, dc.document_id, dc.chunk_index,
             d.original_name as document_name,
             1 - (dc.embedding <=> $1::vector) as score
      FROM document_chunks dc
      JOIN documents d ON d.id = dc.document_id
      WHERE d.uploaded_by = $2
        AND dc.document_id = ANY($3::uuid[])
        AND 1 - (dc.embedding <=> $1::vector) > $4
      ORDER BY dc.embedding <=> $1::vector
      LIMIT $5
    `;
    params = [vectorStr, userId, documentIds, scoreThreshold, limit];
  } else {
    sql = `
      SELECT dc.id, dc.content, dc.metadata, dc.document_id, dc.chunk_index,
             d.original_name as document_name,
             1 - (dc.embedding <=> $1::vector) as score
      FROM document_chunks dc
      JOIN documents d ON d.id = dc.document_id
      WHERE d.uploaded_by = $2
        AND 1 - (dc.embedding <=> $1::vector) > $3
      ORDER BY dc.embedding <=> $1::vector
      LIMIT $4
    `;
    params = [vectorStr, userId, scoreThreshold, limit];
  }

  const result = await query(sql, params);

  return result.rows.map((row: any) => ({
    id: row.id,
    content: row.content,
    score: parseFloat(row.score),
    documentId: row.document_id,
    documentName: row.document_name,
    chunkIndex: row.chunk_index,
    metadata: row.metadata,
  }));
}
