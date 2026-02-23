import * as pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { s3Client } from '../../middleware/upload.js';
import { env } from '../../config/env.js';

export async function extractText(storagePath: string, mimeType: string): Promise<string> {
  const buffer = await downloadFromS3(storagePath);

  switch (mimeType) {
    case 'application/pdf':
      return extractPDF(buffer);
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return extractDOCX(buffer);
    case 'text/plain':
      return buffer.toString('utf-8');
    default:
      throw new Error(`Unsupported mime type: ${mimeType}`);
  }
}

async function downloadFromS3(key: string): Promise<Buffer> {
  const command = new GetObjectCommand({
    Bucket: env.S3_BUCKET_NAME,
    Key: key,
  });
  const response = await s3Client.send(command);
  const stream = response.Body;
  if (!stream) throw new Error('Empty response from S3');

  const chunks: Buffer[] = [];
  for await (const chunk of stream as AsyncIterable<Buffer>) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function extractPDF(buffer: Buffer): Promise<string> {
  const parse = (pdfParse as any).default || pdfParse;
  const data = await parse(buffer);
  return data.text;
}

async function extractDOCX(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}
