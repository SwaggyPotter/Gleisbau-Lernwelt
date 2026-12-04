import { Component, ElementRef, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '../../core/api-config';
import { QuestionReportService } from '../../services/question-report.service';

interface Bewertung { hoch: number; runter: number; meine: number }

const CLIENT_KEY = 'glw-client-id';

function geraeteId(): string {
  try {
    let id = localStorage.getItem(CLIENT_KEY);
    if (!id) { id = crypto.randomUUID(); localStorage.setItem(CLIENT_KEY, id); }
    return id;
  } catch {
    return 'ohne-speicher-0000';
  }
}

const GRUENDE = ['Lösung ist falsch', 'Frage ist unklar gestellt', 'Antworten passen nicht', 'Tippfehler', 'Bild passt nicht', 'Sonstiges'];

/**
 * Daumen hoch / Daumen runter unter jeder Quizfrage (Tim, 2026-11-23).
 * Alle sehen die Summen. Daumen runter öffnet ein kleines Meldefenster (überspringbar);
 * mit Grund wird daraus eine normale Meldung (question_reports), die Tim unter „Meldungen“ sieht.
 */
@Component({
  selector: 'app-frage-bewertung',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="fb" role="group" aria-label="Frage bewerten">
      <button type="button" class="fb-knopf hoch" [class.aktiv]="b.meine === 1" [disabled]="busy"
              (click)="stimme(1)" [attr.aria-pressed]="b.meine === 1" title="Gute Frage, alles in Ordnung">
        <span aria-hidden="true">👍</span><span class="fb-zahl">{{ b.hoch }}</span>
        <span class="fb-unsichtbar">Daumen hoch</span>
      </button>
      <button type="button" class="fb-knopf runter" [class.aktiv]="b.meine === -1" [disabled]="busy"
              (click)="stimme(-1)" [attr.aria-pressed]="b.meine === -1" title="Problem mit der Frage">
        <span aria-hidden="true">👎</span><span class="fb-zahl">{{ b.runter }}</span>
        <span class="fb-unsichtbar">Daumen runter</span>
      </button>
      @if (danke) { <span class="fb-danke">{{ danke }}</span> }
    </div>

    <!-- natives <dialog>: liegt im Browser-„Top-Layer“ und damit immer mittig über allem (auch über Kopfleiste/Karten) -->
    <dialog #dialog class="fb-dialog" aria-labelledby="fb-titel" (close)="fensterOffen = false" (click)="klickAufHintergrund($event)">
        <div class="fb-fenster">
          <h3 id="fb-titel">Was stimmt mit der Frage nicht?</h3>
          <p>Freiwillig: Ein kurzer Hinweis hilft, die Frage zu verbessern.</p>
          <div class="fb-gruende">
            @for (g of gruende; track g) {
              <button type="button" [class.gewaehlt]="grund === g" (click)="grund = grund === g ? '' : g">{{ g }}</button>
            }
          </div>
          <textarea [(ngModel)]="kommentar" name="fbKommentar" rows="3" maxlength="2000"
                    placeholder="Optional: Was genau ist falsch oder unklar?"></textarea>
          <div class="fb-aktionen">
            <button type="button" class="fb-senden" [disabled]="!grund && !kommentar.trim()" (click)="melden()">Melden</button>
            <button type="button" class="fb-weiter" (click)="ueberspringen()">Überspringen</button>
          </div>
        </div>
    </dialog>
  `,
  styles: [`
    :host { display: inline-flex; }
    .fb { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; }
    .fb-knopf { display: inline-flex; align-items: center; gap: 5px; min-height: 34px; padding: 3px 10px;
      border-radius: 999px; border: 1px solid var(--sp-border, rgba(127,127,127,.4)); background: transparent;
      color: var(--sp-text, inherit); font: inherit; font-size: 15px; cursor: pointer; }
    .fb-knopf:disabled { opacity: .6; cursor: default; }
    .fb-knopf.hoch.aktiv { border-color: var(--sp-success, #22c55e); background: rgba(34,197,94,.15); }
    .fb-knopf.runter.aktiv { border-color: var(--sp-danger, #ef4444); background: rgba(239,68,68,.15); }
    .fb-zahl { font-size: 13px; font-weight: 700; min-width: 1ch; }
    .fb-unsichtbar { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    .fb-danke { font-size: 12px; color: var(--sp-text-muted, #888); }
    .fb-dialog { width: min(420px, calc(100vw - 32px)); padding: 0; border: 1px solid var(--sp-border, #333); border-radius: 10px;
      background: var(--sp-surface, #1c2328); color: var(--sp-text, #eee); box-shadow: 0 16px 48px rgba(0,0,0,.5); }
    .fb-dialog::backdrop { background: rgba(0,0,0,.55); }
    .fb-fenster { padding: 16px; }
    .fb-fenster h3 { margin: 0 0 4px; font-size: 1.05rem; }
    .fb-fenster p { margin: 0 0 10px; font-size: .88rem; color: var(--sp-text-muted, #aaa); }
    .fb-gruende { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
    .fb-gruende button { padding: 6px 10px; border-radius: 999px; border: 1px solid var(--sp-border, #444);
      background: var(--sp-surface-2, transparent); color: inherit; font: inherit; font-size: .85rem; cursor: pointer; }
    .fb-gruende button.gewaehlt { border-color: var(--sp-accent, #e2622a); background: var(--sp-accent, #e2622a); color: #fff; }
    textarea { width: 100%; box-sizing: border-box; padding: 8px; border-radius: 6px; border: 1px solid var(--sp-border, #444);
      background: var(--sp-surface-2, transparent); color: inherit; font: inherit; font-size: .9rem; resize: vertical; }
    .fb-aktionen { display: flex; gap: 8px; margin-top: 10px; }
    .fb-aktionen button { flex: 1; min-height: 40px; border-radius: 6px; font: inherit; font-weight: 700; cursor: pointer; }
    .fb-senden { border: 0; background: var(--sp-accent, #e2622a); color: #fff; }
    .fb-senden:disabled { opacity: .45; cursor: default; }
    .fb-weiter { border: 1px solid var(--sp-border, #444); background: transparent; color: inherit; }
  `],
})
export class FrageBewertungComponent implements OnChanges {
  /** Thema/Quiz, z. B. topicId des Themenquiz oder "gesamtquiz" */
  @Input() thema = '';
  @Input() frageId = '';
  /** Fragetext – geht bei einer Meldung mit */
  @Input() frageText = '';

  b: Bewertung = { hoch: 0, runter: 0, meine: 0 };
  busy = false;
  danke = '';
  fensterOffen = false;
  grund = '';
  kommentar = '';
  readonly gruende = GRUENDE;
  @ViewChild('dialog') private dialog?: ElementRef<HTMLDialogElement>;

  constructor(private readonly http: HttpClient, private readonly melden_: QuestionReportService) {}

  private get schluessel(): string {
    return `${this.thema || 'quiz'}:${this.frageId}`;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['frageId'] || changes['thema']) {
      this.b = { hoch: 0, runter: 0, meine: 0 };
      this.danke = '';
      this.schliessen();
      if (!this.frageId) return;
      const frage = this.schluessel;
      const url = `${API_BASE_URL}/bewertungen?fragen=${encodeURIComponent(frage)}&clientId=${encodeURIComponent(geraeteId())}`;
      this.http.get<{ bewertungen: Record<string, Bewertung> }>(url).subscribe({
        next: (r) => { if (frage === this.schluessel && r.bewertungen[frage]) this.b = r.bewertungen[frage]; },
        error: () => { /* offline: Zähler bleiben leer */ },
      });
    }
  }

  stimme(wert: 1 | -1): void {
    if (this.busy || !this.frageId) return;
    const neu = this.b.meine === wert ? 0 : wert;   // gleicher Daumen nochmal = zurücknehmen
    const vorher = { ...this.b };
    // sofort anzeigen, Server bestätigt danach die echten Summen
    if (vorher.meine === 1) this.b.hoch--;
    if (vorher.meine === -1) this.b.runter--;
    if (neu === 1) this.b.hoch++;
    if (neu === -1) this.b.runter++;
    this.b.meine = neu;
    this.busy = true;
    const frage = this.schluessel;
    this.http.post<{ bewertung: Bewertung }>(`${API_BASE_URL}/bewertungen`, { frage, wert: neu, clientId: geraeteId() }).subscribe({
      next: (r) => { this.busy = false; if (frage === this.schluessel) this.b = r.bewertung; },
      error: () => { this.busy = false; this.b = vorher; this.danke = 'Konnte nicht gespeichert werden.'; },
    });
    this.danke = neu === 1 ? 'Danke!' : '';
    if (neu === -1) this.oeffnen();
    else this.schliessen();
  }

  melden(): void {
    if (!this.grund && !this.kommentar.trim()) return;
    this.melden_.submitReport({
      questionId: this.frageId,
      topic: this.thema,
      question: this.frageText,
      reason: 'Daumen runter: ' + (this.grund || 'ohne Grund'),
      comment: this.kommentar.trim() || undefined,
    });
    this.schliessen();
    this.danke = 'Danke für den Hinweis!';
  }

  ueberspringen(): void {
    this.schliessen();
  }

  /** Klick auf den abgedunkelten Rand (außerhalb des Fensters) = Überspringen */
  klickAufHintergrund(e: MouseEvent): void {
    if (e.target === this.dialog?.nativeElement) this.schliessen();
  }

  private oeffnen(): void {
    this.grund = '';
    this.kommentar = '';
    this.fensterOffen = true;
    const d = this.dialog?.nativeElement;
    if (d && !d.open) {
      try { d.showModal(); } catch { d.setAttribute('open', ''); }
    }
  }

  private schliessen(): void {
    this.fensterOffen = false;
    const d = this.dialog?.nativeElement;
    if (d?.open) d.close();
  }
}
