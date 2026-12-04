import { createHash } from 'crypto';
import { Router, RequestHandler } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { asyncHandler } from '../middleware/async-handler';
import { httpError } from '../middleware/error-handler';
import { resolveSession } from '../sessions';

/**
 * Forum. Seit 2026-11-15 (Tim: „Forum freischalten – alle mit Seiten-Login“) zwei Wege hinein:
 *  1. mit Konto (Bearer-Token, auch Gastzugänge) – Autor = Name des Kontos
 *  2. nur Seiten-Login: Header `x-glw-gate` = SHA-256(Seitenpasswort + Salt), also derselbe Wert wie das
 *     Gate-Cookie (deploy/Caddyfile). Autor = frei gewählter Anzeigename (`x-forum-name`), eigene Beiträge
 *     erkennt der Server am Geräte-Schlüssel `x-forum-key` (nur als Hash gespeichert).
 * Ohne eins von beiden: 401 – das Forum bleibt hinter dem Seiten-Login (Seite privat bis Impressum).
 * Löschen: Autor selbst oder Admin. Schreib-Bremse: höchstens 8 Beiträge in 10 Minuten je Schreiber.
 */
export const forumRouter = Router();

/**
 * Gültige Gate-Cookie-Werte (SHA-256(Passwort + ":glw-gate-cookie-v1")): aktuelles und frühere Seiten-Passwörter,
 * damit beim Passwortwechsel niemand abgemeldet wird (2026-11-23). Zusätzlich kommagetrennt aus GATE_COOKIE_HASH.
 */
const GATE_HASHES = new Set([
  '4889303d4866ba4eb79fea762d367b6f63190d3c6470853dd09168521d96c1d4',
  'eca3dbf650628f397ba910a9382de9595488fe9996a4d1887fd36ca36493ad1c',
  ...(process.env.GATE_COOKIE_HASH ?? '').split(',').map((x) => x.trim()).filter(Boolean),
]);

export const KATEGORIEN = ['allgemein', 'fragen', 'pruefung', 'baustelle', 'technik', 'offtopic'] as const;

interface ForumNutzer { userId: string | null; gastKey: string | null; name: string; admin: boolean }
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express { interface Request { forum?: ForumNutzer } }
}

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const nameSchema = z.string().trim().min(2).max(40).regex(/^[\p{L}\p{N} ._'-]+$/u, 'Name: nur Buchstaben, Zahlen, Leerzeichen');

/** Wer schreibt? Konto (Token) oder Seiten-Login (Gate-Nachweis + Geräte-Schlüssel). */
export const forumZugang: RequestHandler = asyncHandler(async (req, _res, next) => {
  const token = /^Bearer\s+(.+)$/i.exec(req.headers.authorization ?? '')?.[1]?.trim();
  if (token) {
    const user = await resolveSession(token);
    if (user) {
      req.user = user;
      req.forum = { userId: user.id, gastKey: null, name: user.fullName ?? 'Nutzer', admin: user.role === 'admin' };
      return next();
    }
  }
  const gate = String(req.headers['x-glw-gate'] ?? '');
  if (gate && GATE_HASHES.has(gate)) {
    const key = String(req.headers['x-forum-key'] ?? '');
    const nameRoh = decodeURIComponent(String(req.headers['x-forum-name'] ?? ''));
    const name = nameSchema.safeParse(nameRoh);
    req.forum = { userId: null, gastKey: /^[a-zA-Z0-9-]{16,64}$/.test(key) ? sha(key) : null, name: name.success ? name.data : '', admin: false };
    return next();
  }
  throw httpError(401, 'Bitte auf der Seite anmelden');
});

// Schreib-Bremse (im Speicher, reicht für einen Server)
const schreibZeiten = new Map<string, number[]>();
function bremse(f: ForumNutzer, ip: string): void {
  const wer = f.userId ?? f.gastKey ?? ip;
  const jetzt = Date.now();
  const liste = (schreibZeiten.get(wer) ?? []).filter(t => jetzt - t < 10 * 60_000);
  if (liste.length >= 8 && !f.admin) throw httpError(429, 'Kurz durchatmen – zu viele Beiträge in kurzer Zeit.');
  liste.push(jetzt);
  schreibZeiten.set(wer, liste);
}

/** Schreiben braucht einen Namen und (ohne Konto) einen Geräte-Schlüssel. */
function schreiber(req: Express.Request): ForumNutzer {
  const f = req.forum!;
  if (!f.userId) {
    if (!f.gastKey) throw httpError(400, 'Geräte-Schlüssel fehlt – Seite neu laden.');
    if (!f.name) throw httpError(400, 'Bitte zuerst einen Anzeigenamen wählen.');
  }
  return f;
}

const threadSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(1).max(5000),
  kategorie: z.enum(KATEGORIEN).default('allgemein'),
});
const postSchema = z.object({ body: z.string().trim().min(1).max(5000) });

interface ThreadRow {
  id: number; title: string; kategorie: string; author_id: string | null; gast_key: string | null; author_name: string;
  ist_gast: boolean; created_at: string; last_post_at: string; post_count: number; letzter_name: string | null; anfang: string | null;
}

const darf = (autorId: string | null, gastKey: string | null, f?: ForumNutzer) =>
  !!f && (f.admin || (!!autorId && autorId === f.userId) || (!!gastKey && gastKey === f.gastKey));

const toThread = (r: ThreadRow, f?: ForumNutzer) => ({
  id: r.id,
  title: r.title,
  kategorie: r.kategorie,
  authorName: r.author_name,
  istGast: r.ist_gast,
  createdAt: r.created_at,
  lastPostAt: r.last_post_at,
  postCount: r.post_count,
  letzterName: r.letzter_name,
  anfang: r.anfang,
  canDelete: darf(r.author_id, r.gast_key, f),
});

