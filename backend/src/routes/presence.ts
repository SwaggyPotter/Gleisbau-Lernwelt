import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { asyncHandler } from '../middleware/async-handler';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth';

/**
 * Online-Anzeige: Jeder offene Browser meldet sich alle ~60 s (und bei jedem Seitenwechsel) mit seiner
 * zufaelligen Geraete-ID aus dem localStorage. "Online" = in den letzten 5 Minuten gemeldet.
 * Seit 2026-11-23 (Tim): Mit Konto wird der Ping dem Konto zugeordnet und die aktuelle Seite gemerkt,
 * damit der Admin unter "Konten & Aktivitaet" live sieht, wer gerade wo ist. Keine IP-Adressen.
 */
export const presenceRouter = Router();

const WINDOW_MINUTES = 5;
const pingSchema = z.object({
  clientId: z.string().regex(/^[A-Za-z0-9-]{8,64}$/),
  pfad: z.string().max(200).regex(/^\/[A-Za-z0-9/_\-]*$/).optional(),
});

const zaehle = async (): Promise<number> => {
  const { rows } = await pool.query(
    `SELECT count(*)::int AS n FROM presence WHERE last_seen > now() - ($1 || ' minutes')::interval`,
    [String(WINDOW_MINUTES)],
  );
  return rows[0].n;
};

presenceRouter.get('/', asyncHandler(async (_req, res) => {
  res.json({ online: await zaehle() });
}));

presenceRouter.post('/', optionalAuth, asyncHandler(async (req, res) => {
  const { clientId, pfad } = pingSchema.parse(req.body);
  const userId = req.user?.id ?? null;
  // "seit" = Beginn des aktuellen Besuchs: neu setzen, wenn der letzte Ping laenger als das Fenster her ist
  await pool.query(
    `INSERT INTO presence (client_id, last_seen, user_id, pfad, seit) VALUES ($1, now(), $2, $3, now())
     ON CONFLICT (client_id) DO UPDATE SET
       seit = CASE WHEN presence.last_seen < now() - ($4 || ' minutes')::interval OR presence.seit IS NULL
                   THEN now() ELSE presence.seit END,
       last_seen = now(),
       user_id = $2,
       pfad = COALESCE($3, presence.pfad)`,
    [clientId, userId, pfad ?? null, String(WINDOW_MINUTES)],
  );
  // Alte Eintraege gelegentlich wegraeumen, damit die Tabelle klein bleibt.
  if (Math.random() < 0.05) {
    await pool.query("DELETE FROM presence WHERE last_seen < now() - interval '1 day'");
  }
  res.json({ online: await zaehle() });
}));

/** Admin: wer ist gerade online (letzte 5 Minuten), auf welcher Seite, seit wann. */
presenceRouter.get('/live', requireAuth, requireAdmin, asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT p.client_id, p.user_id, p.pfad, p.seit, p.last_seen,
            u.full_name, u.role, (u.gast_code IS NOT NULL) AS gast,
            -- ohne Konto im Ping: Konto aus der Aktivitaetserfassung desselben Geraets (falls vorhanden)
            a.letzte_seite
     FROM presence p
     LEFT JOIN users u ON u.id = p.user_id
     LEFT JOIN LATERAL (
       SELECT letzte_seite FROM aktivitaet x WHERE x.client_id = p.client_id ORDER BY x.zuletzt DESC LIMIT 1
     ) a ON true
     WHERE p.last_seen > now() - ($1 || ' minutes')::interval
     ORDER BY p.last_seen DESC`,
    [String(WINDOW_MINUTES)],
  );
  res.set('Cache-Control', 'no-store').json({ fensterMinuten: WINDOW_MINUTES, online: rows });
}));
