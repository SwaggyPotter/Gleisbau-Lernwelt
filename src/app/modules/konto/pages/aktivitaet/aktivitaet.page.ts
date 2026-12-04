import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../../../core/api-config';
import { alleAppTiles } from '../../../../shared/katalog';
import { modulLabel } from '../../module-labels';

interface AppNutzung { app: string; anzahl: number; zuletzt: string }

/** Gerät/Konto aus der Aktivitätserfassung (alter Endpunkt, für „Geräte ohne Konto“) */
interface Eintrag {
  schluessel: string;
  user_id: string | null;
  full_name: string | null;
  erste: string;
  zuletzt: string;
  letzte_seite: string | null;
  tage7: number;
  tage30: number;
  aktionen30: number;
  tage_gesamt: number;
  aktionen_heute: number;
  apps: AppNutzung[] | null;
}

interface Meldung { am: string; thema: string | null; frage: string | null; grund: string | null; kommentar: string | null; erledigt: boolean }
interface QuizModul { modul: string; antworten: number; richtig: number }

/** Ein Konto aus /aktivitaet/uebersicht – alle Konten, auch ohne erfasste Aktivität */
interface Konto {
  id: string;
  full_name: string | null;
  role: string;
  year: number | null;
  created_at: string;
  gast_code: string | null;
  gast_gruppe: string | null;
  gast_gesperrt: boolean;
  erste: string | null;
  zuletzt: string | null;
  letzte_seite: string | null;
  letzte_anmeldung: string | null;
  datenschutz_am: string | null;
  datenschutz_version: string | null;
  sitzungen: number;
  tage_gesamt: number;
  aktionen_gesamt: number;
  tage: { tag: string; aktionen: number }[] | null;
  apps: AppNutzung[] | null;
  meldungen: Meldung[] | null;
  quiz_antworten: number;
  quiz_richtig?: number;
  schwaechstes?: QuizModul | null;
  forum_beitraege: number;
  zuletzt_geuebt: string | null;
  zuletzt_tycoon: string | null;
  quiz_module: QuizModul[] | null;
}

interface AppZeile { app: string; admin: boolean; ohne_konto: boolean; aufrufe: number; personen: number; zuletzt: string }
interface ModulZeile { modul: string; admin: boolean; antworten: number; richtig: number; personen: number }
interface Uebersicht { konten: Konto[]; apps: AppZeile[]; module: ModulZeile[]; meldungenOhneKonto: number }

/** Wer ist gerade online (/presence/live, letzte 5 Minuten) */
interface LiveEintrag {
  client_id: string;
  user_id: string | null;
  pfad: string | null;
  seit: string | null;
  last_seen: string;
  full_name: string | null;
  role: string | null;
  gast: boolean | null;
  letzte_seite: string | null;
}

type Reiter = 'personen' | 'konten' | 'nutzung' | 'geraete';

/** Ordner auf der Personen-Ansicht (wie die App-Ordner der Startseite) */
interface PersonenOrdner { schluessel: string; titel: string; farbe: string; konten: Konto[] }

/** Detail einer Person aus /aktivitaet/person/:id */
interface PersonDetail {
  person: {
    id: string; full_name: string | null; role: string; year: number | null; created_at: string; expires_at: string | null;
    gast_code: string | null; gast_gruppe: string | null; gast_gesperrt: boolean; datenschutz_am: string | null;
    erste: string | null; zuletzt: string | null; letzte_seite: string | null; letzte_anmeldung: string | null;
    sitzungen: number; zuletzt_tycoon: string | null;
  };
  module: { modul: string; richtig: number; falsch: number; serie: number; beste_serie: number; zuletzt: string }[];
  apps: AppNutzung[];
  tage: { tag: string; aktionen: number; seiten: number }[];
  lernTage: string[];
  fragen: { modul: string; frage_id: string; frage: string | null; richtig: number; falsch: number; zuletzt_richtig: boolean; zuletzt: string }[];
  meldungen: (Meldung & { erledigt_notiz: string | null })[];
  forum: { am: string; thema: string; text: string }[];
  abzeichen: { titel: string; icon: string; am: string }[];
}

