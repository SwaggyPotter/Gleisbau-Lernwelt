import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, catchError, firstValueFrom, interval, of, switchMap } from 'rxjs';
import { ProfilSyncService } from '../../../../../core/auth/services/profil-sync.service';
import { fensterPausieren, konfetti } from '../../../../../core/profil/belohnung';
import { ThemenquizQuestion } from '../../../../themenquiz/models/themenquiz.models';
import { DuellApiService, DuellStand, FRAGEN_JE_DUELL, mischen } from '../../services/duell-api.service';

type Phase = 'laden' | 'bereit' | 'frage' | 'warten' | 'ergebnis' | 'fehler';

const MODUL_KEY = 'zusatz:quizduell';

/**
 * Ein Duell spielen (Tim, 2026-11-24): 10 Fragen mit je 20 Sekunden, darüber zwei Gleise (du und dein Gegner).
 * Der Server prüft jede Antwort. Ist man fertig, wartet die Seite live auf den Gegner und zeigt dann den Sieger.
 * Man kann jederzeit gehen und später weiterspielen – das Duell steht in der Lobby unter „Deine Duelle“.
 */
@Component({
  selector: 'app-duell-spiel',
  standalone: false,
  templateUrl: './spiel.page.html',
  styleUrls: ['./spiel.page.scss'],
})
export class SpielPage {
  phase: Phase = 'laden';
  fehlerText = '';
  id = '';
  stand: DuellStand | null = null;
  fragen: (ThemenquizQuestion | null)[] = [];
  readonly gesamt = FRAGEN_JE_DUELL;

  nr = 0;
  reihenfolge: number[] = [];
  gewaehlt: number | null = null;
  richtigIndex: number | null = null;
  gesperrt = false;
  restAnteil = 1;
  restSek = 20;

  private startZeit = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private weiterTimer: ReturnType<typeof setTimeout> | null = null;
  private abo: Subscription | null = null;
  private gefeiert = false;

