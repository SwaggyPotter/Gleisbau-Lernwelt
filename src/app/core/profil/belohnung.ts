/**
 * Kleine Belohnungseffekte (Tim, 2026-11-19): Sterne-Explosion am Klickpunkt und „+10 XP“, das zum Profil fliegt.
 * Reines DOM + Web Animations API, keine Abhängigkeiten. Bei „Bewegung reduzieren“ nur ein kurzes Aufblitzen.
 */

import { animationenAn } from '../../shared/effekte/animationen';

const FARBEN = ['#ffd84d', '#ffb800', '#fff3a6', '#4ade80', '#ffe27a'];

function ebene(): HTMLElement {
  let el = document.getElementById('glw-belohnung');
  if (!el) {
    el = document.createElement('div');
    el.id = 'glw-belohnung';
    el.setAttribute('aria-hidden', 'true');
    Object.assign(el.style, {
      position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '100000', overflow: 'hidden',
    } as CSSStyleDeclaration);
    document.body.appendChild(el);
  }
  return el;
}

/** „Bewegung reduzieren“ am Gerät ODER Animationen in der Lernwelt ausgeschaltet */
export function wenigBewegung(): boolean {
  return !animationenAn();
}

/** Sterne fliegen vom Punkt (x, y) in alle Richtungen auseinander und verblassen („puff“). */
export function sternExplosion(x: number, y: number, anzahl = 12, weite = 70): void {
  const ziel = ebene();
  const reduziert = wenigBewegung();
  const n = reduziert ? 1 : anzahl;
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.textContent = '★';
    const groesse = reduziert ? 24 : 14 + Math.random() * 12;
    Object.assign(s.style, {
      position: 'absolute', left: `${x}px`, top: `${y}px`, fontSize: `${groesse}px`, lineHeight: '1',
      color: FARBEN[i % FARBEN.length], textShadow: '0 0 6px rgba(255, 200, 0, .7)',
      transform: 'translate(-50%, -50%)', willChange: 'transform, opacity',
    } as CSSStyleDeclaration);
    ziel.appendChild(s);
    const winkel = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.6;
    const r = weite * (0.6 + Math.random() * 0.6);
    const dx = Math.cos(winkel) * r;
    const dy = Math.sin(winkel) * r;
    const dreh = (Math.random() - 0.5) * 360;
    const anim = reduziert
      ? s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400 })
      : s.animate([
        { transform: 'translate(-50%, -50%) scale(.3) rotate(0deg)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx * 0.8}px), calc(-50% + ${dy * 0.8}px)) scale(1.15) rotate(${dreh / 2}deg)`, opacity: 1, offset: 0.65 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 12}px)) scale(.5) rotate(${dreh}deg)`, opacity: 0 },
      ], { duration: 850 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.3,1)' });
    anim.onfinish = () => s.remove();
  }
}

/** „+10 XP“ erscheint am Punkt, hüpft kurz und fliegt dann in das Ziel (Profil-Knopf). */
export function xpFlug(x: number, y: number, text: string, ziel: DOMRect | null, angekommen: () => void): void {
  const el = document.createElement('span');
  el.textContent = text;
  Object.assign(el.style, {
    position: 'absolute', left: `${x}px`, top: `${y}px`, transform: 'translate(-50%, -50%)',
    font: '800 15px/1 system-ui, sans-serif', color: '#ffd84d', whiteSpace: 'nowrap',
    textShadow: '0 1px 2px rgba(0,0,0,.8), 0 0 8px rgba(255,200,0,.6)', willChange: 'transform, opacity',
  } as CSSStyleDeclaration);
  ebene().appendChild(el);

  if (!ziel || wenigBewegung()) {
    const a = el.animate([
      { opacity: 0, transform: 'translate(-50%, -30%)' },
      { opacity: 1, transform: 'translate(-50%, -90%)', offset: 0.3 },
      { opacity: 0, transform: 'translate(-50%, -140%)' },
    ], { duration: 900 });
    a.onfinish = () => { el.remove(); angekommen(); };
    return;
  }

  const zx = ziel.left + ziel.width / 2 - x;
  const zy = ziel.top + ziel.height / 2 - y;
  const a = el.animate([
    { transform: 'translate(-50%, -50%) scale(.6)', opacity: 0 },
    { transform: 'translate(-50%, calc(-50% - 26px)) scale(1.15)', opacity: 1, offset: 0.25 },
    { transform: 'translate(-50%, calc(-50% - 30px)) scale(1)', opacity: 1, offset: 0.45 },
    { transform: `translate(calc(-50% + ${zx}px), calc(-50% + ${zy}px)) scale(.5)`, opacity: 0.9 },
  ], { duration: 1150, easing: 'cubic-bezier(.5,0,.6,1)' });
  a.onfinish = () => { el.remove(); angekommen(); };
}

