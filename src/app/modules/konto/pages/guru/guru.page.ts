import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../../../core/api-config';
import { alleAppTiles } from '../../../../shared/katalog';
import { GLOSSAR_EINTRAEGE } from '../../../zusatz/glossar/data/glossar-eintraege';
import { FORMELSAMMLUNG } from '../../../berufsschule/formelsammlung/kern/daten';

interface Status {
  ki: boolean; modell: string; notizen: number;
  jetzt: { text: string; app: string | null; seit: string } | null;
  log: { id: number; zeit: string; text: string; app: string | null }[];
  auftraege: { id: number; text: string; status: string; ergebnis: string | null; erstellt_am: string; fertig_am: string | null }[];
  seite: { am: string | null; n: number };
  chat: { text: string; seit: string } | null;
  kiLage: { rechnet: boolean; vorrang: boolean; wartend: number };
}

interface Treffer { titel: string; link?: string; text?: string }
interface Nachricht { id: number; rolle: 'tim' | 'guru'; text: string; daten: { treffer?: Treffer[] } | null; zeit: string }
interface NotizKurz { id: number; pfad: string; quelle: string; laenge: number; geaendert_am: string }
interface Notiz { id: number; pfad: string; inhalt: string; quelle: string; geaendert_am: string }
interface GraphKnoten { id: number; pfad: string; quelle: string; laenge: number; erstellt_am: string; geaendert_am: string; tags: string[] }
/** Knoten in der Netz-Ansicht (Position/Tempo der Kräfte-Simulation). */
interface NetzPunkt extends GraphKnoten { x: number; y: number; vx: number; vy: number; grad: number; ordner: string; farbe: string; r: number; fest?: boolean }

const ORDNER_FARBEN: Record<string, string> = {
  Gespräche: '#60a5fa', Wissen: '#22c55e', Lernen: '#f59e0b', Seite: '#a78bfa', Berichte: '#f472b6', Tagebuch: '#2dd4bf', '': '#f87171',
};
const QUELLE_TEXT: Record<string, string> = {
  guru: '🤖 vom Guru selbst angelegt (Auftrag, Nachtschicht oder Chat-Antwort)',
  tim: '🧑 von dir angelegt (Chat „Merke: …“, Gespräch oder von Hand)',
  seite: '📥 beim Einlesen der Website entstanden',
};

const STOPP = new Set(['der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'und', 'oder', 'ist', 'sind', 'wie', 'was', 'wo', 'wer', 'wann', 'warum',
  'welche', 'welcher', 'welches', 'mit', 'von', 'für', 'auf', 'zum', 'zur', 'ich', 'du', 'mir', 'mich', 'mal', 'bitte', 'kannst', 'such', 'suche', 'finde',
  'gibt', 'noch', 'auch', 'nicht', 'kein', 'keine', 'habe', 'hat', 'haben', 'wir', 'uns', 'etwas', 'zeig', 'zeige', 'dazu', 'über']);

/**
 * Gleisbau-Guru (Admin, Tim 2026-11-13): Chat mit dem regelbasierten Bot, Spracheingabe, und sein „Gehirn“ –
 * Markdown-Notizen, die Tim lesen, ändern, löschen und herunterladen kann. Die Seiten-Suche (Apps, Glossar,
 * Quizfragen) läuft hier im Browser; der Server ergänzt Notizen, Meldungen und Forum (backend/src/routes/guru.ts).
 */
@Component({
  selector: 'app-guru',
  templateUrl: './guru.page.html',
  styleUrls: ['./guru.page.scss'],
  standalone: false,
})
export class GuruPage implements OnInit, OnDestroy {
  @ViewChild('verlauf') verlauf?: ElementRef<HTMLElement>;
  @ViewChild('eingabeFeld') eingabeFeld?: ElementRef<HTMLTextAreaElement>;

  status: Status | null = null;
  einlesen = '';
  private statusTimer: any = null;
  private letzteGuruId = 0;

  ansicht: 'chat' | 'gehirn' | 'netz' = 'chat';
  nachrichten: Nachricht[] = [];
  eingabe = '';
  sendet = false;
  fehler = '';

  // Spracheingabe (Web Speech API, Chrome/Edge/Android)
  readonly spracheMoeglich = typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  hoert = false;
  private erkennung: any = null;
  private textVorSprache = '';

  // Gehirn
  notizen: NotizKurz[] = [];
  offen: Notiz | null = null;
  bearbeiten = false;
  entwurfPfad = '';
  entwurfInhalt = '';
  filter = '';

  private quizFragen: { thema: string; titel: string; frage: string; antwort: string }[] | null = null;

  constructor(private readonly http: HttpClient, private readonly zone: NgZone) {}

