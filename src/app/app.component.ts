import { Component, OnDestroy, OnInit } from '@angular/core';
import { QuestionReportService } from './services/question-report.service';
import { ToastController } from '@ionic/angular';
import { Subscription } from 'rxjs';
import { hasStoredSiteAuth, syncGateCookie } from './core/site-gate/site-gate.component';
import { SiteGateStateService } from './core/site-gate/site-gate-state.service';
import { datenschutzZugestimmt } from './shared/datenschutz/datenschutz';
import { AuthService } from './core/auth/services/auth.service';
import { PresenceService } from './core/presence/presence.service';
import { AktivitaetService } from './core/aktivitaet/aktivitaet.service';
import { firstValueFrom } from 'rxjs';
import { NeueErrungenschaft } from './core/auth/services/profil-sync.service';
import { ThemeService } from './core/theme/theme.service';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs/operators';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { abzeichenFenster, serienZaehlerStarten } from './core/profil/belohnung';
import { animationenAnwenden } from './shared/effekte/animationen';
import { BildAusblendenService } from './core/quiz-aenderungen/bild-ausblenden.service';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Gleisbau Lernwelt';
  unlocked = hasStoredSiteAuth();

  /** Auf den Quiz-Show-Seiten keine Chat-/Postfach-Knöpfe */
  get quizshow(): boolean {
    return this.router.url.startsWith('/zusatz/quizshow');
  }

  /** Vollbild-Seiten mit eigener Oberfläche oben rechts: kein Profil-Knopf */
  get vollbild(): boolean {
    const u = this.router.url;
    return u.startsWith('/zusatz/tycoon') || u.startsWith('/modelle');
  }
  publicMode = false;

  /** Zustimmung zu den aktuellen Datenschutzhinweisen fehlt noch (einmal je Gerät und Version) */
  datenschutzOk = false;
  get datenschutzFehlt(): boolean {
    if (this.datenschutzOk) return false;
    if (datenschutzZugestimmt()) { this.datenschutzOk = true; return false; }
    return true;
  }

  private publicModeSub?: Subscription;

  private readonly onErrungenschaft = (event: Event) => {
    const neu = (event as CustomEvent<NeueErrungenschaft[]>).detail ?? [];
    // großes Fenster, in dem das Abzeichen aufklappt (2026-11-24, vorher kleine Meldung oben)
    for (const a of neu) abzeichenFenster(a);
  };

  constructor(
    private readonly toastCtrl: ToastController,
    private readonly theme: ThemeService,
    private readonly siteGateState: SiteGateStateService,
    private readonly auth: AuthService,
    private readonly presence: PresenceService,
    private readonly aktivitaet: AktivitaetService,
    private readonly swUpdate: SwUpdate,
    private readonly router: Router,
    private readonly meldungen: QuestionReportService,
    private readonly bildAusblenden: BildAusblendenService,
  ) {}

  ngOnInit(): void {
    void syncGateCookie();
    // In der Bilder-Verwaltung mit „Nein“ aussortierte Bilder überall ausblenden (2026-11-24)
    this.bildAusblenden.starten();
    // Meldungen, die offline oder vor dem Server-Umbau entstanden sind, nachschicken
    setTimeout(() => this.meldungen.ausstehendeSenden(), 3000);
    if (hasStoredSiteAuth()) { this.presence.start(); this.aktivitaet.start(); }
    // Gastzugang läuft ab, während die App offen ist: einmal pro Minute prüfen und dann sperren
    setInterval(() => { if (this.unlocked && !hasStoredSiteAuth()) location.reload(); }, 60 * 1000);
    void this.adminAutoLogin();
    this.theme.init();
    animationenAnwenden();
    serienZaehlerStarten();
    this.seitenLadebalken();
    window.addEventListener('glw-errungenschaft-freigeschaltet', this.onErrungenschaft);
    this.publicModeSub = this.siteGateState.publicMode$.subscribe(v => (this.publicMode = v));
    this.neueVersionLaden();
  }

  /**
   * Der Service Worker liefert sonst nach einem Deploy weiter die alte App aus (auch nach Strg+F5).
   * Neue Version gefunden -> NICHT sofort neu laden (Tim, 2026-11-06: mitten in einer Rechnung
   * kam sonst plötzlich eine neue Aufgabe). Stattdessen kleiner Hinweis mit „Jetzt laden“, und
   * spätestens beim nächsten Seitenwechsel wird die neue Version geladen.
   * Beim Start und alle 10 Minuten nachsehen.
   */
  private updateWartet = false;

  private neueVersionLaden(): void {
    if (!this.swUpdate.isEnabled) return;
    this.swUpdate.versionUpdates
      .pipe(filter((e): e is VersionReadyEvent => e.type === 'VERSION_READY'))
      .subscribe(() => {
        if (this.updateWartet) return;
        this.updateWartet = true;
        void this.zeigeUpdateHinweis();
      });
    // Beim nächsten Seitenwechsel: neue Version aktivieren und die Zielseite frisch laden
    this.router.events.pipe(filter((e): e is NavigationStart => e instanceof NavigationStart)).subscribe(e => {
      if (!this.updateWartet) return;
      this.updateWartet = false;
      void this.swUpdate.activateUpdate().finally(() => window.location.assign(e.url));
    });
    const pruefe = () => { this.swUpdate.checkForUpdate().catch(() => undefined); };
    pruefe();
    setInterval(pruefe, 10 * 60 * 1000);
  }

  private async zeigeUpdateHinweis(): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: 'Neue Version verfügbar – wird beim nächsten Seitenwechsel geladen.',
      position: 'bottom',
      buttons: [
        { text: 'Jetzt laden', handler: () => { void this.swUpdate.activateUpdate().finally(() => document.location.reload()); } },
        { text: 'Später', role: 'cancel' },
      ],
    });
    await toast.present();
  }

  /** Gespeicherte Gate-Zugangsdaten fuer den Admin-Login nutzen, falls noch keine Sitzung besteht. */
  private async adminAutoLogin(): Promise<void> {
    if (!hasStoredSiteAuth()) return;
    try {
      const user = await firstValueFrom(this.auth.restoreSession());
      if (user) return;
      const raw = localStorage.getItem('glw-site-auth');
      const gespeichert = raw ? (JSON.parse(raw) as { user?: string; password?: string }) : null;
      if (gespeichert?.user && gespeichert.password) {
        await firstValueFrom(this.auth.login(gespeichert.user, gespeichert.password));
      }
    } catch {
      // kein passendes Admin-Konto -- normaler Login unter /konto/anmelden bleibt moeglich
    }
  }

  ngOnDestroy(): void {
    window.removeEventListener('glw-errungenschaft-freigeschaltet', this.onErrungenschaft);
    this.publicModeSub?.unsubscribe();
  }

  /**
   * Dünner Ladebalken oben, wenn ein Seitenwechsel länger als 150 ms dauert (Seite wird nachgeladen).
   * Ein schneller Wechsel zeigt nichts, damit es nicht flackert.
   */
  private seitenLadebalken(): void {
    let timer: ReturnType<typeof setTimeout> | null = null;
    let balken: HTMLElement | null = null;
    const weg = () => {
      if (timer) clearTimeout(timer);
      timer = null;
      balken?.remove();
      balken = null;
    };
    this.router.events.subscribe(e => {
      if (e instanceof NavigationStart) {
        weg();
        timer = setTimeout(() => {
          balken = document.createElement('div');
          balken.className = 'glw-seitenlade';
          balken.setAttribute('aria-hidden', 'true');
          document.body.appendChild(balken);
        }, 150);
      } else if (e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError) {
        weg();
      }
    });
  }
}
