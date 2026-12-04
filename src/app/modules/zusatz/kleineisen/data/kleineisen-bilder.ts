/**
 * Bilder zu den Kleineisen (2026-11-23). Tims eigene Fotos liegen unter assets/bilder-tim/, die übrigen sind
 * Wikimedia-Commons-Hotlinks (Nachweis zusätzlich in assets/bilder/bildnachweise.json → Seite „Bildnachweise“).
 *
 * genau    = auf dem Bild ist genau dieses Teil zu sehen (Prägung lesbar oder in der Bildbeschreibung benannt)
 * beispiel = Bauart passt, der genaue Typ ist im Bild aber nicht bestimmt. Wird nur gezeigt, wenn es kein genaues Bild gibt.
 *            Möglich sind auch Einträge "art:<TeilArt>" für alle Teile einer Art (derzeit bewusst nicht genutzt,
 *            damit z. B. eine Holzschwellen-Rippenplatte nicht als Beispiel für Betonschwellen-Platten erscheint).
 */
import { TeilArt } from './kleineisen-sets';

export interface KleineisenBild {
  id: string;
  url: string;
  titel: string;
  credit: string;
  quelleUrl?: string;
  genau: string[];
  beispiel: string[];
}

const wm = (datei: string) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(datei.replace(/ /g, '_'))}?width=900`;
const wmSeite = (datei: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(datei.replace(/ /g, '_'))}`;
const tim = (nr: string) => `assets/bilder-tim/${nr}.jpg`;
const TIM = 'Eigenes Foto (Tim)';

