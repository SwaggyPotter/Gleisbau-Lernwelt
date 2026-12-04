import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { catchError, firstValueFrom, forkJoin, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { BildEntscheidung, BildReview, BilderApiService, HochgeladenesFoto } from '../../services/bilder-api.service';
import { ThemenquizDataService } from '../../../themenquiz/services/themenquiz-data.service';
import { ThemenquizFile } from '../../../themenquiz/models/themenquiz.models';
import { QuizAenderungenService, aenderungAnwenden, bildSchluessel } from '../../../../core/quiz-aenderungen/quiz-aenderungen.service';
import { TEILE } from '../../../zusatz/kleineisen/data/kleineisen-sets';
import {
  BildVorschlag,
  KleineisenBilderApiService,
  VorschlagImport,
} from '../../../zusatz/kleineisen/data/kleineisen-bilder-api.service';

/** Wo ein Bild in den Quizfragen steckt (für „Verwendet in …“). */
interface Verwendung {
  topicId: string;
  thema: string;
  questionId: string;
  frage: string;
}

interface Bildnachweis { key: string; file: string; credit: string; license: string; sourceUrl: string }

type Quelle = 'foto' | 'app' | 'upload' | 'kleineisen';
type Urteil = 'ja' | 'nein' | null;

interface KatalogBild {
  id: string;
  quelle: Quelle;
  url: string;
  beschreibung: string;
  kategorieVorschlag: string;
  hinweis?: string;
  credit: string;
  lizenz?: string;
  sourceUrl?: string;
  uploadId?: number;
}

interface BildZeile extends KatalogBild {
  urteil: Urteil;
  /** bisherige Kategorie bleibt beim Speichern erhalten (wird nicht mehr abgefragt) */
  category: string;
  note: string;
  gespeichert: boolean;
  fehler: boolean;
  /** nur Kleineisen-Vorschläge */
  vorschlag?: BildVorschlag;
  frage?: string;
}

type Filter = 'offen' | 'ja' | 'nein' | 'alle';
type VerwendungFilter = 'alle' | 'quiz' | 'frei';

/**
 * Bilder-Verwaltung (überarbeitet 2026-11-24 nach Tims Wunsch): je Bild nur noch Ja / Nein + Kommentar.
 *  - Ja   = Bild passt (Kleineisen-Vorschlag: wird auf der Kleineisen-Seite gezeigt)
 *  - Nein = aussortiert: verschwindet überall in der App (Quiz, Kacheln, Kleineisen …), steht hier unter „Aussortiert“
 * Abgehakte Bilder verlassen sofort die Liste „Offen“; „Rückgängig“ holt das letzte zurück.
 * Kleineisen-Bildvorschläge aus dem Internet stehen als eigene Quelle mit drin (früher /konto/kleineisen-bilder).
 */
@Component({
  selector: 'app-bilder-verwaltung',
  templateUrl: './bilder-verwaltung.page.html',
  styleUrls: ['./bilder-verwaltung.page.scss'],
  standalone: false,
})
export class BilderVerwaltungPage implements OnInit {
  zeilen: BildZeile[] = [];
  geladen = false;
  ladefehler = false;
  vorschlagFehler = false;
  filter: Filter = 'offen';
  verwendungFilter: VerwendungFilter = 'alle';
  suche = '';
  /** normalisierter Bildschlüssel → Fragen, in denen das Bild steckt */
  private verwendung = new Map<string, Verwendung[]>();
  verwendungGeladen = false;
  aufgeklappt: Record<string, boolean> = {};
  quelle: 'alle' | Quelle = 'alle';
  hochladenLaeuft = false;
  hochladeStand = '';
  hochladeFehler: string[] = [];
  loeschBestaetigung: string | null = null;
  /** zuletzt abgehakt – für „Rückgängig“ */
  letzte: { zeile: BildZeile; vorher: Urteil } | null = null;
  private letzteTimer: ReturnType<typeof setTimeout> | null = null;

  importText = '';
  importMeldung = '';
  importFehler = false;
  importLaeuft = false;
  promptKopiert = false;

  constructor(
    private readonly http: HttpClient,
    private readonly api: BilderApiService,
    private readonly kleineisen: KleineisenBilderApiService,
    private readonly themenquiz: ThemenquizDataService,
    private readonly ae: QuizAenderungenService,
    private readonly route: ActivatedRoute,
  ) {}

  /** Schlüssel eines Galerie-Eintrags, wie er in den Fragen (imageKey) steht. */
  private schluessel(b: KatalogBild): string {
    if (b.quelle === 'upload') return b.id;            // up:7
    if (b.quelle === 'foto') return 'foto:' + b.id;    // foto:F001
    return bildSchluessel(b.id);                       // app:X -> X
  }

  verwendungen(z: KatalogBild): Verwendung[] {
    if (z.quelle === 'kleineisen') return [];
    return this.verwendung.get(this.schluessel(z)) ?? [];
  }

  /** Themen, in denen das Bild vorkommt, mit Anzahl – für die Kurzzeile. */
  themenKurz(z: KatalogBild): string {
    const zaehler = new Map<string, number>();
    for (const v of this.verwendungen(z)) zaehler.set(v.thema, (zaehler.get(v.thema) ?? 0) + 1);
    return [...zaehler].map(([t, n]) => `${t} (${n})`).join(', ');
  }

  /** Alle Themenquiz-Fragen durchgehen (inkl. Admin-Änderungen) und merken, welches Bild wo steckt. */
  private verwendungLaden(): void {
    this.themenquiz.getTopics().subscribe({
      next: topics => {
        forkJoin({
          quizzes: forkJoin(topics.map(t => this.themenquiz.getOriginalQuiz(t.topicId).pipe(catchError(() => of(null as ThemenquizFile | null))))),
          ae: this.ae.aenderungen$.pipe(take(1)),
        }).subscribe(({ quizzes, ae }) => {
          const m = new Map<string, Verwendung[]>();
          for (const quiz of quizzes) {
            if (!quiz) continue;
            for (const orig of quiz.questions) {
              const q = aenderungAnwenden(orig, ae[quiz.topicId]?.[orig.id]);
              if (!q.imageKey) continue;
              const k = bildSchluessel(q.imageKey);
              if (!m.has(k)) m.set(k, []);
              m.get(k)!.push({ topicId: quiz.topicId, thema: quiz.title, questionId: q.id, frage: q.question });
            }
          }
          this.verwendung = m;
          this.verwendungGeladen = true;
        });
      },
    });
  }

  ngOnInit(): void {
    const q = this.route.snapshot.queryParamMap.get('quelle');
    if (q === 'kleineisen' || q === 'foto' || q === 'app' || q === 'upload') this.quelle = q;
    forkJoin({
      katalog: this.http.get<KatalogBild[]>('assets/bilder-katalog.json'),
      nachweise: this.http.get<Bildnachweis[]>('assets/bilder/bildnachweise.json').pipe(catchError(() => of([] as Bildnachweis[]))),
      reviews: this.api.alle(),
      fotos: this.api.fotos(),
      vorschlaege: this.kleineisen.vorschlaege().pipe(catchError(() => { this.vorschlagFehler = true; return of([] as BildVorschlag[]); })),
    }).subscribe({
      next: ({ katalog, nachweise, reviews, fotos, vorschlaege }) => {
        const map = new Map<string, BildReview>(reviews.reviews.map(r => [r.imageId, r]));
        const uploads: KatalogBild[] = fotos.photos.map(f => this.uploadZuKatalog(f));
        // Quiz-Bilder, die (noch) nicht im Bilder-Katalog stehen, trotzdem zeigen
        const vorhanden = new Set(katalog.map(k => k.id));
        for (const b of nachweise) {
          if (vorhanden.has('app:' + b.key)) continue;
          katalog.push({ id: 'app:' + b.key, quelle: 'app', url: b.file, beschreibung: b.key, kategorieVorschlag: '', credit: b.credit, lizenz: b.license, sourceUrl: b.sourceUrl });
        }
        const normale: BildZeile[] = [...uploads, ...katalog].map(b => {
          const r = map.get(b.id);
          return {
            ...b,
            urteil: r?.decision === 'keep' ? 'ja' : r?.decision === 'remove' ? 'nein' : null,
            category: r?.category ?? '',
            note: r?.note ?? '',
            gespeichert: !!r,
            fehler: false,
          };
        });
        this.zeilen = [...this.vorschlaegeSortiert(vorschlaege), ...normale];
        this.geladen = true;
        this.verwendungLaden();
      },
      error: () => { this.ladefehler = true; this.geladen = true; },
    });
  }

  /** Vorschläge in der Reihenfolge der Teile (Rippenplatten, Zwischenlagen, Schrauben …) */
  private vorschlaegeSortiert(v: BildVorschlag[]): BildZeile[] {
    const pos = (id: string) => { const i = TEILE.findIndex(t => t.id === id); return i < 0 ? 999 : i; };
    return [...v].sort((a, b) => pos(a.teil) - pos(b.teil) || a.id - b.id).map(x => this.vorschlagZuZeile(x));
  }

  private vorschlagZuZeile(v: BildVorschlag): BildZeile {
    const teil = TEILE.find(t => t.id === v.teil);
    return {
      id: 'kleineisen:' + v.id,
      quelle: 'kleineisen',
      url: v.bildUrl,
      beschreibung: v.titel,
      kategorieVorschlag: '',
      credit: v.credit,
      lizenz: v.lizenz,
      sourceUrl: v.quelleUrl,
      urteil: v.status === 'ok' ? 'ja' : v.status === 'nein' ? 'nein' : null,
      category: '',
      note: v.notiz ?? '',
      gespeichert: v.status !== 'offen',
      fehler: false,
      vorschlag: v,
      frage: teil ? `Ist das: ${teil.name}?` : `Ist das: ${v.teil}? (unbekanntes Teil)`,
    };
  }

  private uploadZuKatalog(f: HochgeladenesFoto): KatalogBild {
    return {
      id: `up:${f.id}`,
      quelle: 'upload',
      uploadId: f.id,
      url: f.thumb,
      beschreibung: f.name,
      kategorieVorschlag: '',
      credit: `Hochgeladen ${new Date(f.createdAt).toLocaleString('de-DE')}`,
    };
  }

  /** Fotos vom Geraet waehlen (iPhone: Mediathek, Mehrfachauswahl), verkleinern, nacheinander hochladen. */
  async dateienGewaehlt(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const dateien = Array.from(input.files ?? []);
    input.value = '';
    if (!dateien.length) return;
    this.hochladenLaeuft = true;
    this.hochladeFehler = [];
    let ok = 0;
    for (let i = 0; i < dateien.length; i++) {
      this.hochladeStand = `${i + 1} von ${dateien.length}`;
      try {
        const full = await this.verkleinern(dateien[i], 1400, 0.82);
        const thumb = await this.verkleinern(dateien[i], 360, 0.7);
        const res = await firstValueFrom(this.api.fotoHochladen(dateien[i].name || 'foto.jpg', full, thumb));
        this.zeilen.unshift({
          ...this.uploadZuKatalog(res.photo),
          urteil: null, category: '', note: '', gespeichert: false, fehler: false,
        });
        ok++;
      } catch {
        this.hochladeFehler.push(dateien[i].name || `Datei ${i + 1}`);
      }
    }
    this.hochladenLaeuft = false;
    this.hochladeStand = `${ok} von ${dateien.length} hochgeladen`;
    this.quelle = 'upload';
    this.filter = 'offen';
  }

  private async verkleinern(datei: File, maxKante: number, qualitaet: number): Promise<string> {
    const bmp = await createImageBitmap(datei);
    const faktor = Math.min(1, maxKante / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * faktor);
    canvas.height = Math.round(bmp.height * faktor);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    return canvas.toDataURL('image/jpeg', qualitaet);
  }

  async vollansicht(z: BildZeile, ev: Event): Promise<void> {
    if (z.uploadId === undefined) return;
    ev.preventDefault();
    const fenster = window.open('', '_blank');
    try {
      const blob = await firstValueFrom(this.api.fotoVoll(z.uploadId));
      if (fenster) fenster.location.href = URL.createObjectURL(blob);
    } catch {
      fenster?.close();
    }
  }

  /** Link fürs Bild: Quelle (Wikimedia-Seite, Hersteller) wenn bekannt, sonst die Bilddatei. */
  bildLink(z: BildZeile): string {
    return z.sourceUrl || z.url;
  }

  loeschen(z: BildZeile): void {
    if (z.uploadId === undefined) return;
    if (this.loeschBestaetigung !== z.id) { this.loeschBestaetigung = z.id; return; }
    this.api.fotoLoeschen(z.uploadId).subscribe({
      next: () => {
        this.zeilen = this.zeilen.filter(x => x.id !== z.id);
        this.loeschBestaetigung = null;
      },
      error: () => (z.fehler = true),
    });
  }

  get sichtbar(): BildZeile[] {
    const q = this.suche.trim().toLowerCase();
    return this.zeilen.filter(z =>
      (this.quelle === 'alle' || z.quelle === this.quelle) &&
      (this.verwendungFilter === 'alle' || (this.verwendungFilter === 'quiz') === this.verwendungen(z).length > 0) &&
      (!q || (z.id + ' ' + z.beschreibung + ' ' + z.note + ' ' + z.category + ' ' + (z.frage ?? '') + ' ' + this.themenKurz(z)).toLowerCase().includes(q)) &&
      (this.filter === 'alle' ||
        (this.filter === 'offen' ? z.urteil === null : z.urteil === this.filter)),
    );
  }

  zaehle(u: Urteil): number {
    return this.zeilen.filter(z => (this.quelle === 'alle' || z.quelle === this.quelle) && z.urteil === u).length;
  }

  zaehleQuelle(q: Quelle): number {
    return this.zeilen.filter(z => z.quelle === q && z.urteil === null).length;
  }

  waehle(z: BildZeile, u: 'ja' | 'nein'): void {
    const vorher = z.urteil;
    z.urteil = z.urteil === u ? null : u;
    this.speichere(z, vorher);
    if (z.urteil !== null) {
      this.letzte = { zeile: z, vorher };
      if (this.letzteTimer) clearTimeout(this.letzteTimer);
      this.letzteTimer = setTimeout(() => (this.letzte = null), 8000);
    }
  }

  rueckgaengig(): void {
    if (!this.letzte) return;
    const { zeile, vorher } = this.letzte;
    const jetzt = zeile.urteil;
    zeile.urteil = vorher;
    this.letzte = null;
    this.speichere(zeile, jetzt);
  }

  /** Kommentar speichern (beim Verlassen des Feldes) */
  kommentarSpeichern(z: BildZeile): void {
    this.speichere(z, z.urteil);
  }

  private speichere(z: BildZeile, vorher: Urteil): void {
    z.fehler = false;
    if (z.vorschlag) {
      const status = z.urteil === 'ja' ? 'ok' : z.urteil === 'nein' ? 'nein' : 'offen';
      this.kleineisen.setzen(z.vorschlag.id, { status, notiz: z.note }).subscribe({
        next: (v) => { z.vorschlag = v; z.gespeichert = true; },
        error: () => { z.urteil = vorher; z.fehler = true; },
      });
      return;
    }
    const decision: BildEntscheidung | null = z.urteil === 'ja' ? 'keep' : z.urteil === 'nein' ? 'remove' : null;
    this.api.speichern(z.id, {
      decision,
      category: z.category || null,
      note: z.note || null,
    }).subscribe({
      next: () => {
        z.gespeichert = true;
        // „Nein“ wirkt sofort überall (Quizfragen und alle anderen Seiten), auch ohne Neuladen
        this.ae.bildEntferntSetzen(this.schluessel(z), z.urteil === 'nein');
      },
      error: () => { z.urteil = vorher; z.fehler = true; },
    });
  }

  istHerstellerbild(z: BildZeile): boolean {
    return z.quelle === 'kleineisen' && (/nicht geklärt|unklar|intern/i.test(z.lizenz ?? '') || !z.lizenz);
  }

  // ---------- Kleineisen-Vorschläge importieren ----------

  importieren(): void {
    this.importMeldung = '';
    this.importFehler = false;
    let daten: unknown;
    try {
      daten = JSON.parse(this.importText);
    } catch {
      this.importFehler = true;
      this.importMeldung = 'Das ist kein gültiges JSON. Bitte nur die Liste einfügen, die mit [ beginnt und mit ] endet.';
      return;
    }
    const liste = (Array.isArray(daten) ? daten : (daten as { vorschlaege?: unknown })?.vorschlaege) as VorschlagImport[] | undefined;
    if (!Array.isArray(liste) || !liste.length) {
      this.importFehler = true;
      this.importMeldung = 'Keine Einträge gefunden.';
      return;
    }
    const falsch = liste.filter(v => !TEILE.some(t => t.id === v?.teil)).map(v => String(v?.teil));
    if (falsch.length) {
      this.importFehler = true;
      this.importMeldung = `Unbekannte Teil-IDs: ${[...new Set(falsch)].join(', ')}. Erlaubt sind nur die IDs aus der Liste im Auftrag.`;
      return;
    }
    this.importLaeuft = true;
    this.kleineisen.importieren(liste).subscribe({
      next: (r) => {
        this.importLaeuft = false;
        this.importMeldung = `${r.neu} neue Vorschläge übernommen${r.doppelt ? `, ${r.doppelt} waren schon da` : ''}.`;
        this.importText = '';
        this.kleineisen.vorschlaege().subscribe(v => {
          this.zeilen = [...this.vorschlaegeSortiert(v), ...this.zeilen.filter(z => z.quelle !== 'kleineisen')];
          this.quelle = 'kleineisen';
          this.filter = 'offen';
        });
      },
      error: (e) => {
        this.importLaeuft = false;
        this.importFehler = true;
        this.importMeldung = 'Import abgelehnt: ' + (e?.error?.error ?? 'Format prüfen (teil, bildUrl, quelleUrl sind Pflicht).');
      },
    });
  }

  /** Fertiger Rechercheauftrag für Claude – liefert genau das Import-Format */
  get rechercheAuftrag(): string {
    const teile = TEILE.map(t => `${t.id} = ${t.name}`).join('\n');
    return [
      'Suche im Internet Fotos der folgenden Kleineisen der Deutschen Bahn (Oberbau K, Ks, W).',
      'Gib mir für jedes gefundene Bild einen Eintrag. Wichtig:',
      '- bildUrl muss direkt auf die Bilddatei zeigen (endet meist auf .jpg/.png/.webp), nicht auf eine Webseite.',
      '- quelleUrl ist die Seite, auf der das Bild steht.',
      '- art = "genau", wenn der genaue Typ erkennbar ist (Prägung lesbar oder in der Bildbeschreibung genannt), sonst "beispiel".',
      '- lizenz angeben (z. B. "CC BY-SA 4.0"); bei Hersteller- oder Shopbildern "Nutzung nicht geklärt".',
      '- Bevorzugt Wikimedia Commons und Bilder mit freier Lizenz. Nichts erfinden: nur Links, die du wirklich gesehen hast.',
      '',
      'Antworte NUR mit einer JSON-Liste in diesem Format:',
      '[{"teil":"skl14","bildUrl":"https://…/bild.jpg","quelleUrl":"https://…","titel":"Was ist zu sehen","credit":"Urheber","lizenz":"CC BY-SA 4.0","art":"genau"}]',
      '',
      'Erlaubte Werte für "teil":',
      teile,
    ].join('\n');
  }

  async auftragKopieren(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.rechercheAuftrag);
      this.promptKopiert = true;
      setTimeout(() => (this.promptKopiert = false), 2500);
    } catch {
      this.promptKopiert = false;
    }
  }
}
