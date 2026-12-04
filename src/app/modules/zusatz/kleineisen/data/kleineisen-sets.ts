/**
 * Kleineisen-Sets fuer "Kleineisen zusammenstellen" (/zusatz/kleineisen).
 *
 * Quelle der Sets 01–39: Tims Unterrichtsvorlage "Oberbauarten im Detail",
 * die sich auf "Befestigungsmittel mit Tabellen" (PDF-Seite je Set) bezieht.
 * Abgetippt von Tims Fotos am 23.11.2026.
 *
 * So kommt ein neues Set dazu:
 *  1. Fehlende Bauteile in TEILE eintragen (kurz = Kurzform wie in der Vorlage).
 *  2. Mit s(...) ein Set anlegen. Mengen immer JE AUFLAGER (1 Schwelle = 2 Auflager).
 *     Eine Position mit mehreren Teil-IDs = Alternativen ("Skl 12 oder 24"), jede zählt als richtig.
 */

export type TeilArt =
  | 'auflager'
  | 'zwischenlage'
  | 'schwellenschraube'
  | 'federring'
  | 'hakenschraube'
  | 'unterlegscheibe'
  | 'klemmplatte'
  | 'spannklemme'
  | 'fuehrungsplatte'
  | 'isoliereinlage'
  | 'zwischenplatte'
  | 'verschraubung';

export const ARTEN: { id: TeilArt; name: string; wofuer: string }[] = [
  { id: 'auflager', name: 'Rippen- / Leistenplatte', wofuer: 'Unterlagsplatte, auf der die Schiene liegt' },
  { id: 'zwischenlage', name: 'Zwischenlage', wofuer: 'elastische Lage unter dem Schienenfuß' },
  { id: 'schwellenschraube', name: 'Schwellenschraube', wofuer: 'schraubt Platte bzw. Wfp an die Schwelle' },
  { id: 'federring', name: 'Federring', wofuer: 'hält die Schraubverbindung elastisch verspannt' },
  { id: 'hakenschraube', name: 'Hakenschraube mit Mutter', wofuer: 'greift in die Rippenplatte und spannt Klemmplatte bzw. Spannklemme' },
  { id: 'unterlegscheibe', name: 'Unterlegscheibe', wofuer: 'liegt unter Mutter bzw. Schraubenkopf' },
  { id: 'klemmplatte', name: 'Klemmplatte', wofuer: 'drückt den Schienenfuß nieder (Oberbau K)' },
  { id: 'spannklemme', name: 'Spannklemme', wofuer: 'hält den Schienenfuß elastisch nieder' },
  { id: 'fuehrungsplatte', name: 'Winkelführungsplatte', wofuer: 'führt die Schiene seitlich auf der Betonschwelle' },
  { id: 'isoliereinlage', name: 'Isoliereinlage', wofuer: 'Einlage an der Winkelführungsplatte aus Stahl' },
  { id: 'zwischenplatte', name: 'Grund- / Zwischenplatte', wofuer: 'Platte unter der Zwischenlage (E 14) bzw. unter der Weichen-Rippenplatte' },
  { id: 'verschraubung', name: 'Durchsteckverschraubung', wofuer: 'befestigt die Weichen-Rippenplatte durch die Schwelle hindurch' },
];

export interface Teil {
  id: string;
  art: TeilArt;
  /** Kurzform wie in der Vorlage, z. B. "Rph 1" */
  kurz: string;
  /** Ausgeschrieben, z. B. "Rippenplatte Rph 1" */
  name: string;
}

const t = (id: string, art: TeilArt, kurz: string, name: string): Teil => ({ id, art, kurz, name });

