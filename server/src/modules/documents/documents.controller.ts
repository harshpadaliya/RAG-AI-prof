import { Response, NextFunction } from 'express';
import * as documentsService from './documents.service.js';
import { AuthRequest } from '../../types/index.js';
import { AppError } from '../../middleware/errorHandler.js';

export async function uploadDocuments(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);

    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      throw new AppError('No files uploaded', 400);
    }

    const documents = await Promise.all(
      files.map((file) => documentsService.createDocument(req.user!.id, file as any))
    );

    res.status(201).json({ documents });
  } catch (error) {
    next(error);
  }
}

export async function listDocuments(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const documents = await documentsService.listDocuments(req.user.id);
    res.json({ documents });
  } catch (error) {
    next(error);
  }
}

export async function getDocument(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const id = req.params.id as string;
    const document = await documentsService.getDocument(req.user.id, id);
    res.json(document);
  } catch (error) {
    next(error);
  }
}

export async function deleteDocument(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const id = req.params.id as string;
    const result = await documentsService.deleteDocument(req.user.id, id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
