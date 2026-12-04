#!/usr/bin/env node
/**
 * Quiz-Überarbeitung (Tim 2026-11-15): Überarbeitung eines Themas einspielen und prüfen.
 *   node tools/quiz-ueberarbeitung/anwenden.cjs <topicId>
 * Liest tools/quiz-ueberarbeitung/themen/<topicId>.json – je Frage-ID die neuen Felder:
 *   { "<id>": { "choices": [richtig, falsch, falsch, falsch], "question"?, "explanation"?, "source"?, "sourceUrl"? } }
 * Die richtige Antwort steht in der Datei IMMER an erster Stelle; beim Einspielen wird die Position
 * gleichmäßig verteilt (die Quiz-Apps mischen ohnehin, Gesamtquiz/Duell aber nicht überall).
 * Fragen-IDs bleiben, damit Fortschritt/Sterne erhalten bleiben. Schreibt einen Bericht nach
 * docs/quiz-ueberarbeitung/<topicId>.md (vorher → nachher).
 */
const fs = require('fs');
const path = require('path');

const id = process.argv[2];
// Runde 2 (Tim 2026-11-18: „schwieriger, man muss es wissen“): Patch aus themen-runde2/, nicht aufgeführte Fragen bleiben unverändert.
const runde2 = process.argv.includes('--runde2');
const quelle = path.join(__dirname, '../../src/assets/themenquiz', id + '.json');
const patchDatei = path.join(__dirname, runde2 ? 'themen-runde2' : 'themen', id + '.json');
const quiz = JSON.parse(fs.readFileSync(quelle, 'utf8'));
const patch = JSON.parse(fs.readFileSync(patchDatei, 'utf8'));

const fehler = [];
const bericht = [`# Überarbeitung „${quiz.title}“ (${id}) – ${new Date().toISOString().slice(0, 10)}`, '',
  'Richtige Antwort jeweils **fett**. Grund der Änderung in der Spalte darunter.', ''];
let n = 0;
let pos = 0;

for (const q of quiz.questions) {
  const p = patch[q.id];
  if (!p) { if (!runde2) fehler.push(`${q.id}: keine Überarbeitung`); continue; }
  const neu = p.choices || (runde2 ? [q.choices[q.correctIndex], ...q.choices.filter((_, i) => i !== q.correctIndex)] : undefined);
  // Prüfungen
  if (!Array.isArray(neu) || neu.length !== 4) fehler.push(`${q.id}: nicht genau 4 Antworten`);
  if (new Set(neu.map(c => c.trim().toLowerCase())).size !== neu.length) fehler.push(`${q.id}: doppelte Antworten`);
  for (const c of neu) if (!c || c.trim().length < 2) fehler.push(`${q.id}: leere/zu kurze Antwort „${c}“`);
  const laengen = neu.map(c => c.length);
  const andereMax = Math.max(...laengen.slice(1));
  if (laengen[0] > andereMax * 1.35 && laengen[0] - andereMax > 12) fehler.push(`${q.id}: richtige Antwort deutlich am längsten (${laengen[0]} vs. ${andereMax})`);

  const vorher = { question: q.question, choices: q.choices.slice(), correctIndex: q.correctIndex };
  // richtige Antwort reihum auf Position 0..3 legen
  const ziel = runde2 ? q.correctIndex : pos++ % 4;
  const falsche = neu.slice(1);
  const choices = [...falsche.slice(0, ziel), neu[0], ...falsche.slice(ziel)];
  q.choices = choices;
  q.correctIndex = ziel;
  for (const f of ['question', 'explanation', 'source', 'sourceUrl', 'imageKey']) if (p[f] !== undefined) q[f] = p[f];
  if (q.imageKey === null) delete q.imageKey; // Bild entfernt (passte nicht zur neuen Frage)
  n++;

  bericht.push(`### ${q.id}: ${q.question}`);
  if (vorher.question !== q.question) bericht.push(`- Frage vorher: ${vorher.question}`);
  bericht.push(`- vorher: ${vorher.choices.map((c, i) => (i === vorher.correctIndex ? `**${c}**` : c)).join(' · ')}`);
  bericht.push(`- nachher: ${neu.map((c, i) => (i === 0 ? `**${c}**` : c)).join(' · ')}`);
  if (p.grund) bericht.push(`- Grund: ${p.grund}`);
  bericht.push('');
}
for (const k of Object.keys(patch)) if (!quiz.questions.some(q => q.id === k)) fehler.push(`${k}: Frage gibt es nicht`);

if (fehler.length) {
  console.error('NICHT eingespielt – Fehler:\n- ' + fehler.join('\n- '));
  process.exit(1);
}
fs.writeFileSync(quelle, JSON.stringify(quiz, null, 2) + '\n', 'utf8');
const doku = path.join(__dirname, '../../docs/quiz-ueberarbeitung', runde2 ? 'runde2' : '');
fs.mkdirSync(doku, { recursive: true });
fs.writeFileSync(path.join(doku, id + '.md'), bericht.join('\n'), 'utf8');
console.log(`${id}: ${n} Fragen eingespielt, Bericht docs/quiz-ueberarbeitung/${runde2 ? 'runde2/' : ''}${id}.md`);
