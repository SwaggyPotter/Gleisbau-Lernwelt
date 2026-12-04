import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool';
import { asyncHandler } from '../middleware/async-handler';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth';

/**
 * Aktivität der Nutzer (Tim, 2026-11-11): wann war jemand zuletzt aktiv, wie oft, welche Apps.
 * Gemeldet wird beim Öffnen einer Seite/App und höchstens alle paar Minuten bei Bedienung (Tippen, Klicken).
 * Mit Konto (auch Gastkonto) wird die Aktivität dem Konto zugeordnet, sonst nur einer zufälligen
 * Geräte-ID aus dem localStorage. Keine IP-Adressen, keine Inhalte – nur Zeitpunkt, Seite/App, Anzahl.
 * Einträge älter als 180 Tage (Tageswerte) werden gelöscht.
 */
export const aktivitaetRouter = Router();

const meldeSchema = z.object({
  clientId: z.string().regex(/^[A-Za-z0-9-]{8,64}$/),
  art: z.enum(['seite', 'aktion']),
  pfad: z.string().max(200).regex(/^\/[A-Za-z0-9/_\-]*$/).optional(),
});

/** Pfad → App-Schlüssel (erste zwei Ebenen, z. B. /zusatz/schotterbett, /berufsschule/formelsammlung/pfeilhoehe) */
function appAusPfad(pfad?: string): string | null {
  if (!pfad || pfad === '/') return null;
  const teile = pfad.split('/').filter(Boolean);
  if (!teile.length) return null;
  if (teile[0] === 'berufsschule') return '/' + teile.slice(0, 3).join('/');
  return '/' + teile.slice(0, 2).join('/');
}

aktivitaetRouter.post('/', optionalAuth, asyncHandler(async (req, res) => {
  const { clientId, art, pfad } = meldeSchema.parse(req.body);
  const userId = req.user?.id ?? null;
  const schluessel = userId ? `user:${userId}` : `geraet:${clientId}`;
  const app = art === 'seite' ? appAusPfad(pfad) : null;

  await pool.query(
    `INSERT INTO aktivitaet (schluessel, user_id, client_id, erste, zuletzt, letzte_seite)
     VALUES ($1, $2, $3, now(), now(), $4)
     ON CONFLICT (schluessel) DO UPDATE SET zuletzt = now(), client_id = $3,
       letzte_seite = COALESCE($4, aktivitaet.letzte_seite)`,
    [schluessel, userId, clientId, app],
  );
  await pool.query(
    `INSERT INTO aktivitaet_tage (schluessel, tag, aktionen, seiten)
     VALUES ($1, (now() AT TIME ZONE 'Europe/Berlin')::date, 1, $2)
     ON CONFLICT (schluessel, tag) DO UPDATE SET aktionen = aktivitaet_tage.aktionen + 1, seiten = aktivitaet_tage.seiten + $2`,
    [schluessel, art === 'seite' ? 1 : 0],
  );
  if (app) {
    await pool.query(
      `INSERT INTO aktivitaet_apps (schluessel, app, anzahl, zuletzt) VALUES ($1, $2, 1, now())
       ON CONFLICT (schluessel, app) DO UPDATE SET anzahl = aktivitaet_apps.anzahl + 1, zuletzt = now()`,
      [schluessel, app],
    );
  }
  if (Math.random() < 0.01) {
    await pool.query("DELETE FROM aktivitaet_tage WHERE tag < (now() - interval '180 days')::date");
  }
  res.status(204).end();
}));

