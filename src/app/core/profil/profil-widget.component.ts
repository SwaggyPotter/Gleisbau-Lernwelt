import { ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProfilSyncService } from '../auth/services/profil-sync.service';
import { AntwortEreignis, Profil, ProfilService } from './profil.service';
import { LevelStand, XP_JE_RICHTIGE, levelAus } from '../../shared/level';
import { levelFenster, sternExplosion, xpFlug } from './belohnung';
import { animationenAn, setzeAnimationen } from '../../shared/effekte/animationen';

/**
 * Profil-Knopf oben rechts (Tim, 2026-11-19): Profilbild (sonst Figur), Ring = XP-Balken, Level darunter.
 * Antippen öffnet ein kleines Profil-Fenster (Bild ändern, Name ändern, Level/XP, Link zum vollen Profil).
 * Bei jeder richtigen Antwort: Sterne-Explosion am Klickpunkt, „+10 XP“ fliegt zum Knopf, Balken füllt sich.
 */
@Component({
  selector: 'app-profil-widget',
  standalone: false,
  template: `
    <button type="button" class="pw-knopf" #knopf (click)="offen = !offen" [class.puls]="puls"
            [attr.aria-label]="profil ? ('Profil: ' + profil.name + ', Level ' + stand.level) : 'Profil – nicht angemeldet'"
            [attr.aria-expanded]="offen">
      <svg class="pw-ring" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21.5" class="spur"></circle>
        <circle cx="24" cy="24" r="21.5" class="fuell" [style.stroke-dashoffset]="ringOffset"></circle>
      </svg>
      <span class="pw-bild">
        <img *ngIf="profil?.bild as b" [src]="b" alt="" />
        <svg *ngIf="!profil?.bild" viewBox="0 0 32 32" aria-hidden="true" class="pw-figur">
          <circle cx="16" cy="11" r="6"></circle>
          <path d="M4 30c0-6.6 5.4-11 12-11s12 4.4 12 11z"></path>
        </svg>
      </span>
      <span class="pw-level" *ngIf="profil">Lv {{ stand.level }}</span>
    </button>

    <div class="pw-hintergrund" *ngIf="offen" (click)="offen = false"></div>
    <section class="pw-fenster" *ngIf="offen" role="dialog" aria-label="Profil">
      <ng-container *ngIf="profil as p; else ohneKonto">
        <div class="pw-kopf">
          <button type="button" class="pw-grossbild" (click)="datei.click()" title="Profilbild ändern" [disabled]="laedt">
            <img *ngIf="p.bild" [src]="p.bild" alt="Profilbild" />
            <svg *ngIf="!p.bild" viewBox="0 0 32 32" aria-hidden="true" class="pw-figur">
              <circle cx="16" cy="11" r="6"></circle>
              <path d="M4 30c0-6.6 5.4-11 12-11s12 4.4 12 11z"></path>
            </svg>
            <span class="pw-kamera">📷</span>
          </button>
          <div class="pw-name">
            <ng-container *ngIf="!nameBearbeiten">
              <strong>{{ p.name }}</strong>
              <button type="button" class="pw-link" (click)="nameStarten(p)">Name ändern</button>
            </ng-container>
            <form *ngIf="nameBearbeiten" (submit)="nameSpeichern($event)">
              <input [(ngModel)]="neuerName" name="name" maxlength="40" aria-label="Neuer Name" />
              <button type="submit" [disabled]="laedt">OK</button>
              <button type="button" (click)="nameBearbeiten = false">×</button>
            </form>
            <span class="pw-titel">Level {{ stand.level }} · {{ stand.titel }}</span>
          </div>
        </div>
        <input #datei type="file" accept="image/*" hidden (change)="bildGewaehlt($event)" />

        <div class="pw-balken" [attr.aria-label]="stand.xpImLevel + ' von ' + stand.xpFuersLevel + ' XP'">
          <span [style.width.%]="stand.anteil * 100"></span>
        </div>
        <div class="pw-xp"><span>{{ stand.xpImLevel }} / {{ stand.xpFuersLevel }} XP</span><span>{{ anzeigeXp }} XP gesamt</span></div>

        <div class="pw-zahlen">
          <div><b>{{ p.richtig }}</b><span>richtig</span></div>
          <div><b>{{ p.beantwortet }}</b><span>beantwortet</span></div>
          <div><b>{{ quote(p) }} %</b><span>Quote</span></div>
        </div>
        <div class="pw-abschnitt" *ngIf="p.lerntage">
          <app-lern-kalender [stand]="p.lerntage"></app-lern-kalender>
        </div>
        <button type="button" class="pw-abzeichen" (click)="zumProfil('errungenschaften')">
          <span>🏅 Abzeichen</span><b>{{ p.abzeichen?.length ?? 0 }}</b><span class="pfeil">›</span>
        </button>
        <button type="button" class="pw-abzeichen" (click)="zuDuellen()">
          <span>⚔️ Duelle</span>
          <b *ngIf="p.duelle?.gespielt; else keineDuelle">{{ p.duelle?.siege }} S · {{ p.duelle?.unentschieden }} U · {{ p.duelle?.niederlagen }} N</b>
          <ng-template #keineDuelle><b class="leise-b">Jetzt herausfordern</b></ng-template>
          <span class="pfeil">›</span>
        </button>
        <p class="pw-hinweis">+{{ xpJe }} XP für jede richtige Antwort. Sterne auf der Startseite zählen für dein Konto.</p>
        <p class="pw-fehler" *ngIf="fehler">{{ fehler }}</p>

        <div class="pw-aktionen">
          <button type="button" (click)="zumProfil()">Statistiken &amp; Einstellungen</button>
          <button type="button" class="leise" *ngIf="p.bild" (click)="bildEntfernen()" [disabled]="laedt">Bild entfernen</button>
        </div>
      </ng-container>
      <ng-template #ohneKonto>
        <p class="pw-hinweis gross">Ohne Konto sammelst du keine Sterne und keine XP.</p>
        <div class="pw-aktionen"><button type="button" (click)="zuAnmelden()">Anmelden</button></div>
      </ng-template>
      <label class="pw-schalter">
        <input type="checkbox" [checked]="animationen" (change)="animationenUmschalten($any($event.target).checked)" />
        <span class="pw-schiene"><span></span></span>
        <span>Animationen &amp; Effekte</span>
      </label>
    </section>
  `,
  styles: [`
    :host { --pw-gold: #ffd84d; --pw-gruen: var(--sp-accent, #22c55e); }
    .pw-knopf {
      position: fixed; top: calc(env(safe-area-inset-top) + 5px); right: 10px; z-index: 9998;
      width: 46px; height: 46px; padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    .pw-knopf:focus-visible { outline: 2px solid var(--pw-gold); outline-offset: 2px; }
    .pw-knopf.puls .pw-bild { animation: pw-puls .45s ease-out; }
    @keyframes pw-puls { 0% { transform: scale(1); } 40% { transform: scale(1.18); box-shadow: 0 0 0 4px rgba(255,216,77,.45); } 100% { transform: scale(1); } }
    .pw-ring { position: absolute; inset: 0; width: 46px; height: 46px; transform: rotate(-90deg); }
    .pw-ring circle { fill: none; stroke-width: 3.5; }
    .pw-ring .spur { stroke: rgba(127,127,127,.35); }
    .pw-ring .fuell { stroke: var(--pw-gold); stroke-linecap: round; stroke-dasharray: 135.09; transition: stroke-dashoffset .6s ease-out; }
    .pw-bild {
      position: absolute; inset: 5px; border-radius: 50%; overflow: hidden; display: grid; place-items: center;
      background: #2b3440; box-shadow: 0 2px 6px rgba(0,0,0,.35);
    }
    .pw-bild img, .pw-grossbild img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .pw-figur { width: 70%; height: 70%; fill: #c9d3df; }
    .pw-level {
      position: absolute; left: 50%; bottom: -6px; transform: translateX(-50%);
      font: 800 10px/1 system-ui, sans-serif; color: #1b1b1b; background: var(--pw-gold);
      padding: 2px 5px; border-radius: 999px; white-space: nowrap; box-shadow: 0 1px 3px rgba(0,0,0,.4);
    }
    .pw-hintergrund { position: fixed; inset: 0; z-index: 9998; background: transparent; }
    .pw-fenster {
      position: fixed; top: calc(env(safe-area-inset-top) + 58px); right: 10px; z-index: 9999;
      width: 310px; max-width: calc(100vw - 20px); padding: 14px; border-radius: 16px;
      background: var(--sp-surface, #1f262e); color: var(--sp-text, #eef2f6);
      border: 1px solid var(--sp-border, rgba(255,255,255,.12)); box-shadow: 0 12px 32px rgba(0,0,0,.45);
      font-family: system-ui, sans-serif;
    }
    .pw-kopf { display: flex; gap: 12px; align-items: center; }
    .pw-grossbild {
      position: relative; flex: 0 0 auto; width: 64px; height: 64px; border-radius: 50%; overflow: hidden; padding: 0;
      border: 2px solid var(--pw-gold); background: #2b3440; cursor: pointer; display: grid; place-items: center;
    }
    .pw-kamera { position: absolute; right: 0; bottom: 0; font-size: 14px; background: rgba(0,0,0,.6); border-radius: 50%; width: 22px; height: 22px; display: grid; place-items: center; }
    .pw-name { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .pw-name strong { font-size: 1.05rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pw-name form { display: flex; gap: 4px; }
    .pw-name input { width: 130px; min-height: 32px; padding: 2px 8px; border-radius: 8px; border: 1px solid var(--sp-border, #555); background: var(--sp-surface-2, #2a323b); color: inherit; font: inherit; }
    .pw-name form button { min-height: 32px; padding: 0 8px; border-radius: 8px; border: 0; background: var(--pw-gruen); color: #fff; font-weight: 700; cursor: pointer; }
    .pw-name form button[type=button] { background: var(--sp-surface-2, #2a323b); color: inherit; }
    .pw-titel { font-size: .85rem; color: var(--pw-gold); font-weight: 700; }
    .pw-link { align-self: flex-start; padding: 0; border: 0; background: none; color: var(--sp-text-muted, #9aa6b2); font: inherit; font-size: .8rem; text-decoration: underline; cursor: pointer; }
    .pw-balken { margin-top: 14px; height: 10px; border-radius: 999px; background: var(--sp-surface-2, #2a323b); overflow: hidden; }
    .pw-balken span { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #ffb800, var(--pw-gold)); transition: width .6s ease-out; }
    .pw-xp { display: flex; justify-content: space-between; margin-top: 4px; font-size: .78rem; color: var(--sp-text-muted, #9aa6b2); }
    .pw-zahlen { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 12px; }
    .pw-zahlen div { display: flex; flex-direction: column; align-items: center; padding: 6px 2px; border-radius: 10px; background: var(--sp-surface-2, #2a323b); }
    .pw-zahlen b { font-size: 1.05rem; }
    .pw-zahlen span { font-size: .72rem; color: var(--sp-text-muted, #9aa6b2); }
    .pw-hinweis { margin: 10px 0 0; font-size: .8rem; color: var(--sp-text-muted, #9aa6b2); }
    .pw-hinweis.gross { font-size: .92rem; margin-top: 0; }
    .pw-fehler { margin: 8px 0 0; font-size: .82rem; color: #ef6b67; }
    .pw-aktionen { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
    .pw-aktionen button { flex: 1 1 auto; min-height: 38px; padding: 0 12px; border-radius: 10px; border: 0; background: var(--pw-gruen); color: #fff; font: inherit; font-weight: 700; font-size: .88rem; cursor: pointer; }
    .pw-aktionen button.leise { flex: 0 0 auto; background: var(--sp-surface-2, #2a323b); color: inherit; }
    .pw-fenster { max-height: calc(100vh - 80px); overflow-y: auto; animation: pw-auf .2s ease-out; transform-origin: top right; }
    @keyframes pw-auf { from { opacity: 0; transform: scale(.92) translateY(-6px); } to { opacity: 1; transform: none; } }
    .pw-abschnitt { margin-top: 12px; padding: 10px; border-radius: 12px; background: var(--sp-surface-2, #2a323b); }
    .pw-abzeichen { display: flex; align-items: center; gap: 8px; width: 100%; margin-top: 8px; padding: 9px 10px; border: 0; border-radius: 12px;
      background: var(--sp-surface-2, #2a323b); color: inherit; font: inherit; font-size: .9rem; cursor: pointer; text-align: left; }
    .pw-abzeichen b { margin-left: auto; color: var(--pw-gold); }
    .pw-abzeichen b.leise-b { color: var(--sp-text-muted, #9aa6b2); font-weight: 500; }
    .pw-abzeichen .pfeil { color: var(--sp-text-muted, #9aa6b2); font-size: 1.2rem; line-height: 1; }
    .pw-schalter { display: flex; align-items: center; gap: 10px; margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--sp-border, rgba(255,255,255,.12));
      font-size: .85rem; cursor: pointer; }
    .pw-schalter input { position: absolute; opacity: 0; width: 1px; height: 1px; }
    .pw-schiene { position: relative; flex: 0 0 auto; width: 38px; height: 22px; border-radius: 999px; background: var(--sp-surface-2, #2a323b);
      border: 1px solid var(--sp-border, #555); transition: background .2s; }
    .pw-schiene span { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: #c9d3df; transition: transform .2s; }
    .pw-schalter input:checked + .pw-schiene { background: var(--pw-gruen); }
    .pw-schalter input:checked + .pw-schiene span { transform: translateX(16px); background: #fff; }
    .pw-schalter input:focus-visible + .pw-schiene { outline: 2px solid var(--pw-gold); outline-offset: 2px; }
  `],
})
export class ProfilWidgetComponent implements OnInit, OnDestroy {
  @ViewChild('knopf', { static: true }) knopf!: ElementRef<HTMLButtonElement>;