export const TEILE: Teil[] = [
  // Rippen- und Leistenplatten
  t('rph1', 'auflager', 'Rph 1', 'Rippenplatte Rph 1'),
  t('rph6', 'auflager', 'Rph 6', 'Rippenplatte Rph 6'),
  t('rpb1', 'auflager', 'Rpb 1', 'Rippenplatte Rpb 1'),
  t('rpb17', 'auflager', 'Rpb 17', 'Rippenplatte Rpb 17'),
  t('rpb17a', 'auflager', 'Rpb 17a', 'Rippenplatte Rpb 17a'),
  t('rpb21', 'auflager', 'Rpb 21', 'Rippenplatte Rpb 21'),
  t('rpb21a', 'auflager', 'Rpb 21a', 'Rippenplatte Rpb 21a'),
  t('rpo21a', 'auflager', 'Rpo 21a', 'Rippenplatte Rpo 21a'),
  t('lp1a', 'auflager', 'Lp 1a', 'Leistenplatte Lp 1a'),
  // Zwischenlagen
  t('zw686', 'zwischenlage', 'Zw 686', 'Zwischenlage Zw 686'),
  t('zw686a', 'zwischenlage', 'Zw 686a', 'Zwischenlage Zw 686a'),
  t('zw687', 'zwischenlage', 'Zw 687', 'Zwischenlage Zw 687'),
  t('zw687a', 'zwischenlage', 'Zw 687a', 'Zwischenlage Zw 687a'),
  t('zw691', 'zwischenlage', 'Zw 691', 'Zwischenlage Zw 691'),
  t('zw872', 'zwischenlage', 'Zw 872', 'Zwischenlage Zw 872'),
  t('zw900', 'zwischenlage', 'Zw 900', 'Zwischenlage Zw 900'),
  // Schwellenschrauben
  t('ss8-150', 'schwellenschraube', 'Ss 8 - 150', 'Schwellenschraube Ss 8, 150 mm'),
  t('ss8-165', 'schwellenschraube', 'Ss 8 - 165', 'Schwellenschraube Ss 8, 165 mm'),
  t('ss25', 'schwellenschraube', 'Ss 25', 'Schwellenschraube Ss 25'),
  t('ss35', 'schwellenschraube', 'Ss 35', 'Schwellenschraube Ss 35'),
  // Federring
  t('fe6', 'federring', 'Fe 6', 'Federring Fe 6'),
  // Hakenschrauben mit Mutter
  t('hs2665', 'hakenschraube', 'Hs 2665 + M 22', 'Hakenschraube Hs 2665 mit DB M 22'),
  t('hs3255', 'hakenschraube', 'Hs 3255 + M 22', 'Hakenschraube Hs 3255 mit DB M 22'),
  // Unterlegscheiben
  t('uls6', 'unterlegscheibe', 'Uls 6', 'Unterlegscheibe Uls 6'),
  t('uls7', 'unterlegscheibe', 'Uls 7', 'Unterlegscheibe Uls 7'),
  // Klemmplatten
  t('kpo6', 'klemmplatte', 'Kpo 6', 'Klemmplatte Kpo 6'),
  t('kpo9', 'klemmplatte', 'Kpo 9', 'Klemmplatte Kpo 9'),
  // Spannklemmen
  t('skl1', 'spannklemme', 'Skl 1', 'Spannklemme Skl 1'),
  t('skl1-97', 'spannklemme', 'Skl 1/97', 'Spannklemme Skl 1/97'),
  t('skl12', 'spannklemme', 'Skl 12', 'Spannklemme Skl 12'),
  t('skl14', 'spannklemme', 'Skl 14', 'Spannklemme Skl 14'),
  t('skl24', 'spannklemme', 'Skl 24', 'Spannklemme Skl 24'),
  // Winkelführungsplatten
  t('wfp3b-st', 'fuehrungsplatte', 'Wfp 3b Stahl', 'Winkelführungsplatte Wfp 3b aus Stahl'),
  t('wfp3b-ku', 'fuehrungsplatte', 'Wfp 3b Kunststoff', 'Winkelführungsplatte Wfp 3b aus Kunststoff'),
  t('wfp3b-22', 'fuehrungsplatte', 'Wfp 3b-22', 'Wfp 3b-22 (Gleisinnenseite)'),
  t('wfp3b-28', 'fuehrungsplatte', 'Wfp 3b-28', 'Wfp 3b-28 (Gleisaußenseite)'),
  t('wfp14k', 'fuehrungsplatte', 'Wfp 14K', 'Winkelführungsplatte Wfp 14K'),
  t('wfp14k900', 'fuehrungsplatte', 'Wfp 14K 900', 'Winkelführungsplatte Wfp 14K 900'),
  // Isoliereinlagen
  t('ei31', 'isoliereinlage', 'Ei 31', 'Isoliereinlage Ei 31 (innen)'),
  t('ei32', 'isoliereinlage', 'Ei 32', 'Isoliereinlage Ei 32 (außen)'),
  // ---- ergänzt aus der BSI-Schwellenbroschüre (3. Aufl. 2025/2026, Kap. A5), 2026-11-24 ----
  t('rus26', 'auflager', 'Rus 26', 'Rippenunterlageplatte Rus 26'),
  t('srp1', 'auflager', 'SRp 1', 'Weichen-Rippenplatte SRp 1'),
  t('urp', 'auflager', 'URp', 'Weichen-Rippenplatte URp'),
  t('zw664a', 'zwischenlage', 'Zw 664a', 'Zwischenlage Zw 664a'),
  t('zw672', 'zwischenlage', 'Zw 672', 'Zwischenlage Zw 672'),
  t('zwe14', 'zwischenlage', 'Zw E 14', 'Zwischenlage Zw E 14'),
  t('zw600', 'zwischenlage', 'Zw 600/220', 'Schienenzwischenlage Zw 600/220'),
  t('zw1000', 'zwischenlage', 'Zw 1000', 'Schienenzwischenlage Zw 1000'),
  t('ss7', 'schwellenschraube', 'Ss 7', 'Schwellenschraube Ss 7 (24 × 180)'),
  t('ss18', 'schwellenschraube', 'Ss 18', 'Schwellenschraube Ss 18 (A 24 × 215)'),
  t('ss30', 'schwellenschraube', 'Ss 30', 'Schwellenschraube Ss 30'),
  t('ss36-220', 'schwellenschraube', 'Ss 36-220', 'Schwellenschraube Ss 36-220'),
  t('bss6', 'schwellenschraube', 'Bss 6', 'Bundschwellenschraube Bss 6'),
  t('bss4a', 'schwellenschraube', 'Bss 4a', 'Bundschwellenschraube Bss 4a'),
  t('fe19', 'federring', 'Fe 19', 'Federring Fe 19'),
  t('hs32', 'hakenschraube', 'Hs 32 + Mutter', 'Hakenschraube Hs 32 … mit Mutter (Weiche)'),
  t('kp342a', 'klemmplatte', 'Kp 342a', 'Klemmplatte Kp 342a'),
  t('kp328a', 'klemmplatte', 'Kp 328a', 'Klemmplatte Kp 328a'),
  t('kp328', 'klemmplatte', 'Kp 328', 'Klemmplatte Kp 328'),
  t('kpo5', 'klemmplatte', 'Kpo 5', 'Klemmplatte Kpo 5'),
  t('skl3', 'spannklemme', 'Skl 3', 'Spannklemme Skl 3'),
  t('skl21', 'spannklemme', 'Skl 21', 'Spannklemme Skl 21'),
  t('wfpe14', 'fuehrungsplatte', 'Wfp E 14', 'Winkelführungsplatte Wfp E 14'),
  t('wfp14t', 'fuehrungsplatte', 'Wfp 14T', 'Winkelführungsplatte Wfp 14T'),
  t('wfp21t', 'fuehrungsplatte', 'Wfp 21T', 'Winkelführungsplatte Wfp 21T'),
  t('grpe14', 'zwischenplatte', 'Grp E 14', 'Grundplatte Grp E 14'),
  t('zwpe14', 'zwischenplatte', 'Zwp E 14', 'Zwischenplatte Zwp E 14'),
  t('zwp', 'zwischenplatte', 'Zwp', 'Zwischenplatte Zwp (Weiche)'),
  t('zwp80', 'zwischenplatte', 'Zwp 80', 'Zwischenplatte Zwp 80 … (Weiche)'),
  t('m27', 'verschraubung', 'M 27 + Mutter', 'Sechskantschraube M 27 mit Sechskantmutter'),
  t('tellerfeder', 'verschraubung', 'Tellerfeder', 'Tellerfeder (Durchsteckverschraubung)'),
  t('kuhuelse', 'verschraubung', 'Kunststoffhülse', 'Kunststoffhülse mit Stopfen'),
  t('uls', 'unterlegscheibe', 'Uls (DV)', 'Unterlegscheibe Uls (Durchsteckverschraubung)'),
];

