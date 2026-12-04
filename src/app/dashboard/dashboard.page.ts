import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../core/api-config';
import {
  QuizTile,
  WISSENSTEST_TILES,
  GLEISBAU_LERNFELD_TILES,
  MULTIPLE_CHOICE_TILES,
  MC_ZUSATZ_TILES,
  TRASSENPLAN_TILES,
  RECHENTRAINER_TILES,
  SPIELE_TILES,
  BERUFSSCHULE_TILES,
  MEHR_TILES,
  FORUM_TILE,
} from '../shared/katalog';
import { gastZugangBis } from '../core/site-gate/site-gate.component';
import { AppEinstellung, AppStatusService } from '../core/app-status/app-status.service';
import { AuthService } from '../core/auth/services/auth.service';
import { MAX_STERNE, hatKontoSterne, naechsteStufe, richtigeAntworten, sterneFuer } from '../shared/sterne';
import { Profil, ProfilService } from '../core/profil/profil.service';
import { levelAus } from '../shared/level';
import { alleAppTiles } from '../shared/katalog';
import { PresenceService } from '../core/presence/presence.service';
import { AktivitaetService } from '../core/aktivitaet/aktivitaet.service';
import { StartseiteLayoutService, StartseitenOrdner } from '../core/startseite/startseite-layout.service';

/** Ein angezeigter Ordner der Startseite. */
type Gruppe = { id: string; titel: string; farbe: string; tiles: QuizTile[] };

type TileProgress = {
  answered: number;
  total: number;
  ratio: number;
};

