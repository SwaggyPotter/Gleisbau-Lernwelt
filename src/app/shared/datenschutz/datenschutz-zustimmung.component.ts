import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../core/api-config';
import { DatenschutzTextComponent } from './datenschutz-text.component';
import { DATENSCHUTZ_VERSION, datenschutzMerken } from './datenschutz';

/**
 * Einmaliges Zustimmungsfenster für Nutzer, die schon angemeldet sind, aber den aktuellen Datenschutzhinweisen
 * noch nicht zugestimmt haben (z. B. weil sie sich vor dem 23.11.2026 angemeldet haben).
 * Mit Konto wird die Zustimmung zusätzlich am Konto gespeichert. Ablehnen meldet vom Gerät ab.
 */
@Component({
  selector: 'app-datenschutz-zustimmung',
  standalone: true,
  imports: [FormsModule, DatenschutzTextComponent],
  template: `
    <div class="dz-overlay">
      <div class="dz-fenster" role="dialog" aria-modal="true" aria-labelledby="dz-titel">
        <div class="dz-kopf">
          <h2 id="dz-titel">Neue Datenschutzhinweise</h2>
          <p>Bitte lies einmal, welche Daten die Lernwelt verarbeitet, und stimme zu. Danach geht es normal weiter.</p>
        </div>
        <div class="dz-inhalt"><app-datenschutz-text></app-datenschutz-text></div>
        <div class="dz-fuss">
          <label class="dz-haken">
            <input type="checkbox" [(ngModel)]="haken" name="dzHaken" />
            <span>Ich habe die Datenschutzhinweise gelesen und stimme der beschriebenen Verarbeitung meiner Daten zu.</span>
          </label>
          <div class="dz-knoepfe">
            <button type="button" class="dz-ja" [disabled]="!haken" (click)="zustimmen()">Zustimmen und weiter</button>
            <button type="button" class="dz-nein" (click)="ablehnen()">Ablehnen und abmelden</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dz-overlay { position: fixed; inset: 0; z-index: 100000; display: flex; align-items: center; justify-content: center;
      padding: 16px; background: rgba(0, 0, 0, .7); }
    .dz-fenster { display: flex; flex-direction: column; width: 100%; max-width: 720px; max-height: calc(100vh - 32px);
      background: var(--sp-surface, #171e22); color: var(--sp-text, #e9edee); border: 1px solid var(--sp-border, #2e3a41);
      border-radius: 10px; box-shadow: 0 20px 60px rgba(0, 0, 0, .6); font-family: var(--font-body, inherit); }
    .dz-kopf { padding: 14px 16px 8px; border-bottom: 1px solid var(--sp-border, #2e3a41); }
    .dz-kopf h2 { margin: 0 0 4px; font-size: 1.15rem; }
    .dz-kopf p { margin: 0; font-size: .9rem; color: var(--sp-text-muted, #c7d0d3); }
    .dz-inhalt { overflow-y: auto; padding: 4px 16px 12px; }
    .dz-fuss { padding: 12px 16px; border-top: 1px solid var(--sp-border, #2e3a41); }
    .dz-haken { display: flex; gap: 10px; align-items: flex-start; font-size: .9rem; line-height: 1.45; cursor: pointer; }
    .dz-haken input { flex: 0 0 auto; width: 20px; height: 20px; margin: 1px 0 0; accent-color: var(--sp-accent, #e2622a); }
    .dz-knoepfe { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .dz-knoepfe button { flex: 1 1 200px; min-height: 44px; border-radius: 6px; font: inherit; font-weight: 700; cursor: pointer; }
    .dz-ja { border: 0; background: var(--sp-accent, #e2622a); color: #fff; }
    .dz-ja:disabled { opacity: .45; cursor: default; }
    .dz-nein { border: 1px solid var(--sp-border, #4a5a63); background: transparent; color: var(--sp-text, #e9edee); }
  `],
})
export class DatenschutzZustimmungComponent {
  @Output() zugestimmt = new EventEmitter<void>();
  haken = false;

  constructor(private readonly http: HttpClient) {}

  zustimmen(): void {
    if (!this.haken) return;
    datenschutzMerken();
    // Mit Konto zusätzlich am Konto vermerken (ohne Konto antwortet der Server 401 – egal)
    this.http.post(`${API_BASE_URL}/auth/datenschutz`, { version: DATENSCHUTZ_VERSION }).subscribe({ error: () => undefined });
    this.zugestimmt.emit();
  }

  ablehnen(): void {
    try {
      localStorage.removeItem('glw-site-auth');
      localStorage.removeItem('glw-auth-token');
    } catch {
      // nichts gespeichert
    }
    document.cookie = 'glw_gate=; Path=/; Max-Age=0; Secure; SameSite=Lax';
    document.cookie = 'glw_gast=; Path=/; Max-Age=0; Secure; SameSite=Lax';
    location.reload();
  }
}
