/**
 * Datenschutz-Zustimmung (Tim, 2026-11-23): Wer sich anmeldet (Seiten-Login, Gastzugang, Konto) oder schon
 * angemeldet ist, muss den Datenschutzhinweisen einmal zustimmen. Ändert sich der Text wesentlich,
 * DATENSCHUTZ_VERSION erhöhen – dann wird jeder einmal neu gefragt.
 */
export const DATENSCHUTZ_VERSION = '2026-12-04-1'; // 2026-12-04: Fragen-Versuche je Konto für Admin-Lernhilfe; 2026-11-24: Duell, Lerntage, Daumen
export const DATENSCHUTZ_STAND = '04.12.2026';

const KEY = 'glw-datenschutz';

export function datenschutzZugestimmt(): boolean {
  try {
    return localStorage.getItem(KEY) === DATENSCHUTZ_VERSION;
  } catch {
    return false;
  }
}

export function datenschutzMerken(): void {
  try {
    localStorage.setItem(KEY, DATENSCHUTZ_VERSION);
  } catch {
    // ohne localStorage wird beim nächsten Besuch erneut gefragt
  }
}
