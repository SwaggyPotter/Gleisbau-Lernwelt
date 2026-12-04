import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, interval, startWith, switchMap, catchError, of } from 'rxjs';
import { AuthService } from '../../../../../core/auth/services/auth.service';
import {
  DuellApiService,
  DuellKategorie,
  DuellKurz,
  DuellLobby,
  DuellSuchender,
} from '../../services/duell-api.service';

/**
 * Duell-Lobby (Tim, 2026-11-24): Kategorie wählen und Gegner suchen, sehen wer gerade sucht
 * (mit Kategorie) und annehmen, eigene laufende und letzte Duelle samt Bilanz.
 * Aktualisiert sich alle 3 Sekunden, solange die Seite offen ist.
 */
@Component({
  selector: 'app-duell-arena',
  standalone: false,
  templateUrl: './arena.page.html',
  styleUrls: ['./arena.page.scss'],
})
export class ArenaPage {
  readonly user$ = this.auth.currentUser$;
  kategorien: DuellKategorie[] = [];
  gewaehlt: DuellKategorie | null = null;
  lobby: DuellLobby | null = null;
  fehler: string | null = null;
  beschaeftigt = false;
  angenommenHinweis: string | null = null;

  private abo: Subscription | null = null;
  /** offene Duelle, die ich suche – springt in das Spiel, sobald jemand annimmt */
  private meineOffenen = new Set<string>();

  constructor(
    private readonly api: DuellApiService,
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {
    this.api.kategorien().subscribe(k => {
      this.kategorien = k;
      this.gewaehlt = k[0] ?? null;
    });
  }

  ionViewDidEnter(): void {
    this.angenommenHinweis = null;
    this.abo?.unsubscribe();
    this.abo = interval(3000)
      .pipe(
        startWith(0),
        switchMap(() => (this.auth.isLoggedIn ? this.api.lobby().pipe(catchError(() => of(null))) : of(null))),
      )
      .subscribe(l => {
        if (l) this.uebernehmen(l);
      });
  }

  ionViewWillLeave(): void {
    this.abo?.unsubscribe();
    this.abo = null;
  }

  private uebernehmen(l: DuellLobby): void {
    // hat jemand mein gesuchtes Duell angenommen, das ich noch nicht angefangen habe? -> direkt los
    const angenommen = l.meine.find(d => this.meineOffenen.has(d.id) && d.status === 'laeuft' && d.ich.beantwortet === 0);
    this.meineOffenen = new Set(l.meine.filter(d => d.status === 'offen').map(d => d.id));
    this.lobby = l;
    if (angenommen && !this.angenommenHinweis) {
      this.angenommenHinweis = `${angenommen.gegner?.name ?? 'Jemand'} hat dein Duell angenommen – los geht's!`;
      setTimeout(() => this.router.navigate(['/zusatz/quizduell/spiel', angenommen.id]), 1300);
    }
  }

  get offene(): DuellKurz[] {
    return this.lobby?.meine.filter(d => d.status === 'offen') ?? [];
  }

  get laufende(): DuellKurz[] {
    return this.lobby?.meine.filter(d => d.status === 'laeuft') ?? [];
  }

  get fertige(): DuellKurz[] {
    return this.lobby?.meine.filter(d => d.status === 'fertig') ?? [];
  }

  get suchende(): DuellSuchender[] {
    return this.lobby?.suchende ?? [];
  }

  /** Suchende in der gewählten Kategorie zuerst */
  passt(s: DuellSuchender): boolean {
    return !!this.gewaehlt && s.kategorie === this.gewaehlt.id;
  }

  async suchen(): Promise<void> {
    if (!this.gewaehlt || this.beschaeftigt) return;
    // gibt es schon jemanden, der genau diese Kategorie sucht? Dann gleich annehmen statt doppelt zu suchen.
    const passend = this.suchende.find(s => s.kategorie === this.gewaehlt!.id && s.online);
    if (passend) {
      this.annehmen(passend);
      return;
    }
    this.beschaeftigt = true;
    this.fehler = null;
    try {
      const id = await this.api.suchen(this.gewaehlt);
      this.meineOffenen.add(id);
      this.api.lobby().subscribe(l => this.uebernehmen(l));
    } catch (e: any) {
      this.fehler = e?.error?.error ?? 'Duell konnte nicht angelegt werden.';
    } finally {
      this.beschaeftigt = false;
    }
  }

  annehmen(s: DuellSuchender): void {
    if (this.beschaeftigt) return;
    this.beschaeftigt = true;
    this.fehler = null;
    this.api.annehmen(s.id).subscribe({
      next: () => {
        this.beschaeftigt = false;
        this.router.navigate(['/zusatz/quizduell/spiel', s.id]);
      },
      error: e => {
        this.beschaeftigt = false;
        this.fehler = e?.error?.error ?? 'Annehmen hat nicht geklappt.';
        this.api.lobby().subscribe(l => this.uebernehmen(l));
      },
    });
  }

  abbrechen(d: DuellKurz): void {
    this.api.abbrechen(d.id).subscribe(() => this.api.lobby().subscribe(l => this.uebernehmen(l)));
  }

  oeffnen(d: DuellKurz): void {
    this.router.navigate(['/zusatz/quizduell/spiel', d.id]);
  }

  initialen(name: string | undefined | null): string {
    return (name ?? '?').replace(/\(Gast\)/i, '').trim().split(/\s+/).map(t => t[0] ?? '').join('').slice(0, 2).toUpperCase() || '?';
  }

  seit(iso: string): string {
    const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (min < 1) return 'gerade eben';
    if (min < 60) return `seit ${min} Min.`;
    const std = Math.round(min / 60);
    if (std < 24) return `seit ${std} Std.`;
    return `seit ${Math.round(std / 24)} Tag${std >= 36 ? 'en' : ''}`;
  }

  laufStatus(d: DuellKurz): string {
    const n = this.lobby?.fragenJeDuell ?? 10;
    if (d.ich.beantwortet < n) return d.ich.beantwortet === 0 ? 'Du bist dran' : `Weiterspielen (${d.ich.beantwortet}/${n})`;
    return `Warte auf ${d.gegner?.name ?? 'Gegner'} (${d.gegner?.beantwortet ?? 0}/${n})`;
  }

  ergebnisText(d: DuellKurz): string {
    return d.ergebnis === 'sieg' ? 'Sieg' : d.ergebnis === 'niederlage' ? 'Niederlage' : 'Unentschieden';
  }
}
