import { Component, Input } from '@angular/core';

export interface LerntageStand {
  tage: string[];
  serie: number;
  besteSerie: number;
  heute: string;
}

/**
 * Tages-Serie (Tim, 2026-11-24): Kalender der letzten 5 Wochen, Lerntage mit Flamme.
 * Die Woche beginnt am Montag; die letzte Zeile endet mit der aktuellen Woche.
 */
@Component({
  selector: 'app-lern-kalender',
  standalone: true,
  template: `
    @if (stand) {
      <div class="lk">
        <div class="lk-kopf">
          <span class="lk-serie" [class.aus]="!stand.serie">
            <span class="lk-flamme" aria-hidden="true">🔥</span>
            <b>{{ stand.serie }}</b> {{ stand.serie === 1 ? 'Tag' : 'Tage' }} am Stück
          </span>
          @if (stand.besteSerie > stand.serie) { <span class="lk-beste">Rekord: {{ stand.besteSerie }}</span> }
        </div>
        @if (!heuteGelernt) { <p class="lk-hinweis">{{ stand.serie ? 'Heute noch eine Aufgabe, damit die Flamme an bleibt.' : 'Löse heute eine Aufgabe und starte deine Serie.' }}</p> }
        <div class="lk-gitter" role="grid" aria-label="Lerntage der letzten fünf Wochen">
          @for (w of wochentage; track w) { <span class="lk-wt">{{ w }}</span> }
          @for (z of zellen; track z.datum) {
            <span class="lk-tag" [class.an]="z.gelernt" [class.heute]="z.heute" [class.zukunft]="z.zukunft"
                  [attr.title]="z.titel">{{ z.gelernt ? '🔥' : '' }}</span>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    :host { display: block; }
    .lk-kopf { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .lk-serie { font-size: .95rem; }
    .lk-serie b { font-size: 1.2rem; color: #ff9d2e; }
    .lk-serie.aus { opacity: .7; }
    .lk-serie.aus .lk-flamme { filter: grayscale(1); }
    .lk-beste { font-size: .75rem; color: var(--sp-text-muted, #999); }
    .lk-hinweis { margin: 4px 0 0; font-size: .78rem; color: var(--sp-text-muted, #999); }
    .lk-gitter { display: grid; grid-template-columns: repeat(7, 1fr); gap: 3px; margin-top: 8px; }
    .lk-wt { font-size: .62rem; text-align: center; color: var(--sp-text-muted, #999); }
    .lk-tag { aspect-ratio: 1; border-radius: 5px; display: grid; place-items: center; font-size: 11px; line-height: 1;
      background: color-mix(in srgb, var(--sp-text, #ddd) 9%, transparent); }
    .lk-tag.an { background: color-mix(in srgb, #ff9d2e 26%, transparent); animation: lk-an .35s ease-out both; }
    .lk-tag.heute { outline: 2px solid var(--sp-accent, #e2622a); outline-offset: -1px; }
    .lk-tag.zukunft { opacity: .3; }
    @keyframes lk-an { from { transform: scale(.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  `],
})
export class LernKalenderComponent {
  @Input() stand: LerntageStand | null | undefined = null;
  readonly wochentage = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];

  get heuteGelernt(): boolean {
    return !!this.stand && this.stand.tage.includes(this.stand.heute);
  }

  get zellen(): { datum: string; gelernt: boolean; heute: boolean; zukunft: boolean; titel: string }[] {
    const s = this.stand;
    if (!s) return [];
    const menge = new Set(s.tage);
    const heute = new Date(s.heute + 'T00:00:00Z');
    const wt = (heute.getUTCDay() + 6) % 7; // Mo = 0
    const ende = new Date(heute);
    ende.setUTCDate(ende.getUTCDate() + (6 - wt));
    const start = new Date(ende);
    start.setUTCDate(start.getUTCDate() - 34);
    const out = [];
    for (let i = 0; i < 35; i++) {
      const d = new Date(start);
      d.setUTCDate(start.getUTCDate() + i);
      const datum = d.toISOString().slice(0, 10);
      const gelernt = menge.has(datum);
      const [j, m, t] = datum.split('-');
      out.push({
        datum, gelernt, heute: datum === s.heute, zukunft: datum > s.heute,
        titel: `${t}.${m}.${j}${gelernt ? ' – gelernt' : ''}`,
      });
    }
    return out;
  }
}
