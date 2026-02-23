import { query } from '../../config/database.js';
import { retrieveChunks } from '../../rag/retrieval/retriever.js';
import { buildExamPrompt } from '../../rag/generation/promptBuilder.js';
import { generateCompletion } from '../../rag/generation/llmClient.js';
import { AppError } from '../../middleware/errorHandler.js';
import { ExamConfig } from '../../types/index.js';

export async function generateExam(userId: string, title: string, config: ExamConfig) {
  // Create exam record
  const examResult = await query(
    `INSERT INTO exams (created_by, title, config, status)
     VALUES ($1, $2, $3, 'generating')
     RETURNING *`,
    [userId, title, JSON.stringify(config)]
  );
  const exam = examResult.rows[0];

  // Process asynchronously
  generateExamQuestions(exam.id, userId, config).catch((err) => {
    console.error(`Exam generation failed for ${exam.id}:`, err);
  });

  return exam;
}

async function generateExamQuestions(examId: string, userId: string, config: ExamConfig) {
  try {
    // Retrieve relevant chunks for exam generation
    const totalQuestions = config.mcqCount + config.shortAnswerCount + config.trueFalseCount;
    const topicQuery = `Generate practice questions covering the main topics from the course materials`;

    const chunks = await retrieveChunks(topicQuery, {
      userId,
      limit: 15,
      scoreThreshold: 0.3,
      documentIds: config.documentIds,
    });

    if (chunks.length === 0) {
      throw new Error('No course materials found to generate exam from');
    }

    const context = chunks.map((c) => c.content).join('\n\n---\n\n');

    // Generate questions via LLM
    const prompt = buildExamPrompt(context, config);
    const response = await generateCompletion({
      prompt,
      temperature: 0.5,
    });

    // Parse JSON response
    let parsed: any;
    try {
      // Try to extract JSON from the response (handle markdown code fences)
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('No JSON found in response');
      parsed = JSON.parse(jsonMatch[0]);
    } catch (parseErr) {
      console.error('Failed to parse LLM response:', response);
      throw new Error('Failed to parse exam questions from LLM response');
    }

    if (!parsed.questions || !Array.isArray(parsed.questions)) {
      throw new Error('Invalid question format from LLM');
    }

    // Insert questions
    let questionNumber = 1;
    for (const q of parsed.questions) {
      const questionType = q.type === 'mcq' ? 'mcq' : q.type === 'true_false' ? 'true_false' : 'short_answer';

      await query(
        `INSERT INTO exam_questions (exam_id, question_type, question_number, question_text, options, correct_answer, explanation, points)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          examId,
          questionType,
          questionNumber++,
          q.question,
          q.options ? JSON.stringify(q.options) : null,
          q.correct_answer,
          q.explanation || null,
          questionType === 'short_answer' ? 2 : 1,
        ]
      );
    }

    // Mark exam as completed
    await query(
      `UPDATE exams SET status = 'completed' WHERE id = $1`,
      [examId]
    );

    console.log(`Exam ${examId} generated with ${questionNumber - 1} questions`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    await query(
      `UPDATE exams SET status = 'failed' WHERE id = $1`,
      [examId]
    );
    console.error(`Exam generation failed: ${message}`);
  }
}

export async function listExams(userId: string) {
  const result = await query(
    `SELECT e.*,
            (SELECT COUNT(*) FROM exam_questions WHERE exam_id = e.id) as question_count
     FROM exams e
     WHERE e.created_by = $1
     ORDER BY e.created_at DESC`,
    [userId]
  );
  return result.rows;
}

export async function getExam(userId: string, examId: string) {
  const examResult = await query(
    `SELECT * FROM exams WHERE id = $1 AND created_by = $2`,
    [examId, userId]
  );

  if (examResult.rows.length === 0) {
    throw new AppError('Exam not found', 404);
  }

  const questionsResult = await query(
    `SELECT * FROM exam_questions WHERE exam_id = $1 ORDER BY question_number ASC`,
    [examId]
  );

  return {
    ...examResult.rows[0],
    questions: questionsResult.rows,
  };
}

export async function startAttempt(userId: string, examId: string) {
  // Verify exam exists and is completed
  const examResult = await query(
    `SELECT * FROM exams WHERE id = $1 AND created_by = $2 AND status = 'completed'`,
    [examId, userId]
  );

  if (examResult.rows.length === 0) {
    throw new AppError('Exam not found or not ready', 404);
  }

  const maxScoreResult = await query(
    `SELECT COALESCE(SUM(points), 0) as max_score FROM exam_questions WHERE exam_id = $1`,
    [examId]
  );

  const result = await query(
    `INSERT INTO exam_attempts (exam_id, user_id, max_score)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [examId, userId, maxScoreResult.rows[0].max_score]
  );

  return result.rows[0];
}

export async function submitAttempt(
  userId: string,
  examId: string,
  attemptId: string,
  answers: { questionId: string; answer: string }[]
) {
  // Verify attempt belongs to user
  const attemptResult = await query(
    `SELECT * FROM exam_attempts WHERE id = $1 AND exam_id = $2 AND user_id = $3 AND submitted_at IS NULL`,
    [attemptId, examId, userId]
  );

  if (attemptResult.rows.length === 0) {
    throw new AppError('Attempt not found or already submitted', 404);
  }

  // Get questions for grading
  const questionsResult = await query(
    `SELECT * FROM exam_questions WHERE exam_id = $1`,
    [examId]
  );

  const questionMap = new Map(questionsResult.rows.map((q: any) => [q.id, q]));

  // Grade answers
  let totalScore = 0;
  const gradedAnswers = answers.map((answer) => {
    const question = questionMap.get(answer.questionId);
    if (!question) return { ...answer, isCorrect: false, pointsAwarded: 0 };

    let isCorrect = false;

    if (question.question_type === 'mcq' || question.question_type === 'true_false') {
      // Exact match for MCQ and T/F
      isCorrect =
        answer.answer.trim().toLowerCase() === question.correct_answer.trim().toLowerCase();
    }
    // Short answer: mark as needing manual review (give full credit for now)
    if (question.question_type === 'short_answer') {
      isCorrect = true; // Auto-credit for short answers in MVP
    }

    const pointsAwarded = isCorrect ? question.points : 0;
    totalScore += pointsAwarded;

    return {
      questionId: answer.questionId,
      answer: answer.answer,
      isCorrect,
      pointsAwarded,
    };
  });

  // Update attempt
  const result = await query(
    `UPDATE exam_attempts
     SET submitted_at = NOW(), score = $1, answers = $2
     WHERE id = $3
     RETURNING *`,
    [totalScore, JSON.stringify(gradedAnswers), attemptId]
  );

  return result.rows[0];
}

export async function getAttempt(userId: string, examId: string, attemptId: string) {
  const result = await query(
    `SELECT ea.*, e.title as exam_title
     FROM exam_attempts ea
     JOIN exams e ON e.id = ea.exam_id
     WHERE ea.id = $1 AND ea.exam_id = $2 AND ea.user_id = $3`,
    [attemptId, examId, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Attempt not found', 404);
  }

  // Get questions for displaying results
  const questionsResult = await query(
    `SELECT * FROM exam_questions WHERE exam_id = $1 ORDER BY question_number ASC`,
    [examId]
  );

  return {
    ...result.rows[0],
    questions: questionsResult.rows,
  };
}
