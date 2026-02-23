import { Router } from 'express';
import { z } from 'zod';
import * as examsController from './exams.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';

const router = Router();

router.use(authenticate);

const generateSchema = z.object({
  title: z.string().min(1).max(255),
  config: z.object({
    mcqCount: z.number().int().min(0).max(20).default(5),
    shortAnswerCount: z.number().int().min(0).max(10).default(2),
    trueFalseCount: z.number().int().min(0).max(10).default(3),
    difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
    documentIds: z.array(z.string().uuid()).optional(),
  }),
});

const submitSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().uuid(),
      answer: z.string(),
    })
  ),
});

router.post('/generate', validate(generateSchema), examsController.generateExam);
router.get('/', examsController.listExams);
router.get('/:id', examsController.getExam);
router.post('/:id/attempts', examsController.startAttempt);
router.patch('/:id/attempts/:attemptId', validate(submitSchema), examsController.submitAttempt);
router.get('/:id/attempts/:attemptId', examsController.getAttempt);

export default router;
