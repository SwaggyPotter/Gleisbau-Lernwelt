import {
  AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, Input, NgZone,
  OnChanges, OnDestroy, Output, QueryList, ViewChildren,
} from '@angular/core';

/** Höhe einer Zeile im Drehrad (px). Muss zu --zeile im Stil passen. */
const ZEILE = 36;

interface Spalte {
  name: string;
  ziffern: number[];
}

/**
 * Drehrad wie beim iPhone (2026-11-27): Meter, Dezimeter, Zentimeter, Millimeter
 * werden einzeln hoch- und runtergedreht. Auf dem Handy erscheint so keine Tastatur,
 * Latte und Zielfernrohr bleiben beim Ablesen sichtbar.
 *
 * Bedienung: wischen (rastet ein), Mausrad, Antippen einer Ziffer, Pfeiltasten, Zifferntasten.
 */
@Component({
  selector: 'app-mess-rad',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rad" [class.kompakt]="kompakt" role="group" [attr.aria-label]="beschriftung">
      <ng-container *ngFor="let s of spalten; let i = index">
        <div class="spalte">
          <div class="walze" #walze tabindex="0" role="spinbutton"
               [attr.aria-label]="s.name" [attr.aria-valuenow]="stellen[i]"
               aria-valuemin="0" [attr.aria-valuemax]="s.ziffern.length - 1"
               (keydown)="taste($event, i)">
            <div class="abstand"></div>
            <div class="ziffer" *ngFor="let z of s.ziffern" [class.aktiv]="z === stellen[i]" (click)="setzeStelle(i, z, true)">{{ z }}</div>
            <div class="abstand"></div>
          </div>
          <span class="einheit">{{ s.name }}</span>
        </div>
        <span class="trenner" *ngIf="i === 0">,</span>
      </ng-container>
      <span class="trenner m" *ngIf="!kompakt">m</span>
      <div class="markierung" aria-hidden="true"></div>
    </div>
  `,
  styles: [`
    :host { display: inline-block; --zeile: 36px; }
    .rad {
      position: relative;
      display: flex;
      align-items: flex-start;
      gap: 4px;
      padding: 6px 10px 0;
      background: var(--sp-surface-2, #1c2e3b);
      border: 1px solid var(--sp-border, rgba(111,168,220,.22));
      border-radius: 10px;
      user-select: none;
      -webkit-user-select: none;
    }
    .spalte { display: flex; flex-direction: column; align-items: center; }
    .walze {
      position: relative;
      z-index: 1;
      width: 40px;
      height: calc(var(--zeile) * 3);
      overflow-y: scroll;
      scroll-snap-type: y mandatory;
      overscroll-behavior: contain;
      scrollbar-width: none;
      outline: none;
      border-radius: 6px;
      -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,.25) 0, #000 36%, #000 64%, rgba(0,0,0,.25) 100%);
      mask-image: linear-gradient(to bottom, rgba(0,0,0,.25) 0, #000 36%, #000 64%, rgba(0,0,0,.25) 100%);
      touch-action: pan-y;
      cursor: ns-resize;
    }
    .abstand { height: var(--zeile); }
    .walze::-webkit-scrollbar { display: none; }
    .walze:focus-visible { box-shadow: 0 0 0 2px var(--sp-accent, #ff8a3d); }
    .ziffer {
      height: var(--zeile);
      line-height: var(--zeile);
      text-align: center;
      scroll-snap-align: center;
      font-family: var(--font-mono, monospace);
      font-size: 22px;
      font-weight: 700;
      color: var(--sp-text-muted, #8ca3af);
      cursor: pointer;
    }
    .ziffer.aktiv { color: var(--sp-text, #eaf2f5); }
    .einheit {
      font-family: var(--font-mono, monospace);
      font-size: 10px;
      letter-spacing: .06em;
      color: var(--sp-text-muted, #8ca3af);
      padding: 2px 0 5px;
    }
    .trenner {
      margin-top: var(--zeile);
      height: var(--zeile);
      line-height: var(--zeile);
      font-family: var(--font-mono, monospace);
      font-size: 22px;
      font-weight: 700;
      color: var(--sp-text, #eaf2f5);
    }
    .trenner.m { font-size: 16px; color: var(--sp-text-muted, #8ca3af); margin-left: 2px; }
    .kompakt { gap: 2px; padding: 6px 6px 0; }
    .kompakt .walze { width: 27px; }
    .kompakt .ziffer, .kompakt .trenner { font-size: 18px; }
    .kompakt .markierung { left: 4px; right: 4px; }
    .markierung {
      position: absolute;
      left: 6px; right: 6px;
      top: calc(6px + var(--zeile));
      height: var(--zeile);
      border-radius: 6px;
      background: rgba(255, 138, 61, 0.14);
      border: 1px solid rgba(255, 138, 61, 0.55);
      pointer-events: none;
      z-index: 0;
    }
  `],
})
export class MessRadComponent implements AfterViewInit, OnChanges, OnDestroy {
  /** Wert in Metern (0,000 … 2,999). */
  @Input() wert = 0;
  @Output() wertChange = new EventEmitter<number>();
  @Input() beschriftung = 'Ablesewert in Metern';
  /** Schmalere Walzen ohne „m“, damit zwei Räder nebeneinander aufs Handy passen. */
  @Input() kompakt = false;

  @ViewChildren('walze') walzen!: QueryList<ElementRef<HTMLDivElement>>;

  readonly spalten: Spalte[] = [
    { name: 'm', ziffern: [0, 1, 2] },
    { name: 'dm', ziffern: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
    { name: 'cm', ziffern: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
    { name: 'mm', ziffern: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
  ];
  stellen = [0, 0, 0, 0];

  private bereit = false;
  /** Während des Einrollens auf den Startwert keine Scroll-Ereignisse übernehmen. */
  private stumm = false;
  private einrollRunde = 0;
  private timer: ReturnType<typeof setTimeout>[] = [];
  private abmelden: (() => void)[] = [];

  constructor(private readonly zone: NgZone, private readonly cdr: ChangeDetectorRef) {}

  ngOnChanges(): void {
    const mm = Math.max(0, Math.min(2999, Math.round((this.wert || 0) * 1000)));
    const neu = [Math.floor(mm / 1000), Math.floor(mm / 100) % 10, Math.floor(mm / 10) % 10, mm % 10];
    if (neu.join() === this.stellen.join()) return;
    this.stellen = neu;
    if (this.bereit) this.einrollen();
  }

  ngAfterViewInit(): void {
    this.bereit = true;
    this.einrollen();
    // Scroll-Ereignisse außerhalb von Angular, sonst rechnet jede Bewegung die ganze Seite neu.
    this.zone.runOutsideAngular(() => {
      this.walzen.forEach((ref, i) => {
        const el = ref.nativeElement;
        const beimScrollen = () => {
          if (this.stumm) return;
          const idx = this.indexAus(el, i);
          if (idx !== this.stellen[i]) this.zone.run(() => this.setzeStelle(i, idx, false));
          clearTimeout(this.timer[i]);
          // Nachkorrektur, falls der Browser nicht sauber einrastet
          this.timer[i] = setTimeout(() => this.hinrollen(i, true), 160);
        };
        el.addEventListener('scroll', beimScrollen, { passive: true });
        this.abmelden.push(() => el.removeEventListener('scroll', beimScrollen));
      });
    });
  }

  ngOnDestroy(): void {
    this.abmelden.forEach(f => f());
    this.timer.forEach(t => clearTimeout(t));
  }

  setzeStelle(i: number, ziffer: number, rollen: boolean): void {
    const max = this.spalten[i].ziffern.length - 1;
    const z = Math.max(0, Math.min(max, ziffer));
    if (z !== this.stellen[i]) {
      this.stellen = this.stellen.map((v, k) => (k === i ? z : v));
      const [m, dm, cm, mm] = this.stellen;
      this.wert = (m * 1000 + dm * 100 + cm * 10 + mm) / 1000;
      this.wertChange.emit(this.wert);
      this.cdr.markForCheck();
    }
    if (rollen) this.hinrollen(i, true);
  }

  taste(e: KeyboardEvent, i: number): void {
    if (e.key === 'ArrowUp') { e.preventDefault(); this.setzeStelle(i, this.stellen[i] - 1, true); }
    if (e.key === 'ArrowDown') { e.preventDefault(); this.setzeStelle(i, this.stellen[i] + 1, true); }
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); this.setzeStelle(i, Number(e.key), true); }
  }

  private indexAus(el: HTMLElement, i: number): number {
    const max = this.spalten[i].ziffern.length - 1;
    return Math.max(0, Math.min(max, Math.round(el.scrollTop / ZEILE)));
  }

  private hinrollen(i: number, weich: boolean): void {
    const el = this.walzen?.get(i)?.nativeElement;
    if (!el) return;
    const ziel = this.stellen[i] * ZEILE;
    if (Math.abs(el.scrollTop - ziel) < 1) return;
    el.scrollTo({ top: ziel, behavior: weich ? 'smooth' : 'auto' });
  }

  /**
   * Walzen ohne Animation auf die aktuellen Stellen setzen. Direkt nach dem Seitenwechsel ist
   * das Layout oft noch nicht fertig (scrollTo wirkt dann nicht) – deshalb einige Bilder lang
   * wiederholen, bis alle Walzen stimmen.
   */
  private einrollen(): void {
    const runde = ++this.einrollRunde;
    this.stumm = true;
    this.zone.runOutsideAngular(() => {
      let versuche = 0;
      const schritt = () => {
        if (runde !== this.einrollRunde) return;
        this.alleHinrollen(false);
        const ok = this.walzen?.toArray().every((r, i) => Math.abs(r.nativeElement.scrollTop - this.stellen[i] * ZEILE) < 1);
        if ((!ok || versuche < 2) && versuche++ < 60) {
          requestAnimationFrame(schritt);
        } else {
          setTimeout(() => { if (runde === this.einrollRunde) this.stumm = false; }, 50);
        }
      };
      requestAnimationFrame(schritt);
    });
  }

  private alleHinrollen(weich: boolean): void {
    for (let i = 0; i < this.spalten.length; i++) this.hinrollen(i, weich);
  }
}
