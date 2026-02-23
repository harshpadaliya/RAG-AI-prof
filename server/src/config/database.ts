import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

export async function query<T extends pg.QueryResultRow = any>(
  text: string,
  params?: any[]
): Promise<pg.QueryResult<T>> {
  return pool.query<T>(text, params);
}

export async function getClient() {
  const client = await pool.connect();
  return client;
}

export async function initDatabase() {
  try {
    await pool.query('SELECT 1');
    console.log('Database connected successfully');

    // Ensure pgvector extension exists
    await pool.query('CREATE EXTENSION IF NOT EXISTS "vector"');
    await pool.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    console.log('Database extensions verified');
  } catch (error) {
    console.error('Failed to connect to database:', error);
    throw error;
  }
}
