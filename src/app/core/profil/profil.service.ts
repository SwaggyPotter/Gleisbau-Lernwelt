import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, map, of, tap } from 'rxjs';
import { API_BASE_URL } from '../api-config';
import { AuthService } from '../auth/services/auth.service';
import { XP_JE_RICHTIGE } from '../../shared/level';
import { setzeKontoAntworten } from '../../shared/sterne';
import { LerntageStand } from '../../shared/effekte/lern-kalender.component';

export interface Profil {
  id: string;
  name: string;
  rolle: 'user' | 'admin';
  gast: boolean;
  bild: string | null;
  seit: string;
  xp: number;
  richtig: number;
  beantwortet: number;
  /** richtige Antworten je Modul-Schlüssel – Grundlage der Sterne auf der Startseite */
  module: Record<string, number>;
  /** Tages-Serie (seit 2026-11-24) */
  lerntage?: LerntageStand;
  /** freigeschaltete Abzeichen (Schlüssel) */
  abzeichen?: string[];
  /** Duell-Bilanz (seit 2026-11-24) */
  duelle?: { siege: number; niederlagen: number; unentschieden: number; gespielt: number };
}

/** Antwort-Ereignis, das ProfilSyncService bei jeder Antwort auslöst (für XP und Belohnungseffekt). */
export interface AntwortEreignis {
  moduleKey: string;
  correct: boolean;
}

/**
 * Eigenes Profil mit XP/Level, Profilbild und richtigen Antworten je Modul (Tim, 2026-11-19).
 * Nur mit Konto (auch Gastkonto). Ohne Konto ist das Profil null – dann gibt es keine Sterne und keine XP.
 * Richtige Antworten werden sofort (optimistisch) gezählt; die Server-Antwort von /stats/sync korrigiert die XP.
 */
@Injectable({ providedIn: 'root' })
export class ProfilService {
  private readonly profilSubject = new BehaviorSubject<Profil | null>(null);
  readonly profil$ = this.profilSubject.asObservable();
  private geladenFuer: string | null = null;

  constructor(
    private readonly http: HttpClient,
    private readonly auth: AuthService,
  ) {
    this.auth.currentUser$.subscribe(u => {
      if (!u) {
        this.geladenFuer = null;
        this.profilSubject.next(null);
      } else if (u.id !== this.geladenFuer) {
        this.geladenFuer = u.id;
        this.laden();
      } else {
        const p = this.profilSubject.value;
        if (p && p.name !== u.fullName) this.profilSubject.next({ ...p, name: u.fullName });
      }
    });
    if (this.auth.token && !this.auth.snapshotUser) this.auth.restoreSession().subscribe();
    // Sterne (Startseite, Formelsammlung) lesen die richtigen Antworten des Kontos
    this.profil$.subscribe(p => setzeKontoAntworten(p ? p.module : null));

    // verzögert, damit der Profil-Knopf vorher seinen XP-Flug startet (Balken füllt sich erst bei Ankunft)
    window.addEventListener('glw-antwort', e => {
      const d = (e as CustomEvent<AntwortEreignis>).detail;
      setTimeout(() => this.antwort(d), 0);
    });
    window.addEventListener('glw-xp-stand', e => this.xpVomServer((e as CustomEvent<{ xp: number }>).detail?.xp));
  }

  get snapshot(): Profil | null {
    return this.profilSubject.value;
  }

  laden(): void {
    this.http.get<Profil>(`${API_BASE_URL}/profil/me`).pipe(catchError(() => of(null))).subscribe(p => {
      if (p) this.profilSubject.next(p);
    });
  }

  bildSetzen(bild: string | null): Observable<void> {
    const anfrage = bild
      ? this.http.put<void>(`${API_BASE_URL}/profil/bild`, { bild })
      : this.http.delete<void>(`${API_BASE_URL}/profil/bild`);
    return anfrage.pipe(tap(() => {
      const p = this.profilSubject.value;
      if (p) this.profilSubject.next({ ...p, bild });
    }));
  }

  nameSetzen(name: string): Observable<string> {
    return this.http.patch<{ name: string }>(`${API_BASE_URL}/profil/name`, { name }).pipe(
      map(r => r.name),
      tap(neu => {
        const p = this.profilSubject.value;
        if (p) this.profilSubject.next({ ...p, name: neu });
        // Kopfzeile/Startseite zeigen den Namen aus dem AuthService
        this.auth.restoreSessionNeu();
      }),
    );
  }

  private antwort(e: AntwortEreignis | undefined): void {
    const p = this.profilSubject.value;
    if (!e || !p || !this.auth.isLoggedIn) return;
    const module = { ...p.module };
    if (e.correct) module[e.moduleKey] = (module[e.moduleKey] ?? 0) + 1;
    // heute gelernt → Flamme an (Server zählt genauso; bis gestern gezählte Serie + heute)
    let lerntage = p.lerntage;
    if (lerntage && !lerntage.tage.includes(lerntage.heute)) {
      const serie = lerntage.serie + 1;
      lerntage = { ...lerntage, tage: [...lerntage.tage, lerntage.heute], serie, besteSerie: Math.max(lerntage.besteSerie, serie) };
    }
    this.profilSubject.next({
      ...p,
      module,
      lerntage,
      beantwortet: p.beantwortet + 1,
      richtig: p.richtig + (e.correct ? 1 : 0),
      xp: p.xp + (e.correct ? XP_JE_RICHTIGE : 0),
    });
  }

  private xpVomServer(xp: number | undefined): void {
    const p = this.profilSubject.value;
    // nur nach oben korrigieren: kommt eine ältere Antwort zurück, während schon weiter gezählt wurde,
    // soll der Balken nicht kurz zurückspringen
    if (p && typeof xp === 'number' && xp > p.xp) this.profilSubject.next({ ...p, xp });
  }
}
