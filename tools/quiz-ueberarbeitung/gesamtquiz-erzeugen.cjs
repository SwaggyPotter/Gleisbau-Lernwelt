#!/usr/bin/env node
/**
 * Gesamtquiz (auch Prüfungssimulation) aus den überarbeiteten Themen-Quiz neu erzeugen (Tim 2026-11-15).
 * Quelle: src/assets/themenquiz/*.json (ohne lf01 – ausgeblendet) + die Nivellier-Zusatzfragen unten.
 * Fragen-IDs bleiben gleich (LF10-Q1 …), damit Fortschritt erhalten bleibt.
 *   node tools/quiz-ueberarbeitung/gesamtquiz-erzeugen.cjs
 */
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../../src/assets/themenquiz');
const ziel = path.join(__dirname, '../../src/assets/zusatz/gesamtquiz/gesamtquiz-alle-module.json');
const AUSGEBLENDET = new Set(['lf01']);
const BUCHST = ['A', 'B', 'C', 'D'];

const themen = JSON.parse(fs.readFileSync(path.join(dir, 'topics.json'), 'utf8')).filter(t => !AUSGEBLENDET.has(t.topicId));
const fragen = [];
const quellen = [];
for (const t of themen) {
  const q = JSON.parse(fs.readFileSync(path.join(dir, t.topicId + '.json'), 'utf8')).questions;
  quellen.push({ code: t.topicId.toUpperCase(), count: q.length, title: t.title });
  for (const f of q) {
    fragen.push({
      id: f.id,
      block: t.topicId,
      type: 'mcq_single',
      question: f.question,
      choices: f.choices.map((text, i) => ({ id: BUCHST[i], text })),
      answer: BUCHST[f.correctIndex],
      explain: f.explanation || '',
      difficulty: 'medium',
      tags: [t.topicId],
      ...(f.source ? { source: f.source } : {}),
      ...(f.sourceUrl ? { sourceUrl: f.sourceUrl } : {}),
    });
  }
}

