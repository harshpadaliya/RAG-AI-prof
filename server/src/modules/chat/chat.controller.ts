import { Response, NextFunction } from 'express';
import * as chatService from './chat.service.js';
import { AuthRequest } from '../../types/index.js';
import { AppError } from '../../middleware/errorHandler.js';
import { initSSE, sendSSEToken, sendSSEData, endSSE } from '../../rag/generation/streamHandler.js';

export async function createSession(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const session = await chatService.createSession(req.user.id, req.body.title);
    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
}

export async function listSessions(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const sessions = await chatService.listSessions(req.user.id);
    res.json({ sessions });
  } catch (error) {
    next(error);
  }
}

export async function getSession(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const id = req.params.id as string;
    const session = await chatService.getSession(req.user.id, id);
    res.json(session);
  } catch (error) {
    next(error);
  }
}

export async function deleteSession(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const id = req.params.id as string;
    const result = await chatService.deleteSession(req.user.id, id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function sendMessage(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const { message } = req.body;
    if (!message?.trim()) throw new AppError('Message is required', 400);

    const id = req.params.id as string;
    initSSE(res);

    const stream = chatService.processMessage(req.user.id, id, message);

    for await (const event of stream) {
      if (res.destroyed) break;

      switch (event.type) {
        case 'token':
          sendSSEToken(res, event.data);
          break;
        case 'sources':
          sendSSEData(res, 'sources', event.data);
          break;
        case 'done':
          endSSE(res);
          return;
      }
    }
  } catch (error) {
    if (!res.headersSent) {
      next(error);
    } else {
      console.error('Error during SSE stream:', error);
      res.end();
    }
  }
}
