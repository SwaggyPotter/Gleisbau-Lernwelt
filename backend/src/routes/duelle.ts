import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { asyncHandler } from '../middleware/async-handler';
import { requireAuth } from '../middleware/auth';
import { httpError } from '../middleware/error-handler';
import { checkAndUnlockAchievements } from '../achievements';

/**
 * Duellmodus (Tim, 2026-11-24): zwei Konten spielen dieselben 10 Fragen einer Kategorie gegeneinander.
 *
 * Ablauf: Wer ein Duell sucht, legt ein offenes Duell an (Kategorie + Fragenliste). Alle anderen sehen es in
 * der Lobby und können es annehmen. Beide spielen danach in ihrem eigenen Tempo (live oder später), der Server
 * prüft jede Antwort gegen die beim Anlegen gespeicherte richtige Antwort. Sind beide fertig, entscheidet
 * die Zahl der richtigen Antworten, bei Gleichstand die kürzere Gesamtzeit.
 * Die Fragen selbst liegen im Frontend (assets/themenquiz); hier stehen nur Frage-Schlüssel und richtige Antwort.
 */
export const duelleRouter = Router();
duelleRouter.use(requireAuth);

export const FRAGEN_JE_DUELL = 10;
export const ZEIT_JE_FRAGE_MS = 20_000;
/** „sucht gerade“ = Lobby in den letzten 30 s geöffnet */
const ONLINE_SEKUNDEN = 30;
/** offene Duelle verfallen nach 3 Tagen, laufende werden nach 3 Tagen gewertet */
const VERFALL_TAGE = 3;

const frageSchema = z.object({
  q: z.string().regex(/^[a-z0-9]{2,30}:[A-Za-z0-9_.-]{1,60}$/),
  k: z.number().int().min(0).max(9),
});

const anlegenSchema = z.object({
  kategorie: z.string().regex(/^[a-z0-9]{2,30}$/),
  kategorieTitel: z.string().trim().min(2).max(80),
  fragen: z.array(frageSchema).length(FRAGEN_JE_DUELL),
});

const antwortSchema = z.object({
  nr: z.number().int().min(0).max(FRAGEN_JE_DUELL - 1),
  gewaehlt: z.number().int().min(0).max(9).nullable(),
  zeitMs: z.number().int().min(0).max(ZEIT_JE_FRAGE_MS + 5000),
});

const idSchema = z.string().uuid();

export const duellTabellenAnlegen = async (): Promise<void> => {
  await pool.query(`CREATE TABLE IF NOT EXISTS duelle (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    kategorie text NOT NULL,
    kategorie_titel text NOT NULL,
    fragen jsonb NOT NULL,
    status text NOT NULL DEFAULT 'offen',
    herausforderer uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    gegner uuid REFERENCES users(id) ON DELETE CASCADE,
    sieger uuid REFERENCES users(id) ON DELETE SET NULL,
    erstellt timestamptz NOT NULL DEFAULT now(),
    gestartet timestamptz,
    beendet timestamptz,
    gesehen timestamptz NOT NULL DEFAULT now()
  )`);
  await pool.query('CREATE INDEX IF NOT EXISTS idx_duelle_status ON duelle(status, erstellt DESC)');
  await pool.query('CREATE INDEX IF NOT EXISTS idx_duelle_herausforderer ON duelle(herausforderer)');
  await pool.query('CREATE INDEX IF NOT EXISTS idx_duelle_gegner ON duelle(gegner)');
  await pool.query(`CREATE TABLE IF NOT EXISTS duell_antworten (
    duell_id uuid NOT NULL REFERENCES duelle(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    nr integer NOT NULL,
    gewaehlt integer,
    richtig boolean NOT NULL,
    zeit_ms integer NOT NULL,
    erstellt timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (duell_id, user_id, nr)
  )`);
};

interface Spielstand {
  richtig: number;
  beantwortet: number;
  zeitMs: number;
}

const leererStand = (): Spielstand => ({ richtig: 0, beantwortet: 0, zeitMs: 0 });

const staendeLaden = async (duellIds: string[]): Promise<Map<string, Map<string, Spielstand>>> => {
  const karte = new Map<string, Map<string, Spielstand>>();
  if (!duellIds.length) return karte;
  const { rows } = await pool.query(
    `SELECT duell_id, user_id, count(*)::int AS beantwortet, count(*) FILTER (WHERE richtig)::int AS richtig,
            COALESCE(sum(zeit_ms), 0)::int AS zeit_ms
     FROM duell_antworten WHERE duell_id = ANY($1::uuid[]) GROUP BY duell_id, user_id`,
    [duellIds],
  );
  for (const r of rows) {
    if (!karte.has(r.duell_id)) karte.set(r.duell_id, new Map());
    karte.get(r.duell_id)!.set(r.user_id, { richtig: r.richtig, beantwortet: r.beantwortet, zeitMs: r.zeit_ms });
  }
  return karte;
};