/** Eine Kachel auf der Startseite, die in einen Quiz-Bereich fuehrt. */
type Bereich = {
  id: string;
  title: string;
  description: string;
  icon: string;
  link: string;
  count: number;
};

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage {
  summary = { completed: 0, inProgress: 0, planned: 0 };
  searchTerm = '';
  suche = '';

  private readonly appGruppen = [
    { titel: 'Spiele', farbe: '#e4572e', tiles: SPIELE_TILES },
    // Tim 2026-11-15: „Rechner & Trainer“ → „Rechner“ (Quiz-Kacheln raus), Wissenstests + LF10–14 + Gesamtquiz/
    // Prüfungssimulation/Quiz-Duell → „Multiple Choice Gleisbau“, LF01–09 ausgeblendet.
    { titel: 'Rechner', farbe: '#2e86ab', tiles: RECHENTRAINER_TILES },
    { titel: 'Berufsschule – Formelsammlung lernen', farbe: '#e1a100', tiles: BERUFSSCHULE_TILES },
    { titel: 'Multiple Choice Gleisbau', farbe: '#59a14f', tiles: MULTIPLE_CHOICE_TILES },
    // Tim 2026-11-15: Trassenplan als eigener Ordner, Nivellieren → Multiple Choice, Offline nur noch unter „Mehr“
    { titel: 'Trassenplan', farbe: '#8e6cc9', tiles: TRASSENPLAN_TILES },
  ];

  /** Startseite als Handy-Homescreen: alle Apps in farbigen Ordnern, per Suche filterbar. */
  eingeloggt = false;

  private readonly sonstigeTiles: QuizTile[] = MEHR_TILES;
  private readonly forumTile: QuizTile = FORUM_TILE;
  istAdmin = false;
  /** Zählt hoch, wenn Status/Sichtbarkeit sich ändern (erzwingt Neuaufbau der Ordner). */
  private statusVersion = 0;
  /** Kachel-ID, deren Drei-Punkte-Menü offen ist. */
  menueFuer: string | null = null;
  menueFehler: string | null = null;

  private alleGruppen: Gruppe[] = [];
  private gefiltert: Gruppe[] = [];
  private filterKey = '\0';
  /** Zählt hoch, wenn sich die eigene Ordner-Aufteilung ändert. */
  private layoutVersion = 0;

  /* ---------- Ordner: Standard aus dem Code oder eigene Aufteilung (Tim 2026-11-15) ---------- */

  private static ordnerId(titel: string): string {
    const map: Record<string, string> = { 'Berufsschule – Formelsammlung lernen': 'berufsschule', 'Multiple Choice Gleisbau': 'multiple-choice' };
    return map[titel] ?? titel.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  /** Standard-Aufteilung aus dem Code (inkl. „Mehr“ mit Forum). */
  private standardOrdner(): StartseitenOrdner[] {
    return [...this.appGruppen, { titel: 'Mehr', farbe: '#7f8c8d', tiles: [this.forumTile, ...this.sonstigeTiles] }]
      .map(g => ({ id: DashboardPage.ordnerId(g.titel), titel: g.titel, farbe: g.farbe, tiles: g.tiles.map(t => t.id) }));
  }

  /** Alle Kacheln, die auf der Startseite vorkommen können. */
  private get kachelNachId(): Map<string, QuizTile> {
    return new Map([...this.appGruppen.flatMap(g => g.tiles), this.forumTile, ...this.sonstigeTiles].map(t => [t.id, t]));
  }

  /**
   * Gültige Aufteilung: die gespeicherte (ohne unbekannte Kacheln). Apps, die darin fehlen (z. B. neu
   * hinzugekommene), landen in ihrem Standard-Ordner – gibt es den nicht mehr, im Ordner „Neue Apps“.
   */
  private effektiveOrdner(): StartseitenOrdner[] {
    const layout = this.layoutService.layout;
    const standard = this.standardOrdner();
    if (!layout?.ordner?.length) return standard;
    const bekannt = this.kachelNachId;
    const ordner = layout.ordner.map(o => ({ ...o, tiles: o.tiles.filter(id => bekannt.has(id)) }));
    const vergeben = new Set(ordner.flatMap(o => o.tiles));
    for (const s of standard) {
      for (const id of s.tiles) {
        if (vergeben.has(id)) continue;
        let ziel = ordner.find(o => o.id === s.id);
        if (!ziel) {
          ziel = ordner.find(o => o.id === 'neue-apps');
          if (!ziel) { ziel = { id: 'neue-apps', titel: 'Neue Apps', farbe: '#7f8c8d', tiles: [] }; ordner.push(ziel); }
        }
        ziel.tiles.push(id);
        vergeben.add(id);
      }
    }
    return ordner;
  }

  /** Startseite als Handy-Homescreen: alle Apps in farbigen Ordnern, per Suche filterbar.
   *  Das Ergebnis wird gecacht, damit Angular bei jedem Zyklus dieselben Objekte sieht (sonst Endlos-Neuaufbau). */
  get gruppen(): Gruppe[] {
    const key = this.suche + '|' + this.eingeloggt + '|' + this.istAdmin + '|' + this.statusVersion + '|' + this.layoutVersion;
    if (key === this.filterKey) return this.gefiltert;
    this.filterKey = key;
    const eigeneAufteilung = !!this.layoutService.layout;
    const bekannt = this.kachelNachId;
    this.alleGruppen = this.effektiveOrdner()
      .map(o => ({ id: o.id, titel: o.titel, farbe: o.farbe, tiles: o.tiles.map(id => bekannt.get(id)!).filter(Boolean) }))
      // Versteckte Apps sieht nur der Admin (blass mit Hinweis)
      .map(g => ({ ...g, tiles: this.istAdmin ? g.tiles : g.tiles.filter(t => this.appStatus.einstellung(t).sichtbarkeit !== 'versteckt') }))
      // Standard: innerhalb jedes Ordners freigegeben + geprüft vorne (stabil). Eigene Aufteilung: Reihenfolge des Admins.
      .map(g => (eigeneAufteilung || g.id === 'mehr' ? g : { ...g, tiles: this.nachFreigabeSortiert(g.tiles) }))
      .filter(g => g.tiles.length > 0);
    const q = this.normalizeText(this.suche.trim());
    if (!q) {
      this.gefiltert = this.alleGruppen;
    } else {
      const terms = q.split(/\s+/).filter(Boolean);
      this.gefiltert = this.alleGruppen
        .map(g => ({ ...g, tiles: g.tiles.filter(t => {
          const hay = this.normalizeText([t.title, t.description, t.tag].join(' '));
          return terms.every(x => hay.includes(x));
        }) }))
        .filter(g => g.tiles.length > 0);
    }
    return this.gefiltert;
  }

  /** Rang je Kachel: 3 = freigegeben (auch Gäste) + geprüft, 2 = freigegeben, 1 = geprüft, 0 = Rest, -1 = versteckt */
  private freigabeRang(t: QuizTile): number {
    const e = this.appStatus.einstellung(t);
    if (e.sichtbarkeit === 'versteckt') return -1;
    return (e.sichtbarkeit === 'gaeste' ? 2 : 0) + (e.status === 'geprueft' ? 1 : 0);
  }

  private nachFreigabeSortiert(tiles: QuizTile[]): QuizTile[] {
    return tiles
      .map((t, i) => ({ t, i, r: this.freigabeRang(t) }))
      .sort((a, b) => b.r - a.r || a.i - b.i)
      .map(x => x.t);
  }

  /** Als Gast angemeldet: nur Apps mit Sichtbarkeit „gaeste“ sind nutzbar, der Rest ist ausgegraut. */
  get gast(): boolean {
    return !!gastZugangBis();
  }

  gesperrt(t: QuizTile): boolean {
    return this.gast && !this.istAdmin && this.appStatus.einstellung(t).sichtbarkeit !== 'gaeste';
  }

  einstellung(t: QuizTile): AppEinstellung {
    return this.appStatus.einstellung(t);
  }

  /** Drei-Punkte-Menü (nur Admin) öffnen/schließen, ohne die App zu starten. */
  menueUmschalten(t: QuizTile, ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    this.menueFehler = null;
    this.menueFuer = this.menueFuer === t.id ? null : t.id;
  }

  setzeEinstellung(t: QuizTile, aenderung: Partial<AppEinstellung>, ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    const neu = { ...this.appStatus.einstellung(t), ...aenderung };
    this.menueFehler = null;
    this.appStatus.speichern(t, neu).subscribe({
      error: () => { this.menueFehler = 'Speichern fehlgeschlagen.'; },
    });
  }

  /** Themenquiz-Kacheln (/themenquiz/<id>) lassen sich im Fragen-Editor bearbeiten. */
  bearbeitenLink(t: QuizTile): string | null {
    const m = /^\/themenquiz\/([a-z0-9-]+)$/.exec(t.link ?? '');
    return m ? `/konto/fragen-bearbeiten/${m[1]}` : null;
  }

  menueSchliessen(): void {
    this.menueFuer = null;
  }

  /* ---------- Bearbeiten-Modus: Ordner anlegen, Apps verschieben (nur Admin, Tim 2026-11-15) ---------- */

  bearbeiten = false;
  entwurf: StartseitenOrdner[] = [];
  bearbeitenFehler = '';
  bearbeitenSpeichert = false;
  readonly ordnerFarben = ['#e4572e', '#2e86ab', '#e1a100', '#59a14f', '#8e6cc9', '#d64b8a', '#17a2b8', '#7f8c8d'];

  get hatEigeneAufteilung(): boolean {
    return !!this.layoutService.layout;
  }

  bearbeitenStarten(): void {
    this.entwurf = this.effektiveOrdner().map(o => ({ ...o, tiles: [...o.tiles] }));
    this.bearbeitenFehler = '';
    this.menueFuer = null;
    this.bearbeiten = true;
  }

  bearbeitenAbbrechen(): void {
    this.bearbeiten = false;
  }

  kachelTitel(id: string): string {
    return this.kachelNachId.get(id)?.title ?? id;
  }

  kachelIcon(id: string): string {
    return this.kachelNachId.get(id)?.icon ?? 'apps-outline';
  }

  kachelVersteckt(id: string): boolean {
    const t = this.kachelNachId.get(id);
    return !!t && this.appStatus.einstellung(t).sichtbarkeit === 'versteckt';
  }

  ordnerVerschieben(i: number, richtung: -1 | 1): void {
    const j = i + richtung;
    if (j < 0 || j >= this.entwurf.length) return;
    [this.entwurf[i], this.entwurf[j]] = [this.entwurf[j], this.entwurf[i]];
  }

  neuerOrdner(): void {
    let n = 1;
    while (this.entwurf.some(o => o.id === 'ordner-' + n)) n++;
    this.entwurf.push({ id: 'ordner-' + n, titel: 'Neuer Ordner', farbe: this.ordnerFarben[(this.entwurf.length) % this.ordnerFarben.length], tiles: [] });
  }

  ordnerLoeschen(i: number): void {
    if (this.entwurf[i].tiles.length) { this.bearbeitenFehler = `„${this.entwurf[i].titel}“ ist nicht leer – erst die Apps in andere Ordner verschieben.`; return; }
    if (this.entwurf.length <= 1) return;
    this.entwurf.splice(i, 1);
    this.bearbeitenFehler = '';
  }

  appInOrdner(tileId: string, vonIndex: number, zielId: string): void {
    const von = this.entwurf[vonIndex];
    const ziel = this.entwurf.find(o => o.id === zielId);
    if (!ziel || ziel === von) return;
    von.tiles = von.tiles.filter(id => id !== tileId);
    ziel.tiles.push(tileId);
  }

  appVerschieben(ordnerIndex: number, tileIndex: number, richtung: -1 | 1): void {
    const tiles = this.entwurf[ordnerIndex].tiles;
    const j = tileIndex + richtung;
    if (j < 0 || j >= tiles.length) return;
    [tiles[tileIndex], tiles[j]] = [tiles[j], tiles[tileIndex]];
  }

  bearbeitenSpeichern(): void {
    const leer = this.entwurf.find(o => !o.titel.trim());
    if (leer) { this.bearbeitenFehler = 'Jeder Ordner braucht einen Namen.'; return; }
    this.bearbeitenSpeichert = true;
    this.bearbeitenFehler = '';
    const layout = { ordner: this.entwurf.map(o => ({ ...o, titel: o.titel.trim() })) };
    this.layoutService.speichern(layout).subscribe({
      next: () => { this.bearbeitenSpeichert = false; this.bearbeiten = false; },
      error: e => { this.bearbeitenSpeichert = false; this.bearbeitenFehler = e?.error?.error ?? 'Speichern fehlgeschlagen.'; },
    });
  }

  aufStandardZuruecksetzen(): void {
    if (!confirm('Eigene Ordner löschen und die Standard-Aufteilung wiederherstellen?')) return;
    this.layoutService.zuruecksetzen().subscribe({
      next: () => { this.bearbeiten = false; },
      error: () => { this.bearbeitenFehler = 'Zurücksetzen fehlgeschlagen.'; },
    });
  }

  trackGruppe(_i: number, g: { id: string }): string {
    return g.id;
  }
  tileProgressByLink: Record<string, TileProgress> = {};
  /** Sterne je Kachel (1/10/50/150/250 richtige Antworten); fehlt = Kachel ohne Fragen */
  sterneById: Record<string, { anzahl: number; titel: string }> = {};
  readonly sternPlaetze = Array.from({ length: MAX_STERNE }, (_, i) => i);

  /**
   * Die Startseite listet bewusst KEINE einzelnen Themen mehr auf (Tim,
   * 2026-08-17) — nur noch die Bereiche. Die Themenlisten selbst stecken in
   * den Kategorie-Seiten unter /kategorie/:id.
   */
  readonly bereiche: Bereich[] = [
    {
      id: 'bereich-wissenstests',
      title: 'Wissenstests',
      description: 'Die zehn Gleisbau-Themen, von den Grundlagen bis zum Trassenplan.',
      icon: 'school-outline',
      link: '/kategorie/wissenstests',
      count: WISSENSTEST_TILES.length,
    },
    {
      id: 'bereich-lernfelder',
      title: 'Lernfelder',
      description: 'Quiz zu den Gleisbau-Lernfeldern 10–14.',
      icon: 'library-outline',
      link: '/kategorie/lernfelder',
      count: GLEISBAU_LERNFELD_TILES.length,
    },
    {
      id: 'bereich-rechentrainer',
      title: 'Rechentrainer',
      description: 'Nivellieren, Volumen, Prozentrechnung, Gesamtquiz, Materialrechner, Trassierung, Weichen, Schienendehnung, Prüfungssimulation, Lernfortschritt und Glossar.',
      icon: 'calculator-outline',
      link: '/kategorie/rechentrainer',
      count: RECHENTRAINER_TILES.length,
    },
    {
      id: 'bereich-spiele',
      title: 'Spiele',
      description: 'Lernspiele statt Frage-Antwort — dieselben Themen, andere Form.',
      icon: 'game-controller-outline',
      link: '/kategorie/spiele',
      count: SPIELE_TILES.length,
    },
  ];

  /** Alle quizzbaren Kacheln — Grundlage fuer die bereichsuebergreifende Suche. */
  private readonly alleQuizKacheln: QuizTile[] = [
    ...WISSENSTEST_TILES,
    ...GLEISBAU_LERNFELD_TILES,
    ...MC_ZUSATZ_TILES,
    ...RECHENTRAINER_TILES,
    ...SPIELE_TILES,
  ];

  readonly user$ = this.auth.currentUser$;
  readonly online$ = this.presence.online$;

  /* ---------- Begrüßung (2026-11-24) ---------- */
  private profilStand: Profil | null = null;
  private nameAusKonto = '';

  get tageszeit(): { phase: 'morgen' | 'tag' | 'abend' | 'nacht'; gruss: string } {
    const h = new Date().getHours();
    if (h >= 5 && h < 10) return { phase: 'morgen', gruss: 'Guten Morgen' };
    if (h >= 10 && h < 17) return { phase: 'tag', gruss: 'Hallo' };
    if (h >= 17 && h < 22) return { phase: 'abend', gruss: 'Guten Abend' };
    return { phase: 'nacht', gruss: 'Noch wach' };
  }

  get vorname(): string {
    const n = (this.profilStand?.name || this.nameAusKonto || '').replace(/\s*\(Gast\)\s*$/i, '').trim();
    return n.split(/\s+/)[0] ?? '';
  }

  get unterzeile(): string {
    const p = this.profilStand;
    const t = p?.lerntage;
    if (t?.serie) {
      const tage = `🔥 ${t.serie} ${t.serie === 1 ? 'Tag' : 'Tage'} am Stück`;
      return t.tage.includes(t.heute) ? `${tage} – stark, weiter so!` : `${tage} – heute noch eine Aufgabe, dann bleibt die Flamme an.`;
    }
    if (p) {
      const l = levelAus(p.xp);
      return `Level ${l.level} · ${l.titel} – heute schon gelernt? Eine Aufgabe startet deine Serie.`;
    }
    switch (this.tageszeit.phase) {
      case 'morgen': return 'Ein paar Fragen zum Kaffee? Such dir eine App aus.';
      case 'tag': return 'Schön, dass du da bist. Such dir eine App aus.';
      case 'abend': return 'Feierabend-Runde? Zehn Fragen gehen immer.';
      default: return 'Die Signale stehen auf Grün – aber Schlaf ist auch wichtig.';
    }
  }

  constructor(
    private readonly auth: AuthService,
    private readonly presence: PresenceService,
    private readonly appStatus: AppStatusService,
    aktivitaet: AktivitaetService,
    private readonly http: HttpClient,
    private readonly layoutService: StartseiteLayoutService,
    profil: ProfilService,
  ) {
    // Sterne zählen je Konto: neu berechnen, sobald das Profil geladen ist oder eine Antwort zählt
    profil.profil$.subscribe(p => { this.profilStand = p; this.sterneAktualisieren(); });
    this.layoutService.layout$.subscribe(() => this.layoutVersion++);
    this.layoutService.laden();
    this.presence.start();
    aktivitaet.start();
    this.auth.currentUser$.subscribe(u => {
      this.nameAusKonto = u?.fullName ?? '';
      this.eingeloggt = !!u;
      this.istAdmin = u?.role === 'admin';
      this.liveStarten();
    });
    this.appStatus.einstellungen$.subscribe(() => this.statusVersion++);
    this.appStatus.laden();
    this.refreshProgress();
    this.auth.restoreSession().subscribe();
  }

  ionViewWillEnter(): void {
    this.refreshProgress();
    this.appStatus.laden();
    this.liveStarten();
  }

  ionViewDidLeave(): void {
    clearInterval(this.liveTimer);
    this.liveTimer = null;
  }

  /* ---------- Live-Anzeige für den Admin (Tim, 2026-11-13): wer ist gerade in welcher App, wo lernt der Guru? ---------- */
  private liveTimer: any = null;
  private liveSeiten: { seite: string; n: number }[] = [];
  private liveBot: { app: string; text: string } | null = null;

  private liveStarten(): void {
    if (!this.istAdmin || this.liveTimer) return;
    const laden = () => this.http.get<{ seiten: { seite: string; n: number }[]; bot: { app: string; text: string } | null }>(`${API_BASE_URL}/guru/live`)
      .subscribe({ next: (r) => { this.liveSeiten = r.seiten; this.liveBot = r.bot; }, error: () => {} });
    laden();
    this.liveTimer = setInterval(laden, 15000);
  }

  private passt(seite: string, link: string): boolean {
    const l = link.split('?')[0].replace(/\/$/, '');
    return !!l && (seite === l || seite.startsWith(l + '/'));
  }

  /** Wie viele Leute sind gerade (letzte 3 Min.) in dieser App? 0 = niemand. */
  liveAnzahl(t: QuizTile): number {
    if (!this.istAdmin || !this.liveSeiten.length) return 0;
    return this.liveSeiten.reduce((a, s) => a + (this.passt(s.seite, t.link) ? s.n : 0), 0);
  }

  /** Lernt der Guru gerade in dieser App? */
  botHier(t: QuizTile): string | null {
    return this.istAdmin && this.liveBot && this.passt(this.liveBot.app, t.link) ? this.liveBot.text : null;
  }

  abmelden(): void {
    this.auth.logout();
  }

  zeigeSkinAuswahl = false;

  toggleSkinAuswahl(): void {
    this.zeigeSkinAuswahl = !this.zeigeSkinAuswahl;
  }

  onSearchInput(event: Event): void {
    const custom = event as CustomEvent<{ value?: string }>;
    this.searchTerm = custom.detail?.value ?? '';
  }

  /** Suchtreffer ueber ALLE Bereiche hinweg, nicht mehr pro Sektion. */
  get suchtreffer(): QuizTile[] {
    const query = this.normalizeText(this.searchTerm);
    if (!query) return [];

    const terms = query.split(/\s+/).filter(Boolean);
    return this.alleQuizKacheln.filter(tile => {
      const haystack = this.normalizeText([tile.title, tile.description, tile.tag].join(' '));
      return terms.every(term => haystack.includes(term));
    });
  }

  get totalVisibleTiles(): number {
    return this.suchtreffer.length;
  }

  get hasActiveSearch(): boolean {
    return this.searchTerm.trim().length > 0;
  }

  tileImageStyle(tile: QuizTile): string {
    if (!tile.image) return '';
    // CSS url() interpretiert unquotierte Klammern im Pfad als Ende der
    // Funktion (z. B. "...Schoenberg_(1).jpg") — deshalb den Pfad in der
    // url()-Angabe in Anfuehrungszeichen setzen.
    return `url('${tile.image}')`;
  }

  trackByTileId(_index: number, tile: QuizTile): string {
    return tile.id;
  }

  trackByBereichId(_index: number, bereich: Bereich): string {
    return bereich.id;
  }

  private refreshProgress(): void {
    const progressByLink: Record<string, TileProgress> = {};
    let completed = 0;
    let inProgress = 0;
    let planned = 0;

    for (const tile of [...WISSENSTEST_TILES, ...GLEISBAU_LERNFELD_TILES]) {
      const total = tile.questionCount ?? 0;
      if (!tile.topicId || total <= 0) continue;

      const answered = this.readAnsweredCount(tile.topicId);
      progressByLink[tile.link] = { answered, total, ratio: answered / total };

      if (answered >= total) completed += 1;
      else if (answered > 0) inProgress += 1;
      else planned += 1;
    }

    planned += RECHENTRAINER_TILES.length;
    this.summary = { completed, inProgress, planned };
    this.tileProgressByLink = progressByLink;
    this.sterneAktualisieren();
  }

  private sterneAktualisieren(): void {
    const s: Record<string, { anzahl: number; titel: string }> = {};
    for (const t of alleAppTiles()) {
      const r = richtigeAntworten(t);
      if (r === null) continue;
      const n = naechsteStufe(r);
      s[t.id] = hatKontoSterne()
        ? { anzahl: sterneFuer(r), titel: `${r} richtige Antworten` + (n ? ` – nächster Stern ab ${n}` : ' – alle Sterne!') }
        : { anzahl: 0, titel: 'Sterne gibt es nur mit Konto – bitte anmelden' };
    }
    this.sterneById = s;
  }

  private readAnsweredCount(topicId: string): number {
    const raw = localStorage.getItem(`themenquiz-progress-${topicId}`);
    if (!raw) return 0;

    try {
      const parsed = JSON.parse(raw) as { quizStats?: Record<string, unknown> };
      return Object.keys(parsed.quizStats ?? {}).length;
    } catch {
      return 0;
    }
  }

  private normalizeText(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/ß/g, 'ss');
  }
}
