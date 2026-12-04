import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { API_BASE_URL } from '../api-config';

/** Ein Ordner der Startseite: Titel, Farbe und die App-Kachel-IDs in Reihenfolge. */
export interface StartseitenOrdner {
  id: string;
  titel: string;
  farbe: string;
  tiles: string[];
}
export interface StartseitenLayout {
  ordner: StartseitenOrdner[];
}

const CACHE_KEY = 'glw-startseite-layout';

function leseCache(): StartseitenLayout | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as StartseitenLayout) : null;
  } catch {
    return null;
  }
}

/**
 * Eigene Ordner-Aufteilung der Startseite (Tim 2026-11-15). Vom Admin im Bearbeiten-Modus der Startseite gesetzt,
 * auf dem Server gespeichert (backend/src/routes/startseite.ts) und im localStorage gespiegelt.
 * null = keine eigene Aufteilung, es gilt der Standard aus dem Code.
 */
@Injectable({ providedIn: 'root' })
export class StartseiteLayoutService {
  private readonly daten$ = new BehaviorSubject<StartseitenLayout | null>(leseCache());
  readonly layout$ = this.daten$.asObservable();

  constructor(private readonly http: HttpClient) {}

  get layout(): StartseitenLayout | null {
    return this.daten$.value;
  }

  laden(): void {
    this.http.get<{ layout: StartseitenLayout | null }>(`${API_BASE_URL}/startseite`).subscribe({
      next: r => this.setze(r.layout ?? null),
      error: () => { /* offline: Cache bleibt */ },
    });
  }

  speichern(layout: StartseitenLayout): Observable<unknown> {
    return this.http.put(`${API_BASE_URL}/startseite`, layout).pipe(tap(() => this.setze(layout)));
  }

  zuruecksetzen(): Observable<unknown> {
    return this.http.delete(`${API_BASE_URL}/startseite`).pipe(tap(() => this.setze(null)));
  }

  private setze(l: StartseitenLayout | null): void {
    try {
      if (l) localStorage.setItem(CACHE_KEY, JSON.stringify(l));
      else localStorage.removeItem(CACHE_KEY);
    } catch {
      // ohne localStorage nur im Speicher
    }
    this.daten$.next(l);
  }
}