  ngOnInit(): void {
    this.ladeChat();
    this.ladeNotizen();
    this.ladeStatus();
    this.statusTimer = setInterval(() => this.ladeStatus(), 4000);
    this.websiteEinlesen(false);
  }

  ngOnDestroy(): void {
    this.erkennung?.abort?.();
    clearInterval(this.statusTimer);
    clearInterval(this.denkTimer);
    cancelAnimationFrame(this.netzFrame);
  }

  /* ---------------- Live-Status: woran arbeitet der Guru? ---------------- */

  ladeStatus(): void {
    this.http.get<Status>(`${API_BASE_URL}/guru/status`).subscribe({
      next: (s) => {
        // Neue Nachricht vom Guru (z. B. Auftrag fertig) → Chat neu laden
        const fertig = s.auftraege.filter((a) => a.status === 'fertig').map((a) => a.id);
        const neu = Math.max(0, ...fertig);
        if (this.letzteGuruId && neu > this.letzteGuruId) { this.ladeChat(); this.ladeNotizen(); }
        this.letzteGuruId = neu;
        this.status = s;
      },
      error: () => {},
    });
  }

  get offeneAuftraege() {
    return (this.status?.auftraege ?? []).filter((a) => a.status === 'offen' || a.status === 'laeuft');
  }
  get fertigeAuftraege() {
    return (this.status?.auftraege ?? []).filter((a) => a.status === 'fertig' || a.status === 'fehler').slice(0, 6);
  }

  /** Website einlesen: Apps, Formeln, Glossar, Quizfragen als Snapshot an den Guru (nur wenn sich etwas geändert hat). */
  async websiteEinlesen(erzwingen: boolean): Promise<void> {
    try {
      const apps = alleAppTiles().map((t) => ({ id: t.id, titel: t.title, link: t.link, beschreibung: t.description || '', bereich: t.tag || '' }));
      const appLink = (id: string) => apps.find((a) => a.id === 'formelsammlung-' + id)?.link ?? '/berufsschule/formelsammlung/' + id;
      const formeln = FORMELSAMMLUNG.formeln.filter((f: any) => f.status !== 'unklar').map((f: any) => ({
        id: f.id, app: f.app, appTitel: FORMELSAMMLUNG.apps.find((a: any) => a.id === f.app)?.titel ?? f.app, appLink: appLink(f.app),
        titel: f.titel, latex: f.latex, hinweis: f.hinweis || undefined, grenzen: f.grenzen || undefined,
        variablen: (f.variablen || []).map((v: any) => ({ symbol: v.symbol, name: v.name, einheit: v.einheit || '' })),
      }));
      const glossar = GLOSSAR_EINTRAEGE.map((g) => ({ begriff: g.begriff, definition: g.definition }));
      const themen: { topicId: string; title: string }[] = await (await fetch('assets/themenquiz/topics.json')).json();
      const quiz = await Promise.all(themen.map(async (t) => {
        try {
          const j = await (await fetch('assets/themenquiz/' + t.topicId + '.json')).json();
          return { thema: t.topicId, titel: t.title, link: '/themenquiz/' + t.topicId,
            fragen: (j.questions || []).map((q: any) => ({ frage: String(q.question).slice(0, 1000), antwort: String(q.choices?.[q.correctIndex] ?? '').slice(0, 600), erklaerung: q.explanation ? String(q.explanation).slice(0, 1500) : undefined })) };
        } catch { return { thema: t.topicId, titel: t.title, link: '/themenquiz/' + t.topicId, fragen: [] }; }
      }));
      const daten = { apps, formeln, glossar, quiz };
      const json = JSON.stringify(daten);
      let h = 0;
      for (let i = 0; i < json.length; i++) h = (h * 31 + json.charCodeAt(i)) | 0;
      const hash = (h >>> 0).toString(16) + '-' + json.length;
      if (!erzwingen) {
        const r = await this.http.get<{ hash: string | null }>(`${API_BASE_URL}/guru/wissen`).toPromise();
        if (r?.hash === hash) return;
      }
      this.einlesen = 'liest ein …';
      await this.http.post(`${API_BASE_URL}/guru/wissen`, { hash, ...daten }).toPromise();
      this.einlesen = `✓ ${apps.length} Apps, ${formeln.length} Formeln, ${glossar.length} Begriffe eingelesen`;
      this.ladeNotizen();
    } catch {
      this.einlesen = 'Einlesen hat nicht geklappt.';
    }
  }

  /* ---------------- Chat ---------------- */

