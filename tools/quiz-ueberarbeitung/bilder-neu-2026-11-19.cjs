/**
 * Bilder in den Themenquiz neu (Tim, 2026-11-19):
 * 1. ALLE bisherigen Bilder (imageKey) aus allen Themenquiz-Dateien entfernen – viele passten nicht zur Frage.
 * 2. Die drei Fragen, die nur mit Bild lösbar waren („Welcher Schienenfehler ist auf dem Bild zu sehen?“),
 *    als beschreibende Fragen umformulieren.
 * 3. Nur Tims eigene Fotos (assets/bilder-tim, „foto:Fxxx“) einsetzen – und nur dort, wo das Foto genau
 *    das Bauteil der Frage zeigt. Alle Fotos wurden dafür einzeln angesehen.
 *
 * Aufruf: node tools/quiz-ueberarbeitung/bilder-neu-2026-11-19.cjs
 */
const fs = require('fs');
const path = require('path');

const ordner = path.join(__dirname, '../../src/assets/themenquiz');

const FOTOS = {
  // Spannklemmen / W-Befestigung auf Betonschwellen
  'grundlagen-g17': 'F031', // Hauptfunktion der Spannklemme – Skl 14 in Nahaufnahme
  'ke-q2': 'F032', // Aufgabe der Spannklemme Skl 14 – zwei Skl 14 auf Betonschwelle
  'kleineisen-g2': 'F017', // Material der Spannklemmen – Spannklemmen am Schienenfuß
  'kleineisen-g15': 'F016', // Mittelschleife der Spannklemme am Schienenfuß
  'kleineisen-g13': 'F033', // typische Befestigung der B70 – B70 mit vier Skl 14
  'kleineisen-g5': 'F034', // Winkelführungsplatte – B70 mit Winkelführungsplatte, Klemme ausgebaut
  // Rippenplatte / Oberbau K/Ks auf Holzschwellen
  'ke-q4': 'F036', // Was ist eine Rippenplatte – Rippenplatte „SRp“ auf Holzschwelle
  'kleineisen-g7': 'F008', // Befestigung der Rippenplatte – Rippenplatte mit vier Schwellenschrauben
  'kleineisen-g3': 'F039', // Verspannung im Oberbau Ks – Hakenschraube mit Mutter, Seitenansicht
  'kleineisen-g6': 'F035', // Schraube an der Klemme im Oberbau K/Ks – Hakenschraube mit Spannbügel
  'kleineisen-g11': 'F001', // Schwellenschraube (Tim: „Schwellenschraube SS 150“)
  // Zwischenlagen
  'ke-q3': 'F009', // Aufgabe der Zwischenlage (Tim: „Zwischenlage ZW 687“)
  'ke-q6': 'F029', // elastische Zwischenlage – gerippte Zwischenlage
  'kleineisen-g10': 'F026', // Abkürzung „Zw“ – Zwischenlage mit Prägung „Zw 686“
  // Stöße
  'kleineisen-g17': 'F015', // verlaschter Schienenstoß (Tim: „Laschenstoßverbindung“)
  'LF14-Q20': 'F002', // Isolierstoß (Tim: „Isolierstoß mit Schlagverbinder“)
  // Weiche
  'LF12-Q19': 'F013', // Flügelschienen am Herzstück (Tim: „Herzstück“)
  'LF13-Q3': 'F013', // Verschleiß am starren Herzstück
  'LF12-Q8': 'F014', // Radlenker gegenüber dem Herzstück
  'LF12-Q10': 'F038', // Gleitstühle in der Zungenvorrichtung – Gleitstuhlplatte mit Klemmplatte
  'LF13-Q6': 'F037', // Gleitstühle sauber und gängig – Zunge auf Gleitstuhl
  // Schwellen
  'schwellen-g4': 'F004', // Spannbeton (Tim: „Betonschwelle kopfseitig, zu sehen die Stahlstreben“)
  't4q3': 'F006', // Vorteil Betonschwellen – Gleis mit Betonschwellen
  'schwellen-g5': 'F005', // Gewicht einer Betonschwelle – ausgebaute Betonschwellen
};

