/**
 * XP und Level (Tim, 2026-11-19).
 * XP: +10 je richtige Antwort (Server zählt aus der Modul-Statistik, frühere Antworten zählen mit).
 * Level-Kurve: von Level L nach L+1 braucht man 100 + 50·(L−1) XP
 *   → Level 2 ab 100 XP (10 richtige), Level 3 ab 250, Level 5 ab 700, Level 10 ab 2.700, Level 20 ab 10.450.
 */
export const XP_JE_RICHTIGE = 10;

const TITEL = [
  'Neuling', 'Schotterkorn', 'Kleineisen', 'Schwellenleger', 'Schienenprofi',
  'Weichenkenner', 'Stopfmeister', 'Vorarbeiter', 'Polier', 'Bauleiter',
];

export interface LevelStand {
  level: number;
  titel: string;
  /** XP seit Beginn des aktuellen Levels */
  xpImLevel: number;
  /** XP, die das aktuelle Level insgesamt braucht */
  xpFuersLevel: number;
  /** 0–1 Füllstand des Balkens */
  anteil: number;
}

export function xpFuerStufe(level: number): number {
  return 100 + 50 * (level - 1);
}

export function levelAus(xp: number): LevelStand {
  let level = 1;
  let rest = Math.max(0, Math.floor(xp));
  while (rest >= xpFuerStufe(level)) {
    rest -= xpFuerStufe(level);
    level++;
  }
  const noetig = xpFuerStufe(level);
  return { level, titel: levelTitel(level), xpImLevel: rest, xpFuersLevel: noetig, anteil: rest / noetig };
}

export function levelTitel(level: number): string {
  if (level <= TITEL.length) return TITEL[level - 1];
  return 'Gleisbau-Legende';
}
