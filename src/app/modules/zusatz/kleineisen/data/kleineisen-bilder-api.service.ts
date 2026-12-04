import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { API_BASE_URL } from '../../../../core/api-config';
import { KleineisenBild } from './kleineisen-bilder';

export type VorschlagStatus = 'offen' | 'ok' | 'nein';

export interface BildVorschlag {
  id: number;
  teil: string;
  bildUrl: string;
  quelleUrl: string;
  titel: string;
  credit: string;
  lizenz: string;
  art: 'genau' | 'beispiel';
  herkunft: string;
  status: VorschlagStatus;
  notiz: string;
  erstellt: string;
  entschieden: string | null;
}

export interface VorschlagImport {
  teil: string;
  bildUrl: string;
  quelleUrl: string;
  titel?: string;
  credit?: string;
  lizenz?: string;
  art?: 'genau' | 'beispiel';
}

/**
 * Bildvorschläge für die Kleineisen (2026-11-24): offen → Admin hakt ab → nur bestätigte („ok“)
 * werden auf /zusatz/kleineisen gezeigt.
 */
@Injectable({ providedIn: 'root' })
export class KleineisenBilderApiService {
  private readonly basis = `${API_BASE_URL}/kleineisen-bilder`;

  constructor(private readonly http: HttpClient) {}

  /** Bestätigte Bilder als KleineisenBild – bei Fehlern einfach leer (Seite zeigt dann nur die festen Bilder). */
  bestaetigte(): Observable<KleineisenBild[]> {
    return this.http.get<{ bilder: BildVorschlag[] }>(this.basis).pipe(
      timeout(8000),
      map((r) => (r.bilder ?? []).map((v) => ({
        id: 'vorschlag-' + v.id,
        url: v.bildUrl,
        quelleUrl: v.quelleUrl,
        titel: v.titel,
        credit: [v.credit, v.lizenz].filter(Boolean).join(', '),
        genau: v.art === 'genau' ? [v.teil] : [],
        beispiel: v.art === 'beispiel' ? [v.teil] : [],
      }))),
      catchError(() => of([])),
    );
  }

  vorschlaege(): Observable<BildVorschlag[]> {
    return this.http.get<{ vorschlaege: BildVorschlag[] }>(`${this.basis}/vorschlaege`).pipe(map((r) => r.vorschlaege ?? []));
  }

  setzen(id: number, daten: { status?: VorschlagStatus; notiz?: string }): Observable<BildVorschlag> {
    return this.http.patch<{ vorschlag: BildVorschlag }>(`${this.basis}/vorschlaege/${id}`, daten).pipe(map((r) => r.vorschlag));
  }

  importieren(vorschlaege: VorschlagImport[]): Observable<{ neu: number; doppelt: number }> {
    return this.http.post<{ neu: number; doppelt: number }>(`${this.basis}/vorschlaege`, { vorschlaege });
  }

  loeschen(id: number): Observable<unknown> {
    return this.http.delete(`${this.basis}/vorschlaege/${id}`);
  }
}