// Nivellier-Zusatzfragen (überarbeitet 2026-11-15, Runde 2 am 2026-11-18; auch Quelle für src/assets/zusatz/nivellieren/quiz.json: Umlaute, gleichartige Ablenker). Richtige Antwort jeweils zuerst.
const NIV = [
  ['ZUSATZ-NIV-Q1', 'Was ist der Rückblick (RB)?', ['Ablesung an einem Punkt mit bekannter Höhe', 'Ablesung an dem Punkt, dessen Höhe gesucht ist', 'Höhe der Ziellinie über dem Bezugspunkt', 'Waagerechter Abstand zwischen Gerät und Latte'], 'Der Rückblick wird an einem Punkt mit bekannter Höhe abgelesen. Mit ihm bestimmt man die Instrumentenhöhe (IH = H + RB).'],
  ['ZUSATZ-NIV-Q2', 'Welche Gleichung gilt beim Nivellement für die neue Höhe?', ['H_neu = H_alt + RB − VB', 'H_neu = H_alt + VB − RB', 'H_neu = H_alt − RB − VB', 'H_neu = H_alt + RB + VB'], 'Die Instrumentenhöhe ist H_alt + RB, davon zieht man den Vorblick ab: H_neu = H_alt + RB − VB.'],
  ['ZUSATZ-NIV-Q3', 'Warum wird die Nivellierlatte leicht vor und zurück gependelt?', ['Um den kleinsten Wert zu treffen – dann steht sie senkrecht', 'Damit sich der Kompensator schneller einpendelt', 'Um den größten Wert zu finden – dann steht sie senkrecht', 'Um Schmutz von der Latteneinteilung zu schütteln'], 'Steht die Latte schräg, liest man zu viel ab. Beim Pendeln ist der kleinste Wert der richtige – dann steht die Latte senkrecht.'],
  ['ZUSATZ-NIV-Q4', 'Wozu dient ein Schleifennivellement (Messzug zurück zum Start)?', ['Zur Kontrolle des Schlussfehlers, weil Start = Ziel', 'Um ganz ohne Rückblicke messen zu können', 'Um die Instrumentenhöhe einmalig festzulegen', 'Um Höhen ohne bekannten Festpunkt zu bestimmen'], 'Endet der Messzug wieder am Startpunkt, muss die Höhenänderung null sein. Die Abweichung ist der Schlussfehler – ein Maß für die Messgenauigkeit.'],
  ['ZUSATZ-NIV-Q5', 'Was prüft man mit dem Zwei-Punkt-Test (Justierprüfung)?', ['Ob die Ziellinie des Geräts wirklich waagerecht ist', 'Ob die Nivellierlatte die richtige Länge hat', 'Ob die Dosenlibelle richtig eingespielt ist', 'Ob Rückblick und Vorblick gleich lang sind'], 'Beim Zwei-Punkt-Test misst man denselben Höhenunterschied aus zwei Aufstellungen. Weichen die Ergebnisse ab, ist die Ziellinie geneigt und das Gerät muss justiert werden.'],
  ['ZUSATZ-NIV-Q6', 'Welcher Vorteil spricht für ein Digitalnivellier?', ['Weniger Ablesefehler und direkter Datenexport', 'Höhere Genauigkeit auch mit normaler Holzlatte', 'Es misst ohne Sichtverbindung zur Latte', 'Es muss nie justiert werden'], 'Das Digitalnivellier liest eine Strichcode-Latte elektronisch ab. Ablesefehler entfallen, die Werte lassen sich direkt speichern und exportieren. Eine Latte und Strom braucht es trotzdem.'],
  ['ZUSATZ-NIV-Q7', 'Was beschreibt der Schlussfehler in einem Messzug?', ['Differenz zwischen berechneter und bekannter Endhöhe', 'Summe aller Rückblicke des Messzugs', 'Differenz zwischen RB und VB einer Aufstellung', 'Anzahl der Instrumentenaufstellungen'], 'Der Schlussfehler ist die Abweichung zwischen der gemessenen (berechneten) und der bekannten Höhe am Endpunkt.'],
  ['ZUSATZ-NIV-Q8', 'Was ist der erste Schritt nach dem Aufstellen des Nivelliers?', ['Gerät horizontieren (Dosenlibelle einspielen)', 'Sofort den Vorblick ablesen', 'Das Fernrohr auf die Latte scharfstellen', 'Den Kompensator von Hand festklemmen'], 'Zuerst wird das Gerät mit den Fußschrauben horizontiert, bis die Dosenlibelle einspielt. Erst dann arbeitet der Kompensator richtig.'],
  ['ZUSATZ-NIV-Q9', 'Wozu nutzt man die Rechenprobe Σ RB − Σ VB?', ['Sie ergibt den Höhenunterschied zwischen Start und Ende', 'Sie ergibt die Instrumentenhöhe der letzten Aufstellung', 'Sie ergibt den Abstand zwischen zwei Punkten', 'Sie ergibt die Genauigkeit des Kompensators'], 'Summe der Rückblicke minus Summe der Vorblicke = Höhenänderung vom Start- zum Endpunkt. So prüft man die Rechnung im Feldbuch.'],
  ['ZUSATZ-NIV-Q10', 'Welche Fehlerquelle ist beim Nivellieren in der Praxis besonders häufig?', ['Latte nicht senkrecht gehalten', 'Zu kurze Zielweiten', 'Zu warme Lufttemperatur', 'Zu feine Latteneinteilung'], 'Eine schräg gehaltene Latte ergibt immer zu große Ablesungen. Deshalb Latte mit Dosenlibelle oder durch Pendeln senkrecht halten.'],
];
NIV.forEach(([id, frage, antw, erkl], i) => {
  const pos = i % 4;
  const falsche = antw.slice(1);
  const reihe = [...falsche.slice(0, pos), antw[0], ...falsche.slice(pos)];
  fragen.push({ id, block: 'zusatz-nivellieren', type: 'mcq_single', question: frage, choices: reihe.map((text, k) => ({ id: BUCHST[k], text })), answer: BUCHST[pos], explain: erkl, difficulty: 'medium', tags: ['nivellieren'] });
});
quellen.push({ code: 'ZUSATZ', count: NIV.length, title: 'Nivellieren' });

const ids = fragen.map(f => f.id);
const doppelt = ids.filter((x, i) => ids.indexOf(x) !== i);
if (doppelt.length) { console.error('Doppelte IDs:', doppelt); process.exit(1); }

const datei = {
  meta: { title: 'Gesamtquiz alle Module', version: '2.0', generatedAt: new Date().toISOString(), totalQuestions: fragen.length, sources: quellen },
  questions: fragen,
};
fs.writeFileSync(ziel, JSON.stringify(datei, null, 2) + '\n', 'utf8');
console.log(`Gesamtquiz: ${fragen.length} Fragen aus ${themen.length} Themen + Nivellieren geschrieben.`);