/* ================= Ab 2026-11-24: Konfetti, Level-Fenster, Abzeichen, Serie ================= */

/** Konfetti aus Schotter und Schwellen (100 % im Quiz). Fällt von oben über den Bildschirm. */
export function konfetti(anzahl = 70): void {
  if (wenigBewegung()) return;
  const ziel = ebene();
  const breite = window.innerWidth;
  const hoehe = window.innerHeight;
  const akzent = getComputedStyle(document.documentElement).getPropertyValue('--sp-accent').trim() || '#e2622a';
  for (let i = 0; i < anzahl; i++) {
    const s = document.createElement('span');
    const art = i % 5; // 0–1 Schotter, 2 Schwelle, 3 Akzent, 4 Gold
    let w = 8;
    let h = 8;
    let bg = '#8d9298';
    let radius = '30% 45% 35% 50%';
    if (art === 0) { w = 7 + Math.random() * 6; h = w * (0.7 + Math.random() * 0.3); bg = ['#6f747a', '#8d9298', '#b9bcc0'][i % 3]; }
    if (art === 1) { w = 6 + Math.random() * 5; h = w * 0.8; bg = '#a7abb0'; }
    if (art === 2) { w = 22; h = 6; bg = '#7a4f2c'; radius = '2px'; }
    if (art === 3) { w = 9; h = 9; bg = akzent; radius = '2px'; }
    if (art === 4) { w = 8; h = 8; bg = '#ffd84d'; radius = '50%'; }
    const x = Math.random() * breite;
    Object.assign(s.style, {
      position: 'absolute', left: `${x}px`, top: '-30px', width: `${w}px`, height: `${h}px`,
      background: bg, borderRadius: radius, boxShadow: '0 1px 2px rgba(0,0,0,.35)', willChange: 'transform, opacity',
    } as CSSStyleDeclaration);
    ziel.appendChild(s);
    const dx = (Math.random() - 0.5) * 160;
    const dreh = (Math.random() - 0.5) * 900;
    const dauer = 1600 + Math.random() * 1400;
    const a = s.animate([
      { transform: 'translate(0, 0) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx * 0.6}px, ${hoehe * 0.6}px) rotate(${dreh * 0.6}deg)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${dx}px, ${hoehe + 40}px) rotate(${dreh}deg)`, opacity: 0.2 },
    ], { duration: dauer, delay: Math.random() * 500, easing: 'cubic-bezier(.25,.6,.45,1)', fill: 'backwards' });
    a.onfinish = () => s.remove();
  }
}

/* Fenster nacheinander zeigen (z. B. Level-Aufstieg und Abzeichen gleichzeitig) */
const warteschlange: (() => void)[] = [];
let fensterOffen = false;
let pausiert = false;
function inWarteschlange(f: () => void): void {
  warteschlange.push(f);
  if (!fensterOffen && !pausiert) naechstesFenster();
}
/**
 * Große Fenster zurückhalten (z. B. während eines Duells mit Zeitlimit, 2026-11-24) und danach nachholen.
 */
export function fensterPausieren(an: boolean): void {
  pausiert = an;
  if (!an && !fensterOffen) naechstesFenster();
}
function naechstesFenster(): void {
  if (pausiert) { fensterOffen = false; return; }
  const f = warteschlange.shift();
  fensterOffen = !!f;
  if (f) f();
}

/** Großes, mittiges Fenster über allem (Level-Aufstieg, Abzeichen). Schließt per Knopf, Klick daneben oder Esc. */
function grossesFenster(inhalt: HTMLElement, klasse: string): void {
  const huelle = document.createElement('div');
  huelle.className = `glw-fx-huelle ${klasse}`;
  huelle.setAttribute('role', 'dialog');
  huelle.setAttribute('aria-modal', 'true');
  const karte = document.createElement('div');
  karte.className = 'glw-fx-karte';
  karte.appendChild(inhalt);
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'glw-fx-ok';
  ok.textContent = 'Weiter';
  karte.appendChild(ok);
  huelle.appendChild(karte);
  document.body.appendChild(huelle);
  let zu = false;
  const taste = (e: KeyboardEvent) => { if (e.key === 'Escape') schliessen(); };
  const schliessen = () => {
    if (zu) return;
    zu = true;
    document.removeEventListener('keydown', taste);
    huelle.classList.add('raus');
    setTimeout(() => { huelle.remove(); naechstesFenster(); }, wenigBewegung() ? 0 : 200);
  };
  ok.addEventListener('click', schliessen);
  huelle.addEventListener('click', e => { if (e.target === huelle) schliessen(); });
  document.addEventListener('keydown', taste);
  setTimeout(() => ok.focus({ preventScroll: true }), 60);
}

function el(tag: string, klasse: string, text?: string): HTMLElement {
  const e = document.createElement(tag);
  e.className = klasse;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** „Neue Stufe!“ – großes Fenster mit Level-Plakette, Titel, Sternen und Konfetti. */
export function levelFenster(level: number, titel: string): void {
  inWarteschlange(() => {
    const box = el('div', 'glw-fx-level');
    const plakette = el('div', 'glw-fx-plakette');
    plakette.appendChild(el('span', 'klein', 'Level'));
    plakette.appendChild(el('span', 'zahl', String(level)));
    box.appendChild(el('p', 'glw-fx-ueber', 'Neue Stufe erreicht!'));
    box.appendChild(plakette);
    box.appendChild(el('h2', 'glw-fx-titel', titel));
    box.appendChild(el('p', 'glw-fx-text', 'Stark! Jede richtige Antwort bringt dich näher an die nächste Stufe.'));
    grossesFenster(box, 'level');
    setTimeout(() => {
      const r = plakette.getBoundingClientRect();
      sternExplosion(r.left + r.width / 2, r.top + r.height / 2, 22, 120);
    }, 300);
    konfetti(45);
  });
}

export interface AbzeichenInfo { title: string; description: string; icon: string }

/** „Abzeichen freigeschaltet“ – das Abzeichen klappt auf (dreht sich ein). */
export function abzeichenFenster(a: AbzeichenInfo): void {
  inWarteschlange(() => {
    const box = el('div', 'glw-fx-abzeichen');
    box.appendChild(el('p', 'glw-fx-ueber', 'Abzeichen freigeschaltet!'));
    const muenze = el('div', 'glw-fx-muenze');
    const icon = document.createElement('ion-icon');
    icon.setAttribute('name', a.icon || 'ribbon-outline');
    muenze.appendChild(icon);
    box.appendChild(muenze);
    box.appendChild(el('h2', 'glw-fx-titel', a.title));
    box.appendChild(el('p', 'glw-fx-text', a.description));
    grossesFenster(box, 'abzeichen');
    setTimeout(() => {
      const r = muenze.getBoundingClientRect();
      sternExplosion(r.left + r.width / 2, r.top + r.height / 2, 16, 90);
    }, 450);
  });
}

/** Serien-Hinweis oben in der Mitte: bei 3, 5, 10 (und jeder weiteren 10) richtigen in Folge. */
export function serieZeigen(n: number): void {
  const stufe = n >= 10 ? 'signal' : n >= 5 ? 'gross' : 'klein';
  const text = n >= 10 ? `${n} in Folge – freie Fahrt!` : n >= 5 ? `${n}er-Serie!` : `${n} richtig in Folge!`;
  document.querySelectorAll('.glw-fx-serie').forEach(e => e.remove());
  const b = el('div', `glw-fx-serie ${stufe}`);
  b.setAttribute('role', 'status');
  if (stufe === 'signal') {
    const sig = el('span', 'glw-fx-signal');
    sig.appendChild(el('i', 'rot'));
    sig.appendChild(el('i', 'gruen'));
    b.appendChild(sig);
  } else {
    b.appendChild(el('span', 'glw-fx-flamme', stufe === 'gross' ? '🔥🔥' : '🔥'));
  }
  b.appendChild(el('span', 'glw-fx-serie-text', text));
  document.body.appendChild(b);
  setTimeout(() => b.classList.add('raus'), 1900);
  setTimeout(() => b.remove(), 2300);
}

/** Zählt richtige Antworten in Folge (über alle Lern-Apps, solange die Seite offen ist). */
let serie = 0;
let zaehlerLaeuft = false;
export function serienZaehlerStarten(): void {
  if (zaehlerLaeuft) return;
  zaehlerLaeuft = true;
  window.addEventListener('glw-antwort', e => {
    const d = (e as CustomEvent<{ correct: boolean }>).detail;
    if (!d) return;
    if (!d.correct) { serie = 0; return; }
    serie++;
    const n = serie;
    if (n === 3 || n === 5 || (n >= 10 && n % 10 === 0)) {
      // kurz nach Sternen/XP, damit nicht alles gleichzeitig aufploppt
      setTimeout(() => serieZeigen(n), 350);
    }
  });
}