  profil: Profil | null = null;
  /** angezeigte XP – laufen den echten hinterher, bis das fliegende „+10 XP“ angekommen ist */
  anzeigeXp = 0;
  stand: LevelStand = levelAus(0);
  offen = false;
  puls = false;
  laedt = false;
  fehler: string | null = null;
  nameBearbeiten = false;
  neuerName = '';
  readonly xpJe = XP_JE_RICHTIGE;
  animationen = animationenAn();

  private fluege = 0;
  private letzterZeiger: { x: number; y: number; t: number } | null = null;
  private sub?: Subscription;

  private readonly onZeiger = (e: PointerEvent) => {
    this.letzterZeiger = { x: e.clientX, y: e.clientY, t: Date.now() };
  };
  private readonly onAntwort = (e: Event) => this.antwort((e as CustomEvent<AntwortEreignis>).detail);

  constructor(
    private readonly profilService: ProfilService,
    // sorgt dafür, dass ProfilSyncService beim Start existiert (statisches Melden aus Tycoon/Quiz-Duell)
    _profilSync: ProfilSyncService,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    document.body.classList.add('glw-mit-profil');
    document.addEventListener('pointerdown', this.onZeiger, true);
    window.addEventListener('glw-antwort', this.onAntwort);
    this.sub = this.profilService.profil$.subscribe(p => {
      const vorher = this.profil;
      this.profil = p;
      // beim ersten Laden/Kontowechsel sofort übernehmen; sonst warten, bis die fliegenden XP angekommen sind
      if (!p || !vorher || vorher.id !== p.id || this.fluege === 0) this.setzeXp(p?.xp ?? 0);
    });
  }