const AUTOR = `COALESCE(u.full_name, t.gast_name, 'Unbekannt')`;

forumRouter.get('/threads', asyncHandler(async (req, res) => {
  const { rows } = await pool.query<ThreadRow>(
    `SELECT t.id, t.title, t.kategorie, t.author_id, t.gast_key, ${AUTOR} AS author_name, (t.author_id IS NULL) AS ist_gast,
            t.created_at, t.last_post_at,
            (SELECT count(*)::int FROM forum_posts p WHERE p.thread_id = t.id) AS post_count,
            (SELECT COALESCE(u2.full_name, p.gast_name) FROM forum_posts p LEFT JOIN users u2 ON u2.id = p.author_id
              WHERE p.thread_id = t.id ORDER BY p.created_at DESC LIMIT 1) AS letzter_name,
            (SELECT left(p.body, 160) FROM forum_posts p WHERE p.thread_id = t.id ORDER BY p.created_at LIMIT 1) AS anfang
       FROM forum_threads t LEFT JOIN users u ON u.id = t.author_id
      ORDER BY t.last_post_at DESC LIMIT 200`,
  );
  res.json({ threads: rows.map(r => toThread(r, req.forum)), kategorien: KATEGORIEN, ich: { name: req.forum?.name ?? '', konto: !!req.forum?.userId } });
}));

forumRouter.post('/threads', asyncHandler(async (req, res) => {
  const f = schreiber(req);
  const { title, body, kategorie } = threadSchema.parse(req.body);
  bremse(f, req.ip ?? '');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const t = await client.query(
      'INSERT INTO forum_threads (title, kategorie, author_id, gast_name, gast_key) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [title, kategorie, f.userId, f.userId ? null : f.name, f.userId ? null : f.gastKey],
    );
    await client.query('INSERT INTO forum_posts (thread_id, author_id, gast_name, gast_key, body) VALUES ($1, $2, $3, $4, $5)',
      [t.rows[0].id, f.userId, f.userId ? null : f.name, f.userId ? null : f.gastKey, body]);
    await client.query('COMMIT');
    res.status(201).json({ id: t.rows[0].id });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}));

forumRouter.get('/threads/:id', asyncHandler(async (req, res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const t = await pool.query<ThreadRow>(
    `SELECT t.id, t.title, t.kategorie, t.author_id, t.gast_key, ${AUTOR} AS author_name, (t.author_id IS NULL) AS ist_gast,
            t.created_at, t.last_post_at, 0 AS post_count, NULL AS letzter_name, NULL AS anfang
       FROM forum_threads t LEFT JOIN users u ON u.id = t.author_id WHERE t.id = $1`,
    [id],
  );
  if (!t.rows[0]) throw httpError(404, 'Thema nicht gefunden');
  const posts = await pool.query(
    `SELECT p.id, p.author_id, p.gast_key, COALESCE(u.full_name, p.gast_name, 'Unbekannt') AS author_name, (p.author_id IS NULL) AS ist_gast,
            p.body, p.created_at
       FROM forum_posts p LEFT JOIN users u ON u.id = p.author_id WHERE p.thread_id = $1 ORDER BY p.created_at`,
    [id],
  );
  res.json({
    thread: toThread(t.rows[0], req.forum),
    posts: posts.rows.map(p => ({
      id: p.id,
      authorName: p.author_name,
      istGast: p.ist_gast,
      body: p.body,
      createdAt: p.created_at,
      canDelete: darf(p.author_id, p.gast_key, req.forum),
    })),
  });
}));

forumRouter.post('/threads/:id/posts', asyncHandler(async (req, res) => {
  const f = schreiber(req);
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const { body } = postSchema.parse(req.body);
  bremse(f, req.ip ?? '');
  const exists = await pool.query('SELECT 1 FROM forum_threads WHERE id = $1', [id]);
  if (!exists.rowCount) throw httpError(404, 'Thema nicht gefunden');
  await pool.query('INSERT INTO forum_posts (thread_id, author_id, gast_name, gast_key, body) VALUES ($1, $2, $3, $4, $5)',
    [id, f.userId, f.userId ? null : f.name, f.userId ? null : f.gastKey, body]);
  await pool.query('UPDATE forum_threads SET last_post_at = now() WHERE id = $1', [id]);
  res.status(201).json({ ok: true });
}));

forumRouter.delete('/posts/:id', asyncHandler(async (req, res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const { rows } = await pool.query('SELECT author_id, gast_key FROM forum_posts WHERE id = $1', [id]);
  if (!rows[0]) throw httpError(404, 'Beitrag nicht gefunden');
  if (!darf(rows[0].author_id, rows[0].gast_key, req.forum)) throw httpError(403, 'Nicht erlaubt');
  await pool.query('DELETE FROM forum_posts WHERE id = $1', [id]);
  res.status(204).send();
}));

forumRouter.delete('/threads/:id', asyncHandler(async (req, res) => {
  const id = z.coerce.number().int().positive().parse(req.params.id);
  const { rows } = await pool.query('SELECT author_id, gast_key FROM forum_threads WHERE id = $1', [id]);
  if (!rows[0]) throw httpError(404, 'Thema nicht gefunden');
  if (!darf(rows[0].author_id, rows[0].gast_key, req.forum)) throw httpError(403, 'Nicht erlaubt');
  await pool.query('DELETE FROM forum_threads WHERE id = $1', [id]);
  res.status(204).send();
}));
