#!/usr/bin/env node
/**
 * Gleisbau-Bibliothek (Tim, 2026-12-04): liest den Wissensspeicher (Vault-Ordner 19) und schreibt
 * src/assets/bibliothek/recherche.json für die Suchseite /bibliothek.
 *
 * Aufruf (vor jedem Frontend-Build):  node tools/bibliothek/bibliothek-export.cjs
 *
 * Einordnung:
 *  - Abschnitte „Rechercheergebnisse von Gwen“  → status "ungeprueft" (Rohfunde, ~40 % fehlerhaft/tote Links)
 *  - Dateien von Claude mit Seiten-/Quellenangaben (Q01, Regelwerk-Verzeichnis, Regelwerk-Zugang) → status "geprueft"
 *  - „Fragen für die Recherche“, „Nutzen für die App“ usw. werden übersprungen (keine Fakten).
 * Es werden nur eigene Kurztexte/Zusammenfassungen übernommen, keine Volltexte fremder Dokumente.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const VAULT = path.join(ROOT, 'Ki Datenspeicher', '19-Gleisbau-Wissensbibliothek');
const ZIEL = path.join(ROOT, 'src', 'assets', 'bibliothek', 'recherche.json');

const GEPRUEFTE_DATEIEN = new Set(['Regelwerk-Verzeichnis.md', 'Regelwerk-Zugang-verifiziert.md', 'Q01-BSI-Schwellenbroschuere-2026.md']);
const UEBERSPRINGEN = /fragen f(ü|ue)r die recherche|nutzen f(ü|ue)r die app|inhalt \(druckseiten\)|offene fragen|n(ä|ae)chste schritte/i;

function lesen(datei) {
  let s = fs.readFileSync(datei, 'utf8');
  // Einige Dateien wurden doppelt kodiert gespeichert (Ã¼ statt ü) – reparieren
  if (/Ã[¤¶¼Ÿ„–œ]|ðŸ/.test(s)) {
    try { const r = Buffer.from(s, 'latin1').toString('utf8'); if (!r.includes('�')) s = r; } catch { /* lassen */ }
  }
  return s;
}

