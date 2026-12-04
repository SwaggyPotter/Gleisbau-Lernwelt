import { pool } from './db/pool';
import { lerntageLaden } from './lerntage';

export interface AchievementDef {
  key: string;
  title: string;
  description: string;
  icon: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { key: 'erste-schritte', title: 'Erste Schritte', description: 'Die erste Aufgabe in einem beliebigen Modul beantwortet.', icon: 'footsteps-outline' },
  { key: 'streak-10', title: 'Zehnerserie', description: '10 Aufgaben in Folge richtig in einem Modul.', icon: 'flame-outline' },
  { key: 'streak-25', title: 'Serientäter', description: '25 Aufgaben in Folge richtig in einem Modul.', icon: 'flame-outline' },
  { key: 'streak-50', title: 'Unaufhaltsam', description: '50 Aufgaben in Folge richtig in einem Modul.', icon: 'flash-outline' },
  { key: 'hundert-richtig', title: 'Hundertschaft', description: '100 richtig beantwortete Aufgaben insgesamt.', icon: 'ribbon-outline' },
  { key: 'fuenfhundert-richtig', title: 'Vielübung', description: '500 richtig beantwortete Aufgaben insgesamt.', icon: 'trophy-outline' },
  { key: 'tausend-richtig', title: 'Marathon', description: '1000 richtig beantwortete Aufgaben insgesamt.', icon: 'medal-outline' },
  { key: 'alle-rechentrainer', title: 'Allrounder', description: 'In jedem Rechentrainer-Modul mindestens eine Aufgabe richtig gelöst.', icon: 'apps-outline' },
  { key: 'alle-themen', title: 'Vollständig', description: 'In jedem Wissenstest-Thema mindestens eine Frage beantwortet.', icon: 'library-outline' },
  { key: 'pruefung-bestanden', title: 'Bestanden', description: 'Die Prüfungssimulation mit mindestens 50 % abgeschlossen.', icon: 'checkmark-circle-outline' },
  { key: 'pruefung-90', title: 'Musterschüler', description: 'Die Prüfungssimulation mit mindestens 90 % abgeschlossen.', icon: 'star-outline' },
  { key: 'fehlerfrei-20', title: 'Fehlerfrei', description: '20 Aufgaben in einem Modul ohne einen einzigen Fehler.', icon: 'shield-checkmark-outline' },
  // Abzeichen 2026-11-24 (Tim): Themen-Abzeichen und Tages-Serien
  { key: 'oberbau-50', title: 'Oberbau-Kenner', description: '50 Fragen zum Oberbau richtig (Schiene, Schwellen, Kleineisen, Bettung, Spurweite).', icon: 'git-commit-outline' },
  { key: 'kleineisen-profi', title: 'Kleineisen-Profi', description: '30 richtige Antworten bei Kleineisen (Quiz und Zusammenstellen).', icon: 'build-outline' },
  { key: 'tage-3', title: 'Dranbleiber', description: '3 Tage am Stück gelernt.', icon: 'calendar-outline' },
  { key: 'tage-7', title: 'Wochenserie', description: '7 Tage am Stück gelernt.', icon: 'bonfire-outline' },
  { key: 'tage-30', title: 'Eiserne Schiene', description: '30 Tage am Stück gelernt.', icon: 'diamond-outline' },
  // Duellmodus (2026-11-24)
  { key: 'duell-sieg-1', title: 'Erster Duellsieg', description: 'Ein Duell gegen einen anderen Azubi gewonnen.', icon: 'flash-outline' },
  { key: 'duell-sieg-10', title: 'Duell-Meister', description: '10 Duelle gewonnen.', icon: 'trophy-outline' },
  { key: 'baumaschinen-kenner', title: 'Baumaschinen-Kenner', description: 'Alle Baumaschinen im Bilderquiz mindestens einmal richtig erkannt.', icon: 'construct-outline' },
];

/** Welche Skins (siehe Frontend src/app/core/theme/) welches Achievement voraussetzen. Skins ohne Eintrag sind frei waehlbar. */
export const SKIN_UNLOCK_REQUIREMENTS: Record<string, string> = {
  neon: 'streak-25',
  gold: 'hundert-richtig',
  wald: 'alle-rechentrainer',
  ozean: 'pruefung-bestanden',
};

const RECHENTRAINER_KEYS = [
  'zusatz:materialrechner', 'zusatz:trassierung', 'zusatz:weichenrechner',
  'zusatz:schienendehnung', 'zusatz:volumen', 'zusatz:prozentrechnung', 'zusatz:nivellieren',
];
const THEMENQUIZ_TOPIC_COUNT = 25;
const BAUMASCHINEN_COUNT = 5;
const OBERBAU_KEYS = ['themenquiz:schiene', 'themenquiz:schwellen', 'themenquiz:kleineisen', 'themenquiz:bettung', 'themenquiz:spurweite'];
const KLEINEISEN_KEYS = ['themenquiz:kleineisen', 'zusatz:kleineisen'];