export interface SetPosition {
  /** Eine ID = festes Teil; mehrere IDs = Alternativen, jede davon ist richtig */
  teile: string[];
  jeAuflager: number;
}

export interface KleineisenSet {
  id: string;
  /** Nummer in der Unterrichtsvorlage, z. B. "09" */
  nr: string;
  titel: string;
  familie: string;
  befestigung: string;
  schiene: string;
  schwelle: string;
  positionen: SetPosition[];
  /** true = Mengen stammen aus der Unterrichtsvorlage */
  ausVorlage: boolean;
  quelle: string;
  /** Hinweise aus der Vorlage (z. B. Prüfhinweise) */
  hinweise: string[];
  /** Offene Fragen an Tim */
  offen: string[];
}

type P = [string | string[], number];
const pos = (liste: P[]): SetPosition[] =>
  liste.map(([ids, n]) => ({ teile: Array.isArray(ids) ? ids : [ids], jeAuflager: n }));

function schwellenName(s: string): string {
  if (s.startsWith('BS')) return `Betonschwelle ${s}`;
  if (s.startsWith('B ')) return `Betonschwelle ${s}`;
  return s;
}

function s(nr: string, befestigung: string, schiene: string, schwelle: string, seite: number,
  liste: P[], hinweise: string[] = []): KleineisenSet {
  return {
    id: `nr${nr}`,
    nr,
    titel: `${befestigung} - ${schiene} - ${schwelle}`,
    familie: befestigung,
    befestigung,
    schiene,
    schwelle: schwellenName(schwelle),
    positionen: pos(liste),
    ausVorlage: true,
    quelle: `Unterrichtsvorlage Nr. ${nr} (Befestigungsmittel mit Tabellen, PDF-Seite ${seite})`,
    hinweise,
    offen: [],
  };
}

