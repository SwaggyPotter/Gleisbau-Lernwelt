import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, combineLatest } from 'rxjs';
import { API_BASE_URL } from '../api-config';
import { QuizAenderungenService, QuizBilderService } from './quiz-aenderungen.service';

/**
 * Blendet Bilder, die der Admin in der Bilder-Verwaltung mit „Nein“ aussortiert hat, überall in der App aus
 * (Tim, 2026-11-24: „Entfernen“ wirkte bisher nur in Quizfragen, z. B. Lernfeld-Kacheln zeigten die Bilder weiter).
 *
 * Funktionsweise: Aus den aussortierten Bildschlüsseln werden die Bild-Adressen bestimmt (bildnachweise.json,
 * bilder-katalog.json, hochgeladene Fotos). Ein MutationObserver versteckt jedes <img>, dessen Adresse dazu passt.
 * In der Bilder-Verwaltung selbst bleiben sie sichtbar (dort stehen sie unter „Aussortiert“).
 */
@Injectable({ providedIn: 'root' })
export class BildAusblendenService {
  private adressen = new Set<string>();
  private beobachter: MutationObserver | null = null;
  /** meldet sich, wenn sich die Liste der ausgeblendeten Bilder ändert */
  readonly geaendert$ = new BehaviorSubject<number>(0);

  constructor(
    private readonly ae: QuizAenderungenService,
    private readonly bilder: QuizBilderService,
    private readonly zone: NgZone,
  ) {}

  starten(): void {
    if (this.beobachter || typeof MutationObserver === 'undefined') return;
    this.ae.aenderungen$.subscribe(); // lädt die Liste der entfernten Bilder
    combineLatest([this.ae.entfernt$, this.bilder.quellen$]).subscribe(([entfernt, { nachweise, katalog }]) => {
      const neu = new Set<string>();
      const dazu = (url: string | undefined) => { const k = url && BildAusblendenService.normalisieren(url); if (k) neu.add(k); };
      for (const key of entfernt) {
        if (key.startsWith('up:')) {
          dazu(`${API_BASE_URL}/quiz-aenderungen/bild/${key.slice(3)}`);
        } else if (key.startsWith('foto:')) {
          dazu(katalog.find((k) => k.id === key.slice(5))?.url);
        } else {
          dazu(nachweise.find((n) => n.key === key)?.file);
          dazu(katalog.find((k) => k.id === 'app:' + key)?.url);
        }
      }
      this.adressen = neu;
      this.allePruefen();
      this.geaendert$.next(this.geaendert$.value + 1);
    });
    // Außerhalb der Angular-Zone: sonst löst jede DOM-Änderung eine Änderungserkennung aus, die wieder das DOM
    // ändert – auf der Aktivitäts-Seite fror das den Browser ein (Tim, 2026-11-25).
    this.zone.runOutsideAngular(() => this.beobachten());
  }

  private beobachten(): void {
    this.beobachter = new MutationObserver((liste) => {
      if (!this.adressen.size && !document.querySelector('img[data-glw-aussortiert]')) return;
      for (const m of liste) {
        if (m.type === 'attributes' && m.target instanceof HTMLImageElement) this.pruefen(m.target);
        m.addedNodes.forEach((n) => {
          if (n instanceof HTMLImageElement) this.pruefen(n);
          else if (n instanceof Element) n.querySelectorAll('img').forEach((i) => this.pruefen(i));
        });
      }
    });
    this.beobachter.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  }

  /** Für Bilder, die nicht als <img> erscheinen (z. B. Hintergrundbilder der Kacheln). */
  istAusgeblendet(url: string | null | undefined): boolean {
    return !!url && this.adressen.has(BildAusblendenService.normalisieren(url));
  }

  private allePruefen(): void {
    document.querySelectorAll('img').forEach((i) => this.pruefen(i));
  }

  private pruefen(img: HTMLImageElement): void {
    const src = img.getAttribute('src');
    const weg = !!src && this.adressen.has(BildAusblendenService.normalisieren(src)) && !img.closest('app-bilder-verwaltung');
    if (weg && !img.hasAttribute('data-glw-aussortiert')) {
      img.setAttribute('data-glw-aussortiert', '');
      img.style.setProperty('display', 'none', 'important');
    } else if (!weg && img.hasAttribute('data-glw-aussortiert')) {
      img.removeAttribute('data-glw-aussortiert');
      img.style.removeProperty('display');
    }
  }

  /** Gleiche Bilder mit unterschiedlicher Adresse (Breite, Wikimedia-Varianten) auf einen Schlüssel bringen. */
  static normalisieren(url: string): string {
    try {
      const u = new URL(url, location.href);
      const name = (s: string) => 'wm:' + decodeURIComponent(s).replace(/ /g, '_').toLowerCase();
      const fp = u.pathname.indexOf('/Special:FilePath/');
      if (fp >= 0) return name(u.pathname.slice(fp + '/Special:FilePath/'.length));
      if (u.hostname === 'upload.wikimedia.org') {
        const teile = u.pathname.split('/');
        const t = teile.indexOf('thumb');
        return name(t >= 0 ? teile[t + 3] ?? '' : teile[teile.length - 1]);
      }
      if (u.origin === location.origin) return u.pathname.replace(/^\/+/, '').toLowerCase();
      return (u.origin + u.pathname).toLowerCase();
    } catch {
      return url;
    }
  }
}
