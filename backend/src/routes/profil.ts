import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { asyncHandler } from '../middleware/async-handler';
import { requireAuth } from '../middleware/auth';
import { lerntageLaden } from '../lerntage';
import { duellBilanz } from './duelle';

/**
 * Eigenes Profil (Tim, 2026-11-19): Profilbild, Anzeigename, XP/Level und richtige Antworten je Modul
 * (Grundlage der Sterne auf der Startseite – die zählen seit 2026-11-19 nur noch je Konto, nicht je Gerät).
 *
 * XP = 10 je richtige Antwort über alle Module (aus module_stats, damit auch frühere Antworten zählen).
 * Die Level-Kurve rechnet das Frontend (shared/level.ts), hier nur die Summe.
 */
export const profilRouter = Router();
profilRouter.use(requireAuth);

export const XP_JE_RICHTIGE = 10;

const bildSchema = z.object({
  // vom Browser auf 256×256 verkleinert; JPEG/WebP als Data-URL, max. ~300 kB
  bild: z.string().max(400_000).regex(/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/),
});

const nameSchema = z.object({
  name: z.string().trim().min(2).max(40),
});

profilRouter.get('/me', asyncHandler(async (req, res) => {
  const userId = req.user!.id;
  const [u, stats, lerntage, abz, duelle] = await Promise.all([
    pool.query('SELECT id, full_name, role, gast_code, avatar_bild, created_at FROM users WHERE id = $1', [userId]),
    pool.query('SELECT module_key, correct, wrong FROM module_stats WHERE user_id = $1', [userId]),
    lerntageLaden(userId),
    pool.query('SELECT achievement_key FROM user_achievements WHERE user_id = $1', [userId]),
    duellBilanz(userId),
  ]);
  const user = u.rows[0];
  const module: Record<string, number> = {};
  let richtig = 0;
  let beantwortet = 0;
  for (const r of stats.rows) {
    module[r.module_key] = r.correct;
    richtig += r.correct;
    beantwortet += r.correct + r.wrong;
  }
  res.set('Cache-Control', 'no-store').json({
    id: user.id,
    name: user.full_name,
    rolle: user.role,
    gast: !!user.gast_code,
    bild: user.avatar_bild ?? null,
    seit: user.created_at,
    xp: richtig * XP_JE_RICHTIGE,
    richtig,
    beantwortet,
    module,
    lerntage,
    abzeichen: abz.rows.map(r => r.achievement_key as string),
    duelle,
  });
}));

profilRouter.put('/bild', asyncHandler(async (req, res) => {
  const { bild } = bildSchema.parse(req.body);
  await pool.query('UPDATE users SET avatar_bild = $1 WHERE id = $2', [bild, req.user!.id]);
  res.status(204).end();
}));

profilRouter.delete('/bild', asyncHandler(async (req, res) => {
  await pool.query('UPDATE users SET avatar_bild = NULL WHERE id = $1', [req.user!.id]);
  res.status(204).end();
}));

/** Anzeigename ändern. Gäste behalten den Zusatz „(Gast)“, damit Tim sie in der Kontenübersicht erkennt. */
profilRouter.patch('/name', asyncHandler(async (req, res) => {
  let { name } = nameSchema.parse(req.body);
  const { rows } = await pool.query('SELECT gast_code FROM users WHERE id = $1', [req.user!.id]);
  if (rows[0]?.gast_code) {
    const ohne = name.replace(/\s*\(Gast\)\s*$/i, '').trim();
    if (ohne.length < 2) {
      res.status(400).json({ error: 'Name zu kurz' });
      return;
    }
    name = ohne + ' (Gast)';
  }
  await pool.query('UPDATE users SET full_name = $1 WHERE id = $2', [name, req.user!.id]);
  res.json({ name });
}));
