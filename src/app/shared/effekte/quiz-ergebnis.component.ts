import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges } from '@angular/core';
import { konfetti, wenigBewegung } from '../../core/profil/belohnung';

/**
 * Quiz-Ende (Tim, 2026-11-24): Punkte zählen hoch, bis zu drei Sterne ploppen nacheinander auf,
 * bei 100 % fällt Konfetti aus Schotter und Schwellen. Zusätzliche Knöpfe per <ng-content>.
 */
@Component({
  selector: 'app-quiz-ergebnis',
  standalone: true,
  template: `
    <div class="qe" [class.perfekt]="prozent === 100">
      <div class="qe-sterne" [attr.aria-label]="sterne + ' von 3 Sternen'">
        @for (i of [0, 1, 2]; track i) {
          <span class="qe-stern" [class.an]="i < sterne && sichtbar > i" [style.animation-delay.ms]="i * 220">★</span>
        }
      </div>
      <p class="qe-zahl"><b>{{ angezeigt }}</b> / {{ gesamt }} richtig</p>
      <p class="qe-prozent">{{ prozent }} %</p>
      <p class="qe-text">{{ spruch }}</p>
      <div class="qe-knoepfe">
        @if (nochmalText) {
          <button type="button" class="qe-nochmal" (click)="nochmal.emit()">{{ nochmalText }}</button>
        }
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .qe { text-align: center; padding: 10px 6px 4px; }
    .qe-sterne { display: flex; justify-content: center; gap: 10px; margin-bottom: 6px; }
    .qe-stern { font-size: 42px; line-height: 1; color: color-mix(in srgb, var(--sp-text, #ddd) 22%, transparent); }
    .qe-stern.an { color: #ffc93a; text-shadow: 0 0 10px rgba(255, 190, 0, .55); animation: qe-plopp .45s cubic-bezier(.2,1.6,.4,1) both; }
    .qe-stern:nth-child(2) { font-size: 52px; transform: translateY(-6px); }
    .qe-stern:nth-child(2).an { animation-name: qe-plopp-mitte; }
    @keyframes qe-plopp { 0% { transform: scale(0) rotate(-40deg); } 100% { transform: scale(1) rotate(0); } }
    @keyframes qe-plopp-mitte { 0% { transform: translateY(-6px) scale(0) rotate(-40deg); } 100% { transform: translateY(-6px) scale(1) rotate(0); } }
    .qe-zahl { margin: 4px 0 0; font-size: 1.1rem; color: var(--sp-text, inherit); }
    .qe-zahl b { font-size: 2rem; font-variant-numeric: tabular-nums; }
    .qe-prozent { margin: 0; font-weight: 800; color: var(--sp-accent, #e2622a); font-variant-numeric: tabular-nums; }
    .qe-text { margin: 6px 0 12px; color: var(--sp-text-muted, #999); }
    .perfekt .qe-prozent { color: #ffc93a; }
    .qe-knoepfe { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
    .qe-nochmal { min-height: 40px; padding: 0 18px; border: 0; border-radius: 10px; font: inherit; font-weight: 700;
      background: var(--sp-accent, #e2622a); color: #fff; cursor: pointer; transition: transform .12s ease; }
    .qe-nochmal:active { transform: scale(.96); }
  `],
})
export class QuizErgebnisComponent implements OnChanges, OnDestroy {
  @Input() richtig = 0;
  @Input() gesamt = 0;
  /** Text für den Haupt-Knopf; leer = kein Knopf (dann eigene Knöpfe per ng-content) */
  @Input() nochmalText = 'Nochmal versuchen';
  @Output() nochmal = new EventEmitter<void>();

  angezeigt = 0;
  sichtbar = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private sternTimer: ReturnType<typeof setTimeout>[] = [];

  get prozent(): number {
    return this.gesamt ? Math.round((this.richtig / this.gesamt) * 100) : 0;
  }

  get sterne(): number {
    const p = this.prozent;
    return p >= 90 ? 3 : p >= 70 ? 2 : p >= 40 ? 1 : 0;
  }

  get spruch(): string {
    const p = this.prozent;
    if (p === 100) return 'Alles richtig – Gleis frei für die nächste Runde!';
    if (p >= 90) return 'Fast perfekt! Nur noch ein kleines Stück.';
    if (p >= 70) return 'Gut gemacht! Die Fehler nochmal anschauen lohnt sich.';
    if (p >= 40) return 'Solide Grundlage – mit einer zweiten Runde sitzt es besser.';
    return 'Nicht aufgeben – Wiederholung ist der beste Lehrer.';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['richtig'] || changes['gesamt']) this.abspielen();
  }

  ngOnDestroy(): void {
    this.stoppen();
  }

  private stoppen(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.sternTimer.forEach(t => clearTimeout(t));
    this.sternTimer = [];
  }

  private abspielen(): void {
    this.stoppen();
    const ziel = this.richtig;
    if (wenigBewegung() || ziel <= 0) {
      this.angezeigt = ziel;
      this.sichtbar = 3;
      if (this.prozent === 100 && ziel > 0) konfetti();
      return;
    }
    this.angezeigt = 0;
    this.sichtbar = 0;
    const dauer = 600;
    const start = performance.now();
    this.timer = setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / dauer);
      this.angezeigt = Math.round(ziel * (1 - Math.pow(1 - t, 3)));
      if (t >= 1) {
        if (this.timer) clearInterval(this.timer);
        this.timer = null;
        this.sichtbar = 3;
        if (this.prozent === 100) this.sternTimer.push(setTimeout(() => konfetti(), 500));
      }
    }, 30);
  }
}