/** Sieger bestimmen und Duell abschließen (wenn beide fertig sind oder das Duell verfallen ist). */
const abschliessen = async (duellId: string): Promise<boolean> => {
  const { rows } = await pool.query("SELECT * FROM duelle WHERE id = $1 AND status = 'laeuft'", [duellId]);
  const d = rows[0];
  if (!d) return false;
  const staende = (await staendeLaden([duellId])).get(duellId) ?? new Map<string, Spielstand>();
  const a = staende.get(d.herausforderer) ?? leererStand();
  const b = staende.get(d.gegner) ?? leererStand();
  const verfallen = d.gestartet && Date.now() - new Date(d.gestartet).getTime() > VERFALL_TAGE * 86_400_000;
  if (!verfallen && (a.beantwortet < FRAGEN_JE_DUELL || b.beantwortet < FRAGEN_JE_DUELL)) return false;
  // nicht gespielte Fragen zählen als falsch und volle Zeit
  const zeit = (s: Spielstand) => s.zeitMs + (FRAGEN_JE_DUELL - s.beantwortet) * ZEIT_JE_FRAGE_MS;
  let sieger: string | null = null;
  if (a.richtig !== b.richtig) sieger = a.richtig > b.richtig ? d.herausforderer : d.gegner;
  else if (zeit(a) !== zeit(b)) sieger = zeit(a) < zeit(b) ? d.herausforderer : d.gegner;
  const upd = await pool.query(
    "UPDATE duelle SET status = 'fertig', sieger = $2, beendet = now() WHERE id = $1 AND status = 'laeuft'",
    [duellId, sieger],
  );
  return (upd.rowCount ?? 0) > 0;
};

/** Aufräumen: alte offene Duelle löschen, verfallene laufende werten. Läuft gelegentlich bei der Lobby. */
const aufraeumen = async (): Promise<void> => {
  await pool.query(
    `DELETE FROM duelle WHERE status = 'offen' AND erstellt < now() - ($1 || ' days')::interval`,
    [String(VERFALL_TAGE)],
  );
  const { rows } = await pool.query(
    `SELECT id FROM duelle WHERE status = 'laeuft' AND gestartet < now() - ($1 || ' days')::interval LIMIT 50`,
    [String(VERFALL_TAGE)],
  );
  for (const r of rows) await abschliessen(r.id);
};

export interface DuellBilanz {
  siege: number;
  niederlagen: number;
  unentschieden: number;
  gespielt: number;
}

export const duellBilanz = async (userId: string): Promise<DuellBilanz> => {
  const { rows } = await pool.query(
    `SELECT count(*) FILTER (WHERE sieger = $1)::int AS siege,
            count(*) FILTER (WHERE sieger IS NOT NULL AND sieger <> $1)::int AS niederlagen,
            count(*) FILTER (WHERE sieger IS NULL)::int AS unentschieden,
            count(*)::int AS gespielt
     FROM duelle WHERE status = 'fertig' AND (herausforderer = $1 OR gegner = $1)`,
    [userId],
  );
  return rows[0];
};

const spielerSql = `
  hu.full_name AS h_name, hu.avatar_bild AS h_bild,
  gu.full_name AS g_name, gu.avatar_bild AS g_bild`;

/** Ein Duell aus Sicht eines Spielers (ohne richtige Antworten der noch offenen Fragen). */
const duellSicht = (d: any, ich: string, staende: Map<string, Spielstand> | undefined) => {
  const binHerausforderer = d.herausforderer === ich;
  const gegnerId = binHerausforderer ? d.gegner : d.herausforderer;
  const mein = staende?.get(ich) ?? leererStand();
  const sein = (gegnerId && staende?.get(gegnerId)) || leererStand();
  let ergebnis: 'sieg' | 'niederlage' | 'unentschieden' | null = null;
  if (d.status === 'fertig') ergebnis = d.sieger === null ? 'unentschieden' : d.sieger === ich ? 'sieg' : 'niederlage';
  return {
    id: d.id,
    kategorie: d.kategorie,
    kategorieTitel: d.kategorie_titel,
    status: d.status as 'offen' | 'laeuft' | 'fertig',
    erstellt: d.erstellt,
    beendet: d.beendet,
    ich: { name: binHerausforderer ? d.h_name : d.g_name, bild: (binHerausforderer ? d.h_bild : d.g_bild) ?? null, ...mein },
    gegner: gegnerId
      ? { name: binHerausforderer ? d.g_name : d.h_name, bild: (binHerausforderer ? d.g_bild : d.h_bild) ?? null, ...sein }
      : null,
    ergebnis,
  };
};

