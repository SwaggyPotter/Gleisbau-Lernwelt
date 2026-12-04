/**
 * Suchmaschine der Gleisbau-Bibliothek (Tim, 2026-12-04): läuft komplett im Browser.
 * Umlaute/ß werden vereinheitlicht, kleine Tippfehler (1 Buchstabe ab 5 Zeichen) werden toleriert,
 * Treffer im Titel zählen mehr als im Text. Geprüfte Einträge stehen bei gleichem Treffer weiter oben.
 */

export type BibArt = 'glossar' | 'quiz' | 'formel' | 'kleineisen' | 'recherche' | 'app';
/** geprueft = gegen Quelle abgeglichen · belegt = mit Quelle/aus dem Unterricht · ungeprueft = Recherche-Rohfund */
export type BibStatus = 'geprueft' | 'belegt' | 'ungeprueft';

export interface BibQuelle { titel: string; url?: string; stelle?: string }

export interface BibEintrag {
  id: string;
  art: BibArt;
  status: BibStatus;
  titel: string;
  text: string;
  /** Themen-/Kategoriename zum Stöbern */
  thema?: string;
  quellen: BibQuelle[];
  /** Seite in der Lernwelt, z. B. /zusatz/glossar */
  link?: string;
  linkQuery?: Record<string, string>;
  linkTot?: boolean;
  stand?: string;
}

export interface BibTreffer { e: BibEintrag; punkte: number; schnipsel: string; titelHtml: string }

interface Indexiert { e: BibEintrag; t: string; x: string; th: string; tWoerter: string[]; xWoerter: string[] }

export function normalisieren(s: string): string {
  return s.toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9,.]+/g, ' ').replace(/(\d)[,.](\d)/g, '$1,$2').replace(/[,.](?!\d)/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function woerter(s: string): string[] {
  return [...new Set(s.split(' ').filter(w => w.length > 1))];
}

/** Levenshtein-Abstand ≤ 1? (schnell, ohne Matrix) */
function fastGleich(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, fehler = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++fehler > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return fehler + (a.length - i) + (b.length - j) <= 1;
}

const STATUS_BONUS: Record<BibStatus, number> = { geprueft: 3, belegt: 1.5, ungeprueft: 0 };

export class BibIndex {
  private readonly liste: Indexiert[];

  constructor(eintraege: BibEintrag[]) {
    this.liste = eintraege.map(e => {
      const t = normalisieren(e.titel);
      const x = normalisieren(e.text);
      return { e, t, x, th: normalisieren(e.thema ?? ''), tWoerter: woerter(t), xWoerter: woerter(x) };
    });
  }

  get anzahl(): number { return this.liste.length; }

  suchen(anfrage: string, filter?: (e: BibEintrag) => boolean, max = 200): BibTreffer[] {
    const tokens = woerter(normalisieren(anfrage));
    if (!tokens.length) return [];
    const ergebnis: BibTreffer[] = [];
    for (const it of this.liste) {
      if (filter && !filter(it.e)) continue;
      let punkte = 0;
      let alle = true;
      for (const tok of tokens) {
        let p = 0;
        if (it.t.includes(tok)) p += it.tWoerter.some(w => w.startsWith(tok)) ? 12 : 8;
        if (it.t === tok) p += 10;
        if (it.x.includes(tok)) p += it.xWoerter.some(w => w.startsWith(tok)) ? 4 : 2.5;
        if (it.th.includes(tok)) p += 2;
        if (!p && tok.length >= 5) {
          if (it.tWoerter.some(w => fastGleich(w, tok))) p += 5;
          else if (it.xWoerter.some(w => fastGleich(w, tok))) p += 1.5;
        }
        if (!p) alle = false;
        punkte += p;
      }
      if (!punkte) continue;
      // Alle Suchwörter gefunden zählt deutlich mehr als nur einzelne
      if (alle) punkte *= 2; else if (tokens.length > 1) punkte *= 0.4;
      punkte += STATUS_BONUS[it.e.status];
      ergebnis.push({ e: it.e, punkte, schnipsel: '', titelHtml: '' });
    }
    ergebnis.sort((a, b) => b.punkte - a.punkte);
    const top = ergebnis.slice(0, max);
    for (const r of top) {
      r.titelHtml = markieren(r.e.titel, tokens);
      r.schnipsel = markieren(schnipsel(r.e.text, tokens), tokens);
    }
    return top;
  }
}

function escape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Ausschnitt rund um den ersten Treffer */
function schnipsel(text: string, tokens: string[], laenge = 260): string {
  if (text.length <= laenge) return text;
  const norm = normalisieren(text);
  let pos = -1;
  for (const t of tokens) { const p = norm.indexOf(t); if (p >= 0 && (pos < 0 || p < pos)) pos = p; }
  // Position im normalisierten Text ≈ Position im Original (Umlaute verlängern minimal)
  const start = Math.max(0, Math.min(text.length - laenge, pos - 60));
  const ende = start + laenge;
  return (start > 0 ? '… ' : '') + text.slice(start, ende).trim() + (ende < text.length ? ' …' : '');
}

/** Suchwörter im (escapten) Text mit <mark> hervorheben, Umlaute werden mitgefunden */
function markieren(text: string, tokens: string[]): string {
  const esc = escape(text);
  const muster = tokens
    .filter(t => t.length > 1)
    .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/ae/g, '(?:ae|ä)').replace(/oe/g, '(?:oe|ö)').replace(/ue/g, '(?:ue|ü)').replace(/ss/g, '(?:ss|ß)'));
  if (!muster.length) return esc;
  return esc.replace(new RegExp(`(${muster.join('|')})`, 'gi'), '<mark>$1</mark>');
}
