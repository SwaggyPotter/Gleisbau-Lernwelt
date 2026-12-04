import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { asyncHandler } from '../middleware/async-handler';
import { requireAuth } from '../middleware/auth';
import { checkAndUnlockAchievements } from '../achievements';
import { XP_JE_RICHTIGE } from './profil';
import { lerntagMerken } from '../lerntage';

export const statsRouter = Router();
statsRouter.use(requireAuth);

const syncSchema = z.object({
  moduleKey: z.string().min(1).max(80),
  correct: z.boolean(),
  // optional (seit 2026-12-04): welche Frage – für die Admin-Detailansicht „wo hakt es“
  frageId: z.string().min(1).max(120).optional(),
  frage: z.string().max(300).optional(),
});

statsRouter.get('/me', asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    'SELECT module_key, correct, wrong, streak, best_streak, updated_at FROM module_stats WHERE user_id = $1 ORDER BY module_key',
    [req.user!.id],
  );

  const totalCorrect = rows.reduce((sum, r) => sum + r.correct, 0);
  const totalWrong = rows.reduce((sum, r) => sum + r.wrong, 0);
  const bestStreakOverall = rows.reduce((max, r) => Math.max(max, r.best_streak), 0);

  res.json({
    module: rows.map(r => ({
      moduleKey: r.module_key,
      correct: r.correct,
      wrong: r.wrong,
      streak: r.streak,
      bestStreak: r.best_streak,
      updatedAt: r.updated_at,
    })),
    summe: {
      beantwortet: totalCorrect + totalWrong,
      richtig: totalCorrect,
      quote: totalCorrect + totalWrong === 0 ? 0 : Math.round((totalCorrect / (totalCorrect + totalWrong)) * 100),
      bestStreakOverall,
    },
  });
}));

statsRouter.post('/sync', asyncHandler(async (req, res) => {
  const { moduleKey, correct, frageId, frage } = syncSchema.parse(req.body);
  const userId = req.user!.id;

  const { rows: existingRows } = await pool.query(
    'SELECT correct, wrong, streak, best_streak FROM module_stats WHERE user_id = $1 AND module_key = $2',
    [userId, moduleKey],
  );
  const existing = existingRows[0] ?? { correct: 0, wrong: 0, streak: 0, best_streak: 0 };

  const nextCorrect = existing.correct + (correct ? 1 : 0);
  const nextWrong = existing.wrong + (correct ? 0 : 1);
  const nextStreak = correct ? existing.streak + 1 : 0;
  const nextBestStreak = Math.max(existing.best_streak, nextStreak);

  await pool.query(
    `INSERT INTO module_stats (user_id, module_key, correct, wrong, streak, best_streak, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, now())
     ON CONFLICT (user_id, module_key)
     DO UPDATE SET correct = $3, wrong = $4, streak = $5, best_streak = $6, updated_at = now()`,
    [userId, moduleKey, nextCorrect, nextWrong, nextStreak, nextBestStreak],
  );

  if (frageId) {
    await pool.query(
      `INSERT INTO frage_versuche (user_id, module_key, frage_id, frage, richtig, falsch, zuletzt_richtig, zuletzt)
       VALUES ($1, $2, $3, $4, $5, $6, $7, now())
       ON CONFLICT (user_id, module_key, frage_id) DO UPDATE SET
         frage = COALESCE(EXCLUDED.frage, frage_versuche.frage),
         richtig = frage_versuche.richtig + EXCLUDED.richtig, falsch = frage_versuche.falsch + EXCLUDED.falsch,
         zuletzt_richtig = EXCLUDED.zuletzt_richtig, zuletzt = now()`,
      [userId, moduleKey, frageId, frage ?? null, correct ? 1 : 0, correct ? 0 : 1, correct],
    );
  }

  await lerntagMerken(userId);
  const neu = await checkAndUnlockAchievements(userId);
  const summe = await pool.query('SELECT COALESCE(sum(correct), 0)::int AS richtig FROM module_stats WHERE user_id = $1', [userId]);

  res.json({
    module: { moduleKey, correct: nextCorrect, wrong: nextWrong, streak: nextStreak, bestStreak: nextBestStreak },
    neueErrungenschaften: neu,
    xp: summe.rows[0].richtig * XP_JE_RICHTIGE,
  });
}));