// ---- wiederkehrende Stücklisten ----
const k = (rp: string, ss: string, nSs: number, fe: number, zw: string, kpo: string): P[] =>
  [[rp, 1], [ss, nSs], ['fe6', fe], [zw, 1], ['hs2665', 2], [kpo, 2]];
const ks = (rp: string, ss: string, n: number, zw: string): P[] =>
  [[rp, 1], [ss, n], ['fe6', n], [zw, 1], ['hs3255', 2], ['uls6', 2], [['skl12', 'skl24'], 2]];
const w3st = (zw: string): P[] =>
  [['ss25', 2], ['uls7', 2], [zw, 1], ['wfp3b-st', 2], ['ei31', 1], ['ei32', 1], ['skl1', 2]];
const w3 = (zw: string): P[] =>
  [['ss25', 2], ['uls7', 2], [zw, 1], ['wfp3b-ku', 2], ['skl1', 2]];
const w14k = (zw: string, wfp = 'wfp14k'): P[] =>
  [['ss35', 2], ['uls7', 2], [zw, 1], [wfp, 2], ['skl14', 2]];
const w97: P[] =
  [['ss35', 2], ['uls7', 2], ['zw686a', 1], ['wfp3b-22', 1], ['wfp3b-28', 1], ['skl1-97', 2]];

const EI = 'Isoliereinlagen je Auflager: 1 × Ei 31 innen + 1 × Ei 32 außen.';
const WFP = 'Wfp-Zusatzzahlen sind in dieser Kombinationstabelle nicht angegeben.';
const FE = 'Prüfhinweis der Vorlage: Vorlage nennt 4 Ss 8-150 und 4 Fe 6 je Auflager. Zuordnung der Federringe vor Einsatz fachlich klären.';
const RPH = 'Prüfhinweis der Vorlage: Vorlage nennt Rph 1; Zuordnung zur Fußbreite widersprüchlich. Rippenplatte vor Einsatz fachlich klären.';
const RPO = 'Prüfhinweis der Vorlage: Vorlage nennt Rpo 21a; andere Tabellen Rpb 21a. Plattenbezeichnung vor Einsatz fachlich klären.';

