import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { asyncHandler } from '../middleware/async-handler';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { KLEINEISEN_BILDVORSCHLAEGE } from '../data/kleineisen-bildvorschlaege';

/**
 * Bildvorschläge für die Kleineisen (Tim, 2026-11-24): Vorschläge aus einer Internetsuche landen hier mit
 * Status „offen“. Der Admin hakt sie ab (ok / nein). Nur bestätigte Bilder sind öffentlich lesbar und
 * erscheinen auf /zusatz/kleineisen. Weitere Vorschläge (z. B. aus einem Claude-Rechercheauftrag) können
 * als JSON importiert werden.
 */
export const kleineisenBilderRouter = Router();

export async function kleineisenBilderTabelleAnlegen(): Promise<void> {
  await pool.query(`CREATE TABLE IF NOT EXISTS kleineisen_bildvorschlaege (
    id serial PRIMARY KEY,
    teil_id text NOT NULL,
    bild_url text NOT NULL,
    quelle_url text NOT NULL,
    titel text NOT NULL DEFAULT '',
    credit text NOT NULL DEFAULT '',
    lizenz text NOT NULL DEFAULT '',
    art text NOT NULL DEFAULT 'beispiel' CHECK (art IN ('genau','beispiel')),
    herkunft text NOT NULL DEFAULT 'import',
    status text NOT NULL DEFAULT 'offen' CHECK (status IN ('offen','ok','nein')),
    erstellt timestamptz NOT NULL DEFAULT now(),
    entschieden timestamptz,
    entschieden_von uuid REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE (teil_id, bild_url)
  )`);
  // Kommentar des Admins (2026-11-24, Bilder-Verwaltung mit Ja/Nein/Kommentar)
  await pool.query(`ALTER TABLE kleineisen_bildvorschlaege ADD COLUMN IF NOT EXISTS notiz text NOT NULL DEFAULT ''`);
  for (const v of KLEINEISEN_BILDVORSCHLAEGE) {
    await pool.query(
      `INSERT INTO kleineisen_bildvorschlaege (teil_id, bild_url, quelle_url, titel, credit, lizenz, art, herkunft)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'claude-suche-2026-11-24') ON CONFLICT (teil_id, bild_url) DO NOTHING`,
      [v.teil, v.bildUrl, v.quelleUrl, v.titel, v.credit, v.lizenz, v.art],
    );
  }
}

const zeile = (r: any) => ({
  id: r.id, teil: r.teil_id, bildUrl: r.bild_url, quelleUrl: r.quelle_url, titel: r.titel, credit: r.credit,
  lizenz: r.lizenz, art: r.art, herkunft: r.herkunft, status: r.status, notiz: r.notiz ?? '', erstellt: r.erstellt, entschieden: r.entschieden,
});

/** Öffentlich: nur bestätigte Bilder */
kleineisenBilderRouter.get('/', asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(`SELECT * FROM kleineisen_bildvorschlaege WHERE status = 'ok' ORDER BY art, id`);
  res.set('Cache-Control', 'no-store').json({ bilder: rows.map(zeile) });
}));

kleineisenBilderRouter.get('/vorschlaege', requireAuth, requireAdmin, asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(`SELECT * FROM kleineisen_bildvorschlaege ORDER BY teil_id, id`);
  res.set('Cache-Control', 'no-store').json({ vorschlaege: rows.map(zeile) });
}));

kleineisenBilderRouter.patch('/vorschlaege/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const { status, notiz } = z.object({
    status: z.enum(['offen', 'ok', 'nein']).optional(),
    notiz: z.string().max(2000).optional(),
  }).parse(req.body);
  const { rows } = await pool.query(
    `UPDATE kleineisen_bildvorschlaege SET
       status = COALESCE($2::text, status),
       notiz = COALESCE($4::text, notiz),
       entschieden = CASE WHEN $2::text IS NULL THEN entschieden WHEN $2::text = 'offen' THEN NULL ELSE now() END,
       entschieden_von = CASE WHEN $2::text IS NULL THEN entschieden_von WHEN $2::text = 'offen' THEN NULL ELSE $3::uuid END
     WHERE id = $1 RETURNING *`,
    [id, status ?? null, req.user!.id, notiz ?? null],
  );
  if (!rows.length) {
    res.status(404).json({ error: 'Vorschlag nicht gefunden' });
    return;
  }
  res.json({ vorschlag: zeile(rows[0]) });
}));

const httpUrl = z.string().trim().url().max(2000).refine((u) => /^https?:\/\//i.test(u), 'nur http(s)-Links');
const importSchema = z.array(z.object({
  teil: z.string().trim().regex(/^[a-z0-9-]{2,30}$/),
  bildUrl: httpUrl,
  quelleUrl: httpUrl,
  titel: z.string().trim().max(400).default(''),
  credit: z.string().trim().max(300).default(''),
  lizenz: z.string().trim().max(200).default(''),
  art: z.enum(['genau', 'beispiel']).default('beispiel'),
})).min(1).max(500);

kleineisenBilderRouter.post('/vorschlaege', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const liste = importSchema.parse(req.body?.vorschlaege);
  let neu = 0;
  for (const v of liste) {
    const r = await pool.query(
      `INSERT INTO kleineisen_bildvorschlaege (teil_id, bild_url, quelle_url, titel, credit, lizenz, art, herkunft)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'import') ON CONFLICT (teil_id, bild_url) DO NOTHING`,
      [v.teil, v.bildUrl, v.quelleUrl, v.titel, v.credit, v.lizenz, v.art],
    );
    neu += r.rowCount ?? 0;
  }
  res.status(201).json({ neu, doppelt: liste.length - neu });
}));

kleineisenBilderRouter.delete('/vorschlaege/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  await pool.query('DELETE FROM kleineisen_bildvorschlaege WHERE id = $1', [id]);
  res.status(204).send();
}));
