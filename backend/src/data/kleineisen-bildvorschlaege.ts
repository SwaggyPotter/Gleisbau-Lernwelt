/**
 * Bildvorschläge für die Kleineisen (Claude-Internetsuche 2026-11-24). Werden beim Start in die Tabelle
 * kleineisen_bildvorschlaege übernommen (nur neue, bestehende Entscheidungen bleiben). Tim prüft sie unter
 * /konto/kleineisen-bilder: ✓ = zeigt dieses Teil → erscheint auf /zusatz/kleineisen, ✗ = verworfen.
 *
 * art: 'genau' = Typ im Bild bestimmbar (Prägung/Beschreibung), 'beispiel' = gleiche Bauart, Typ nicht sicher.
 */
export interface BildVorschlagSeed {
  teil: string;
  bildUrl: string;
  quelleUrl: string;
  titel: string;
  credit: string;
  lizenz: string;
  art: 'genau' | 'beispiel';
}

type Zuordnung = [string, 'genau' | 'beispiel'][];

const wm = (datei: string) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(datei.replace(/ /g, '_'))}?width=900`;
const wmSeite = (datei: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(datei.replace(/ /g, '_'))}`;

function commons(datei: string, credit: string, lizenz: string, titel: string, teile: Zuordnung): BildVorschlagSeed[] {
  return teile.map(([teil, art]) => ({ teil, art, bildUrl: wm(datei), quelleUrl: wmSeite(datei), titel, credit: `${credit}, via Wikimedia Commons`, lizenz }));
}
function extern(bildUrl: string, quelleUrl: string, credit: string, titel: string, teile: Zuordnung): BildVorschlagSeed[] {
  return teile.map(([teil, art]) => ({ teil, art, bildUrl, quelleUrl, titel, credit, lizenz: 'Herstellerbild – Nutzung nicht geklärt (nur intern)' }));
}

const VOSSLOH_W14 = 'https://www.vossloh.com/media-cdn/v3/assets/bltac4b5fd7f72a536f/blt444773442f321fe2/68f0aaaf8f8aeaa5888b91a5/System_W_14_schr%C3%A4g_von_oben.png?format=jpg&width=900';
const VOSSLOH_KS24 = 'https://www.vossloh.com/media-cdn/v3/assets/bltac4b5fd7f72a536f/bltb21aef9b4089c3a1/68ff56c5e50754412281d9c8/System_KS_24_schr%C3%A4g_von_oben.jpg?format=jpg&width=900';
const SEMPERIT_WFP = 'https://form.semperitgroup.com/fileadmin/_processed_/5/d/csm_EOB_Angle_Guiding_Plates_Teaser_2834a173f8.jpg';

