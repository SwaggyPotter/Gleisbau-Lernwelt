import bcrypt from 'bcryptjs';
import { createServer } from './server';
import { config } from './config';
import { logger } from './logger';
import { pool } from './db/pool';
import { purgeDueDeletedUsers } from './user-deletion';
import { starteTycoonBots } from './tycoon-bots';
import { seedAchievements } from './achievements';
import { duellTabellenAnlegen } from './routes/duelle';
import { kleineisenBilderTabelleAnlegen } from './routes/kleineisen-bilder';
import { quizshowTabellen } from './routes/quizshow';
import { guruTabellen, starteGuruArbeiter, starteGuruNachtschicht } from './routes/guru';

const app = createServer();

const runStartupMigrations = async () => {
  try {
    // Ensure registration_keys has full_name column
    await pool.query('ALTER TABLE registration_keys ADD COLUMN IF NOT EXISTS full_name text');
    // Fill missing names with placeholder, then enforce NOT NULL
    await pool.query("UPDATE registration_keys SET full_name = COALESCE(full_name, 'Unbenannt')");
    await pool.query('ALTER TABLE registration_keys ALTER COLUMN full_name SET NOT NULL');

    // Allow users without password for key-based onboarding
    await pool.query('ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS deletion_scheduled_at timestamptz');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS deletion_due_at timestamptz');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_users_deletion_due_at ON users(deletion_due_at)');

    // Gastzugang (2026-11-05): Gast-Passwoerter + Kurzzeitkonten, Meldungen zu Fragen
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS expires_at timestamptz');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS gast_code text');
    // Profilbild (2026-11-19): kleine Data-URL (256×256), nur fürs eigene Profil
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_bild text');
    await pool.query(`CREATE TABLE IF NOT EXISTS gast_codes (
      code text PRIMARY KEY,
      bezeichnung text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      expires_at timestamptz NOT NULL,
      max_uses integer NOT NULL DEFAULT 30,
      uses integer NOT NULL DEFAULT 0,
      created_by uuid REFERENCES users(id) ON DELETE SET NULL
    )`);
    await pool.query('CREATE INDEX IF NOT EXISTS idx_users_gast_code ON users(gast_code)');
    await pool.query(`CREATE TABLE IF NOT EXISTS question_reports (
      id bigserial PRIMARY KEY,
      user_id uuid REFERENCES users(id) ON DELETE SET NULL,
      question_id text NOT NULL,
      topic text NOT NULL,
      question text NOT NULL,
      reason text NOT NULL,
      comment text,
      erledigt boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query('ALTER TABLE question_reports ADD COLUMN IF NOT EXISTS anonym boolean NOT NULL DEFAULT false');
    // Meldungen an einem Ort (2026-11-06): Doppelschutz beim Nachschicken + Notiz, was behoben wurde
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS gast_gesperrt boolean NOT NULL DEFAULT false');
    await pool.query('ALTER TABLE question_reports ADD COLUMN IF NOT EXISTS client_id text');
    await pool.query('ALTER TABLE question_reports ADD COLUMN IF NOT EXISTS erledigt_am timestamptz');
    await pool.query('ALTER TABLE question_reports ADD COLUMN IF NOT EXISTS erledigt_notiz text');
    await pool.query('CREATE UNIQUE INDEX IF NOT EXISTS question_reports_client_id ON question_reports (client_id) WHERE client_id IS NOT NULL');
    await pool.query(`CREATE TABLE IF NOT EXISTS app_status (
      tile_id text PRIMARY KEY,
      status text NOT NULL DEFAULT 'ungeprueft',
      sichtbarkeit text NOT NULL DEFAULT 'azubis',
      updated_at timestamptz NOT NULL DEFAULT now(),
      updated_by uuid REFERENCES users(id) ON DELETE SET NULL
    )`);
    // Eigene Ordner-Aufteilung der Startseite (Tim 2026-11-15), eine Zeile mit id = 1
    await pool.query(`CREATE TABLE IF NOT EXISTS startseite_layout (
      id integer PRIMARY KEY,
      layout jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now(),
      updated_by uuid REFERENCES users(id) ON DELETE SET NULL
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS quiz_aenderungen (
      topic_id text NOT NULL,
      question_id text NOT NULL,
      daten jsonb NOT NULL,
      geaendert_am timestamptz NOT NULL DEFAULT now(),
      geaendert_von uuid REFERENCES users(id) ON DELETE SET NULL,
      PRIMARY KEY (topic_id, question_id)
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS glossar_freigaben (
      begriff_id text PRIMARY KEY,
      pruefsumme text NOT NULL,
      geprueft_am timestamptz NOT NULL DEFAULT now(),
      geprueft_von uuid REFERENCES users(id) ON DELETE SET NULL
    )`);
    // Postfach (2026-11-10): persönliche Nachrichten, z. B. vom Admin an ein (Gast-)Konto
    await pool.query(`CREATE TABLE IF NOT EXISTS nachrichten (
      id serial PRIMARY KEY,
      empfaenger_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      absender_id uuid REFERENCES users(id) ON DELETE SET NULL,
      betreff text NOT NULL,
      text text NOT NULL,
      link text,
      link_text text,
      erstellt_am timestamptz NOT NULL DEFAULT now(),
      gelesen_am timestamptz
    )`);
    await pool.query('CREATE INDEX IF NOT EXISTS nachrichten_empfaenger_idx ON nachrichten (empfaenger_id, erstellt_am DESC)');
    // Aktivität (2026-11-11): zuletzt aktiv, aktive Tage, geöffnete Apps – je Konto bzw. anonymem Gerät
    await pool.query(`CREATE TABLE IF NOT EXISTS aktivitaet (
      schluessel text PRIMARY KEY,
      user_id uuid REFERENCES users(id) ON DELETE CASCADE,
      client_id text,
      erste timestamptz NOT NULL DEFAULT now(),
      zuletzt timestamptz NOT NULL DEFAULT now(),
      letzte_seite text
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS aktivitaet_tage (
      schluessel text NOT NULL REFERENCES aktivitaet(schluessel) ON DELETE CASCADE,
      tag date NOT NULL,
      aktionen int NOT NULL DEFAULT 0,
      seiten int NOT NULL DEFAULT 0,
      PRIMARY KEY (schluessel, tag)
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS aktivitaet_apps (
      schluessel text NOT NULL REFERENCES aktivitaet(schluessel) ON DELETE CASCADE,
      app text NOT NULL,
      anzahl int NOT NULL DEFAULT 0,
      zuletzt timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (schluessel, app)
    )`);
    // Quiz-Show für Vorträge (2026-11-11)
    await quizshowTabellen();
    // Gleisbau-Guru (2026-11-13): Admin-Chatbot mit eigenem Markdown-Gedaechtnis
    await guruTabellen();

    // Hat sich das Admin-Passwort in .env geändert, alle alten Admin-Sitzungen beenden
    // (2026-11-15: Admin-Passwort vom gemeinsamen Seiten-Passwort getrennt – alte Tokens in
    // Azubi-Browsern dürfen danach nicht weiter als Admin gelten).
    const bisherAdmin = await pool.query<{ id: string; password_hash: string }>(
      'SELECT id, password_hash FROM users WHERE email = $1', [config.adminEmail],
    );
    const altesHash = bisherAdmin.rows[0]?.password_hash;
    const passwortGeaendert = !!altesHash && !(await bcrypt.compare(config.adminPassword, altesHash));
    const adminPasswordHash = await bcrypt.hash(config.adminPassword, 10);
    if (passwortGeaendert) {
      await pool.query('DELETE FROM sessions WHERE user_id = $1', [bisherAdmin.rows[0].id]);
      logger.warn('Admin-Passwort geändert – alle Admin-Sitzungen beendet');
    }
    await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, key_used)
       VALUES ('Administrator', $1, $2, 'admin', NULL)
       ON CONFLICT (email) DO UPDATE
       SET full_name = EXCLUDED.full_name,
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           key_used = EXCLUDED.key_used`,
      [config.adminEmail, adminPasswordHash],
    );

    // Delete known demo keys and normalise any legacy multi-use keys
    await pool.query("DELETE FROM registration_keys WHERE key IN ('J1-DEMO-001', 'J2-DEMO-002', 'J3-DEMO-003')");
    await pool.query('UPDATE registration_keys SET max_uses = 1 WHERE max_uses > 1');

    // Quiz tables
    await pool.query(`CREATE TABLE IF NOT EXISTS quiz_sessions (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid REFERENCES users(id),
      field_id text NOT NULL,
      current_index integer NOT NULL DEFAULT 0,
      is_complete boolean NOT NULL DEFAULT false,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS quiz_answers (
      session_id uuid REFERENCES quiz_sessions(id) ON DELETE CASCADE,
      question_id text NOT NULL,
      choice_index integer NOT NULL,
      is_correct boolean NOT NULL,
      answered_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (session_id, question_id)
    )`);

    // Sync learning fields with canonical list
    const fields = [
      { id: 'lf-01', title: 'Baustellen einrichten', description: 'Sicherheit, Organisation, Baustelleneinrichtung', year: 1, tag: 'Sicherheit & Organisation' },
      { id: 'lf-10', title: 'Gleisanlagen neu bauen', description: 'Gleisaufbau, Schotter, Schwellen, Schienen', year: 2, tag: 'Neubau Gleis' },
      { id: 'lf-11', title: 'Gleisbögen herstellen und einmessen', description: 'Vermessung, Gleislage, Radien', year: 3, tag: 'Gleisbögen' },
      { id: 'lf-12', title: 'Weichen montieren und einmessen', description: 'Weichenarten, Einbau, Kontrolle', year: 3, tag: 'Weichen' },
      { id: 'lf-13', title: 'Weichen bauen und instand halten', description: 'Weichenaufbau, Einbau, Instandhaltung und sichere Weichenarbeit', year: 3, tag: 'Weichentechnik' },
      { id: 'lf-14', title: 'Sonderbauformen und besondere Gleisanlagen herstellen und instand halten', description: 'Sonderbauformen, Bahnuebergaenge, feste Fahrbahn und komplexe Gleisbereiche', year: 3, tag: 'Spezialthemen Gleisbau' },
    ];

    for (const f of fields) {
      await pool.query(
        `INSERT INTO learning_fields (id, title, description, year, tag)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, year = EXCLUDED.year, tag = EXCLUDED.tag`,
        [f.id, f.title, f.description, f.year, f.tag],
      );
    }

    const ids = fields.map(f => `'${f.id}'`).join(',');
    await pool.query(`DELETE FROM learning_fields WHERE id NOT IN (${ids})`);

    // Profil-System: Sessions, modul-uebergreifende Statistiken, Errungenschaften, Einstellungen
    await pool.query(`CREATE TABLE IF NOT EXISTS sessions (
      token text PRIMARY KEY,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at timestamptz NOT NULL DEFAULT now(),
      expires_at timestamptz NOT NULL
    )`);
    await pool.query('CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)');
    await pool.query('CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at)');

    await pool.query(`CREATE TABLE IF NOT EXISTS module_stats (
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module_key text NOT NULL,
      correct integer NOT NULL DEFAULT 0 CHECK (correct >= 0),
      wrong integer NOT NULL DEFAULT 0 CHECK (wrong >= 0),
      streak integer NOT NULL DEFAULT 0 CHECK (streak >= 0),
      best_streak integer NOT NULL DEFAULT 0 CHECK (best_streak >= 0),
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, module_key)
    )`);

    await pool.query(`CREATE TABLE IF NOT EXISTS achievements (
      key text PRIMARY KEY,
      title text NOT NULL,
      description text NOT NULL,
      icon text NOT NULL
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS user_achievements (
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      achievement_key text NOT NULL REFERENCES achievements(key) ON DELETE CASCADE,
      unlocked_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, achievement_key)
    )`);

    await pool.query(`CREATE TABLE IF NOT EXISTS user_settings (
      user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      bevorzugtes_lehrjahr smallint CHECK (bevorzugtes_lehrjahr BETWEEN 1 AND 3),
      errungenschaften_hinweise boolean NOT NULL DEFAULT true,
      skin text NOT NULL DEFAULT 'standard' CHECK (skin IN (
        'standard', 'playful', 'season', 'neon', 'gold', 'wald', 'ozean',
        'signalwerk', 'baustelle', 'blaupause', 'bahn-clean', 'nachtschicht',
        'messing', 'bahnsteig', 'streckennetz', 'stellwerk', 'gelbe-flotte'
      )),
      updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    // Bereits bestehende Installationen (Tabelle existierte schon vor dem skin-Feld)
    await pool.query("ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS skin text NOT NULL DEFAULT 'standard'");
    // 2026-09-23: 10 neue Designs eingefuehrt -- die CHECK-Constraint auf bereits
    // laufenden Installationen kennt die alte, kuerzere Werteliste noch nicht.
    await pool.query('ALTER TABLE user_settings DROP CONSTRAINT IF EXISTS user_settings_skin_check');
    await pool.query(`ALTER TABLE user_settings ADD CONSTRAINT user_settings_skin_check CHECK (skin IN (
      'standard', 'playful', 'season', 'neon', 'gold', 'wald', 'ozean',
      'signalwerk', 'baustelle', 'blaupause', 'bahn-clean', 'nachtschicht',
      'messing', 'bahnsteig', 'streckennetz', 'stellwerk', 'gelbe-flotte'
    ))`);

    await pool.query(`CREATE TABLE IF NOT EXISTS image_reviews (
      image_id text PRIMARY KEY,
      source text NOT NULL DEFAULT 'foto',
      decision text CHECK (decision IN ('keep', 'remove', 'unsure')),
      category text,
      note text,
      updated_by text,
      updated_at timestamptz NOT NULL DEFAULT now()
    )`);

    await pool.query('ALTER TABLE image_reviews ADD COLUMN IF NOT EXISTS name text');
    await pool.query(`CREATE TABLE IF NOT EXISTS photos (
      id serial PRIMARY KEY,
      original_name text NOT NULL,
      full_jpeg bytea NOT NULL,
      thumb_jpeg bytea NOT NULL,
      size_bytes integer NOT NULL,
      uploaded_by text,
      created_at timestamptz NOT NULL DEFAULT now()
    )`);

    await pool.query(`CREATE TABLE IF NOT EXISTS presence (
      client_id text PRIMARY KEY,
      last_seen timestamptz NOT NULL DEFAULT now()
    )`);
    // Live-Anzeige für den Admin (2026-11-23): Konto, aktuelle Seite, Beginn des Besuchs
    await pool.query(`ALTER TABLE presence ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES users(id) ON DELETE SET NULL`);
    await pool.query(`ALTER TABLE presence ADD COLUMN IF NOT EXISTS pfad text`);
    await pool.query(`ALTER TABLE presence ADD COLUMN IF NOT EXISTS seit timestamptz`);
    // Datenschutz-Zustimmung je Konto (2026-11-23)
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS datenschutz_am timestamptz');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS datenschutz_version text');
    // Daumen hoch/runter je Quizfrage (2026-11-23)
    await pool.query(`CREATE TABLE IF NOT EXISTS frage_bewertungen (
      frage text NOT NULL,
      waehler text NOT NULL,
      user_id uuid REFERENCES users(id) ON DELETE CASCADE,
      wert smallint NOT NULL CHECK (wert IN (-1, 1)),
      erstellt timestamptz NOT NULL DEFAULT now(),
      aktualisiert timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (frage, waehler)
    )`);
    // Tages-Serie: an welchen Tagen hat ein Konto gelernt (2026-11-24); einmalig aus module_stats vorbefüllt
    await pool.query(`CREATE TABLE IF NOT EXISTS lern_tage (
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      tag date NOT NULL,
      PRIMARY KEY (user_id, tag)
    )`);
    await pool.query(`INSERT INTO lern_tage (user_id, tag)
      SELECT DISTINCT user_id, (updated_at AT TIME ZONE 'Europe/Berlin')::date FROM module_stats
      WHERE updated_at IS NOT NULL ON CONFLICT DO NOTHING`);
    // Falsch beantwortete Fragen je Konto (Tim, 2026-12-04): Admin sieht pro Azubi, wo es hakt
    await pool.query(`CREATE TABLE IF NOT EXISTS frage_versuche (
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module_key text NOT NULL,
      frage_id text NOT NULL,
      frage text,
      richtig integer NOT NULL DEFAULT 0,
      falsch integer NOT NULL DEFAULT 0,
      zuletzt_richtig boolean NOT NULL DEFAULT false,
      zuletzt timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (user_id, module_key, frage_id)
    )`);
    // Duellmodus (2026-11-24)
    await duellTabellenAnlegen();
    // Kleineisen-Bildvorschlaege zum Abhaken (2026-11-24)
    await kleineisenBilderTabelleAnlegen();
    await pool.query(`CREATE TABLE IF NOT EXISTS forum_threads (
      id serial PRIMARY KEY,
      title text NOT NULL,
      author_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at timestamptz NOT NULL DEFAULT now(),
      last_post_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS forum_posts (
      id serial PRIMARY KEY,
      thread_id integer NOT NULL REFERENCES forum_threads(id) ON DELETE CASCADE,
      author_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query('CREATE INDEX IF NOT EXISTS idx_forum_posts_thread ON forum_posts(thread_id, created_at)');
    // Forum für alle mit Seiten-Login (2026-11-15): Autor ohne Konto = Gast-Name + Geräte-Schlüssel (Hash), Kategorien
    await pool.query('ALTER TABLE forum_threads ALTER COLUMN author_id DROP NOT NULL');
    await pool.query('ALTER TABLE forum_posts ALTER COLUMN author_id DROP NOT NULL');
    await pool.query("ALTER TABLE forum_threads ADD COLUMN IF NOT EXISTS gast_name text, ADD COLUMN IF NOT EXISTS gast_key text, ADD COLUMN IF NOT EXISTS kategorie text NOT NULL DEFAULT 'allgemein'");
    await pool.query('ALTER TABLE forum_posts ADD COLUMN IF NOT EXISTS gast_name text, ADD COLUMN IF NOT EXISTS gast_key text');

    await pool.query(`CREATE TABLE IF NOT EXISTS chat_messages (
      id serial PRIMARY KEY,
      author_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      body text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )`);

    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_saves (
      user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      state jsonb NOT NULL,
      money bigint NOT NULL DEFAULT 0,
      line_count integer NOT NULL DEFAULT 0,
      train_count integer NOT NULL DEFAULT 0,
      shared boolean NOT NULL DEFAULT false,
      updated_at timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_visits (
      owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      visitor_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      first_at timestamptz NOT NULL DEFAULT now(),
      last_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (owner_id, visitor_id)
    )`);
    // Tycoon-Duelle: Wer erwirtschaftet in der Laufzeit mehr Einnahmen? (Startwerte werden beim Annehmen festgehalten.)
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_duelle (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      herausforderer uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      gegner uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      stunden integer NOT NULL,
      status text NOT NULL DEFAULT 'offen',
      erstellt timestamptz NOT NULL DEFAULT now(),
      start_at timestamptz,
      ende_at timestamptz,
      basis_h double precision,
      basis_g double precision,
      wert_h double precision,
      wert_g double precision,
      sieger uuid,
      abgeholt_h boolean NOT NULL DEFAULT false,
      abgeholt_g boolean NOT NULL DEFAULT false
    )`);
    // Tycoon-Bezirke: gemeinsame Karte, jeder Bezirk gehoert hoechstens einem Spieler.
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_bezirke (
      stadt integer NOT NULL,
      bezirk integer NOT NULL,
      owner uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      basis integer NOT NULL,
      seit timestamptz NOT NULL DEFAULT now(),
      geschuetzt_bis timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (stadt, bezirk)
    )`);
    // Gutschriften (z. B. Entschaedigung, wenn ein Bezirk uebernommen wird) -- der Client holt sie ab.
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_gutschriften (
      id serial PRIMARY KEY,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      betrag integer NOT NULL,
      text text NOT NULL,
      erstellt timestamptz NOT NULL DEFAULT now(),
      abgeholt boolean NOT NULL DEFAULT false
    )`);
    // Gutschriften koennen auch Erfahrung enthalten (Clan-Bonus beim Streckenbau).
    await pool.query('ALTER TABLE tycoon_gutschriften ADD COLUMN IF NOT EXISTS xp integer NOT NULL DEFAULT 0');
    // Gebietsreform 2026-10-24: gekauft werden jetzt Landkreise/Bezirke (stadt = 100). Alte Stadtbezirke (stadt 0..99)
    // werden einmalig erstattet und entfernt.
    await pool.query(`WITH alt AS (DELETE FROM tycoon_bezirke WHERE stadt < 100 RETURNING owner, basis)
      INSERT INTO tycoon_gutschriften (user_id, betrag, text)
      SELECT owner, sum(basis)::int, 'Gebietsreform: deine alten Stadtbezirke wurden erstattet' FROM alt GROUP BY owner`);
    // Kartenumstellung 2026-10-27 (kommerziell nutzbare Grenzen): auslaendische Gebiete hatten 5-stellige NUTS-IDs
    // (Basis 36: 36^4..36^5-1), jetzt 6-stellige. Deutsche NUTS-IDs (DE000..DEZZZ) und OSM-Bezirke (< 36^4) bleiben.
    await pool.query(`WITH alt AS (DELETE FROM tycoon_bezirke WHERE stadt = 100 AND bezirk BETWEEN 1679616 AND 60466175
        AND bezirk NOT BETWEEN 22488192 AND 22534847 RETURNING owner, basis)
      INSERT INTO tycoon_gutschriften (user_id, betrag, text)
      SELECT owner, sum(basis)::int, 'Neue Karte: deine Gebiete im Ausland wurden erstattet' FROM alt GROUP BY owner`);
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_clans (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL UNIQUE,
      kuerzel text NOT NULL UNIQUE,
      farbe text NOT NULL,
      erstellt timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_clan_mitglieder (
      user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      clan_id uuid NOT NULL REFERENCES tycoon_clans(id) ON DELETE CASCADE,
      seit timestamptz NOT NULL DEFAULT now()
    )`);
    // Clan-Passwort (optional, bcrypt) und Gruender (darf es aendern); Einladungen ersetzen das Passwort.
    await pool.query('ALTER TABLE tycoon_clans ADD COLUMN IF NOT EXISTS passwort_hash text');
    await pool.query('ALTER TABLE tycoon_clans ADD COLUMN IF NOT EXISTS gruender uuid REFERENCES users(id) ON DELETE SET NULL');
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_clan_einladungen (
      clan_id uuid NOT NULL REFERENCES tycoon_clans(id) ON DELETE CASCADE,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      von uuid REFERENCES users(id) ON DELETE SET NULL,
      erstellt timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (clan_id, user_id)
    )`);
    // Clan-Grossprojekte (Neubaustrecke, Bruecke, Tunnel): gemeinsames Ziel, Beitraege je Mitglied.
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_clan_projekte (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      clan_id uuid NOT NULL REFERENCES tycoon_clans(id) ON DELETE CASCADE,
      art text NOT NULL,
      ziel integer NOT NULL,
      stand integer NOT NULL DEFAULT 0,
      erstellt timestamptz NOT NULL DEFAULT now(),
      fertig timestamptz
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_clan_beitraege (
      projekt_id uuid NOT NULL REFERENCES tycoon_clan_projekte(id) ON DELETE CASCADE,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      betrag integer NOT NULL,
      schicht boolean NOT NULL DEFAULT false,
      zeit timestamptz NOT NULL DEFAULT now()
    )`);

    // Gemeinschaft 2026-10-27 (routes/tycoon-gemeinschaft.ts): Wertungen, Boerse, Ausschreibungen, Trassen, Markt.
    await pool.query('ALTER TABLE tycoon_gutschriften ADD COLUMN IF NOT EXISTS pokale integer NOT NULL DEFAULT 0');
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_wertung_basis (
      periode text NOT NULL,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      basis double precision NOT NULL,
      PRIMARY KEY (periode, user_id)
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_wertung_vergeben (
      periode text PRIMARY KEY,
      zeit timestamptz NOT NULL DEFAULT now()
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_aktien (
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      firma uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      stueck integer NOT NULL,
      einstand double precision NOT NULL,
      PRIMARY KEY (user_id, firma)
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_ausschreibungen (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      bl text NOT NULL,
      richt integer NOT NULL,
      gegner jsonb NOT NULL DEFAULT '[]',
      erstellt timestamptz NOT NULL DEFAULT now(),
      bis timestamptz NOT NULL,
      entschieden boolean NOT NULL DEFAULT false,
      sieger uuid REFERENCES users(id) ON DELETE SET NULL,
      sieger_gebot integer,
      sieger_versprechen integer,
      abgeholt boolean NOT NULL DEFAULT false
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_gebote (
      ausschreibung uuid NOT NULL REFERENCES tycoon_ausschreibungen(id) ON DELETE CASCADE,
      user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      gebot integer NOT NULL,
      versprechen integer NOT NULL,
      wert double precision NOT NULL,
      zeit timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (ausschreibung, user_id)
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_trassen (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      mieter uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      owner uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      a integer NOT NULL,
      b integer NOT NULL,
      preis_min integer NOT NULL,
      seit timestamptz NOT NULL DEFAULT now(),
      abgerechnet timestamptz NOT NULL DEFAULT now(),
      ende timestamptz,
      aktiv boolean NOT NULL DEFAULT true
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_angebote (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      verkaeufer uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      art text NOT NULL,
      gebiet integer,
      zug jsonb,
      preis integer NOT NULL,
      erstellt timestamptz NOT NULL DEFAULT now(),
      kaeufer uuid REFERENCES users(id) ON DELETE SET NULL,
      verkauft timestamptz,
      zurueck boolean NOT NULL DEFAULT false
    )`);
    // Gebote fuer fremde Gebiete (statt Wegkaufen): Betrag ist beim Bieter schon abgebucht, bei Ablehnung/Rueckzug Gutschrift.
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_gebietsgebote (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      gebiet integer NOT NULL,
      bieter uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      besitzer uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      betrag integer NOT NULL,
      status text NOT NULL DEFAULT 'offen',
      erstellt timestamptz NOT NULL DEFAULT now(),
      erledigt timestamptz
    )`);
    await pool.query("CREATE INDEX IF NOT EXISTS tycoon_gebietsgebote_offen ON tycoon_gebietsgebote (besitzer) WHERE status = 'offen'");
    // Bot-Gegner (tycoon-bots.ts): welche Nutzer Bots sind. /welt fragt die Tabelle ab, darum schon hier anlegen.
    await pool.query(`CREATE TABLE IF NOT EXISTS tycoon_bots (
      user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      nr integer NOT NULL UNIQUE,
      erstellt timestamptz NOT NULL DEFAULT now()
    )`);
    // Europakarte 2026-10-28: Auslandsgebiete haben neue Kennungen "<Land>Y<Nr>" (geoBoundaries). Die alten
    // ("<Land><Teil>X<Nr>", Natural Earth: 6-stellig zur Basis 36 mit X = 33 an 4. Stelle) werden erstattet, offene
    // Gebote darauf zurueckgezahlt und Marktangebote zurueckgezogen. Deutsche Kennungen (5-stellig, < 36^5) bleiben.
    const altAusland = (feld: string) => `${feld} >= 60466176 AND (${feld} / 1296) % 36 = 33`;
    await pool.query(`WITH alt AS (DELETE FROM tycoon_bezirke WHERE stadt = 100 AND ${altAusland('bezirk')} RETURNING owner, basis)
      INSERT INTO tycoon_gutschriften (user_id, betrag, text)
      SELECT owner, sum(basis)::int, 'Neue Europakarte: deine bisherigen Gebiete im Ausland wurden erstattet' FROM alt GROUP BY owner`);
    await pool.query(`WITH g AS (UPDATE tycoon_gebietsgebote SET status = 'abgelehnt', erledigt = now()
        WHERE status = 'offen' AND ${altAusland('gebiet')} RETURNING bieter, betrag)
      INSERT INTO tycoon_gutschriften (user_id, betrag, text)
      SELECT bieter, betrag, 'Gebot erstattet: das Gebiet gibt es auf der neuen Europakarte nicht mehr' FROM g`);
    await pool.query(`UPDATE tycoon_angebote SET zurueck = true WHERE art = 'gebiet' AND verkauft IS NULL AND NOT zurueck AND ${altAusland('gebiet')}`);

    await seedAchievements();
    await purgeDueDeletedUsers();
  } catch (err) {
    logger.warn({ err }, 'Startup migrations/cleanup failed');
  }
};

const startDeletionCleanupJob = () => {
  const intervalMs = 6 * 60 * 60 * 1000;
  setInterval(() => {
    purgeDueDeletedUsers().catch(err => {
      logger.warn({ err }, 'Scheduled account deletion cleanup failed');
    });
  }, intervalMs).unref();
};

runStartupMigrations().finally(() => {
  app.listen(config.port, () => {
    logger.info({ port: config.port, env: config.nodeEnv }, 'API listening');
  });
  startDeletionCleanupJob();
  void starteTycoonBots();
  starteGuruNachtschicht();
  starteGuruArbeiter();
});
