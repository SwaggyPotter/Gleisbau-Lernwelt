#!/usr/bin/env node
/**
 * Quiz-Überarbeitung (Tim 2026-11-15): ein Thema kompakt anzeigen, damit es Frage für Frage geprüft werden kann.
 *   node tools/quiz-ueberarbeitung/zeigen.cjs <topicId>
 */
const fs = require('fs');
const path = require('path');
const id = process.argv[2];
const datei = path.join(__dirname, '../../src/assets/themenquiz', id + '.json');
const j = JSON.parse(fs.readFileSync(datei, 'utf8'));
for (const q of j.questions) {
  console.log(`## ${q.id} | ${q.question}`);
  q.choices.forEach((c, i) => console.log(`  ${i === q.correctIndex ? '*' : ' '} ${c}`));
  if (q.explanation) console.log(`  E: ${q.explanation.slice(0, 260)}`);
  if (q.source) console.log(`  Q: ${String(q.source).slice(0, 120)}`);
}