/** Lobby: wer sucht gerade (mit Kategorie), meine offenen/laufenden/letzten Duelle, eigene Bilanz. */
duelleRouter.get('/lobby', asyncHandler(async (req, res) => {
  const ich = req.user!.id;
  if (Math.random() < 0.1) await aufraeumen();
  // meine offenen Duelle als „sucht gerade“ markieren
  await pool.query("UPDATE duelle SET gesehen = now() WHERE herausforderer = $1 AND status = 'offen'", [ich]);

  const [offen, meine, bilanz] = await Promise.all([
    pool.query(
      `SELECT d.id, d.kategorie, d.kategorie_titel, d.erstellt, d.herausforderer,
              (d.gesehen > now() - ($2 || ' seconds')::interval) AS online,
              hu.full_name AS name, hu.avatar_bild AS bild,
              (SELECT count(*)::int FROM duelle x WHERE x.status = 'fertig' AND x.sieger = d.herausforderer) AS siege,
              (SELECT count(*)::int FROM duell_antworten a WHERE a.duell_id = d.id) AS vorgelegt
       FROM duelle d JOIN users hu ON hu.id = d.herausforderer
       WHERE d.status = 'offen' AND d.herausforderer <> $1
       ORDER BY online DESC, d.erstellt DESC LIMIT 50`,
      [ich, String(ONLINE_SEKUNDEN)],
    ),
    pool.query(
      `SELECT d.*, ${spielerSql}
       FROM duelle d
       JOIN users hu ON hu.id = d.herausforderer
       LEFT JOIN users gu ON gu.id = d.gegner
       WHERE (d.herausforderer = $1 OR d.gegner = $1)
         AND (d.status IN ('offen', 'laeuft') OR (d.status = 'fertig' AND d.beendet > now() - interval '14 days'))
       ORDER BY CASE d.status WHEN 'laeuft' THEN 0 WHEN 'offen' THEN 1 ELSE 2 END, COALESCE(d.beendet, d.gestartet, d.erstellt) DESC
       LIMIT 30`,
      [ich],
    ),
    duellBilanz(ich),
  ]);
  const staende = await staendeLaden(meine.rows.map(r => r.id));
  res.set('Cache-Control', 'no-store').json({
    suchende: offen.rows.map(r => ({
      id: r.id,
      kategorie: r.kategorie,
      kategorieTitel: r.kategorie_titel,
      erstellt: r.erstellt,
      online: r.online,
      name: r.name,
      bild: r.bild ?? null,
      siege: r.siege,
      vorgelegt: r.vorgelegt >= FRAGEN_JE_DUELL,
    })),
    meine: meine.rows.map(r => duellSicht(r, ich, staende.get(r.id))),
    bilanz,
    fragenJeDuell: FRAGEN_JE_DUELL,
    zeitJeFrageMs: ZEIT_JE_FRAGE_MS,
  });
}));

/** Duell suchen: offenes Duell mit fester Fragenliste anlegen. */
duelleRouter.post('/', asyncHandler(async (req, res) => {
  const ich = req.user!.id;
  const body = anlegenSchema.parse(req.body);
  const doppelt = new Set(body.fragen.map(f => f.q));
  if (doppelt.size !== body.fragen.length) throw httpError(400, 'Fragen doppelt');
  const { rows: offen } = await pool.query(
    "SELECT count(*)::int AS n FROM duelle WHERE herausforderer = $1 AND status = 'offen'",
    [ich],
  );
  if (offen[0].n >= 3) throw httpError(409, 'Du suchst schon in 3 Duellen. Brich eins ab oder warte auf Gegner.');
  const { rows } = await pool.query(
    `INSERT INTO duelle (kategorie, kategorie_titel, fragen, herausforderer) VALUES ($1, $2, $3, $4) RETURNING id`,
    [body.kategorie, body.kategorieTitel, JSON.stringify(body.fragen), ich],
  );
  res.status(201).json({ id: rows[0].id });
}));

/** Offenes Duell annehmen – wer zuerst kommt, spielt. */
duelleRouter.post('/:id/annehmen', asyncHandler(async (req, res) => {
  const ich = req.user!.id;
  const id = idSchema.parse(req.params.id);
  const { rowCount } = await pool.query(
    `UPDATE duelle SET gegner = $2, status = 'laeuft', gestartet = now()
     WHERE id = $1 AND status = 'offen' AND herausforderer <> $2`,
    [id, ich],
  );
  if (!rowCount) throw httpError(409, 'Dieses Duell hat schon jemand anderes angenommen.');
  // falls der Herausforderer schon vorgelegt hat, kann das Duell erst enden, wenn der Gegner fertig ist
  res.json({ id });
}));