  constructor(
    private readonly api: DuellApiService,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {}

  ionViewDidEnter(): void {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.phase = 'laden';
    this.gefeiert = false;
    this.laden();
    this.abo?.unsubscribe();
    this.abo = interval(2500)
      .pipe(switchMap(() => (this.phase === 'ergebnis' || this.phase === 'laden' ? of(null) : this.api.stand(this.id).pipe(catchError(() => of(null))))))
      .subscribe(s => s && this.standUebernehmen(s));
  }

  ionViewWillLeave(): void {
    this.abo?.unsubscribe();
    this.abo = null;
    this.timerStopp();
    if (this.weiterTimer) clearTimeout(this.weiterTimer);
    // eine laufende Frage bleibt offen und startet beim Wiederkommen neu
    if (this.phase === 'frage' && !this.gesperrt) this.phase = 'bereit';
    fensterPausieren(false);
  }

  private async laden(): Promise<void> {
    fensterPausieren(false);
    try {
      const s = await firstValueFrom(this.api.stand(this.id));
      this.fragen = await firstValueFrom(this.api.fragenLaden(s.fragen.map(f => f.q)));
      this.stand = s;
      this.nr = s.meineAntworten.length;
      if (s.status === 'fertig') this.zeigeErgebnis();
      else if (this.nr >= this.gesamt) this.phase = 'warten';
      else this.phase = 'bereit';
    } catch (e: any) {
      this.fehlerText = e?.error?.error ?? 'Das Duell konnte nicht geladen werden.';
      this.phase = 'fehler';
    }
  }

  private standUebernehmen(s: DuellStand): void {
    // eigene Antworten nicht überschreiben, solange eine Antwort unterwegs ist
    if (this.gesperrt && s.meineAntworten.length < (this.stand?.meineAntworten.length ?? 0)) return;
    this.stand = s;
    if (s.status === 'fertig' && this.phase === 'warten') this.zeigeErgebnis();
  }

  private zeigeErgebnis(): void {
    this.phase = 'ergebnis';
    if (!this.gefeiert && this.stand?.ergebnis === 'sieg') {
      this.gefeiert = true;
      setTimeout(() => konfetti(90), 250);
    }
  }

  // ---------- Spielen ----------

  get frage(): ThemenquizQuestion | null {
    return this.fragen[this.nr] ?? null;
  }

  starten(): void {
    if (this.nr >= this.gesamt) return;
    this.naechsteFrage();
  }

  private naechsteFrage(): void {
    const f = this.frage;
    this.gewaehlt = null;
    this.richtigIndex = null;
    this.gesperrt = false;
    this.reihenfolge = mischen((f?.choices ?? []).map((_, i) => i));
    this.phase = 'frage';
    fensterPausieren(true);
    this.timerStart();
    if (!f) this.antworten(null); // Frage gibt es nicht mehr – zählt für beide gleich (keiner kann sie beantworten)
  }

  private timerStart(): void {
    this.timerStopp();
    const limit = this.stand?.zeitJeFrageMs ?? 20000;
    this.startZeit = Date.now();
    this.restAnteil = 1;
    this.restSek = Math.round(limit / 1000);
    this.timer = setInterval(() => {
      const vergangen = Date.now() - this.startZeit;
      this.restAnteil = Math.max(0, 1 - vergangen / limit);
      this.restSek = Math.max(0, Math.ceil((limit - vergangen) / 1000));
      if (vergangen >= limit) this.antworten(null);
    }, 100);
  }

  private timerStopp(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  antworten(index: number | null): void {
    if (this.gesperrt || this.phase !== 'frage') return;
    this.gesperrt = true;
    this.timerStopp();
    const zeitMs = Math.min(Date.now() - this.startZeit, this.stand?.zeitJeFrageMs ?? 20000);
    this.gewaehlt = index;
    const nr = this.nr;
    const frage = this.frage;
    this.api.antworten(this.id, nr, index, zeitMs).subscribe({
      next: res => {
        this.richtigIndex = res.k;
        ProfilSyncService.lokalZaehlen(MODUL_KEY, res.richtig, frage ? { id: frage.id, text: frage.question } : undefined);
        if (this.stand) {
          this.stand.meineAntworten = [...this.stand.meineAntworten, { nr, gewaehlt: index, richtig: res.richtig, zeitMs }];
          this.stand.ich = { ...this.stand.ich, beantwortet: nr + 1, richtig: this.stand.ich.richtig + (res.richtig ? 1 : 0) };
        }
        if (res.neueErrungenschaften?.length) {
          window.dispatchEvent(new CustomEvent('glw-errungenschaft-freigeschaltet', { detail: res.neueErrungenschaften }));
        }
        this.weiterTimer = setTimeout(() => this.weiter(res.beendet), res.richtig ? 1000 : 1700);
      },
      error: () => {
        // z. B. auf einem anderen Gerät weitergespielt – Stand neu holen
        this.gesperrt = false;
        this.laden();
      },
    });
  }

  private async weiter(beendet: boolean): Promise<void> {
    this.nr++;
    if (this.nr < this.gesamt) {
      this.naechsteFrage();
      return;
    }
    this.phase = 'warten';
    fensterPausieren(false);
    const s = await firstValueFrom(this.api.stand(this.id).pipe(catchError(() => of(null))));
    if (s) {
      this.stand = s;
      if (s.status === 'fertig' || beendet) this.zeigeErgebnis();
    }
  }

  klasse(i: number): string {
    if (this.richtigIndex === null) return this.gewaehlt === i ? 'gewaehlt' : '';
    if (i === this.richtigIndex) return 'correct';
    if (i === this.gewaehlt) return 'wrong';
    return '';
  }

  // ---------- Anzeige ----------

  get meineErgebnisse(): (boolean | null)[] {
    return this.stand?.meineAntworten.map(a => a.richtig) ?? [];
  }

  get gegnerErgebnisse(): (boolean | null)[] {
    return this.stand?.gegnerAntworten.map(a => a.richtig) ?? [];
  }

  get gegnerPosition(): number {
    return Math.min(this.gesamt - 1, this.stand?.gegnerAntworten.length ?? 0);
  }

  get meinePosition(): number {
    return Math.min(this.gesamt - 1, this.nr);
  }

  get gegnerName(): string {
    return this.stand?.gegner?.name ?? 'noch offen';
  }

  sekunden(ms: number | null | undefined): string {
    return ((ms ?? 0) / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' s';
  }

  initialen(name: string | undefined | null): string {
    return (name ?? '?').replace(/\(Gast\)/i, '').trim().split(/\s+/).map(t => t[0] ?? '').join('').slice(0, 2).toUpperCase() || '?';
  }

  antwortText(nr: number, index: number | null | undefined): string {
    const f = this.fragen[nr];
    if (!f || index === null || index === undefined) return '–';
    return f.choices[index] ?? '–';
  }

  gegnerAntwort(nr: number) {
    return this.stand?.gegnerAntworten.find(a => a.nr === nr) ?? null;
  }

  get titel(): string {
    switch (this.stand?.ergebnis) {
      case 'sieg': return 'Gewonnen!';
      case 'niederlage': return 'Diesmal verloren';
      default: return 'Unentschieden';
    }
  }

  get untertitel(): string {
    const s = this.stand;
    if (!s?.gegner) return '';
    if (s.ich.richtig === s.gegner.richtig && s.ergebnis !== 'unentschieden') {
      return s.ergebnis === 'sieg' ? 'Gleich viele richtig – du warst schneller.' : 'Gleich viele richtig – dein Gegner war schneller.';
    }
    return s.ergebnis === 'sieg' ? 'Stark gespielt!' : s.ergebnis === 'niederlage' ? 'Revanche?' : 'Gleich viele richtig und gleich schnell.';
  }

  async revanche(): Promise<void> {
    if (!this.stand) return;
    try {
      await this.api.suchen({ id: this.stand.kategorie, titel: this.stand.kategorieTitel, anzahl: 0 });
    } catch {
      // z. B. schon 3 offene Duelle – die Lobby zeigt den Grund
    }
    this.router.navigate(['/zusatz/quizduell']);
  }
}
