import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, of } from 'rxjs';
import { API_BASE_URL } from '../../api-config';
import { AuthService } from './auth.service';

export interface NeueErrungenschaft {
  key: string;
  title: string;
  description: string;
  icon: string;
}

/** Welche Frage beantwortet wurde (optional) – der Admin sieht damit je Azubi, wo es hakt. */
export interface FrageInfo {
  id: string;
  text?: string;
}

export interface LokaleModulStat {
  correct: number;
  wrong: number;
  streak: number;
  bestStreak: number;
}

@Injectable({ providedIn: 'root' })
export class ProfilSyncService {
  /** Für Code ohne Angular-DI (Tycoon-Engine, Quiz-Duell …), damit auch dort ans Konto gemeldet wird. */
  private static instanz: ProfilSyncService | null = null;

  constructor(
    private readonly http: HttpClient,
    private readonly auth: AuthService,
  ) {
    ProfilSyncService.instanz = this;
  }

  /**
   * Meldet einen einzelnen Aufgaben-Versuch: lokal (Lernfortschritt-Seite), ans Konto (Sterne, XP,
   * Errungenschaften – nur eingeloggt, auch Gastkonto) und als Ereignis „glw-antwort“ für den
   * Belohnungseffekt. Blockiert die UI nie.
   */
  melde(moduleKey: string, correct: boolean, frage?: FrageInfo): void {
    ProfilSyncService.lokalZaehlen(moduleKey, correct, frage);
  }

  private anKontoMelden(moduleKey: string, correct: boolean, frage?: FrageInfo): void {
    if (!this.auth.isLoggedIn) return;

    const body: Record<string, unknown> = { moduleKey, correct };
    if (frage?.id) {
      body['frageId'] = String(frage.id).slice(0, 120);
      if (frage.text) body['frage'] = String(frage.text).replace(/\s+/g, ' ').trim().slice(0, 300);
    }
    this.http.post<{ neueErrungenschaften: NeueErrungenschaft[]; xp?: number }>(`${API_BASE_URL}/stats/sync`, body)
      .pipe(catchError(() => of(null)))
      .subscribe(res => {
        if (typeof res?.xp === 'number') {
          window.dispatchEvent(new CustomEvent('glw-xp-stand', { detail: { xp: res.xp } }));
        }
        if (res?.neueErrungenschaften?.length) {
          this.zeigeErrungenschaften(res.neueErrungenschaften);
        }
      });
  }

  /** Lokale Modul-Statistik (auch ohne Konto/als Gast) – Grundlage für die Lernfortschritt-Seite. */
  static readonly LOKAL_KEY = 'glw-modul-statistik';

  static lokaleStatistik(): Record<string, LokaleModulStat> {
    try {
      const raw = localStorage.getItem(ProfilSyncService.LOKAL_KEY);
      const p = raw ? JSON.parse(raw) : {};
      return p && typeof p === 'object' ? p : {};
    } catch {
      return {};
    }
  }

  /**
   * Zählen ohne Angular-DI (z. B. Tycoon-Engine). Trotz des Namens seit 2026-11-19 nicht mehr nur lokal:
   * meldet auch ans Konto (Sterne/XP je Konto) und löst „glw-antwort“ aus.
   */
  static lokalZaehlen(moduleKey: string, correct: boolean, frage?: FrageInfo): void {
    ProfilSyncService.instanz?.anKontoMelden(moduleKey, correct, frage);
    try {
      window.dispatchEvent(new CustomEvent('glw-antwort', { detail: { moduleKey, correct } }));
    } catch {
      // ohne CustomEvent (sehr alte Browser) kein Effekt – Zählen geht trotzdem
    }
    try {
      const alle = ProfilSyncService.lokaleStatistik();
      const s = alle[moduleKey] ?? { correct: 0, wrong: 0, streak: 0, bestStreak: 0 };
      if (correct) { s.correct++; s.streak++; s.bestStreak = Math.max(s.bestStreak, s.streak); }
      else { s.wrong++; s.streak = 0; }
      alle[moduleKey] = s;
      localStorage.setItem(ProfilSyncService.LOKAL_KEY, JSON.stringify(alle));
    } catch {
      // localStorage nicht verfügbar – Statistik bleibt dann nur serverseitig
    }
  }

  private zeigeErrungenschaften(neu: NeueErrungenschaft[]): void {
    // Einfache, unaufdringliche Benachrichtigung ohne zusaetzliche UI-Abhaengigkeit.
    for (const a of neu) {
      // eslint-disable-next-line no-console
      console.info(`Errungenschaft freigeschaltet: ${a.title}`);
    }
    window.dispatchEvent(new CustomEvent('glw-errungenschaft-freigeschaltet', { detail: neu }));
  }
}