export const KLEINEISEN_BILDER: KleineisenBild[] = [
  // ---------- Tims Fotos ----------
  { id: 'F008', url: tim('F008'), credit: TIM, titel: 'Rippenplatte Rph 6 auf Holzschwelle, mit vier Schwellenschrauben Ss 8', genau: ['rph6'], beispiel: ['rph1'] },
  { id: 'F007', url: tim('F007'), credit: TIM, titel: 'Prägungen „Rph 6“ auf der Rippenplatte und „Ss 8 · 150“ auf dem Schraubenkopf', genau: ['rph6', 'ss8-150'], beispiel: [] },
  { id: 'F001', url: tim('F001'), credit: TIM, titel: 'Schwellenschraube Ss 8 mit Prägung „150“ (Länge) und „5.6“ (Festigkeitsklasse)', genau: ['ss8-150'], beispiel: ['ss8-165'] },
  { id: 'F009', url: tim('F009'), credit: TIM, titel: 'Zwischenlage Zw 687 aus EVA zwischen den Rippen der Rippenplatte', genau: ['zw687'], beispiel: [] },
  { id: 'F026', url: tim('F026'), credit: TIM, titel: 'Zwischenlage mit Prägung „Zw 686“', genau: ['zw686'], beispiel: [] },
  { id: 'F024', url: tim('F024'), credit: TIM, titel: 'Zwischenlage mit Prägung „Zw 686a“', genau: ['zw686a'], beispiel: [] },
  { id: 'F039', url: tim('F039'), credit: TIM, titel: 'Oberbau Ks auf Holzschwelle: Schwellenschrauben mit Federringen, Hakenschraube mit Mutter und Spannklemme', genau: ['fe6'], beispiel: ['skl12', 'skl24', 'hs3255', 'uls6'] },
  { id: 'F035', url: tim('F035'), credit: TIM, titel: 'Oberbau Ks: Spannklemme mit Hakenschraube und Mutter auf der Rippenplatte', genau: [], beispiel: ['skl12', 'skl24', 'hs3255', 'uls6'] },
  { id: 'F032', url: tim('F032'), credit: TIM, titel: 'Oberbau W auf Betonschwelle: Spannklemmen auf Winkelführungsplatten mit Prägung „14K“', genau: ['wfp14k'], beispiel: ['skl14'] },

  // ---------- Wikimedia Commons ----------
  { id: 'wm-k-einzelteile', url: wm('OberbauKEinzel.jpg'), quelleUrl: wmSeite('OberbauKEinzel.jpg'),
    credit: 'S.Wetzel, CC BY-SA 4.0, via Wikimedia Commons',
    titel: 'Oberbau K, Einzelteile einer Seite: Rippenplatte, Hakenschraube, Mutter, Federring, Klemmplatte, Zwischenlage (Typen im Bild nicht bestimmt)',
    genau: [], beispiel: ['kpo6', 'kpo9', 'hs2665', 'rph1', 'rpb1', 'rpb17', 'rpb17a', 'rpb21', 'rpb21a', 'rpo21a', 'zw691', 'zw872'] },
  { id: 'wm-k-zusammengebaut', url: wm('OberbauKZus.jpg'), quelleUrl: wmSeite('OberbauKZus.jpg'),
    credit: 'S.Wetzel, CC BY-SA 4.0, via Wikimedia Commons',
    titel: 'Oberbau K zusammengebaut: Klemmplatte, Federring und Mutter auf der Hakenschraube drücken den Schienenfuß auf die Rippenplatte',
    genau: [], beispiel: ['kpo6', 'kpo9', 'hs2665'] },
  { id: 'wm-k-betonschwelle', url: wm('J40 844 Bf Hecklingen, Schienbenbefestigung.jpg'), quelleUrl: wmSeite('J40 844 Bf Hecklingen, Schienbenbefestigung.jpg'),
    credit: 'Falk2, CC BY-SA 4.0, via Wikimedia Commons',
    titel: 'Oberbau K auf einer frühen Betonschwelle: Rippenplatte, Klemmplatte, Federring, Mutter und Schwellenschraube',
    genau: [], beispiel: ['kpo6', 'kpo9', 'rpb1', 'rpb17', 'rpb17a', 'rpb21', 'rpb21a', 'rpo21a'] },
  { id: 'wm-wfp-14k', url: wm('Schienenhalterkunststoff von Vossloh (Alter Fritz).JPG'), quelleUrl: wmSeite('Schienenhalterkunststoff von Vossloh (Alter Fritz).JPG'),
    credit: 'Alter Fritz, CC BY-SA 3.0, via Wikimedia Commons',
    titel: 'Winkelführungsplatte Wfp 14 K aus Kunststoff (Prägung lesbar), für Oberbau W 14',
    genau: ['wfp14k'], beispiel: ['wfp14k900'] },
  { id: 'wm-w14-klemme', url: wm('Schienenhalter Pandrolklemme von Vossloh (Alter Fritz).JPG'), quelleUrl: wmSeite('Schienenhalter Pandrolklemme von Vossloh (Alter Fritz).JPG'),
    credit: 'Alter Fritz, CC BY-SA 3.0, via Wikimedia Commons',
    titel: 'Oberbau W 14: Spannklemme, Schwellenschraube und Winkelführungsplatte. Achtung: Die Spannklemme ist hier falsch herum eingesetzt!',
    genau: ['skl14'], beispiel: ['ss35', 'ss25', 'uls7', 'wfp14k900'] },
  { id: 'wm-w-schwelle', url: wm('Bahnschwelle seitlich 18-06-2010.JPG'), quelleUrl: wmSeite('Bahnschwelle seitlich 18-06-2010.JPG'),
    credit: 'Polizeiruf, CC0, via Wikimedia Commons',
    titel: 'Oberbau W ohne Schiene: Zwischenlage zwischen zwei Winkelführungsplatten mit Spannklemmen und Schwellenschrauben',
    genau: [], beispiel: ['zw687a', 'zw900', 'ss35', 'uls7', 'skl14', 'wfp14k900'] },
  { id: 'wm-w-wfp-3b', url: wm('J40 645 Stützpunkt Oberbau W mit Wfp 3b-28 und 3b-22.jpg'), quelleUrl: wmSeite('J40 645 Stützpunkt Oberbau W mit Wfp 3b-28 und 3b-22.jpg'),
    credit: 'Falk2, CC BY-SA 4.0, via Wikimedia Commons',
    titel: 'Stützpunkt Oberbau W: innen Wfp 3b-22, außen Wfp 3b-28 (für Schienen mit 125 mm Fußbreite)',
    genau: ['wfp3b-22', 'wfp3b-28'], beispiel: ['wfp3b-st', 'wfp3b-ku', 'skl1-97', 'skl1', 'ss25', 'uls7'] },
];

/** Vom Admin bestätigte Bildvorschläge aus dem Backend (2026-11-24), werden beim Öffnen der Seite nachgeladen. */
let bestaetigteBilder: KleineisenBild[] = [];
export function bestaetigteBilderSetzen(bilder: KleineisenBild[]): void {
  bestaetigteBilder = bilder;
}
/** In der Bilder-Verwaltung mit „Nein“ aussortierte Bilder weglassen (2026-11-24) */
let ausgeblendet: (url: string) => boolean = () => false;
export function ausblendFilterSetzen(f: (url: string) => boolean): void {
  ausgeblendet = f;
}
const alleBilder = () => [...KLEINEISEN_BILDER, ...bestaetigteBilder].filter((b) => !ausgeblendet(b.url));

export interface BildTreffer {
  bild: KleineisenBild;
  genau: boolean;
}

/** Alle Bilder zu einem Teil: erst die genauen, sonst die Beispielbilder (Teil-ID oder Teil-Art). */
export function bilderFuerTeil(teilId: string, art: TeilArt): BildTreffer[] {
  const genau = alleBilder().filter((b) => b.genau.includes(teilId)).map((bild) => ({ bild, genau: true }));
  if (genau.length) return genau;
  const direkt = alleBilder().filter((b) => b.beispiel.includes(teilId));
  const perArt = alleBilder().filter((b) => b.beispiel.includes('art:' + art) && !direkt.includes(b));
  return [...direkt, ...perArt].map((bild) => ({ bild, genau: false }));
}