/**
 * Sets aus der BSI-Schwellenbroschüre (Kap. A5, Druckseiten 36–41). Die Broschüre nennt die TEILE je Oberbauart,
 * aber keine Stückzahlen. Die Mengen hier sind aus den Schnittzeichnungen abgeleitet (Befestigung auf beiden Seiten
 * des Schienenfußes) und deshalb als „noch nicht fachlich geprüft“ markiert (ausVorlage = false). Sie kommen nicht
 * in die Zufallsaufgaben, man kann sie aber gezielt auswählen.
 */
function b(id: string, befestigung: string, schiene: string, schwelle: string, seite: number,
  liste: P[], hinweise: string[] = [], offen: string[] = []): KleineisenSet {
  return {
    id: `bsi-${id}`,
    nr: '',
    titel: `${befestigung} - ${schiene} - ${schwelle}`,
    familie: 'Weitere Oberbauarten (BSI-Broschüre)',
    befestigung,
    schiene,
    schwelle,
    positionen: pos(liste),
    ausVorlage: false,
    quelle: `BSI-Schwellenbroschüre „Betonschwellen, Feste Fahrbahn & Komponenten im Netz der DB AG“, 3. Aufl. 2025 (Nachdruck 2026), Kap. A5, S. ${seite}`,
    hinweise,
    offen,
  };
}
const MENGE = 'Stückzahlen aus der Schnittzeichnung abgeleitet (Befestigung beidseitig) – bitte prüfen.';
const DUEBEL = 'Wellendübel aus Hartholz sind in der Schwelle einbetoniert und gehören nicht zu den losen Kleineisen.';
const AUFLAGEREISEN = 'Dazu gehört ein Auflagereisen (in der Broschüre Teil 7), das hier nicht als Kleineisen geführt wird.';

export const BSI_SETS: KleineisenSet[] = [
  b('leistenplatte', 'Leistenplatten-Oberbau', '49 E5', 'Betonschwelle B 53 / BV 53', 37,
    [['lp1a', 1], ['zw672', 1], ['bss6', 2], ['fe19', 2], ['kp342a', 2]], [DUEBEL], [MENGE]),
  b('klemmplatte-bss4a', 'Klemmplatten-Oberbau mit Bss 4a', '49 E5', 'ältere Betonschwelle', 38,
    [['zw664a', 1], ['bss4a', 2], ['fe19', 2], ['kp328a', 2]], [DUEBEL, AUFLAGEREISEN], [MENGE]),
  b('klemmplatte', 'Klemmplatten-Oberbau', '49 E5', 'ältere Betonschwelle', 38,
    [['zw664a', 1], ['ss7', 2], ['fe19', 2], [['kp328', 'kp328a'], 2]], [DUEBEL, AUFLAGEREISEN], [MENGE]),
  b('rus', 'Rusplatten-Oberbau', '49 E5', 'ältere Betonschwelle', 38,
    [['rus26', 1], ['zw672', 1], ['ss18', 2], ['fe6', 2], [['kpo5', 'kpo6'], 2]],
    [DUEBEL, 'Broschüre: Klemmplatte Kpo 5 × (Kpo 6 ×), Rippenunterlageplatte Rus 26 × (Rus 27 ×).'], [MENGE]),
  b('e14', 'E 14-Oberbau', '60 E2 / 49 E5', 'Betonschwelle', 37,
    [['zwe14', 1], ['grpe14', 1], ['zwpe14', 1], ['wfpe14', 2], ['skl14', 2], [['ss30', 'ss36-220'], 2]],
    ['Kunststoffdübel Sdü 25, 27 oder Sdü S3. Schwellenschraube Ss 30, ab 2002 Ss 36-220.'], [MENGE]),
  b('w14t', 'W 14 T 600', '60 E2', 'Betonschwelle B 01 W 60 (auch Weichenschwellen)', 41,
    [['zw600', 1], ['wfp14t', 2], ['skl14', 2], ['ss35', 2], ['uls7', 2]],
    ['Kunststoffschraubdübel Sdü 25 oder Sdü S3.'], [MENGE]),
  b('w21t', 'W 21 T 1000', '60 E2', 'Betonschwelle B 01 W 60 (auch Weichenschwellen)', 41,
    [['zw1000', 1], ['wfp21t', 2], ['skl21', 2], ['ss35', 2], ['uls7', 2]],
    ['Kunststoffschraubdübel Sdü 25 oder Sdü S3.'], [MENGE]),
  b('weiche-dw', 'Weiche: Dübelverschraubung „DW“ (KS)', '54 E4', 'Spannbeton-Weichenschwelle', 39,
    [['srp1', 1], ['zwp', 1], ['zw664a', 1], ['ss25', 2], ['fe19', 2], ['hs32', 2], ['skl3', 2]],
    ['KS-Oberbau für Weichen als Regelauflager. Kunststoffdübel Sdü 13a.'],
    [MENGE, 'Anzahl der Schwellenschrauben je Weichen-Rippenplatte hängt von der Platte ab.']),
  b('weiche-dv', 'Weiche: Durchsteckverschraubung (KS)', '60 E2 / 54 E4', 'Spannbeton-Weichenschwelle', 39,
    [[['urp', 'srp1'], 1], ['zwp80', 1], [['zw664a', 'zw686', 'zw687'], 1], ['m27', 2], ['tellerfeder', 2], ['uls', 2], ['kuhuelse', 2], ['hs32', 2], ['uls6', 2], ['skl12', 2]],
    ['Seit April 2003 Kunststoffhülse mit Stopfen 2 statt Stopfen 1 für den Höhenausgleich.',
      'Anzugsmoment M 27: 300 ± 50 Nm, bei Radlenkerstützen 550 ± 50 Nm (S. 42).'],
    [MENGE, 'Broschüre nennt auch Zw 661 als Zwischenlage.']),
];