  ladeChat(): void {
    this.http.get<{ nachrichten: Nachricht[] }>(`${API_BASE_URL}/guru/chat`).subscribe({
      next: (r) => {
        this.nachrichten = r.nachrichten;
        if (!this.nachrichten.length) this.nachrichten = [{ id: 0, rolle: 'guru', text: 'Moin Tim! Ich bin der Gleisbau-Guru 🤖 – noch ganz am Anfang. Schreib „Hilfe“, dann zeige ich dir, was ich schon kann.', daten: null, zeit: new Date().toISOString() }];
        this.nachUnten();
      },
      error: () => (this.fehler = 'Chat konnte nicht geladen werden (Server erreichbar? Nur für Admins).'),
    });
  }

  tasteGedrueckt(e: KeyboardEvent): void {
    // isComposing: Handy-Tastatur/Diktat schreibt gerade noch ein Wort fertig – Enter erst danach werten
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); this.senden(); }
  }

  /**
   * Eingabefeld wirklich leeren (Tim 2026-11-15: nach Enter blieb der Text stehen). Ursachen: die Spracherkennung
   * liefert nach stop() noch ein letztes Ergebnis nach, und die Handy-Tastatur schreibt ihr offenes Wort zurück.
   * Darum: Sprache hart abbrechen (stoppeSprache(true)) und das Feld sofort plus einen Takt später nochmals leeren.
   */
  private leereEingabe(): void {
    this.eingabe = '';
    this.textVorSprache = '';
    const feld = this.eingabeFeld?.nativeElement;
    if (feld) feld.value = '';
    setTimeout(() => { this.eingabe = ''; if (feld) feld.value = ''; }, 80);
  }

  /** Guru denkt (Antwort entsteht im Hintergrund): Startzeit fuer die Sekundenanzeige; null = nicht. */
  denktSeit: number | null = null;
  denktText = '';
  sekunden = 0;
  private denkTimer: any = null;

  async senden(): Promise<void> {
    const text = this.eingabe.trim();
    if (!text) return;
    this.stoppeSprache(true);
    this.fehler = '';
    // Sofort zeigen: eigene Nachricht in den Verlauf, Feld leeren, Denkblase an
    const vorlaeufig: Nachricht = { id: -Date.now(), rolle: 'tim', text, daten: null, zeit: new Date().toISOString() };
    this.nachrichten = [...this.nachrichten.filter((n) => n.id !== 0), vorlaeufig];
    this.leereEingabe();
    this.starteDenken('Sucht auf der Website …');
    this.nachUnten();
    let seitenTreffer: Treffer[] = [];
    try { seitenTreffer = await this.seiteDurchsuchen(text); } catch { /* Suche ist nur Zugabe */ }
    this.denktText = 'Denkt nach …';
    this.http.post<{ nachrichten: Nachricht[] }>(`${API_BASE_URL}/guru/chat`, { text, seitenTreffer }).subscribe({
      next: (r) => {
        this.nachrichten = this.nachrichten.map((n) => (n.id === vorlaeufig.id ? r.nachrichten[0] : n));
        this.warteAufAntwort(r.nachrichten[0]?.id ?? 0);
      },
      error: () => {
        this.nachrichten = this.nachrichten.filter((n) => n.id !== vorlaeufig.id);
        this.eingabe = text;
        this.stoppeDenken();
        this.fehler = 'Senden hat nicht geklappt – dein Text steht wieder im Feld.';
      },
    });
  }

  private starteDenken(text: string): void {
    this.denktText = text;
    if (this.denktSeit === null) this.denktSeit = Date.now();
    this.sekunden = 0;
    clearInterval(this.denkTimer);
    this.denkTimer = setInterval(() => (this.sekunden = Math.round((Date.now() - (this.denktSeit ?? Date.now())) / 1000)), 1000);
  }

  private stoppeDenken(): void {
    this.denktSeit = null;
    clearInterval(this.denkTimer);
  }

  /** Alle 1,5 s nachfragen, bis die Antwort des Guru da ist (max. 6 Minuten). */
  private warteAufAntwort(nachId: number): void {
    const start = Date.now();
    const frage = () => {
      this.http.get<{ nachrichten: Nachricht[]; denkt: unknown; ki: { rechnet: boolean; vorrang: boolean; wartend: number } }>(`${API_BASE_URL}/guru/chat`, { params: { nach: String(nachId) } }).subscribe({
        next: (r) => {
          const neu = r.nachrichten.filter((n) => !this.nachrichten.some((m) => m.id === n.id));
          if (neu.length) this.nachrichten = [...this.nachrichten, ...neu];
          if (r.nachrichten.some((n) => n.rolle === 'guru')) { this.stoppeDenken(); this.nachUnten(); this.ladeNotizen(); return; }
          this.denktText = r.ki.rechnet && !r.ki.vorrang ? 'Wartet kurz – die KI rechnet noch an einem Auftrag, du bist als Nächster dran …'
            : r.ki.rechnet ? 'KI rechnet an deiner Antwort …' : 'Denkt nach …';
          if (Date.now() - start < 360000) setTimeout(frage, 1500); else { this.stoppeDenken(); this.fehler = 'Der Guru braucht ungewöhnlich lange – schau gleich nochmal rein.'; }
        },
        error: () => setTimeout(frage, 3000),
      });
    };
    setTimeout(frage, 800);
  }

  schnell(text: string): void {
    this.eingabe = text;
    this.senden();
  }

  private nachUnten(): void {
    setTimeout(() => { const el = this.verlauf?.nativeElement; if (el) el.scrollTop = el.scrollHeight; }, 30);
  }

  /** Einfaches Markdown für Bot-Antworten: **fett**, *kursiv*, Zeilenumbrüche (Text wird vorher maskiert). */
  formatiere(t: string): string {
    const sicher = t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return sicher.replace(/\[\[([^\]]+)\]\]/g, (_m, n) => `<a class="guru-wl" title="${n.replace(/"/g, '&quot;')}">${n.replace(/^(Seite|Lernen|Wissen)\//, '')}</a>`)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
  }

  /** Klick auf einen [[Link]] (im Chat oder in einer Notiz): Notiz im Gehirn öffnen. */
  linkKlick(e: Event): void {
    const a = (e.target as HTMLElement).closest('a.guru-wl') as HTMLElement | null;
    if (!a) return;
    e.preventDefault();
    this.oeffneName(a.getAttribute('title') || '');
  }

  oeffneName(name: string): void {
    const n = name.trim().replace(/\.md$/i, '').toLowerCase();
    const t = this.notizen.find((x) => x.pfad.replace(/\.md$/i, '').toLowerCase() === n)
      ?? this.notizen.find((x) => this.dateiname(x.pfad).toLowerCase() === n.slice(n.lastIndexOf('/') + 1));
    this.ansicht = 'gehirn';
    if (t) this.oeffne(t); else this.fehler = `Notiz „${name}“ gibt es (noch) nicht.`;
  }

  /** Markdown einer Notiz anzeigen: Überschriften, Listen, Tabellen grob, fett/kursiv, [[Links]], #tags. */
  notizHtml(md: string): string {
    const zeilen = md.split('\n');
    let html = '', liste = false, code = false;
    for (const z of zeilen) {
      if (z.startsWith('```')) { html += code ? '</pre>' : '<pre class="guru-code">'; code = !code; continue; }
      if (code) { html += z.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '\n'; continue; }
      const istListe = /^\s*[-*] /.test(z);
      if (istListe && !liste) { html += '<ul>'; liste = true; }
      if (!istListe && liste) { html += '</ul>'; liste = false; }
      let inhalt = this.formatiere(z.replace(/^\s*[-*] /, '').replace(/^#{1,6} /, '')).replace(/(^|\s)#([\p{L}\p{N}_-]+)/gu, '$1<span class="guru-tag">#$2</span>');
      inhalt = inhalt.replace(/\[ \]/g, '☐').replace(/\[x\]/g, '☑');
      const h = /^(#{1,6}) /.exec(z);
      if (h) html += `<h${Math.min(6, h[1].length + 2)}>${inhalt}</h${Math.min(6, h[1].length + 2)}>`;
      else if (istListe) html += `<li>${inhalt}</li>`;
      else if (/^\|/.test(z)) { if (!/^\|[-| ]+\|$/.test(z)) html += `<div class="guru-zeile">${inhalt.replace(/^\||\|$/g, '').split('|').map((c) => `<span>${c.trim()}</span>`).join('')}</div>`; }
      else if (z.trim()) html += `<p>${inhalt}</p>`;
    }
    return html + (liste ? '</ul>' : '') + (code ? '</pre>' : '');
  }

  /** Rückverweise wie in Obsidian: welche Notizen verlinken auf die offene? (Server-Suche über den Namen) */
  rueckverweise: { id: number; pfad: string }[] = [];
  private ladeRueckverweise(pfad: string): void {
    this.rueckverweise = [];
    const name = pfad.replace(/\.md$/i, '');
    this.http.get<{ notizen: { id: number; pfad: string }[] }>(`${API_BASE_URL}/guru/rueckverweise`, { params: { name } })
      .subscribe({ next: (r) => (this.rueckverweise = r.notizen), error: () => {} });
  }

  /* ---------------- Seiten-Suche im Browser ---------------- */

  private woerter(text: string): string[] {
    return [...new Set(text.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, ' ').split(/\s+/).filter((w) => w.length >= 3 && !STOPP.has(w)))].slice(0, 6);
  }

  /** Nur bei Fragen/Suchwünschen – Befehle wie „Merke: …“ oder „Bericht“ brauchen keine Seitensuche. */
  private istSuche(text: string): boolean {
    const l = text.trim().toLowerCase();
    if (/^(merk|notiere|wissen|für claude|fuer claude|an claude|notiz für|bericht|report|zusammenfassung|meldungen|hilfe|hallo|moin)/.test(l)) return false;
    return /\?/.test(l) || /^(wo|wie|was|wer|welche|such|finde|zeig)/.test(l);
  }

  private async seiteDurchsuchen(text: string): Promise<Treffer[]> {
    if (!this.istSuche(text)) return [];
    const w = this.woerter(text);
    if (!w.length) return [];
    const punkte = (s: string) => { const l = s.toLowerCase(); return w.reduce((a, x) => a + (l.includes(x) ? 1 : 0), 0); };
    const treffer: { t: Treffer; p: number }[] = [];
    for (const k of alleAppTiles()) {
      const p = punkte(k.title) * 2 + punkte(k.description || '');
      if (p) treffer.push({ t: { titel: '📱 App: ' + k.title, link: k.link, text: k.description }, p: p + 1 });
    }
    for (const g of GLOSSAR_EINTRAEGE) {
      const p = punkte(g.begriff) * 3 + punkte(g.definition);
      if (p) treffer.push({ t: { titel: '📖 Glossar: ' + g.begriff, link: '/zusatz/glossar', text: this.kurz(g.definition) }, p });
    }
    for (const q of await this.ladeQuizFragen()) {
      const p = punkte(q.frage) * 2 + punkte(q.antwort);
      if (p >= Math.min(2, w.length)) treffer.push({ t: { titel: '❓ Quiz ' + q.titel + ': ' + this.kurz(q.frage, 90), link: '/themenquiz/' + q.thema, text: 'Antwort: ' + this.kurz(q.antwort, 120) }, p });
    }
    return treffer.sort((a, b) => b.p - a.p).slice(0, 8).map((x) => x.t);
  }

  private async ladeQuizFragen() {
    if (this.quizFragen) return this.quizFragen;
    const liste: { thema: string; titel: string; frage: string; antwort: string }[] = [];
    try {
      const themen: { topicId: string; title: string }[] = await (await fetch('assets/themenquiz/topics.json')).json();
      await Promise.all(themen.map(async (t) => {
        try {
          const j = await (await fetch('assets/themenquiz/' + t.topicId + '.json')).json();
          for (const q of j.questions || []) liste.push({ thema: t.topicId, titel: t.title, frage: q.question, antwort: q.choices?.[q.correctIndex] ?? '' });
        } catch { /* Thema fehlt */ }
      }));
    } catch { /* ohne Quizfragen */ }
    return (this.quizFragen = liste);
  }

  private kurz(t: string, n = 140): string {
    return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t;
  }

  /* ---------------- Spracheingabe ---------------- */

  sprache(): void {
    if (this.hoert) { this.stoppeSprache(); return; }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR();
    r.lang = 'de-DE';
    r.continuous = true;
    r.interimResults = true;
    this.textVorSprache = this.eingabe ? this.eingabe.replace(/\s*$/, ' ') : '';
    r.onresult = (e: any) => this.zone.run(() => {
      if (this.erkennung !== r) return; // nach dem Senden abgebrochen – Nachzügler ignorieren
      let t = '';
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      this.eingabe = this.textVorSprache + t.trim();
    });
    r.onend = () => this.zone.run(() => { if (this.erkennung === r) { this.hoert = false; this.erkennung = null; } });
    r.onerror = (e: any) => this.zone.run(() => { this.hoert = false; if (e?.error === 'not-allowed') this.fehler = 'Mikrofon ist nicht erlaubt – bitte im Browser freigeben.'; });
    this.erkennung = r;
    this.hoert = true;
    r.start();
  }

  /** hart = beim Senden: sofort abbrechen, damit kein Nachzügler-Ergebnis das geleerte Feld wieder füllt. */
  private stoppeSprache(hart = false): void {
    const r = this.erkennung;
    if (r) {
      if (hart) this.erkennung = null;
      try { if (hart) r.abort(); else r.stop(); } catch { /* egal */ }
    }
    this.hoert = false;
  }

  /* ---------------- Gehirn (Notizen) ---------------- */

  ladeNotizen(): void {
    this.http.get<{ notizen: NotizKurz[] }>(`${API_BASE_URL}/guru/notizen`).subscribe({ next: (r) => (this.notizen = r.notizen), error: () => {} });
  }

  get ordner(): { name: string; notizen: NotizKurz[] }[] {
    const f = this.filter.trim().toLowerCase();
    const m = new Map<string, NotizKurz[]>();
    for (const n of this.notizen) {
      if (f && !n.pfad.toLowerCase().includes(f)) continue;
      const i = n.pfad.lastIndexOf('/');
      const o = i > 0 ? n.pfad.slice(0, i) : '';
      m.set(o, [...(m.get(o) ?? []), n]);
    }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([name, notizen]) => ({ name, notizen }));
  }

  dateiname(p: string): string {
    return p.slice(p.lastIndexOf('/') + 1).replace(/\.md$/i, '');
  }

  oeffne(n: NotizKurz): void {
    this.http.get<{ notiz: Notiz }>(`${API_BASE_URL}/guru/notizen/${n.id}`).subscribe((r) => { this.offen = r.notiz; this.bearbeiten = false; this.ladeRueckverweise(r.notiz.pfad); });
  }

  neu(): void {
    this.offen = { id: 0, pfad: 'Wissen/Neue Notiz.md', inhalt: '# Neue Notiz\n\n', quelle: 'tim', geaendert_am: '' };
    this.starteBearbeiten();
  }

  starteBearbeiten(): void {
    if (!this.offen) return;
    this.entwurfPfad = this.offen.pfad;
    this.entwurfInhalt = this.offen.inhalt;
    this.bearbeiten = true;
  }

  speichern(): void {
    if (!this.offen) return;
    const daten = { pfad: this.entwurfPfad, inhalt: this.entwurfInhalt };
    const fertig = () => { this.bearbeiten = false; this.ladeNotizen(); };
    const fehler = (e: any) => alert(e?.error?.error ?? 'Speichern hat nicht geklappt.');
    if (!this.offen.id) {
      this.http.post<{ id: number }>(`${API_BASE_URL}/guru/notizen`, daten).subscribe({
        next: (r) => { this.offen = { ...this.offen!, id: r.id, ...daten }; fertig(); this.oeffne({ id: r.id } as NotizKurz); }, error: fehler,
      });
    } else {
      const id = this.offen.id;
      this.http.put(`${API_BASE_URL}/guru/notizen/${id}`, daten).subscribe({ next: () => { fertig(); this.oeffne({ id } as NotizKurz); }, error: fehler });
    }
  }

  loeschen(): void {
    if (!this.offen?.id || !confirm(`„${this.offen.pfad}“ wirklich löschen?`)) return;
    this.http.delete(`${API_BASE_URL}/guru/notizen/${this.offen.id}`).subscribe(() => { this.offen = null; this.ladeNotizen(); });
  }

  herunterladen(): void {
    if (!this.offen) return;
    this.speichereDatei(this.dateiname(this.offen.pfad) + '.md', this.offen.inhalt);
  }

  /** Alle Notizen als eine Markdown-Datei (Ordner/Name als Überschrift). */
  allesHerunterladen(): void {
    const ids = this.notizen.map((n) => n.id);
    Promise.all(ids.map((id) => this.http.get<{ notiz: Notiz }>(`${API_BASE_URL}/guru/notizen/${id}`).toPromise())).then((liste) => {
      const text = liste.filter((x): x is { notiz: Notiz } => !!x).map((x) => `<!-- ${x.notiz.pfad} -->\n${x.notiz.inhalt}`).join('\n\n---\n\n');
      this.speichereDatei('gleisbau-guru-gehirn-' + new Date().toISOString().slice(0, 10) + '.md', text);
    });
  }

  private speichereDatei(name: string, inhalt: string): void {
    const url = URL.createObjectURL(new Blob([inhalt], { type: 'text/markdown;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------------- Netz (Graph-Ansicht wie in Obsidian, Tim 2026-11-15) ---------------- */

  netzPunkte: NetzPunkt[] = [];
  netzKanten: { a: NetzPunkt; b: NetzPunkt }[] = [];
  netzFehlt: { name: string; von: number[] }[] = [];
  netzAuswahl: NetzPunkt | null = null;
  netzHover: NetzPunkt | null = null;
  netzOrdnerAus = new Set<string>();
  netzLaedt = false;
  netzZoom = 1;
  netzX = 0;
  netzY = 0;
  readonly netzB = 1000;
  readonly netzH = 700;
  private netzFrame = 0;
  private netzHitze = 0;
  private ziehen: { punkt: NetzPunkt | null; sx: number; sy: number; ox: number; oy: number; bewegt: boolean } | null = null;

  oeffneNetz(): void {
    this.ansicht = 'netz';
    this.ladeNetz();
  }

  ladeNetz(): void {
    this.netzLaedt = true;
    this.http.get<{ knoten: GraphKnoten[]; kanten: { von: number; zu: number }[]; fehlt: { name: string; von: number[] }[] }>(`${API_BASE_URL}/guru/graph`).subscribe({
      next: (r) => {
        const alt = new Map(this.netzPunkte.map((p) => [p.id, p]));
        const grad = new Map<number, number>();
        for (const k of r.kanten) { grad.set(k.von, (grad.get(k.von) ?? 0) + 1); grad.set(k.zu, (grad.get(k.zu) ?? 0) + 1); }
        this.netzPunkte = r.knoten.map((k, i) => {
          const o = this.ordnerVon(k.pfad);
          const w = i * 2.39996; // Sonnenblumen-Spirale als Startlage
          const vorher = alt.get(k.id);
          const g = grad.get(k.id) ?? 0;
          return { ...k, ordner: o, farbe: this.ordnerFarbe(o), grad: g, r: 5 + Math.min(14, Math.sqrt(g) * 3),
            x: vorher?.x ?? this.netzB / 2 + Math.cos(w) * 12 * Math.sqrt(i + 1), y: vorher?.y ?? this.netzH / 2 + Math.sin(w) * 12 * Math.sqrt(i + 1), vx: 0, vy: 0 };
        });
        const nachId = new Map(this.netzPunkte.map((p) => [p.id, p]));
        this.netzKanten = r.kanten.map((k) => ({ a: nachId.get(k.von)!, b: nachId.get(k.zu)! })).filter((k) => k.a && k.b);
        this.netzFehlt = r.fehlt;
        if (this.netzAuswahl) this.netzAuswahl = nachId.get(this.netzAuswahl.id) ?? null;
        this.netzLaedt = false;
        this.starteSimulation();
      },
      error: () => { this.netzLaedt = false; this.fehler = 'Netz konnte nicht geladen werden.'; },
    });
  }

  ordnerVon(pfad: string): string {
    const i = pfad.indexOf('/');
    return i > 0 ? pfad.slice(0, i) : '';
  }

  ordnerFarbe(o: string): string {
    if (ORDNER_FARBEN[o]) return ORDNER_FARBEN[o];
    let h = 0;
    for (const c of o) h = (h * 31 + c.charCodeAt(0)) % 360;
    return `hsl(${h} 65% 60%)`;
  }

  quelleText(q: string): string {
    return QUELLE_TEXT[q] ?? q;
  }

  get netzOrdner(): { name: string; farbe: string; n: number }[] {
    const m = new Map<string, number>();
    for (const p of this.netzPunkte) m.set(p.ordner, (m.get(p.ordner) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, farbe: this.ordnerFarbe(name), n }));
  }

  ordnerUmschalten(o: string): void {
    if (this.netzOrdnerAus.has(o)) this.netzOrdnerAus.delete(o); else this.netzOrdnerAus.add(o);
    this.starteSimulation();
  }

  get sichtbarePunkte(): NetzPunkt[] {
    return this.netzPunkte.filter((p) => !this.netzOrdnerAus.has(p.ordner));
  }

  get sichtbareKanten(): { a: NetzPunkt; b: NetzPunkt }[] {
    return this.netzKanten.filter((k) => !this.netzOrdnerAus.has(k.a.ordner) && !this.netzOrdnerAus.has(k.b.ordner));
  }

  /** Nachbarn der überfahrenen/ausgewählten Notiz – zum Hervorheben wie in Obsidian. */
  get netzFokus(): Set<number> | null {
    const f = this.netzHover ?? this.netzAuswahl;
    if (!f) return null;
    const s = new Set([f.id]);
    for (const k of this.netzKanten) { if (k.a === f) s.add(k.b.id); if (k.b === f) s.add(k.a.id); }
    return s;
  }

  linksRaus(p: NetzPunkt): NetzPunkt[] { return this.netzKanten.filter((k) => k.a === p).map((k) => k.b); }
  linksRein(p: NetzPunkt): NetzPunkt[] { return this.netzKanten.filter((k) => k.b === p).map((k) => k.a); }
  fehltVon(p: NetzPunkt): string[] { return this.netzFehlt.filter((f) => f.von.includes(p.id)).map((f) => f.name); }

  /** Neueste zuerst: was hat der Guru zuletzt angelegt? */
  get netzNeueste(): NetzPunkt[] {
    return [...this.netzPunkte].sort((a, b) => String(b.erstellt_am || '').localeCompare(String(a.erstellt_am || ''))).slice(0, 12);
  }

  netzBeschriftung(p: NetzPunkt): boolean {
    const f = this.netzFokus;
    return f ? f.has(p.id) : (p.grad >= 3 || this.netzZoom >= 1.6 || this.netzPunkte.length <= 40);
  }

  netzNotizOeffnen(p: { id: number }): void {
    this.ansicht = 'gehirn';
    this.oeffne(p as NotizKurz);
  }

  /** Einfache Kräfte-Simulation: Abstoßung zwischen allen, Federn an den Links, jeder Ordner zieht in seine Ecke. */
  private starteSimulation(): void {
    this.netzHitze = 1;
    cancelAnimationFrame(this.netzFrame);
    this.zone.runOutsideAngular(() => {
      const schritt = () => {
        for (let i = 0; i < 3; i++) this.simSchritt();
        this.netzHitze *= 0.985;
        this.zone.run(() => {});
        if (this.netzHitze > 0.02 && this.ansicht === 'netz') this.netzFrame = requestAnimationFrame(schritt);
      };
      this.netzFrame = requestAnimationFrame(schritt);
    });
  }

  private simSchritt(): void {
    const P = this.sichtbarePunkte;
    const t = this.netzHitze;
    const mx = this.netzB / 2, my = this.netzH / 2;
    const ordnerListe = this.netzOrdner.map((o) => o.name);
    for (let i = 0; i < P.length; i++) {
      const a = P[i];
      for (let j = i + 1; j < P.length; j++) {
        const b = P[j];
        let dx = a.x - b.x, dy = a.y - b.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 0.01) { dx = Math.random() - 0.5; dy = Math.random() - 0.5; d2 = 0.5; }
        if (d2 > 90000) continue;
        const d = Math.sqrt(d2), f = 900 / d2;
        a.vx += (dx / d) * f; a.vy += (dy / d) * f;
        b.vx -= (dx / d) * f; b.vy -= (dy / d) * f;
      }
      const w = (ordnerListe.indexOf(a.ordner) / Math.max(1, ordnerListe.length)) * Math.PI * 2;
      a.vx += (mx + Math.cos(w) * 220 - a.x) * 0.004 + (mx - a.x) * 0.002;
      a.vy += (my + Math.sin(w) * 160 - a.y) * 0.004 + (my - a.y) * 0.002;
    }
    for (const k of this.sichtbareKanten) {
      const dx = k.b.x - k.a.x, dy = k.b.y - k.a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1, f = (d - 70) * 0.02;
      k.a.vx += (dx / d) * f; k.a.vy += (dy / d) * f;
      k.b.vx -= (dx / d) * f; k.b.vy -= (dy / d) * f;
    }
    for (const p of P) {
      if (p.fest) { p.vx = 0; p.vy = 0; continue; }
      p.vx *= 0.6; p.vy *= 0.6;
      const v = Math.hypot(p.vx, p.vy), max = 30 * t + 1;
      if (v > max) { p.vx *= max / v; p.vy *= max / v; }
      p.x += p.vx; p.y += p.vy;
    }
  }

  /* Zoomen / Verschieben / Knoten ziehen */
  get netzViewBox(): string {
    const b = this.netzB / this.netzZoom, h = this.netzH / this.netzZoom;
    return `${this.netzB / 2 - b / 2 + this.netzX} ${this.netzH / 2 - h / 2 + this.netzY} ${b} ${h}`;
  }

  netzRad(e: WheelEvent): void {
    e.preventDefault();
    this.zoomen(e.deltaY < 0 ? 1.15 : 1 / 1.15);
  }

  zoomen(f: number): void {
    this.netzZoom = Math.min(5, Math.max(0.3, this.netzZoom * f));
  }

  netzMitte(): void {
    this.netzZoom = 1; this.netzX = 0; this.netzY = 0;
    this.starteSimulation();
  }

  private svgMass(svg: SVGSVGElement | null): number {
    return svg && svg.clientWidth ? this.netzB / this.netzZoom / svg.clientWidth : 1;
  }

  private netzSvg: SVGSVGElement | null = null;

  netzRunter(e: PointerEvent, p: NetzPunkt | null): void {
    e.stopPropagation();
    this.netzSvg = (e.target as Element).closest('svg');
    this.netzSvg?.setPointerCapture?.(e.pointerId);
    this.ziehen = { punkt: p, sx: e.clientX, sy: e.clientY, ox: p ? p.x : this.netzX, oy: p ? p.y : this.netzY, bewegt: false };
    if (p) p.fest = true;
  }

  netzBewegen(e: PointerEvent): void {
    const z = this.ziehen;
    if (!z) return;
    const m = this.svgMass(this.netzSvg);
    const dx = (e.clientX - z.sx) * m, dy = (e.clientY - z.sy) * m;
    if (Math.abs(dx) + Math.abs(dy) > 3 * m) z.bewegt = true;
    if (z.punkt) { z.punkt.x = z.ox + dx; z.punkt.y = z.oy + dy; if (this.netzHitze < 0.3) this.starteSimulation(); }
    else { this.netzX = z.ox - dx; this.netzY = z.oy - dy; }
  }

  netzHoch(): void {
    const z = this.ziehen;
    this.ziehen = null;
    if (!z) return;
    if (z.punkt) { z.punkt.fest = false; if (!z.bewegt) this.netzAuswahl = this.netzAuswahl === z.punkt ? null : z.punkt; }
    else if (!z.bewegt) this.netzAuswahl = null;
  }

  trackId(_i: number, p: { id: number }): number { return p.id; }
}
