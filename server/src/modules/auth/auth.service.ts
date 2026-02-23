import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { query } from '../../config/database.js';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errorHandler.js';
import { AuthUser } from '../../types/index.js';

const SALT_ROUNDS = 12;

export async function registerUser(email: string, password: string, displayName: string) {
  // Check if user exists
  const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rows.length > 0) {
    throw new AppError('Email already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const result = await query(
    `INSERT INTO users (email, password_hash, display_name)
     VALUES ($1, $2, $3)
     RETURNING id, email, display_name`,
    [email, passwordHash, displayName]
  );

  const user = result.rows[0];
  return generateTokens({
    id: user.id,
    email: user.email,
    displayName: user.display_name,
  });
}

export async function loginUser(email: string, password: string) {
  const result = await query(
    'SELECT id, email, password_hash, display_name FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    throw new AppError('Invalid credentials', 401);
  }

  const user = result.rows[0];
  const validPassword = await bcrypt.compare(password, user.password_hash);

  if (!validPassword) {
    throw new AppError('Invalid credentials', 401);
  }

  return generateTokens({
    id: user.id,
    email: user.email,
    displayName: user.display_name,
  });
}

export async function refreshAccessToken(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);

  const result = await query(
    `SELECT rt.id, rt.user_id, u.email, u.display_name
     FROM refresh_tokens rt
     JOIN users u ON u.id = rt.user_id
     WHERE rt.token_hash = $1
       AND rt.revoked = false
       AND rt.expires_at > NOW()`,
    [tokenHash]
  );

  if (result.rows.length === 0) {
    throw new AppError('Invalid refresh token', 401);
  }

  const row = result.rows[0];

  // Revoke old refresh token (rotation)
  await query('UPDATE refresh_tokens SET revoked = true WHERE id = $1', [row.id]);

  return generateTokens({
    id: row.user_id,
    email: row.email,
    displayName: row.display_name,
  });
}

export async function logoutUser(refreshToken: string) {
  const tokenHash = hashToken(refreshToken);
  await query('UPDATE refresh_tokens SET revoked = true WHERE token_hash = $1', [tokenHash]);
}

export async function getUserProfile(userId: string) {
  const result = await query(
    'SELECT id, email, display_name, created_at FROM users WHERE id = $1',
    [userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('User not found', 404);
  }

  const user = result.rows[0];
  return {
    id: user.id,
    email: user.email,
    displayName: user.display_name,
    createdAt: user.created_at,
  };
}

async function generateTokens(user: AuthUser) {
  const accessToken = jwt.sign(
    { id: user.id, email: user.email, displayName: user.displayName },
    env.JWT_SECRET,
    { expiresIn: 900 } // 15 minutes in seconds
  );

  const refreshToken = crypto.randomBytes(40).toString('hex');
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + env.REFRESH_TOKEN_EXPIRES_IN_DAYS);

  await query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [user.id, tokenHash, expiresAt]
  );

  return {
    accessToken,
    refreshToken,
    user: { id: user.id, email: user.email, displayName: user.displayName },
  };
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}