  ngOnDestroy(): void {
    document.body.classList.remove('glw-mit-profil');
    document.removeEventListener('pointerdown', this.onZeiger, true);
    window.removeEventListener('glw-antwort', this.onAntwort);
    this.sub?.unsubscribe();
  }

  get ringOffset(): number {
    return 135.09 * (1 - this.stand.anteil);
  }

  quote(p: Profil): number {
    return p.beantwortet ? Math.round((p.richtig / p.beantwortet) * 100) : 0;
  }

  /* ---------- Belohnung ---------- */

  private antwort(e: AntwortEreignis | undefined): void {
    if (!e?.correct) return;
    const { x, y } = this.effektPunkt();
    sternExplosion(x, y);
    if (!this.profil) return;
    this.fluege++;
    xpFlug(x, y, `+${XP_JE_RICHTIGE} XP`, this.knopf.nativeElement.getBoundingClientRect(), () => {
      this.fluege = Math.max(0, this.fluege - 1);
      const ziel = this.fluege === 0 ? (this.profil?.xp ?? this.anzeigeXp) : Math.min(this.anzeigeXp + XP_JE_RICHTIGE, this.profil?.xp ?? 0);
      this.setzeXp(Math.max(this.anzeigeXp, ziel), true);
      this.cdr.detectChanges();
    });
  }