export const KLEINEISEN_BILDVORSCHLAEGE: BildVorschlagSeed[] = [
  ...commons('OberbauKTeile.jpg', 'S.Wetzel', 'CC BY-SA 4.0',
    'Oberbau K zerlegt: Rippenplatte mit Schiene, Klemmplatte, Hakenschraube, Mutter und Federring',
    [['rph1', 'beispiel'], ['hs2665', 'beispiel'], ['kpo6', 'beispiel'], ['fe6', 'beispiel']]),
  ...commons('OberbauKvormotSchieBefest.jpg', 'S.Wetzel', 'CC BY-SA 4.0',
    'Oberbau K vormontiert: Klemmplatte, Federring und Mutter auf der Hakenschraube',
    [['kpo6', 'beispiel'], ['hs2665', 'beispiel'], ['fe6', 'beispiel']]),
  ...commons('Drobne kolejivo.JPG', 'Petr Sporer', 'CC BY-SA 3.0',
    'Oberbau K, Einzelteile laut Bildbeschreibung: 1 Schwellenschraube, 2 Zwischenlage, 3 Federring, 4 Klemmplatte, 5 Hakenschraube, 6 Rippenplatte',
    [['ss8-150', 'beispiel'], ['fe6', 'beispiel'], ['kpo6', 'beispiel'], ['hs2665', 'beispiel'], ['rph1', 'beispiel']]),
  ...commons('Oberbau IMGP9256.jpg', 'Smial', 'CC BY-SA 2.0 de',
    'Oberbau K auf Holzschwellen (Bf Dortmund-Kurl): Rippenplatte, Klemmplatten mit Hakenschrauben, Schwellenschrauben',
    [['rph1', 'beispiel'], ['kpo6', 'beispiel'], ['hs2665', 'beispiel'], ['ss8-150', 'beispiel']]),
  ...commons('DB MUseum MH 97 S 54.jpg', 'Arnoldius', 'CC BY-SA 3.0',
    'Oberbau K (Verkehrsmuseum Nürnberg): Hakenschraube mit Mutter und Federring auf der Klemmplatte',
    [['hs2665', 'beispiel'], ['kpo6', 'beispiel'], ['fe6', 'beispiel']]),
  ...commons('J29 747 asymmetrische Rippenplatte.jpg', 'Falk2', 'CC BY-SA 4.0',
    'Oberbau K auf Betonschwelle: Rippenplatte (hier asymmetrisch, Schiene R 50)',
    [['rpb1', 'beispiel'], ['rpb17', 'beispiel']]),
  ...commons('Bahnschienen - Verankerung.jpg', 'Oxfordian Kissuth', 'CC BY-SA 3.0',
    'Spannklemme mit Hakenschraube und Mutter auf einer Rippenplatte (Bauart Ks)',
    [['skl12', 'beispiel'], ['hs3255', 'beispiel']]),
  ...commons('SKL-14 rendszerű sínleerősítés.jpg', 'unbekannt', 'gemeinfrei',
    'Schienenbefestigung mit Spannklemme Skl 14 auf Betonschwelle (Budapest, laut Bildbeschreibung „SKL-14“)',
    [['skl14', 'genau']]),
  ...commons('Eisenbahnschwelle mit geklemmter Eisenbahnschiene - DSCF2195.JPG', 'Johann H. Addicks', 'GFDL 1.2',
    'Oberbau W: Spannklemmen auf Winkelführungsplatten aus Kunststoff, Betonschwelle',
    [['skl14', 'beispiel'], ['wfp14k', 'beispiel']]),
  ...commons('J38 972 Oberbau W, Winkelführungsplatten für 125 mm Schienenfußbreite.jpg', 'Falk2', 'CC BY-SA 4.0',
    'Oberbau W ohne Schiene: Winkelführungsplatten aus Kunststoff, Spannklemmen, Schwellenschrauben, Zwischenlage',
    [['wfp3b-ku', 'beispiel'], ['skl1', 'beispiel'], ['ss25', 'beispiel']]),
  ...commons('J40 642 Oberbau W, verlängerte Wfp 3b-28.jpg', 'Falk2', 'CC BY-SA 4.0',
    'Verlängerte Winkelführungsplatte Wfp 3b-28 mit Spannklemme (laut Bildbeschreibung)',
    [['wfp3b-28', 'genau']]),
  ...commons('DB Museum rail and concrete sleeper cross section 1.jpg', 'Arnoldius', 'CC BY-SA 3.0',
    'Oberbau W im Schnitt (Verkehrsmuseum Nürnberg): Schwellenschraube im Kunststoffdübel, Spannklemme, Winkelführungsplatte',
    [['ss35', 'beispiel'], ['skl14', 'beispiel']]),
  ...extern(VOSSLOH_W14, 'https://www.vossloh.com/en/products/system-w-14', 'Vossloh AG',
    'Herstellerbild System W 14: Spannklemmen Skl 14 (grün), Winkelführungsplatten Wfp 14 K, Schwellenschrauben, Zwischenlage',
    [['skl14', 'genau'], ['wfp14k', 'genau'], ['ss35', 'beispiel'], ['zw900', 'beispiel']]),
  ...extern(VOSSLOH_KS24, 'https://www.vossloh.com/en/products/system-ks-24', 'Vossloh AG',
    'Herstellerbild System KS 24: Spannklemmen Skl 24 mit Hakenschrauben auf der Rippenplatte',
    [['skl24', 'genau'], ['hs3255', 'beispiel']]),
  ...extern(SEMPERIT_WFP, 'https://form.semperitgroup.com/products/railway-and-transportation/guide-angle-plates-and-insulators', 'Semperit',
    'Winkelführungsplatten aus Kunststoff, rechts mit Prägung „Wfp 3b-22“',
    [['wfp3b-22', 'genau'], ['wfp3b-ku', 'beispiel']]),
];