/** ab so vielen Antworten wird eine Quote als aussagekräftig gewertet */
const MIN_ANTWORTEN = 5;
const SCHWACH_PROZENT = 60;
type Sortierung = 'zuletzt' | 'angelegt' | 'meldungen' | 'aktionen' | 'name';

/** Admin: alle Konten, wer war wann da, Meldungen, was am meisten genutzt wird (Tim, 2026-11-11 / 2026-11-19). */
@Component({
  selector: 'app-aktivitaet',
  templateUrl: './aktivitaet.page.html',
  styleUrls: ['./aktivitaet.page.scss'],
  standalone: false,
})
export class AktivitaetPage implements OnInit, OnDestroy {
  konten: Konto[] = [];
  appZeilen: AppZeile[] = [];
  modulZeilen: ModulZeile[] = [];
  meldungenOhneKonto = 0;
  geraete: Eintrag[] = [];
  live: LiveEintrag[] = [];
  liveFehler = false;
  private liveTimer?: ReturnType<typeof setInterval>;
  ladefehler = false;
  laedt = false;

  reiter: Reiter = 'personen';
  ausgewaehlt: Konto | null = null;
  detail: PersonDetail | null = null;
  detailLaedt = false;
  detailFehler = false;
  /** die letzten 90 Tage für den Kalender in der Detailansicht */
  tage90: string[] = [];
  sortierung: Sortierung = 'zuletzt';
  gruppe = 'alle';
  suche = '';
  adminsZeigen = false;
  offen = new Set<string>();

  /** die letzten 30 Tage (heute zuletzt) für die Tages-Leiste */
  tage30: string[] = [];

  private timer?: ReturnType<typeof setInterval>;
  private readonly appNamen = new Map(alleAppTiles().map(t => [t.link, t.title]));

  constructor(private readonly http: HttpClient) {}