  /** Wo die Sterne platzen: am letzten Klick (falls frisch), sonst am fokussierten Element, sonst Bildschirmmitte. */
  private effektPunkt(): { x: number; y: number } {
    const z = this.letzterZeiger;
    if (z && Date.now() - z.t < 4000) return { x: z.x, y: z.y };
    const fokus = document.activeElement as HTMLElement | null;
    if (fokus && fokus !== document.body) {
      const r = fokus.getBoundingClientRect();
      if (r.width && r.height) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }

  private setzeXp(xp: number, animiert = false): void {
    const altesLevel = this.stand.level;
    this.anzeigeXp = xp;
    this.stand = levelAus(xp);
    if (!animiert) return;
    this.puls = false;
    requestAnimationFrame(() => { this.puls = true; this.cdr.detectChanges(); });
    setTimeout(() => { this.puls = false; this.cdr.detectChanges(); }, 500);
    if (this.stand.level > altesLevel) this.levelAufstieg();
  }

  private levelAufstieg(): void {
    const r = this.knopf.nativeElement.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    sternExplosion(cx, cy, 20, 90);
    setTimeout(() => sternExplosion(cx, cy, 14, 55), 180);
    // großes Fenster „Neue Stufe“ (2026-11-24, vorher kleine Blase unter dem Knopf)
    levelFenster(this.stand.level, this.stand.titel);
  }

  animationenUmschalten(an: boolean): void {
    this.animationen = an;
    setzeAnimationen(an);
  }

  /* ---------- Profil bearbeiten ---------- */

  nameStarten(p: Profil): void {
    this.neuerName = p.name.replace(/\s*\(Gast\)\s*$/i, '');
    this.nameBearbeiten = true;
    this.fehler = null;
  }

  nameSpeichern(ev: Event): void {
    ev.preventDefault();
    const name = this.neuerName.trim();
    if (name.length < 2) { this.fehler = 'Der Name braucht mindestens 2 Zeichen.'; return; }
    this.laedt = true;
    this.profilService.nameSetzen(name).subscribe({
      next: () => { this.laedt = false; this.nameBearbeiten = false; this.fehler = null; },
      error: () => { this.laedt = false; this.fehler = 'Name konnte nicht gespeichert werden.'; },
    });
  }

  async bildGewaehlt(ev: Event): Promise<void> {
    const input = ev.target as HTMLInputElement;
    const datei = input.files?.[0];
    input.value = '';
    if (!datei) return;
    this.fehler = null;
    this.laedt = true;
    try {
      const bild = await verkleinern(datei, 256);
      this.profilService.bildSetzen(bild).subscribe({
        next: () => { this.laedt = false; },
        error: () => { this.laedt = false; this.fehler = 'Bild konnte nicht gespeichert werden.'; },
      });
    } catch {
      this.laedt = false;
      this.fehler = 'Dieses Bild lässt sich nicht öffnen.';
    }
  }

  bildEntfernen(): void {
    this.laedt = true;
    this.profilService.bildSetzen(null).subscribe({
      next: () => { this.laedt = false; },
      error: () => { this.laedt = false; this.fehler = 'Bild konnte nicht entfernt werden.'; },
    });
  }

  zumProfil(ansicht?: string): void {
    this.offen = false;
    void this.router.navigate(['/konto/profil'], ansicht ? { queryParams: { ansicht } } : {});
  }

  zuDuellen(): void {
    this.offen = false;
    void this.router.navigateByUrl('/zusatz/quizduell');
  }

  zuAnmelden(): void {
    this.offen = false;
    void this.router.navigateByUrl('/konto/anmelden');
  }
}

/** Bild quadratisch (Mitte) zuschneiden und auf groesse×groesse als JPEG verkleinern. */
function verkleinern(datei: File, groesse: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(datei);
    const img = new Image();
    img.onload = () => {
      const seite = Math.min(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = groesse;
      canvas.height = groesse;
      const ctx = canvas.getContext('2d');
      if (!ctx || !seite) { URL.revokeObjectURL(url); reject(new Error('kein Bild')); return; }
      ctx.drawImage(img, (img.naturalWidth - seite) / 2, (img.naturalHeight - seite) / 2, seite, seite, 0, 0, groesse, groesse);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('kein Bild')); };
    img.src = url;
  });
}
