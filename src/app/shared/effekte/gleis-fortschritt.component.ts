import { Component, Input } from '@angular/core';

/**
 * Fortschritt als Gleis (Tim, 2026-11-24): jede Frage ist eine Schwelle, eine kleine Lok fährt mit.
 * Beantwortete Schwellen werden grün (richtig) oder rot (falsch). Bei sehr vielen Fragen
 * (> 40) wird das Gleis durchgehend gezeichnet und füllt sich nur noch.
 */
@Component({
  selector: 'app-gleis-fortschritt',
  standalone: true,
  template: `
    <div class="gf" role="progressbar" [attr.aria-valuemin]="1" [attr.aria-valuemax]="gesamt"
         [attr.aria-valuenow]="position + 1" [attr.aria-label]="'Frage ' + (position + 1) + ' von ' + gesamt">
      <div class="gf-gleis" [class.durchgehend]="durchgehend">
        @if (!durchgehend) {
          @for (s of schwellen; track $index) {
            <span class="gf-schwelle" [class.richtig]="s === true" [class.falsch]="s === false"
                  [class.hier]="$index === position"></span>
          }
        } @else {
          <span class="gf-fuellung" [style.width.%]="anteil * 100"></span>
        }
        <span class="gf-schiene oben"></span>
        <span class="gf-schiene unten"></span>
        <span class="gf-lok" [style.left]="lokLinks">
          <svg viewBox="0 0 44 26" aria-hidden="true">
            <rect x="2" y="9" width="30" height="10" rx="2" class="koerper" />
            <rect x="22" y="2" width="14" height="17" rx="2" class="kabine" />
            <rect x="25" y="5" width="8" height="6" rx="1" class="fenster" />
            <rect x="36" y="12" width="6" height="7" rx="1.5" class="koerper" />
            <rect x="6" y="5" width="4" height="5" rx="1" class="kabine" />
            <circle cx="41" cy="14" r="1.6" class="licht" />
            <circle cx="9" cy="21" r="3.6" class="rad" />
            <circle cx="20" cy="21" r="3.6" class="rad" />
            <circle cx="33" cy="21" r="3.6" class="rad" />
          </svg>
        </span>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; margin: 2px 0 10px; }
    .gf { padding: 16px 14px 2px; }
    .gf-gleis { position: relative; height: 18px; display: flex; align-items: stretch; justify-content: space-between; padding: 0 2px; }
    .gf-gleis.durchgehend {
      background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--sp-text, #ddd) 28%, transparent) 0 5px, transparent 5px 10px);
      border-radius: 2px;
    }
    .gf-schwelle {
      flex: 0 0 auto; width: 5px; border-radius: 1.5px;
      background: color-mix(in srgb, var(--sp-text, #ddd) 28%, transparent);
      transition: background-color .3s ease, transform .3s ease;
    }
    .gf-schwelle.richtig { background: var(--sp-success, #3fae5a); }
    .gf-schwelle.falsch { background: var(--sp-danger, #d9534f); }
    .gf-schwelle.hier { transform: scaleY(1.25); background: var(--sp-accent, #e2622a); }
    .gf-fuellung { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 2px;
      background: color-mix(in srgb, var(--sp-accent, #e2622a) 55%, transparent); transition: width .45s ease; }
    .gf-schiene { position: absolute; left: -4px; right: -4px; height: 3px; border-radius: 2px;
      background: linear-gradient(180deg, #c9ced4, #7d858e); box-shadow: 0 1px 1px rgba(0,0,0,.35); pointer-events: none; }
    .gf-schiene.oben { top: 4px; }
    .gf-schiene.unten { bottom: 4px; }
    .gf-lok { position: absolute; bottom: 8px; width: 40px; transform: translateX(-50%);
      transition: left .45s cubic-bezier(.4,.1,.3,1); pointer-events: none; }
    .gf-lok svg { display: block; width: 40px; height: 24px; animation: gf-wippen .9s ease-in-out infinite; }
    .koerper { fill: #f5c400; stroke: #3a3000; stroke-width: .8; }
    .kabine { fill: #e0a800; stroke: #3a3000; stroke-width: .8; }
    .fenster { fill: #bfe3ff; }
    .licht { fill: #fff6c2; }
    .rad { fill: #2c2f33; stroke: #9aa1a8; stroke-width: 1; }
    @keyframes gf-wippen { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1px); } }
  `],
})
export class GleisFortschrittComponent {
  @Input() gesamt = 0;
  /** aktuelle Frage, 0-basiert */
  @Input() position = 0;
  /** je Frage: true = richtig, false = falsch, null = offen */
  @Input() ergebnisse: (boolean | null | undefined)[] = [];

  get durchgehend(): boolean {
    return this.gesamt > 40;
  }

  get schwellen(): (boolean | null | undefined)[] {
    return Array.from({ length: this.gesamt }, (_, i) => this.ergebnisse[i]);
  }

  get anteil(): number {
    return this.gesamt ? Math.min(1, (this.position + 1) / this.gesamt) : 0;
  }

  /** genau über der aktuellen Schwelle (Schwellen sind mit space-between verteilt) */
  get lokLinks(): string {
    if (this.durchgehend || this.gesamt <= 1) return `${this.anteil * 100}%`;
    const t = Math.min(this.position, this.gesamt - 1) / (this.gesamt - 1);
    return `calc(4.5px + (100% - 9px) * ${t.toFixed(4)})`;
  }
}
