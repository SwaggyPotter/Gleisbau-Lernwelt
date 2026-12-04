import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { pool } from '../db/pool';
import { asyncHandler } from '../middleware/async-handler';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth';

/**
 * Daumen hoch / Daumen runter je Quizfrage (Tim, 2026-11-23).
 * Frage-Schlüssel = "<thema>:<frage-id>", z. B. "kleineisen:ke-07" oder "gesamtquiz:t1q1".
 * Eine Stimme je Konto (mit Anmeldung) bzw. je Gerät (zufällige Geräte-ID aus dem localStorage).
 * Alle sehen nur die Summen; wer wie abgestimmt hat, sieht niemand (auch nicht in der Übersicht).
 * Daumen runter mit Grund landet zusätzlich als normale Meldung in question_reports (Frontend).
 */
export const bewertungenRouter = Router();

const frageSchluessel = z.string().min(3).max(300).regex(/^[^\s,][^,]*$/);
const clientId = z.string().regex(/^[A-Za-z0-9-]{8,64}$/);

const stimmeSchema = z.object({
  frage: frageSchluessel,
  wert: z.union([z.literal(1), z.literal(-1), z.literal(0)]),
  clientId,
});

const stimmLimit = rateLimit({ windowMs: 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false,
  message: { error: 'Zu viele Bewertungen, bitte kurz warten' } });

function waehlerVon(userId: string | undefined, geraet: string): string {
  return userId ? `user:${userId}` : `geraet:${geraet}`;
}

async function zaehle(fragen: string[], waehler: string | null) {
  const { rows } = await pool.query(
    `SELECT frage,
            count(*) FILTER (WHERE wert = 1)::int AS hoch,
            count(*) FILTER (WHERE wert = -1)::int AS runter,
            max(wert) FILTER (WHERE waehler = $2)::int AS meine
     FROM frage_bewertungen WHERE frage = ANY($1::text[]) GROUP BY frage`,
    [fragen, waehler],
  );
  const erg: Record<string, { hoch: number; runter: number; meine: number }> = {};
  for (const f of fragen) erg[f] = { hoch: 0, runter: 0, meine: 0 };
  for (const r of rows) erg[r.frage] = { hoch: r.hoch, runter: r.runter, meine: r.meine ?? 0 };
  return erg;
}

/** Summen für bis zu 100 Fragen: GET /api/bewertungen?fragen=a,b&clientId=… */
bewertungenRouter.get('/', optionalAuth, asyncHandler(async (req, res) => {
  const fragen = String(req.query['fragen'] ?? '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 100);
  const parsed = fragen.filter((f) => frageSchluessel.safeParse(f).success);
  const geraet = clientId.safeParse(req.query['clientId']);
  const waehler = req.user?.id || geraet.success ? waehlerVon(req.user?.id, geraet.success ? geraet.data : '') : null;
  res.set('Cache-Control', 'no-store').json({ bewertungen: parsed.length ? await zaehle(parsed, waehler) : {} });
}));

/** Stimme setzen (1 / -1) oder zurücknehmen (0). */
bewertungenRouter.post('/', stimmLimit, optionalAuth, asyncHandler(async (req, res) => {
  const { frage, wert, clientId: geraet } = stimmeSchema.parse(req.body);
  const waehler = waehlerVon(req.user?.id, geraet);
  if (wert === 0) {
    await pool.query('DELETE FROM frage_bewertungen WHERE frage = $1 AND waehler = $2', [frage, waehler]);
  } else {
    await pool.query(
      `INSERT INTO frage_bewertungen (frage, waehler, user_id, wert) VALUES ($1, $2, $3, $4)
       ON CONFLICT (frage, waehler) DO UPDATE SET wert = $4, aktualisiert = now()`,
      [frage, waehler, req.user?.id ?? null, wert],
    );
  }
  res.json({ bewertung: (await zaehle([frage], waehler))[frage] });
}));

/** Admin: alle bewerteten Fragen mit Summen, meiste Daumen runter zuerst. */
bewertungenRouter.get('/uebersicht', requireAuth, requireAdmin, asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT frage, count(*) FILTER (WHERE wert = 1)::int AS hoch, count(*) FILTER (WHERE wert = -1)::int AS runter,
            max(aktualisiert) AS zuletzt
     FROM frage_bewertungen GROUP BY frage ORDER BY runter DESC, hoch DESC LIMIT 1000`,
  );
  res.set('Cache-Control', 'no-store').json({ fragen: rows });
}));