export const seedAchievements = async (): Promise<void> => {
  for (const a of ACHIEVEMENTS) {
    await pool.query(
      `INSERT INTO achievements (key, title, description, icon)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (key) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, icon = EXCLUDED.icon`,
      [a.key, a.title, a.description, a.icon],
    );
  }
};

interface ModuleStatRow {
  module_key: string;
  correct: number;
  wrong: number;
  streak: number;
  best_streak: number;
}

/** Prueft nach einem Stats-Sync, welche neuen Errungenschaften freigeschaltet wurden. Gibt die neu freigeschalteten Keys zurueck. */
export const checkAndUnlockAchievements = async (userId: string): Promise<AchievementDef[]> => {
  const { rows: statRows } = await pool.query<ModuleStatRow>(
    'SELECT module_key, correct, wrong, streak, best_streak FROM module_stats WHERE user_id = $1',
    [userId],
  );
  const { rows: unlockedRows } = await pool.query('SELECT achievement_key FROM user_achievements WHERE user_id = $1', [userId]);
  const alreadyUnlocked = new Set(unlockedRows.map(r => r.achievement_key as string));

  const totalCorrect = statRows.reduce((sum, r) => sum + r.correct, 0);
  const totalAttempts = statRows.reduce((sum, r) => sum + r.correct + r.wrong, 0);
  const bestStreakOverall = Math.max(0, ...statRows.map(r => r.best_streak));
  const rechentrainerDone = RECHENTRAINER_KEYS.every(k => statRows.some(r => r.module_key === k && r.correct > 0));
  const themenquizCount = statRows.filter(r => r.module_key.startsWith('themenquiz:') && r.correct + r.wrong > 0).length;
  const perfektModul = statRows.some(r => r.wrong === 0 && r.correct >= 20);
  const pruefung = statRows.find(r => r.module_key === 'zusatz:pruefungssimulation');
  const pruefungProzent = pruefung && pruefung.correct + pruefung.wrong > 0
    ? (pruefung.correct / (pruefung.correct + pruefung.wrong)) * 100
    : 0;
  const baumaschinenModul = statRows.find(r => r.module_key === 'zusatz:baumaschinen');
  const baumaschinenAlle = (baumaschinenModul?.correct ?? 0) >= BAUMASCHINEN_COUNT;
  const richtigIn = (keys: string[]) => statRows.filter(r => keys.includes(r.module_key)).reduce((s, r) => s + r.correct, 0);
  const tage = await lerntageLaden(userId);
  const tageSerie = Math.max(tage.serie, tage.besteSerie);
  const { rows: duellRows } = await pool.query(
    "SELECT count(*)::int AS n FROM duelle WHERE status = 'fertig' AND sieger = $1",
    [userId],
  );
  const duellSiege = duellRows[0]?.n ?? 0;

  const qualifiesFor: Record<string, boolean> = {
    'erste-schritte': totalAttempts >= 1,
    'streak-10': bestStreakOverall >= 10,
    'streak-25': bestStreakOverall >= 25,
    'streak-50': bestStreakOverall >= 50,
    'hundert-richtig': totalCorrect >= 100,
    'fuenfhundert-richtig': totalCorrect >= 500,
    'tausend-richtig': totalCorrect >= 1000,
    'alle-rechentrainer': rechentrainerDone,
    'alle-themen': themenquizCount >= THEMENQUIZ_TOPIC_COUNT,
    'pruefung-bestanden': pruefungProzent >= 50,
    'pruefung-90': pruefungProzent >= 90,
    'fehlerfrei-20': perfektModul,
    'baumaschinen-kenner': baumaschinenAlle,
    'oberbau-50': richtigIn(OBERBAU_KEYS) >= 50,
    'kleineisen-profi': richtigIn(KLEINEISEN_KEYS) >= 30,
    'tage-3': tageSerie >= 3,
    'tage-7': tageSerie >= 7,
    'tage-30': tageSerie >= 30,
    'duell-sieg-1': duellSiege >= 1,
    'duell-sieg-10': duellSiege >= 10,
  };

  const neuFreigeschaltet: AchievementDef[] = [];
  for (const def of ACHIEVEMENTS) {
    if (alreadyUnlocked.has(def.key)) continue;
    if (!qualifiesFor[def.key]) continue;
    await pool.query(
      'INSERT INTO user_achievements (user_id, achievement_key) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [userId, def.key],
    );
    neuFreigeschaltet.push(def);
  }
  return neuFreigeschaltet;
};
