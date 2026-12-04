import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { asyncHandler } from '../middleware/async-handler';
import { requireAuth, requireAdmin } from '../middleware/auth';

/**
 * Startseiten-Aufteilung (Tim 2026-11-15: „Kategorien selbst erstellen und Apps verschieben“).
 * Eine Zeile mit der ganzen Ordner-Liste als JSON. Lesen offen (wie /apps), Ändern nur Admin.
 * Ohne gespeicherte Aufteilung gilt die Standard-Aufteilung aus dem Frontend (dashboard.page.ts).
 */
export const startseiteRouter = Router();

const ordnerSchema = z.object({
  id: z.string().min(1).max(60).regex(/^[a-z0-9-]+$/),
  titel: z.string().trim().min(1).max(60),
  farbe: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  tiles: z.array(z.string().min(1).max(100).regex(/^[a-z0-9-]+$/)).max(200),
});
const layoutSchema = z.object({ ordner: z.array(ordnerSchema).min(1).max(40) });

startseiteRouter.get('/', asyncHandler(async (_req, res) => {
  const { rows } = await pool.query('SELECT layout, updated_at FROM startseite_layout WHERE id = 1');
  res.set('Cache-Control', 'no-store').json({ layout: rows[0]?.layout ?? null, geaendertAm: rows[0]?.updated_at ?? null });
}));

startseiteRouter.put('/', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const layout = layoutSchema.parse(req.body);
  const ids = layout.ordner.map(o => o.id);
  if (new Set(ids).size !== ids.length) { res.status(400).json({ error: 'Ordner-IDs doppelt.' }); return; }
  const tiles = layout.ordner.flatMap(o => o.tiles);
  if (new Set(tiles).size !== tiles.length) { res.status(400).json({ error: 'Eine App steht in mehreren Ordnern.' }); return; }
  await pool.query(
    `INSERT INTO startseite_layout (id, layout, updated_at, updated_by) VALUES (1, $1, now(), $2)
     ON CONFLICT (id) DO UPDATE SET layout = $1, updated_at = now(), updated_by = $2`,
    [JSON.stringify(layout), req.user!.id],
  );
  res.json({ ok: true });
}));

/** Zurück zur Standard-Aufteilung aus dem Code. */
startseiteRouter.delete('/', requireAuth, requireAdmin, asyncHandler(async (_req, res) => {
  await pool.query('DELETE FROM startseite_layout WHERE id = 1');
  res.status(204).send();
}));
