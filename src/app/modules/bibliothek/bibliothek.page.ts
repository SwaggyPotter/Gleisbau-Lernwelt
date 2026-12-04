import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { BibliothekService, BibDaten } from './bibliothek.service';
import { BibArt, BibEintrag, BibStatus, BibTreffer } from './bibliothek-suche';

export const ART_LABEL: Record<BibArt, string> = {
  glossar: 'Glossar', quiz: 'Quiz-Wissen', formel: 'Formeln', kleineisen: 'Kleineisen', recherche: 'Recherche', app: 'Apps',
};
const ART_ICON: Record<BibArt, string> = {
  glossar: 'book-outline', quiz: 'help-circle-outline', formel: 'calculator-outline', kleineisen: 'construct-outline',
  recherche: 'search-outline', app: 'apps-outline',
};
const STATUS_LABEL: Record<BibStatus, string> = { geprueft: '✓ Geprüft', belegt: 'Mit Quelle', ungeprueft: '⚠ Ungeprüft' };

interface Regal { name: string; art: BibArt; anzahl: number }

@Component({
  selector: 'app-bibliothek',
  templateUrl: './bibliothek.page.html',
  styleUrls: ['./bibliothek.page.scss'],
  standalone: false,
})
export class BibliothekPage implements OnInit, OnDestroy {
  readonly artLabel: Record<string, string> = ART_LABEL;
  readonly artIcon: Record<string, string> = ART_ICON;
  readonly statusLabel: Record<string, string> = STATUS_LABEL;
  readonly arten: BibArt[] = ['glossar', 'quiz', 'formel', 'kleineisen', 'recherche', 'app'];
  readonly beispiele = ['Spurweite', 'Schotterbett', 'Überhöhung', 'Rippenplatte', 'Pfeilhöhe', 'Schienenstoß', 'Ril 820', 'Schwelle B70'];

  daten?: BibDaten;
  ladeFehler = false;
  anfrage = '';
  art: BibArt | 'alle' = 'alle';
  nurGeprueft = false;
  treffer: BibTreffer[] = [];
  /** Treffer je Art (für die Zahlen an den Chips) */
  zahlen: Partial<Record<BibArt | 'alle', number>> = {};
  sichtbar = 30;
  offen = new Set<string>();
  regale: Regal[] = [];
  regalOffen: string | null = null;
  regalEintraege: BibEintrag[] = [];
  private sub?: Subscription;
  private tippTimer?: ReturnType<typeof setTimeout>;

  constructor(private readonly service: BibliothekService, private readonly route: ActivatedRoute, private readonly router: Router) {}

  async ngOnInit(): Promise<void> {
    this.sub = this.route.queryParamMap.subscribe(p => {
      const q = p.get('q') ?? '';
      if (q !== this.anfrage) { this.anfrage = q; this.suchen(); }
    });
    try {
      this.daten = await this.service.daten();
      this.regaleBauen();
      this.suchen();
    } catch {
      this.ladeFehler = true;
    }
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
    clearTimeout(this.tippTimer);
  }

  get anzahl(): Record<BibStatus | 'gesamt', number> {
    const e = this.daten?.eintraege ?? [];
    return {
      gesamt: e.length,
      geprueft: e.filter(x => x.status === 'geprueft').length,
      belegt: e.filter(x => x.status === 'belegt').length,
      ungeprueft: e.filter(x => x.status === 'ungeprueft').length,
    };
  }

  eingabe(wert: string | null | undefined): void {
    this.anfrage = wert ?? '';
    clearTimeout(this.tippTimer);
    this.tippTimer = setTimeout(() => { this.suchen(); this.urlSetzen(); }, 180);
  }

  absenden(): void {
    clearTimeout(this.tippTimer);
    this.suchen();
    this.urlSetzen();
  }

  beispiel(b: string): void {
    this.anfrage = b;
    this.absenden();
  }

  leeren(): void {
    this.anfrage = '';
    this.absenden();
  }

  waehleArt(a: BibArt | 'alle'): void {
    this.art = a;
    this.suchen();
  }

  umschaltenGeprueft(): void {
    this.nurGeprueft = !this.nurGeprueft;
    this.suchen();
    if (this.regalOffen) this.regalOeffnen(this.regalOffen, true);
  }

  private urlSetzen(): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: { q: this.anfrage.trim() || null }, replaceUrl: true });
  }

  private suchen(): void {
    this.sichtbar = 30;
    this.offen.clear();
    if (!this.daten || !this.anfrage.trim()) { this.treffer = []; this.zahlen = {}; return; }
    const alle = this.daten.index.suchen(this.anfrage, e => !this.nurGeprueft || e.status !== 'ungeprueft', 400);
    this.zahlen = { alle: alle.length };
    for (const t of alle) this.zahlen[t.e.art] = (this.zahlen[t.e.art] ?? 0) + 1;
    this.treffer = this.art === 'alle' ? alle : alle.filter(t => t.e.art === this.art);
  }

  private regaleBauen(): void {
    const m = new Map<string, Regal>();
    for (const e of this.daten?.eintraege ?? []) {
      if (e.art === 'app' || !e.thema) continue;
      const r = m.get(e.thema) ?? { name: e.thema, art: e.art, anzahl: 0 };
      r.anzahl++;
      m.set(e.thema, r);
    }
    const reihenfolge: BibArt[] = ['glossar', 'quiz', 'formel', 'kleineisen', 'recherche'];
    this.regale = [...m.values()].sort((a, b) => reihenfolge.indexOf(a.art) - reihenfolge.indexOf(b.art) || a.name.localeCompare(b.name, 'de'));
  }

  regaleVon(a: BibArt): Regal[] {
    return this.regale.filter(r => r.art === a);
  }

  regalIn(a: BibArt): boolean {
    return !!this.regalOffen && this.regaleVon(a).some(r => r.name === this.regalOffen);
  }

  regalOeffnen(name: string, behalten = false): void {
    if (this.regalOffen === name && !behalten) { this.regalOffen = null; return; }
    this.regalOffen = name;
    this.offen.clear();
    this.regalEintraege = (this.daten?.eintraege ?? [])
      .filter(e => e.thema === name && (!this.nurGeprueft || e.status !== 'ungeprueft'));
  }

  umschalten(id: string): void {
    if (this.offen.has(id)) this.offen.delete(id); else this.offen.add(id);
  }

  mehr(): void {
    this.sichtbar += 30;
  }

  sicher(url?: string): string | null {
    return url && /^https?:\/\//.test(url) ? url : null;
  }

  trackId(_: number, t: BibTreffer | BibEintrag): string {
    return 'e' in t ? t.e.id : t.id;
  }
}