export const KLEINEISEN_SETS: KleineisenSet[] = [
  s('01', 'K', '49', 'Holz, Gruppe 1', 22, k('rph1', 'ss8-165', 4, 6, 'zw686', 'kpo6')),
  s('02', 'K', '54', 'Holz, Gruppe 1', 23, k('rph1', 'ss8-165', 4, 6, 'zw686', 'kpo9')),
  s('03', 'K', '60', 'Holz, Gruppe 1', 24, k('rph6', 'ss8-165', 4, 6, 'zw687', 'kpo9')),
  s('04', 'K', '65', 'Holz, Gruppe 1', 24, k('rph6', 'ss8-165', 4, 6, 'zw687', 'kpo9')),
  s('05', 'K', '49', 'BS 65', 25, k('rpb1', 'ss8-150', 2, 4, 'zw691', 'kpo6')),
  s('06', 'K', '54', 'BS 65', 26, k('rpb1', 'ss8-150', 2, 4, 'zw691', 'kpo9')),
  s('07', 'K', '65', 'BS 65', 27, k('rpb21', 'ss8-150', 2, 4, 'zw691', 'kpo9')),
  s('08', 'K', '49', 'BS 66', 28, k('rpb21a', 'ss8-150', 4, 4, 'zw686', 'kpo6'), [FE]),
  s('09', 'K', '54', 'BS 66', 29, k('rpb21a', 'ss8-150', 4, 4, 'zw686', 'kpo9'), [FE]),
  s('10', 'K', '60', 'BS 66', 30, k('rpb17', 'ss8-150', 4, 6, 'zw687', 'kpo9')),
  s('11', 'K', '65', 'BS 66', 30, k('rpb17', 'ss8-150', 4, 6, 'zw687', 'kpo9')),
  s('12', 'KS', '49', 'Holz, Gruppe 1', 31, ks('rph1', 'ss8-165', 4, 'zw686')),
  s('13', 'KS', '54', 'Holz, Gruppe 1', 31, ks('rph1', 'ss8-165', 4, 'zw686')),
  s('14', 'KS', '60', 'Holz, Gruppe 1', 32, ks('rph1', 'ss8-165', 4, 'zw687'), [RPH]),
  s('15', 'KS', '65', 'Holz, Gruppe 1', 32, ks('rph1', 'ss8-165', 4, 'zw687'), [RPH]),
  s('16', 'KS', '49', 'BS 65', 33, ks('rpb1', 'ss8-150', 2, 'zw691')),
  s('17', 'KS', '54', 'BS 65', 33, ks('rpb1', 'ss8-150', 2, 'zw691')),
  s('18', 'KS', '65', 'BS 65', 34, ks('rpb21', 'ss8-150', 2, 'zw687')),
  s('19', 'KS', '49', 'BS 66', 35, ks('rpo21a', 'ss8-150', 4, 'zw686'), [RPO]),
  s('20', 'KS', '54', 'BS 66', 35, ks('rpo21a', 'ss8-150', 4, 'zw686'), [RPO]),
  s('21', 'KS', '60', 'BS 66', 36, ks('rpb17a', 'ss8-150', 4, 'zw687')),
  s('22', 'KS', '65', 'BS 66', 36, ks('rpb17a', 'ss8-150', 4, 'zw687')),
  s('23', 'W 3 St', '49', 'B 70', 37, w3st('zw686a'), [EI]),
  s('24', 'W 3 St', '54', 'B 70', 37, w3st('zw686a'), [EI]),
  s('25', 'W 3 St', '60', 'B 70', 38, w3st('zw687a'), [EI]),
  s('26', 'W 3', '49', 'B 70', 39, w3('zw686a')),
  s('27', 'W 3', '54', 'B 70', 39, w3('zw686a')),
  s('28', 'W 3', '60', 'B 70', 40, w3('zw687a')),
  s('29', 'W 14K', '49', 'B 70', 41, w14k('zw686a'), [WFP]),
  s('30', 'W 14K', '54', 'B 70', 41, w14k('zw686a'), [WFP]),
  s('31', 'W 14K', '60', 'B 70', 42, w14k('zw687a'), [WFP]),
  s('32', 'W 14K 900', '60', 'B 70', 43, w14k('zw900', 'wfp14k900')),
  s('33', 'W 97', '49', 'B 70', 44, w97),
  s('34', 'W 97', '54', 'B 70', 44, w97),
  s('35', 'L/Skl', '49', 'B 53', 45,
    [['lp1a', 1], ['ss25', 2], ['uls7', 2], [['zw872', 'zw691', 'zw686'], 1], ['skl1', 2]]),
  s('36', 'W 14K', '54', 'B 90', 41, w14k('zw686a'), [WFP]),
  s('37', 'W 14K', '60', 'B 90', 42, w14k('zw687a'), [WFP]),
  s('38', 'W 97', '49', 'B 90', 44, w97),
  s('39', 'W 97', '54', 'B 90', 44, w97),
  ...BSI_SETS,
];

/** Gruppen für die Auswahlliste, in Reihenfolge des ersten Auftretens */
export const FAMILIEN: string[] = [...new Set(KLEINEISEN_SETS.map((x) => x.familie))];

export function teilById(id: string): Teil {
  const teil = TEILE.find((x) => x.id === id);
  if (!teil) throw new Error(`Kleineisen-Teil unbekannt: ${id}`);
  return teil;
}

export function artIndex(art: TeilArt): number {
  return ARTEN.findIndex((a) => a.id === art);
}

export function positionArt(p: SetPosition): TeilArt {
  return teilById(p.teile[0]).art;
}

/** "Skl 12 oder Skl 24" */
export function positionKurz(p: SetPosition): string {
  return p.teile.map((id) => teilById(id).kurz).join(' oder ');
}

export function positionName(p: SetPosition): string {
  const n = p.teile.map((id) => teilById(id).name);
  return n.length === 1 ? n[0] : `${ARTEN[artIndex(positionArt(p))].name}: ${p.teile.map((id) => teilById(id).kurz).join(' oder ')}`;
}

export function positionWofuer(p: SetPosition): string {
  return ARTEN[artIndex(positionArt(p))].wofuer;
}
