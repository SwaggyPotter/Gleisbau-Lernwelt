import { QuizTile } from './katalog';

/**
 * Sterne je App auf der Startseite (Tim 2026-11-11, neu 2026-11-12):
 * ★ ab 1 richtigen Antwort · ★★ ab 10 · ★★★ ab 50 · ★★★★ ab 150 · ★★★★★ ab 250.
 *
 * Seit 2026-11-19 zählen die Sterne NUR NOCH JE KONTO (auch Gastkonto): Grundlage sind die richtigen
 * Antworten aus der Server-Statistik des eingeloggten Kontos (ProfilService → setzeKontoAntworten).
 * Ohne Konto gibt es keine Sterne – vorher wurde je Gerät gezählt, dann teilten sich alle an einem
 * Browser die Sterne.
 */
export const STERN_STUFEN = [1, 10, 50, 150, 250];
export const MAX_STERNE = STERN_STUFEN.length;

export function sterneFuer(richtig: number): number {
  return STERN_STUFEN.filter(s => richtig >= s).length;
}

/** Nächste Schwelle (für den Tooltip), null wenn alle Sterne erreicht sind. */
export function naechsteStufe(richtig: number): number | null {
  return STERN_STUFEN.find(s => richtig < s) ?? null;
}

/** Kacheln ohne Fragen bekommen keine Sterne. */
const OHNE_STERNE = new Set([
  'quiz-lernfortschritt', 'quiz-glossar', 'quiz-offline', 'formelsammlung-nachschlagen',
  'app-modelle', 'app-offline', 'app-forum', 'spiel-quizshow',
]);

/** Richtige Antworten je Modul des eingeloggten Kontos; null = kein Konto. */
let kontoAntworten: Record<string, number> | null = null;

export function setzeKontoAntworten(module: Record<string, number> | null): void {
  kontoAntworten = module;
}

export function hatKontoSterne(): boolean {
  return kontoAntworten !== null;
}

/** Statistik-Schlüssel, unter denen eine Kachel ihre Antworten zählt (leer = keine Sterne). */
export function modulSchluessel(t: QuizTile): string[] {
  if (OHNE_STERNE.has(t.id)) return [];
  if (t.id === 'formelsammlung-formelfinder') return ['formelsammlung:finder'];
  if (t.id === 'formelsammlung-pruefung') return ['formelsammlung:gemischt'];
  if (t.id.startsWith('formelsammlung-')) return ['formelsammlung:' + t.id.slice(15)];
  const keys: string[] = [];
  if (t.topicId) keys.push(`themenquiz:${t.topicId}`);
  const zusatz = /^\/zusatz\/([a-z0-9-]+)/.exec(t.link);
  if (zusatz) keys.push(`zusatz:${zusatz[1]}`);
  return keys;
}

/** Richtige Antworten einer Kachel (fürs eingeloggte Konto, ohne Konto 0); null = Kachel hat keine Sterne. */
export function richtigeAntworten(t: QuizTile): number | null {
  const keys = modulSchluessel(t);
  if (!keys.length) return null;
  return keys.reduce((summe, k) => summe + (kontoAntworten?.[k] ?? 0), 0);
}