function ohneMarkdown(t) {
  return t
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, (_, x) => x.split('/').pop())
    .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1')
    .replace(/<(https?:[^>]+)>/g, '$1')
    .replace(/\*\*|__|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function urls(t) {
  return [...t.matchAll(/https?:\/\/[^\s)<>|\]"]+/g)].map(m => m[0].replace(/[.,;:]+$/, ''));
}

let laufNr = 0;
function eintrag(basis, zeile, abschnitt) {
  const roh = zeile.replace(/^\s*(?:[-*]|\d+\.)\s+/, '');
  const linkTot = /URL nicht erreichbar|⚠️\s*\[/.test(roh);
  const sauber = roh.replace(/⚠️\s*\[[^\]]*\]\)?/g, '').replace(/\(\s*$/, '');
  const fett = sauber.match(/\*\*([^*]{2,120})\*\*/);
  let titel = fett ? ohneMarkdown(fett[1]) : '';
  let text = ohneMarkdown(sauber);
  if (titel && text.startsWith(titel)) text = text.slice(titel.length).replace(/^\s*[-–:]\s*/, '');
  const quelleUrl = urls(sauber)[0];
  const klasse = (sauber.match(/Klasse:?\s*([ABCD])\b/) || [])[1];
  const stand = (sauber.match(/Stand:?\s*(\d{4}-\d{2}-\d{2})/) || [])[1];
  const quelleText = (sauber.match(/Quelle:\s*([^-–\n]+?)(?:\s+[-–]\s+Klasse|$)/) || [])[1];
  // Quelle/Klasse/Stand aus dem Lesetext nehmen
  text = text.replace(/\s*Quelle:\s*\S+.*$/, '').replace(/\s*Klasse:?\s*[ABCD]\b.*$/, '')
    .replace(/https?:\/\/\S+/g, '').replace(/^[#|\s]+|[|\s;:–-]+$/g, '').replace(/\(\s*\)/g, '').replace(/\(\s*[,;]\s*/g, '(').replace(/\(\s*\)/g, '').replace(/\s*\(\s*$/g, '').replace(/\s+([,;.])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  if (/^_?\(.*\)_?$/.test(text) || /^_\(/.test(roh.trim()) || /^#\s/.test(roh.trim())) return null;
  if (!titel) titel = abschnitt || basis.thema;
  if (text.length < 15) return null;
  if ((text.match(/\(/g) || []).length > (text.match(/\)/g) || []).length) text += ')';
  return {
    id: `${basis.themaId}-${++laufNr}`,
    art: 'recherche',
    status: basis.status,
    thema: basis.thema,
    themaId: basis.themaId,
    abschnitt: abschnitt || undefined,
    titel: titel.slice(0, 140),
    text: text.slice(0, 900),
    quelle: quelleUrl ? { titel: quelleText && !/^https?:/.test(quelleText.trim()) ? ohneMarkdown(quelleText).slice(0, 120) : hostVon(quelleUrl), url: quelleUrl } : basis.quelle,
    klasse,
    stand: stand || basis.stand,
    linkTot: linkTot || undefined,
  };
}

function hostVon(u) {
  try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; }
}

function tabellenZeile(zeile) {
  const zellen = zeile.split('|').slice(1, -1).map(z => z.trim());
  if (zellen.length < 2 || zellen.every(z => /^:?-{2,}:?$/.test(z))) return null;
  return zellen;
}

function datei(dateiPfad) {
  const name = path.basename(dateiPfad);
  const s = lesen(dateiPfad);
  const fm = (s.match(/^---\n([\s\S]*?)\n---/) || [])[1] || '';
  const stand = (fm.match(/(?:stand|verifiziert):\s*(\d{4}-\d{2}-\d{2})/) || [])[1];
  const h1 = (s.match(/^# (.+)$/m) || [])[1] || name.replace(/\.md$/, '');
  const themaId = (name.match(/^([A-Z]\d{2})/) || [])[1]
    || ({ 'Regelwerk-Verzeichnis.md': 'R01', 'Regelwerk-Zugang-verifiziert.md': 'R02' })[name]
    || name.replace(/\.md$/, '').slice(0, 20);
  const geprueft = GEPRUEFTE_DATEIEN.has(name);
  // Bei Q01: Quelle = Broschüre (steht im Kopf)
  const kopfUrl = geprueft ? urls(s.split(/\n## /)[0])[0] : undefined;
  const basisDatei = { thema: ohneMarkdown(h1), themaId, stand, quelle: kopfUrl ? { titel: ohneMarkdown(h1).slice(0, 120), url: kopfUrl } : undefined };

  const out = [];
  let abschnitt = '';
  let status = geprueft ? 'geprueft' : null;
  let tabKopf = null;
  let absatz = [];
  const absatzFertig = () => {
    if (absatz.length && status) {
      const t = absatz.join(' ');
      const e = eintrag({ ...basisDatei, status }, t, abschnitt);
      if (e) out.push(e);
    }
    absatz = [];
  };

  for (const zeile of s.replace(/^---\n[\s\S]*?\n---/, '').split('\n')) {
    const h = zeile.match(/^(#{2,3})\s+(.+)$/);
    if (h) {
      absatzFertig();
      tabKopf = null;
      const titel = ohneMarkdown(h[2]).replace(/^🔎|^🔍/, '').trim();
      if (h[1] === '##') {
        if (/rechercheergebnisse von gwen/i.test(titel)) { status = 'ungeprueft'; abschnitt = ''; continue; }
        if (UEBERSPRINGEN.test(titel)) { status = null; continue; }
        status = geprueft ? 'geprueft' : (status === 'ungeprueft' ? 'ungeprueft' : null);
        abschnitt = titel;
      } else {
        abschnitt = titel.replace(/^\d+\.\s*/, '');
      }
      continue;
    }
    if (!status) continue;
    if (/^_\(von .*\)_\s*$/.test(zeile.trim()) || /^Teil der \[\[/.test(zeile)) continue;
    if (/^\s*\|/.test(zeile)) {
      absatzFertig();
      const zellen = tabellenZeile(zeile);
      if (!zellen) continue;
      if (!tabKopf) { tabKopf = zellen; continue; }
      const titel = zellen[0];
      const rest = zellen.slice(1).filter(z => !/^<?https?:/.test(z)).join(' – ');
      const e = eintrag({ ...basisDatei, status }, `**${titel.replace(/\*\*/g, '')}** - ${rest} ${urls(zeile)[0] ?? ''}`, abschnitt);
      if (e) out.push(e);
      continue;
    }
    tabKopf = null;
    if (/^\s*(?:[-*]|\d+\.)\s+/.test(zeile)) {
      absatzFertig();
      const e = eintrag({ ...basisDatei, status }, zeile, abschnitt);
      if (e) out.push(e);
      continue;
    }
    if (!zeile.trim()) { absatzFertig(); continue; }
    absatz.push(zeile.trim());
  }
  absatzFertig();
  return out;
}

const dateien = [
  ...fs.readdirSync(path.join(VAULT, 'Themen')).filter(f => f.endsWith('.md')).map(f => path.join(VAULT, 'Themen', f)),
  ...[...GEPRUEFTE_DATEIEN].map(f => path.join(VAULT, f)).filter(f => fs.existsSync(f)),
];

const eintraege = dateien.flatMap(datei);
const themen = [...new Map(eintraege.map(e => [e.themaId, { id: e.themaId, titel: e.thema }])).values()]
  .sort((a, b) => a.id.localeCompare(b.id));

fs.mkdirSync(path.dirname(ZIEL), { recursive: true });
fs.writeFileSync(ZIEL, JSON.stringify({ erzeugt: new Date().toISOString().slice(0, 10), themen, eintraege }));
const n = (st) => eintraege.filter(e => e.status === st).length;
console.log(`Bibliothek: ${eintraege.length} Einträge aus ${dateien.length} Dateien (geprüft ${n('geprueft')}, ungeprüft ${n('ungeprueft')}, tote Links ${eintraege.filter(e => e.linkTot).length}) → ${path.relative(ROOT, ZIEL)}`);
