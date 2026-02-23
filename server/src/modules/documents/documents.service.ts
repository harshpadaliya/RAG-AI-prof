import { DeleteObjectCommand } from '@aws-sdk/client-s3';
import { query } from '../../config/database.js';
import { s3Client } from '../../middleware/upload.js';
import { env } from '../../config/env.js';
import { processDocument } from '../../rag/ingestion/pipeline.js';
import { AppError } from '../../middleware/errorHandler.js';

interface MulterS3File extends Express.Multer.File {
  key: string;
  location: string;
}

export async function createDocument(userId: string, file: MulterS3File) {
  const result = await query(
    `INSERT INTO documents (uploaded_by, filename, original_name, mime_type, file_size_bytes, storage_path)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, file.key, file.originalname, file.mimetype, file.size, file.key]
  );

  const document = result.rows[0];

  // Start async processing (don't await)
  processDocument(document.id).catch((err) => {
    console.error(`Background processing failed for ${document.id}:`, err);
  });

  return document;
}

export async function listDocuments(userId: string) {
  const result = await query(
    `SELECT id, filename, original_name, mime_type, file_size_bytes, status, error_message, chunk_count, created_at
     FROM documents
     WHERE uploaded_by = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
}

export async function getDocument(userId: string, documentId: string) {
  const result = await query(
    `SELECT * FROM documents WHERE id = $1 AND uploaded_by = $2`,
    [documentId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Document not found', 404);
  }

  return result.rows[0];
}

export async function deleteDocument(userId: string, documentId: string) {
  const doc = await getDocument(userId, documentId);

  // Delete from S3
  try {
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: env.S3_BUCKET_NAME,
        Key: doc.storage_path,
      })
    );
  } catch (err) {
    console.error('Failed to delete from S3:', err);
  }

  // Delete from DB (cascades to chunks)
  await query('DELETE FROM documents WHERE id = $1', [documentId]);

  return { message: 'Document deleted' };
}
