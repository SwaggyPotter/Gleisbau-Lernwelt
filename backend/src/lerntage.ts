import { pool } from './db/pool';

/**
 * Tages-Serie (Tim, 2026-11-24): An welchen Tagen hat ein Konto gelernt (mind. eine Antwort)?
 * Tag = Kalendertag in Deutschland. Die Serie zählt die Tage am Stück bis heute – ist heute noch
 * nichts gelernt, zählt sie bis gestern (die Flamme geht erst aus, wenn ein ganzer Tag fehlt).
 */
const HEUTE = "(now() AT TIME ZONE 'Europe/Berlin')::date";

export const lerntagMerken = async (userId: string): Promise<void> => {
  await pool.query(`INSERT INTO lern_tage (user_id, tag) VALUES ($1, ${HEUTE}) ON CONFLICT DO NOTHING`, [userId]);
};

export interface Lerntage {
  /** Lerntage der letzten 35 Tage als JJJJ-MM-TT */
  tage: string[];
  /** Tage am Stück bis heute (bzw. bis gestern, wenn heute noch nicht gelernt) */
  serie: number;
  besteSerie: number;
  heute: string;
}

const tagText = (d: Date): string => d.toISOString().slice(0, 10);

export const lerntageLaden = async (userId: string): Promise<Lerntage> => {
  const { rows } = await pool.query<{ tag: string; heute: string }>(
    `SELECT to_char(tag, 'YYYY-MM-DD') AS tag, to_char(${HEUTE}, 'YYYY-MM-DD') AS heute
       FROM lern_tage WHERE user_id = $1 ORDER BY tag`,
    [userId],
  );
  const heuteRes = rows[0]?.heute ?? (await pool.query<{ h: string }>(`SELECT to_char(${HEUTE}, 'YYYY-MM-DD') AS h`)).rows[0].h;
  const alle = rows.map(r => r.tag);
  const menge = new Set(alle);

  // beste Serie über alle Tage
  let beste = 0;
  let lauf = 0;
  let vorher: number | null = null;
  for (const t of alle) {
    const ms = Date.parse(t + 'T00:00:00Z');
    lauf = vorher !== null && ms - vorher === 86400000 ? lauf + 1 : 1;
    beste = Math.max(beste, lauf);
    vorher = ms;
  }

  // aktuelle Serie
  const d = new Date(heuteRes + 'T00:00:00Z');
  if (!menge.has(tagText(d))) d.setUTCDate(d.getUTCDate() - 1);
  let serie = 0;
  while (menge.has(tagText(d))) {
    serie++;
    d.setUTCDate(d.getUTCDate() - 1);
  }

  const grenze = new Date(heuteRes + 'T00:00:00Z');
  grenze.setUTCDate(grenze.getUTCDate() - 34);
  const ab = tagText(grenze);
  return { tage: alle.filter(t => t >= ab), serie, besteSerie: beste, heute: heuteRes };
};