/** Eigenes offenes Duell abbrechen. */
duelleRouter.delete('/:id', asyncHandler(async (req, res) => {
  const ich = req.user!.id;
  const id = idSchema.parse(req.params.id);
  await pool.query("DELETE FROM duelle WHERE id = $1 AND herausforderer = $2 AND status = 'offen'", [id, ich]);
  res.status(204).end();
}));

/** Spielstand eines Duells (für die Spielseite, wird alle paar Sekunden abgefragt). */
duelleRouter.get('/:id', asyncHandler(async (req, res) => {
  const ich = req.user!.id;
  const id = idSchema.parse(req.params.id);
  const { rows } = await pool.query(
    `SELECT d.*, ${spielerSql}
     FROM duelle d JOIN users hu ON hu.id = d.herausforderer LEFT JOIN users gu ON gu.id = d.gegner
     WHERE d.id = $1`,
    [id],
  );
  const d = rows[0];
  if (!d) throw httpError(404, 'Duell nicht gefunden');
  if (d.herausforderer !== ich && d.gegner !== ich) throw httpError(403, 'Nicht dein Duell');
  if (d.status === 'offen') await pool.query('UPDATE duelle SET gesehen = now() WHERE id = $1', [id]);

  const { rows: antworten } = await pool.query(
    'SELECT user_id, nr, gewaehlt, richtig, zeit_ms FROM duell_antworten WHERE duell_id = $1 ORDER BY nr',
    [id],
  );
  const meine = antworten.filter(a => a.user_id === ich);
  const gegnerId = d.herausforderer === ich ? d.gegner : d.herausforderer;
  const seine = antworten.filter(a => gegnerId && a.user_id === gegnerId);
  const fertig = d.status === 'fertig';
  const fragen = (d.fragen as { q: string; k: number }[]);
  const staende = await staendeLaden([id]);
  res.set('Cache-Control', 'no-store').json({
    ...duellSicht(d, ich, staende.get(id)),
    // richtige Antwort nur für schon beantwortete Fragen (oder wenn das Duell vorbei ist)
    fragen: fragen.map((f, i) => ({ q: f.q, k: fertig || i < meine.length ? f.k : null })),
    meineAntworten: meine.map(a => ({ nr: a.nr, gewaehlt: a.gewaehlt, richtig: a.richtig, zeitMs: a.zeit_ms })),
    // vom Gegner: wie weit er ist; ob richtig/falsch nur für Fragen, die ich selbst schon beantwortet habe
    gegnerAntworten: seine.map(a => ({
      nr: a.nr,
      richtig: fertig || a.nr < meine.length ? a.richtig : null,
      zeitMs: fertig || a.nr < meine.length ? a.zeit_ms : null,
    })),
    zeitJeFrageMs: ZEIT_JE_FRAGE_MS,
  });
}));

/** Eine Antwort abgeben (in Reihenfolge). Der Server prüft, ob sie richtig ist. */
duelleRouter.post('/:id/antwort', asyncHandler(async (req, res) => {
  const ich = req.user!.id;
  const id = idSchema.parse(req.params.id);
  const { nr, gewaehlt, zeitMs } = antwortSchema.parse(req.body);
  const { rows } = await pool.query('SELECT * FROM duelle WHERE id = $1', [id]);
  const d = rows[0];
  if (!d) throw httpError(404, 'Duell nicht gefunden');
  if (d.herausforderer !== ich && d.gegner !== ich) throw httpError(403, 'Nicht dein Duell');
  if (d.status === 'fertig') throw httpError(409, 'Duell ist schon vorbei');
  // Herausforderer darf schon vorlegen, solange das Duell noch offen ist
  const { rows: zahl } = await pool.query(
    'SELECT count(*)::int AS n FROM duell_antworten WHERE duell_id = $1 AND user_id = $2',
    [id, ich],
  );
  if (zahl[0].n !== nr) throw httpError(409, 'Falsche Reihenfolge');
  const frage = (d.fragen as { q: string; k: number }[])[nr];
  const richtig = gewaehlt !== null && gewaehlt === frage.k;
  await pool.query(
    `INSERT INTO duell_antworten (duell_id, user_id, nr, gewaehlt, richtig, zeit_ms) VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT DO NOTHING`,
    [id, ich, nr, gewaehlt, richtig, Math.min(zeitMs, ZEIT_JE_FRAGE_MS)],
  );
  let beendet = false;
  let neueErrungenschaften: unknown[] = [];
  if (nr === FRAGEN_JE_DUELL - 1 && d.status === 'laeuft') {
    beendet = await abschliessen(id);
    if (beendet) {
      neueErrungenschaften = await checkAndUnlockAchievements(ich);
      const andere = d.herausforderer === ich ? d.gegner : d.herausforderer;
      if (andere) await checkAndUnlockAchievements(andere);
    }
  }
  res.json({ richtig, k: frage.k, beendet, neueErrungenschaften });
}));