/** Übersicht für den Admin: je Konto/Gerät zuletzt aktiv, aktive Tage, Aufrufe, meistgenutzte Apps. */
aktivitaetRouter.get('/', requireAuth, requireAdmin, asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT a.schluessel, a.user_id, u.full_name, u.email, u.role, (u.gast_code IS NOT NULL) AS gast,
           a.erste, a.zuletzt, a.letzte_seite,
           COALESCE(t7.tage, 0)::int AS tage7, COALESCE(t30.tage, 0)::int AS tage30,
           COALESCE(t30.aktionen, 0)::int AS aktionen30, COALESCE(tg.tage, 0)::int AS tage_gesamt,
           COALESCE(heute.aktionen, 0)::int AS aktionen_heute,
           (SELECT json_agg(x ORDER BY x.anzahl DESC) FROM (
              SELECT app, anzahl, zuletzt FROM aktivitaet_apps p WHERE p.schluessel = a.schluessel ORDER BY anzahl DESC LIMIT 5
            ) x) AS apps
    FROM aktivitaet a
    LEFT JOIN users u ON u.id = a.user_id
    LEFT JOIN LATERAL (SELECT count(*) AS tage FROM aktivitaet_tage d WHERE d.schluessel = a.schluessel AND d.tag > current_date - 7) t7 ON true
    LEFT JOIN LATERAL (SELECT count(*) AS tage, sum(aktionen) AS aktionen FROM aktivitaet_tage d WHERE d.schluessel = a.schluessel AND d.tag > current_date - 30) t30 ON true
    LEFT JOIN LATERAL (SELECT count(*) AS tage FROM aktivitaet_tage d WHERE d.schluessel = a.schluessel) tg ON true
    LEFT JOIN LATERAL (SELECT aktionen FROM aktivitaet_tage d WHERE d.schluessel = a.schluessel AND d.tag = (now() AT TIME ZONE 'Europe/Berlin')::date) heute ON true
    ORDER BY a.zuletzt DESC
    LIMIT 500`);
  res.set('Cache-Control', 'no-store').json({ eintraege: rows });
}));

/**
 * Kontenübersicht für den Admin (Tim, 2026-11-19): ALLE Konten (ohne Tycoon-Bots), auch wer seit Beginn der
 * Aktivitätserfassung (11.11.2026) nicht mehr da war. Je Konto: Gast-Code, angelegt, letzte Anmeldung, aktive Tage
 * der letzten 30 Tage, Meldungen, Quiz-Antworten, Forum-Beiträge, meistgenutzte Apps. Dazu die App-Rangliste.
 */
aktivitaetRouter.get('/uebersicht', requireAuth, requireAdmin, asyncHandler(async (_req, res) => {
  const konten = await pool.query(`
    SELECT u.id, u.full_name, u.email, u.role, u.year, u.created_at, u.expires_at, u.gast_code,
           gc.bezeichnung AS gast_gruppe, u.gast_gesperrt, u.datenschutz_am, u.datenschutz_version,
           a.erste, a.zuletzt, a.letzte_seite,
           (SELECT max(s.created_at) FROM sessions s WHERE s.user_id = u.id) AS letzte_anmeldung,
           (SELECT count(*) FROM sessions s WHERE s.user_id = u.id AND s.expires_at > now())::int AS sitzungen,
           (SELECT count(*) FROM aktivitaet_tage d WHERE d.schluessel = 'user:' || u.id)::int AS tage_gesamt,
           (SELECT COALESCE(sum(d.aktionen), 0) FROM aktivitaet_tage d WHERE d.schluessel = 'user:' || u.id)::int AS aktionen_gesamt,
           (SELECT json_agg(json_build_object('tag', d.tag, 'aktionen', d.aktionen) ORDER BY d.tag)
              FROM aktivitaet_tage d WHERE d.schluessel = 'user:' || u.id AND d.tag > current_date - 30) AS tage,
           (SELECT json_agg(x ORDER BY x.anzahl DESC) FROM (
              SELECT p.app, p.anzahl, p.zuletzt FROM aktivitaet_apps p WHERE p.schluessel = 'user:' || u.id
              ORDER BY p.anzahl DESC LIMIT 6) x) AS apps,
           (SELECT json_agg(json_build_object('am', r.created_at, 'thema', r.topic, 'frage', left(r.question, 140),
                     'grund', r.reason, 'kommentar', left(r.comment, 200), 'erledigt', r.erledigt) ORDER BY r.created_at DESC)
              FROM question_reports r WHERE r.user_id = u.id) AS meldungen,
           (SELECT COALESCE(sum(m.correct + m.wrong), 0) FROM module_stats m WHERE m.user_id = u.id)::int AS quiz_antworten,
           (SELECT COALESCE(sum(m.correct), 0) FROM module_stats m WHERE m.user_id = u.id)::int AS quiz_richtig,
           -- schwächstes Modul (mind. 5 Antworten, unter 60 % richtig) für den Warnhinweis an der Personen-Kachel
           (SELECT json_build_object('modul', m.module_key, 'antworten', m.correct + m.wrong, 'richtig', m.correct)
              FROM module_stats m WHERE m.user_id = u.id AND m.correct + m.wrong >= 5 AND m.correct * 100 < 60 * (m.correct + m.wrong)
              ORDER BY m.correct::float / (m.correct + m.wrong), m.wrong DESC LIMIT 1) AS schwaechstes,
           (SELECT count(*) FROM forum_posts f WHERE f.author_id = u.id)::int AS forum_beitraege,
           -- Spuren auch vor Beginn der Aktivitätserfassung: zuletzt geübt (Quiz-Statistik) bzw. Tycoon gespeichert
           (SELECT max(m.updated_at) FROM module_stats m WHERE m.user_id = u.id) AS zuletzt_geuebt,
           (SELECT t.updated_at FROM tycoon_saves t WHERE t.user_id = u.id) AS zuletzt_tycoon,
           (SELECT json_agg(x ORDER BY x.antworten DESC) FROM (
              SELECT m.module_key AS modul, (m.correct + m.wrong)::int AS antworten, m.correct::int AS richtig
              FROM module_stats m WHERE m.user_id = u.id AND m.correct + m.wrong > 0
              ORDER BY m.correct + m.wrong DESC LIMIT 6) x) AS quiz_module
    FROM users u
    LEFT JOIN gast_codes gc ON gc.code = u.gast_code
    LEFT JOIN aktivitaet a ON a.schluessel = 'user:' || u.id
    WHERE u.email NOT LIKE '%@bots.gleisbau.invalid'
    ORDER BY a.zuletzt DESC NULLS LAST, u.created_at DESC`);

  // App-Nutzung, getrennt nach Admin/kein Admin (die Seite blendet Admins standardmäßig aus)
  const apps = await pool.query(`
    SELECT p.app, (u.role = 'admin') IS TRUE AS admin, a.user_id IS NULL AS ohne_konto,
           sum(p.anzahl)::int AS aufrufe, count(DISTINCT p.schluessel)::int AS personen, max(p.zuletzt) AS zuletzt
    FROM aktivitaet_apps p
    JOIN aktivitaet a ON a.schluessel = p.schluessel
    LEFT JOIN users u ON u.id = a.user_id
    GROUP BY p.app, 2, 3`);

  // Quiz-/Übungsnutzung je Modul (Antworten), ebenfalls getrennt nach Admin
  const module = await pool.query(`
    SELECT m.module_key AS modul, (u.role = 'admin') AS admin,
           sum(m.correct + m.wrong)::int AS antworten, sum(m.correct)::int AS richtig, count(*)::int AS personen
    FROM module_stats m JOIN users u ON u.id = m.user_id
    WHERE u.email NOT LIKE '%@bots.gleisbau.invalid' AND m.correct + m.wrong > 0
    GROUP BY 1, 2`);

  const ohneKonto = await pool.query(`
    SELECT count(*)::int AS meldungen FROM question_reports WHERE user_id IS NULL`);

  res.set('Cache-Control', 'no-store').json({
    konten: konten.rows,
    apps: apps.rows,
    module: module.rows,
    meldungenOhneKonto: ohneKonto.rows[0]?.meldungen ?? 0,
  });
}));

/**
 * Detailansicht einer Person für den Admin (Tim, 2026-12-04): alles, was hilft zu sehen, wo jemand beim Lernen
 * Probleme hat – Quote je App/Quiz, falsch beantwortete Fragen, Meldungen, genutzte Apps, Lern-/Aktivitätstage.
 * Daumen-Bewertungen werden bewusst NICHT je Person gezeigt (den Azubis ist zugesagt, dass das niemand sieht).
 */
aktivitaetRouter.get('/person/:id', requireAuth, requireAdmin, asyncHandler(async (req, res) => {
  const id = z.string().uuid().parse(req.params.id);
  const person = await pool.query(`
    SELECT u.id, u.full_name, u.role, u.year, u.created_at, u.expires_at, u.gast_code, gc.bezeichnung AS gast_gruppe,
           u.gast_gesperrt, u.datenschutz_am, a.erste, a.zuletzt, a.letzte_seite,
           (SELECT max(s.created_at) FROM sessions s WHERE s.user_id = u.id) AS letzte_anmeldung,
           (SELECT count(*) FROM sessions s WHERE s.user_id = u.id AND s.expires_at > now())::int AS sitzungen,
           (SELECT t.updated_at FROM tycoon_saves t WHERE t.user_id = u.id) AS zuletzt_tycoon
    FROM users u
    LEFT JOIN gast_codes gc ON gc.code = u.gast_code
    LEFT JOIN aktivitaet a ON a.schluessel = 'user:' || u.id
    WHERE u.id = $1`, [id]);
  if (!person.rows[0]) { res.status(404).json({ error: 'Konto nicht gefunden' }); return; }

  const schluessel = 'user:' + id;
  const [module, apps, tage, lernTage, fragen, meldungen, forum, abzeichen] = await Promise.all([
    pool.query(`SELECT module_key AS modul, correct::int AS richtig, wrong::int AS falsch, streak::int AS serie,
                       best_streak::int AS beste_serie, updated_at AS zuletzt
                FROM module_stats WHERE user_id = $1 AND correct + wrong > 0 ORDER BY updated_at DESC`, [id]),
    pool.query(`SELECT app, anzahl::int, zuletzt FROM aktivitaet_apps WHERE schluessel = $1 ORDER BY anzahl DESC`, [schluessel]),
    pool.query(`SELECT tag, aktionen::int, seiten::int FROM aktivitaet_tage WHERE schluessel = $1 AND tag > current_date - 90 ORDER BY tag`, [schluessel]),
    pool.query(`SELECT tag FROM lern_tage WHERE user_id = $1 AND tag > current_date - 90 ORDER BY tag`, [id]),
    pool.query(`SELECT module_key AS modul, frage_id, frage, richtig, falsch, zuletzt_richtig, zuletzt
                FROM frage_versuche WHERE user_id = $1 AND falsch > 0
                ORDER BY zuletzt_richtig ASC, falsch DESC, zuletzt DESC LIMIT 200`, [id]),
    pool.query(`SELECT created_at AS am, topic AS thema, question AS frage, reason AS grund, comment AS kommentar,
                       erledigt, erledigt_notiz
                FROM question_reports WHERE user_id = $1 ORDER BY created_at DESC`, [id]),
    pool.query(`SELECT p.created_at AS am, t.title AS thema, left(p.body, 200) AS text
                FROM forum_posts p JOIN forum_threads t ON t.id = p.thread_id
                WHERE p.author_id = $1 ORDER BY p.created_at DESC LIMIT 20`, [id]).catch(() => ({ rows: [] })),
    pool.query(`SELECT a.title AS titel, a.icon, ua.unlocked_at AS am FROM user_achievements ua
                JOIN achievements a ON a.key = ua.achievement_key WHERE ua.user_id = $1 ORDER BY ua.unlocked_at DESC`, [id]),
  ]);

  res.set('Cache-Control', 'no-store').json({
    person: person.rows[0],
    module: module.rows,
    apps: apps.rows,
    tage: tage.rows,
    lernTage: lernTage.rows.map(r => r.tag),
    fragen: fragen.rows,
    meldungen: meldungen.rows,
    forum: forum.rows,
    abzeichen: abzeichen.rows,
  });
}));