const UMFORMULIERT = {
  'schiene-f1': {
    question: 'Welcher Schienenfehler zeigt sich als regelmäßig wiederkehrende, wellenförmige Vertiefungen auf der Fahrfläche?',
    explanation: 'Riffeln sind regelmäßig wiederkehrende Wellen auf der Fahrfläche, oft an der Bogeninnenschiene, verursacht durch Schlupf zwischen Rad und Schiene. Sie werden durch Schienenschleifen beseitigt. Eine Flachstelle ist dagegen ein Radschaden.',
  },
  'schiene-f2': {
    question: 'Welcher Schienenfehler zeigt sich als Reihe feiner, schräger Risse an der Fahrkante, typisch an der bogenäußeren Schiene?',
    explanation: 'Head Checks sind eine Reihe von Rissen an der Fahrkante des Schienenkopfs, typisch an der bogenäußeren Schiene. Sie entstehen durch Rollkontaktermüdung (Rolling Contact Fatigue) und werden durch Schleifen oder Fräsen entfernt.',
  },
  'schiene-f3': {
    question: 'Welcher Schienenfehler zeigt sich als dunkle, eingedrückte Stelle auf der Fahrfläche, unter der sich Risse bilden?',
    explanation: 'Ein Squat zeigt sich als dunkle, leicht eingedrückte Stelle auf der Fahrfläche. Darunter wachsen Risse in den Schienenkopf – ein Rollkontaktermüdungsschaden. Eine Flachstelle ist dagegen ein Schaden am Rad, nicht an der Schiene.',
  },
};

// Sperre: Sobald Tim eigene Bilder eingebaut hat (imageKey, der nicht aus dieser Liste stammt), würde ein
// erneuter Lauf sie löschen. Dann abbrechen – außer mit --erzwingen.
if (!process.argv.includes('--erzwingen')) {
  const fremd = [];
  for (const datei of fs.readdirSync(ordner)) {
    if (!datei.endsWith('.json') || datei === 'topics.json') continue;
    const quiz = JSON.parse(fs.readFileSync(path.join(ordner, datei), 'utf8'));
    for (const q of quiz.questions || []) {
      if (q.imageKey && q.imageKey.startsWith('foto:') && q.imageKey !== 'foto:' + FOTOS[q.id]) fremd.push(q.id);
    }
  }
  if (fremd.length) {
    console.error('Abbruch: Diese Fragen haben inzwischen andere Fotos (wohl von Tim):', fremd.join(', '));
    console.error('Nur mit --erzwingen ausführen, wenn diese Bilder wirklich gelöscht werden sollen.');
    process.exit(1);
  }
}

let entfernt = 0;
let gesetzt = 0;
const gefunden = new Set();
for (const datei of fs.readdirSync(ordner)) {
  if (!datei.endsWith('.json') || datei === 'topics.json') continue;
  const pfad = path.join(ordner, datei);
  const quiz = JSON.parse(fs.readFileSync(pfad, 'utf8'));
  const fragen = quiz.questions || [];
  let geaendert = false;
  for (const q of fragen) {
    if ('imageKey' in q) { delete q.imageKey; entfernt++; geaendert = true; }
    const u = UMFORMULIERT[q.id];
    if (u) {
      Object.assign(q, u);
      // Quelle verwies auf das entfernte Wikimedia-Foto
      q.source = 'Trackopedia: Schienenfehler';
      q.sourceUrl = 'https://www.trackopedia.com/';
      gefunden.add(q.id);
      geaendert = true;
    }
    if (FOTOS[q.id]) {
      q.imageKey = 'foto:' + FOTOS[q.id];
      gesetzt++;
      gefunden.add(q.id);
      geaendert = true;
    }
  }
  if (geaendert) fs.writeFileSync(pfad, JSON.stringify(quiz, null, 2) + '\n', 'utf8');
}

const fehlend = [...Object.keys(FOTOS), ...Object.keys(UMFORMULIERT)].filter(id => !gefunden.has(id));
console.log(`Bilder entfernt: ${entfernt}, Fotos gesetzt: ${gesetzt}, umformuliert: ${Object.keys(UMFORMULIERT).length}`);
if (fehlend.length) { console.error('Nicht gefunden:', fehlend.join(', ')); process.exit(1); }
