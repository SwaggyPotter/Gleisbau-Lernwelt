/**
 * Durchrechnungs-Protokoll (Tim 2026-11-15, Freigabe für die Schüler):
 * Erzeugt für JEDE App × JEDEN Aufgabenmodus × JEDE Stufe (leicht/mittel/schwer) eine Aufgabe
 * mit festen Zufallszahlen (reproduzierbar) und schreibt Aufgabe, Gegebenes, Musterlösung und
 * Lösungsweg als Markdown. Dazu jede Rechner-Variante mit ihren Startwerten.
 * Dieses Protokoll wird von Hand (Claude) fachlich nachgerechnet – siehe Freigabe-Bericht.
 *
 *   node tools/formelsammlung-tests/durchrechnen.cjs [ausgabe.md] [startwert]
 */
import * as fs from 'fs';

// Feste Zufallsfolge (mulberry32), damit das Protokoll bei jedem Lauf gleich aussieht
let seed = Number(process.argv[3] || 20261115) >>> 0;
Math.random = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Erst NACH dem Überschreiben von Math.random laden (esbuild bündelt require in Reihenfolge)
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { MINI_APPS } = require('../../src/app/modules/berufsschule/formelsammlung/apps');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { fmt, umrechnen } = require('../../src/app/modules/berufsschule/formelsammlung/kern/zahlen');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { pruefeZahl, pruefeAuswahl } = require('../../src/app/modules/berufsschule/formelsammlung/kern/pruefen');

const MODI = ['ueben', 'umstellen', 'einheiten'] as const;
const MODUS_NAME: Record<string, string> = { ueben: 'Üben', umstellen: 'Umstellen', einheiten: 'Einheiten' };
const STUFE_NAME: Record<number, string> = { 1: 'leicht', 2: 'mittel', 3: 'schwer' };

const z: string[] = [];
const zeile = (s = '') => z.push(s);
const zahlText = (v: number, nk: number) => fmt(v, nk);

zeile(`# Durchrechnungs-Protokoll Formelsammlung – ${new Date().toISOString().slice(0, 10)}`);
zeile('');
zeile(`Startwert der Zufallszahlen: ${process.argv[3] || 20261115} · ${MINI_APPS.length} Apps × 3 Modi × 3 Stufen`);
zeile('');

for (const app of MINI_APPS) {
  zeile(`## ${app.id}`);
  zeile('');
  for (const modus of MODI) {
    for (const stufe of [1, 2, 3]) {
      const a = app.generiere(modus, stufe);
      zeile(`### ${app.id} · ${MODUS_NAME[modus]} · Stufe ${stufe} (${STUFE_NAME[stufe]}) · Formel ${a.formelId}`);
      if (a.text) zeile(`> ${a.text.replace(/\n/g, ' ')}`);
      if (a.gegeben.length) zeile(`- Gegeben: ${a.gegeben.map((g: any) => `${g.name} $${g.sym}$ = ${zahlText(g.wert, g.nk)} ${g.einheit}`).join(' · ')}`);
      zeile(`- Frage: ${a.frage}`);
      zeile(`- Formel: $${a.formelLatex}$`);
      if (a.art === 'zahl') {
        const muster = fmt(a.loesung, a.nk).replace(/\./g, '');
        const ok = pruefeZahl(a, muster).richtig;
        zeile(`- **Musterlösung:** $${a.gesucht.sym}$ = ${muster} ${a.gesucht.einheit} (Toleranz ±${a.toleranz.abs} oder ${a.toleranz.rel * 100} %) · Musterlösung wird ${ok ? 'akzeptiert ✔' : 'NICHT akzeptiert ✘'}`);
      } else {
        zeile(`- Auswahl: ${a.optionen.map((o: string, i: number) => (i === a.richtig ? `**[${o}]**` : o)).join(' | ')} · richtige Wahl wird ${pruefeAuswahl(a, a.richtig).richtig ? 'akzeptiert ✔' : 'NICHT akzeptiert ✘'}`);
      }
      zeile(`- Tipp: ${a.tipp}`);
      zeile('- Lösungsweg:');
      for (const s of a.schritte) zeile(`  - ${s.text}${s.latex ? ` $${s.latex}$` : ''}`);
      zeile('');
    }
  }
  zeile(`### ${app.id} · Rechner`);
  for (const v of app.rechner) {
    const w: Record<string, number> = {};
    for (const f of v.felder) w[f.key] = umrechnen(f.standard, f.einheiten?.[0] ?? f.einheit, f.einheit);
    const sw: Record<string, string> = {};
    for (const sch of v.schalter ?? []) sw[sch.key] = sch.optionen[0].wert;
    const aus = v.berechne(w, sw);
    zeile(`- **${v.label}** – Eingaben: ${v.felder.map((f: any) => `$${f.sym}$ = ${f.standard} ${f.einheiten?.[0] ?? f.einheit}`).join(', ')}${Object.keys(sw).length ? ` · Schalter: ${JSON.stringify(sw)}` : ''}`);
    zeile(`  - Ergebnisse: ${aus.ergebnisse.map((e: any) => `$${e.sym}$ = ${zahlText(e.wert, e.nk)} ${e.einheit}`).join(' · ')}`);
    if (aus.warnungen.length) zeile(`  - Warnungen: ${aus.warnungen.join(' / ')}`);
  }
  zeile('');
}

const ziel = process.argv[2] || 'durchrechnung.md';
fs.writeFileSync(ziel, z.join('\n'), 'utf8');
console.log(`Protokoll geschrieben: ${ziel} (${z.length} Zeilen)`);
