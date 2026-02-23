import { Response, NextFunction } from 'express';
import * as examsService from './exams.service.js';
import { AuthRequest } from '../../types/index.js';
import { AppError } from '../../middleware/errorHandler.js';

export async function generateExam(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const { title, config } = req.body;
    const exam = await examsService.generateExam(req.user.id, title, config);
    res.status(201).json(exam);
  } catch (error) {
    next(error);
  }
}

export async function listExams(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const exams = await examsService.listExams(req.user.id);
    res.json({ exams });
  } catch (error) {
    next(error);
  }
}

export async function getExam(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const id = req.params.id as string;
    const exam = await examsService.getExam(req.user.id, id);
    res.json(exam);
  } catch (error) {
    next(error);
  }
}

export async function startAttempt(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const id = req.params.id as string;
    const attempt = await examsService.startAttempt(req.user.id, id);
    res.status(201).json(attempt);
  } catch (error) {
    next(error);
  }
}

export async function submitAttempt(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const { answers } = req.body;
    const examId = req.params.id as string;
    const attemptId = req.params.attemptId as string;
    const attempt = await examsService.submitAttempt(
      req.user.id,
      examId,
      attemptId,
      answers
    );
    res.json(attempt);
  } catch (error) {
    next(error);
  }
}

export async function getAttempt(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) throw new AppError('Not authenticated', 401);
    const examId = req.params.id as string;
    const attemptId = req.params.attemptId as string;
    const attempt = await examsService.getAttempt(
      req.user.id,
      examId,
      attemptId
    );
    res.json(attempt);
  } catch (error) {
    next(error);
  }
}