  ngOnInit(): void {
    this.laden();
    this.timer = setInterval(() => this.laden(), 60_000);
    this.liveLaden();
    this.liveTimer = setInterval(() => this.liveLaden(), 20_000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    if (this.liveTimer) clearInterval(this.liveTimer);
  }

  liveLaden(): void {
    this.http.get<{ online: LiveEintrag[] }>(`${API_BASE_URL}/presence/live`).subscribe({
      next: r => { this.live = r.online; this.liveFehler = false; },
      error: () => { this.liveFehler = true; },
    });
  }

  liveName(e: LiveEintrag): string {
    return e.full_name ?? 'Gerät ohne Konto · ' + e.client_id.slice(-6);
  }

  /** Seite aus dem Live-Ping als App-Name (wie im Backend: erste zwei Ebenen, Formelsammlung drei) */
  liveSeite(e: LiveEintrag): string {
    const pfad = e.pfad ?? e.letzte_seite;
    if (!pfad || pfad === '/') return 'Startseite';
    const teile = pfad.split('/').filter(Boolean);
    const app = '/' + teile.slice(0, teile[0] === 'berufsschule' ? 3 : 2).join('/');
    return this.appName(app);
  }

  /** wie lange schon da, z. B. „seit 12 Min.“ */
  liveDauer(e: LiveEintrag): string {
    if (!e.seit) return '';
    const min = Math.max(0, Math.round((Date.now() - new Date(e.seit).getTime()) / 60_000));
    return min < 1 ? 'gerade gekommen' : min < 60 ? `seit ${min} Min.` : `seit ${Math.floor(min / 60)} Std. ${min % 60} Min.`;
  }

  /** Tab im Hintergrund: letzter Ping älter als 2 Minuten */
  liveInaktiv(e: LiveEintrag): boolean {
    return Date.now() - new Date(e.last_seen).getTime() > 2 * 60_000;
  }

  trackLive(_i: number, e: LiveEintrag): string {
    return e.client_id;
  }

  laden(): void {
    this.laedt = true;
    this.tage30 = this.letzteTage(30);
    this.http.get<Uebersicht>(`${API_BASE_URL}/aktivitaet/uebersicht`).subscribe({
      next: r => {
        this.konten = r.konten;
        this.appZeilen = r.apps;
        this.modulZeilen = r.module;
        this.meldungenOhneKonto = r.meldungenOhneKonto;
        this.ladefehler = false;
        this.laedt = false;
      },
      error: () => { this.ladefehler = true; this.laedt = false; },
    });
    this.http.get<{ eintraege: Eintrag[] }>(`${API_BASE_URL}/aktivitaet`).subscribe({
      next: r => { this.geraete = r.eintraege.filter(e => !e.user_id); },
      error: () => { /* Fehler zeigt schon die Übersicht */ },
    });
  }

  /* ---------- Konten ---------- */

  get gruppen(): string[] {
    return [...new Set(this.konten.map(k => this.gruppeVon(k)))].sort((a, b) => a.localeCompare(b, 'de'));
  }

  gruppeVon(k: Konto): string {
    if (k.role === 'admin') return 'Admin';
    return k.gast_gruppe ?? (k.gast_code ? 'Gast' : 'Konto');
  }

  get kontenGefiltert(): Konto[] {
    const s = this.suche.trim().toLowerCase();
    const liste = this.konten.filter(k =>
      (this.gruppe === 'alle' || this.gruppeVon(k) === this.gruppe)
      && (!s || (k.full_name ?? '').toLowerCase().includes(s)));
    const zeit = (iso: string | null) => (iso ? new Date(iso).getTime() : 0);
    const sortierer: Record<Sortierung, (a: Konto, b: Konto) => number> = {
      zuletzt: (a, b) => zeit(this.zuletztDa(b)) - zeit(this.zuletztDa(a)),
      angelegt: (a, b) => zeit(b.created_at) - zeit(a.created_at),
      meldungen: (a, b) => this.anzahlMeldungen(b) - this.anzahlMeldungen(a),
      aktionen: (a, b) => b.aktionen_gesamt - a.aktionen_gesamt,
      name: (a, b) => (a.full_name ?? '').localeCompare(b.full_name ?? '', 'de'),
    };
    return liste.sort(sortierer[this.sortierung]);
  }

  get zahlen() {
    const ohneAdmin = this.konten.filter(k => k.role !== 'admin');
    const vor7 = Date.now() - 7 * 86_400_000;
    return {
      konten: ohneAdmin.length,
      woche: ohneAdmin.filter(k => {
        const z = this.zuletztDa(k);
        return !!z && new Date(z).getTime() > vor7;
      }).length,
      nieErfasst: ohneAdmin.filter(k => !k.zuletzt).length,
      meldungen: this.konten.reduce((n, k) => n + this.anzahlMeldungen(k), 0) + this.meldungenOhneKonto,
    };
  }

  anzahlMeldungen(k: Konto): number {
    return k.meldungen?.length ?? 0;
  }

  /** Bester Hinweis, wann jemand zuletzt da war: Aktivität, sonst Quiz-Statistik/Tycoon/Anmeldung/Anlage */
  zuletztDa(k: Konto): string | null {
    const kandidaten = [k.zuletzt, k.zuletzt_geuebt, k.zuletzt_tycoon, k.letzte_anmeldung, k.created_at]
      .filter((x): x is string => !!x)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    return kandidaten.length ? kandidaten[kandidaten.length - 1] : null;
  }

  /** Woher stammt „zuletzt da“, wenn nicht aus der Aktivitätserfassung */
  zuletztQuelle(k: Konto): string {
    const z = this.zuletztDa(k);
    if (!z || z === k.zuletzt) return '';
    if (z === k.zuletzt_geuebt) return 'geübt';
    if (z === k.zuletzt_tycoon) return 'Tycoon';
    if (z === k.letzte_anmeldung) return 'angemeldet';
    return 'Konto angelegt';
  }

  status(iso: string | null): 'jetzt' | 'heute' | 'woche' | 'alt' {
    if (!iso) return 'alt';
    const t = new Date(iso).getTime();
    const jetzt = Date.now();
    if (jetzt - t < 5 * 60_000) return 'jetzt';
    const mitternacht = new Date(); mitternacht.setHours(0, 0, 0, 0);
    if (t >= mitternacht.getTime()) return 'heute';
    if (jetzt - t < 7 * 86_400_000) return 'woche';
    return 'alt';
  }

  /** Aktionen an einem Tag (yyyy-mm-dd) für die Tages-Leiste */
  aktionenAm(k: Konto, tag: string): number {
    return k.tage?.find(t => t.tag.slice(0, 10) === tag)?.aktionen ?? 0;
  }

  stufe(n: number): string {
    if (n === 0) return 's0';
    if (n < 5) return 's1';
    if (n < 20) return 's2';
    return 's3';
  }

  umschalten(id: string): void {
    if (this.offen.has(id)) this.offen.delete(id); else this.offen.add(id);
  }

  /* ---------- Personen (Ordner nach Lehrjahr) ---------- */

  /** Lehrjahr: am Konto (Registrierungsschlüssel) oder aus dem Namen der Gast-Gruppe („1. Lehrjahr“, „LJ 2“) */
  lehrjahrVon(k: { year: number | null; gast_gruppe: string | null }): number | null {
    if (k.year && k.year >= 1 && k.year <= 3) return k.year;
    const g = k.gast_gruppe ?? '';
    const m = g.match(/([1-3])\s*\.?\s*(?:lj|lehrjahr|ausbildungsjahr|jahr)/i) ?? g.match(/(?:lj|lehrjahr)\s*\.?\s*([1-3])/i);
    return m ? Number(m[1]) : null;
  }

  get personenOrdner(): PersonenOrdner[] {
    const s = this.suche.trim().toLowerCase();
    const map = new Map<string, PersonenOrdner>();
    const dazu = (schluessel: string, titel: string, farbe: string, k: Konto) => {
      const o = map.get(schluessel) ?? { schluessel, titel, farbe, konten: [] };
      o.konten.push(k);
      map.set(schluessel, o);
    };
    for (const k of this.konten) {
      if (s && !(k.full_name ?? '').toLowerCase().includes(s)) continue;
      const farbe = this.ordnerFarbe(k);
      if (k.role === 'admin') { if (this.adminsZeigen) dazu('9-admin', 'Admin', farbe, k); continue; }
      const lj = this.lehrjahrVon(k);
      if (lj) dazu(`1-lj${lj}`, `${lj}. Lehrjahr`, farbe, k);
      else if (k.gast_code) dazu(`5-gast-${k.gast_gruppe ?? ''}`, `Gäste · ${k.gast_gruppe ?? 'ohne Gruppe'}`, farbe, k);
      else dazu('7-ohne', 'Ohne Lehrjahr', farbe, k);
    }
    const zeit = (iso: string | null) => (iso ? new Date(iso).getTime() : 0);
    const ordner = [...map.values()].sort((a, b) => a.schluessel.localeCompare(b.schluessel, 'de'));
    for (const o of ordner) {
      o.konten.sort(this.sortierung === 'name'
        ? (a, b) => (a.full_name ?? '').localeCompare(b.full_name ?? '', 'de')
        : this.sortierung === 'meldungen' ? (a, b) => this.anzahlMeldungen(b) - this.anzahlMeldungen(a)
        : this.sortierung === 'aktionen' ? (a, b) => b.quiz_antworten - a.quiz_antworten
        : this.sortierung === 'angelegt' ? (a, b) => zeit(b.created_at) - zeit(a.created_at)
        : (a, b) => zeit(this.zuletztDa(b)) - zeit(this.zuletztDa(a)));
    }
    return ordner;
  }

  ordnerFarbe(k: Konto): string {
    if (k.role === 'admin') return '#475569';
    const lj = this.lehrjahrVon(k);
    if (lj) return ['#2e86ab', '#2e9e4f', '#d97706'][lj - 1];
    return k.gast_code ? '#7b5ea7' : '#6b7280';
  }

  initialen(name: string | null): string {
    const teile = (name ?? '?').replace(/\(Gast\)/i, '').trim().split(/\s+/).filter(Boolean);
    if (!teile.length) return '?';
    return (teile[0][0] + (teile.length > 1 ? teile[teile.length - 1][0] : '')).toUpperCase();
  }

  anzeigeName(name: string | null): string {
    return (name ?? 'ohne Namen').replace(/\s*\(Gast\)\s*$/i, '');
  }

  offeneMeldungen(k: Konto): number {
    return (k.meldungen ?? []).filter(m => !m.erledigt).length;
  }

  /** Gesamtquote aus den (meistgeübten) Modulen der Übersicht; null = zu wenig Antworten */
  gesamtQuote(k: Konto): number | null {
    if (k.quiz_antworten < MIN_ANTWORTEN) return null;
    return this.quote(k.quiz_richtig ?? 0, k.quiz_antworten);
  }

  /** schwächstes Modul mit genug Antworten unter der Schwelle → Warnhinweis an der Kachel */
  schwaechstes(k: Konto): QuizModul | null {
    return k.schwaechstes ?? null;
  }

  quoteKlasse(q: number | null): string {
    if (q === null) return 'q-keine';
    if (q < SCHWACH_PROZENT) return 'q-schlecht';
    if (q < 80) return 'q-mittel';
    return 'q-gut';
  }

  kachelTitel(k: Konto): string {
    const teile = [this.anzeigeName(k.full_name), 'zuletzt da ' + this.vor(this.zuletztDa(k))];
    const q = this.gesamtQuote(k);
    if (q !== null) teile.push(`${q} % richtig`);
    const sw = this.schwaechstes(k);
    if (sw) teile.push(`Probleme: ${this.modulName(sw.modul)} (${this.quote(sw.richtig, sw.antworten)} %)`);
    if (this.offeneMeldungen(k)) teile.push(`${this.offeneMeldungen(k)} offene Meldung(en)`);
    return teile.join(' · ');
  }

  oeffnen(k: Konto): void {
    this.ausgewaehlt = k;
    this.detail = null;
    this.detailFehler = false;
    this.detailLaedt = true;
    this.tage90 = this.letzteTage(91);
    this.http.get<PersonDetail>(`${API_BASE_URL}/aktivitaet/person/${encodeURIComponent(k.id)}`).subscribe({
      next: d => { if (this.ausgewaehlt?.id === k.id) { this.detail = d; this.detailLaedt = false; } },
      error: () => { this.detailFehler = true; this.detailLaedt = false; },
    });
    setTimeout(() => document.querySelector('.akt-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  schliessen(): void {
    this.ausgewaehlt = null;
    this.detail = null;
  }

  /* ---------- Detail-Auswertung ---------- */

  get dSumme(): { antworten: number; richtig: number; quote: number | null } {
    const m = this.detail?.module ?? [];
    const richtig = m.reduce((n, x) => n + x.richtig, 0);
    const antworten = m.reduce((n, x) => n + x.richtig + x.falsch, 0);
    return { antworten, richtig, quote: antworten ? this.quote(richtig, antworten) : null };
  }

  /** Module nach Quote aufsteigend (Schwächen zuerst), nur mit genug Antworten */
  get dSchwaechen(): { modul: string; richtig: number; falsch: number; quote: number }[] {
    return (this.detail?.module ?? [])
      .filter(m => m.richtig + m.falsch >= MIN_ANTWORTEN)
      .map(m => ({ modul: m.modul, richtig: m.richtig, falsch: m.falsch, quote: this.quote(m.richtig, m.richtig + m.falsch) }))
      .sort((a, b) => a.quote - b.quote || b.falsch - a.falsch);
  }

  get dModuleAlle() {
    return [...(this.detail?.module ?? [])].sort((a, b) => (b.richtig + b.falsch) - (a.richtig + a.falsch));
  }

  /** Fragen, die (noch) Probleme machen: zuletzt falsch zuerst, dann am häufigsten falsch */
  get dFragenOffen() { return (this.detail?.fragen ?? []).filter(f => !f.zuletzt_richtig); }
  get dFragenGelernt() { return (this.detail?.fragen ?? []).filter(f => f.zuletzt_richtig); }

  /** automatisch erzeugte Hinweise für den Ausbilder */
  get dHinweise(): { art: 'warn' | 'info' | 'gut'; text: string }[] {
    const d = this.detail;
    if (!d) return [];
    const h: { art: 'warn' | 'info' | 'gut'; text: string }[] = [];
    const k = this.ausgewaehlt;
    const zuletzt = k ? this.zuletztDa(k) : null;
    if (zuletzt) {
      const tage = Math.floor((Date.now() - new Date(zuletzt).getTime()) / 86_400_000);
      if (tage >= 14) h.push({ art: 'warn', text: `Seit ${tage} Tagen nicht mehr in der Lernwelt.` });
    }
    const lern14 = d.lernTage.filter(t => new Date(t).getTime() > Date.now() - 14 * 86_400_000).length;
    if (lern14 >= 5) h.push({ art: 'gut', text: `Fleißig: an ${lern14} der letzten 14 Tage gelernt.` });
    for (const s of this.dSchwaechen.filter(x => x.quote < SCHWACH_PROZENT).slice(0, 3)) {
      h.push({ art: 'warn', text: `${this.modulName(s.modul)}: nur ${s.quote} % richtig (${s.falsch} falsch von ${s.richtig + s.falsch}).` });
    }
    const stark = this.dSchwaechen.filter(x => x.quote >= 90 && x.richtig + x.falsch >= 20).slice(-2);
    for (const s of stark) h.push({ art: 'gut', text: `${this.modulName(s.modul)} sitzt: ${s.quote} % richtig.` });
    const offen = this.dFragenOffen.length;
    if (offen) h.push({ art: 'info', text: `${offen} Frage${offen === 1 ? '' : 'n'} zuletzt falsch beantwortet – siehe Liste unten.` });
    const mOffen = d.meldungen.filter(m => !m.erledigt).length;
    if (mOffen) h.push({ art: 'info', text: `${mOffen} offene Meldung${mOffen === 1 ? '' : 'en'} – vielleicht war die Frage unklar.` });
    if (!d.module.length) h.push({ art: 'info', text: 'Noch keine Quiz- oder Übungsantworten gespeichert.' });
    return h;
  }

  aktiv(tag: string): number {
    return this.detail?.tage.find(t => t.tag.slice(0, 10) === tag)?.aktionen ?? 0;
  }

  gelernt(tag: string): boolean {
    return !!this.detail?.lernTage.some(t => t.slice(0, 10) === tag);
  }

  breite(q: number): number {
    return Math.max(2, Math.min(100, q));
  }

  /* ---------- Nutzung ---------- */

  get appRangliste(): { app: string; aufrufe: number; personen: number; zuletzt: string }[] {
    const m = new Map<string, { app: string; aufrufe: number; personen: number; zuletzt: string }>();
    for (const z of this.appZeilen) {
      if (z.admin && !this.adminsZeigen) continue;
      if (z.app === '/dashboard') continue;
      const e = m.get(z.app) ?? { app: z.app, aufrufe: 0, personen: 0, zuletzt: z.zuletzt };
      e.aufrufe += z.aufrufe;
      e.personen += z.personen;
      if (new Date(z.zuletzt) > new Date(e.zuletzt)) e.zuletzt = z.zuletzt;
      m.set(z.app, e);
    }
    return [...m.values()].sort((a, b) => b.personen - a.personen || b.aufrufe - a.aufrufe);
  }

  get modulRangliste(): { modul: string; antworten: number; richtig: number; personen: number }[] {
    const m = new Map<string, { modul: string; antworten: number; richtig: number; personen: number }>();
    for (const z of this.modulZeilen) {
      if (z.admin && !this.adminsZeigen) continue;
      const e = m.get(z.modul) ?? { modul: z.modul, antworten: 0, richtig: 0, personen: 0 };
      e.antworten += z.antworten;
      e.richtig += z.richtig;
      e.personen += z.personen;
      m.set(z.modul, e);
    }
    return [...m.values()].sort((a, b) => b.personen - a.personen || b.antworten - a.antworten);
  }

  get meldungenNachThema(): { thema: string; anzahl: number; offen: number }[] {
    const m = new Map<string, { thema: string; anzahl: number; offen: number }>();
    for (const k of this.konten) {
      if (k.role === 'admin' && !this.adminsZeigen) continue;
      for (const r of k.meldungen ?? []) {
        const thema = r.thema ?? 'ohne Thema';
        const e = m.get(thema) ?? { thema, anzahl: 0, offen: 0 };
        e.anzahl++;
        if (!r.erledigt) e.offen++;
        m.set(thema, e);
      }
    }
    return [...m.values()].sort((a, b) => b.anzahl - a.anzahl);
  }

  balken(wert: number, liste: { personen: number }[]): number {
    const max = Math.max(1, ...liste.map(l => l.personen));
    return Math.round((wert / max) * 100);
  }

  /* ---------- Anzeige-Helfer ---------- */

  name(e: Eintrag): string {
    return e.full_name ?? 'Gerät ohne Konto · ' + e.schluessel.slice(-6);
  }

  vor(iso: string | null): string {
    if (!iso) return 'nie';
    const min = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
    if (min < 1) return 'gerade eben';
    if (min < 60) return `vor ${min} Min.`;
    const h = Math.round(min / 60);
    if (h < 24) return `vor ${h} Std.`;
    const d = Math.round(h / 24);
    return d === 1 ? 'gestern' : `vor ${d} Tagen`;
  }

  datum(iso: string | null): string {
    if (!iso) return '–';
    return new Date(iso).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  }

  tagKurz(tag: string): string {
    const [, m, d] = tag.split('-');
    return `${d}.${m}.`;
  }

  appName(pfad: string | null): string {
    if (!pfad) return '–';
    if (pfad === '/dashboard') return 'Startseite';
    const konto: Record<string, string> = {
      '/konto/profil': 'Profil', '/konto/anmelden': 'Anmelden', '/konto/aktivitaet': 'Konten & Aktivität',
      '/konto/guru': 'Gleisbau-Guru', '/konto/registrieren': 'Registrieren', '/postfach': 'Postfach', '/oeffentlich': 'Öffentlicher Bereich',
    };
    if (konto[pfad]) return konto[pfad];
    return this.appNamen.get(pfad) ?? pfad;
  }

  modulName(key: string): string {
    const label = modulLabel(key);
    if (label !== key) return label;
    const [art, name] = key.split(':');
    return this.appNamen.get(`/${art}/${name}`) ?? key;
  }

  quote(richtig: number, antworten: number): number {
    return antworten ? Math.round((richtig / antworten) * 100) : 0;
  }

  trackKonto(_i: number, k: Konto): string {
    return k.id;
  }

  trackApp(_i: number, a: { app: string }): string { return a.app; }
  trackModul(_i: number, q: { modul: string }): string { return q.modul; }
  trackThema(_i: number, m: { thema: string }): string { return m.thema; }

  trackGeraet(_i: number, e: Eintrag): string {
    return e.schluessel;
  }

  private letzteTage(n: number): string[] {
    const tage: string[] = [];
    for (let i = n - 1; i >= 0; i--) {
      // Tageswerte speichert der Server nach deutscher Zeit
      const d = new Date(Date.now() - i * 86_400_000);
      tage.push(d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }));
    }
    return tage;
  }
}
