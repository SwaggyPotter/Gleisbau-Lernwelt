import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';
import { API_BASE_URL } from '../api-config';

const CLIENT_KEY = 'glw-client-id';
const INTERVAL_MS = 60_000;

/**
 * Meldet diesen Browser als "online" (zufaellige Geraete-ID aus dem localStorage, keine IPs) und liefert
 * die aktuelle Zahl aktiver Besucher fuer die Anzeige im Dashboard. Seit 2026-11-23 geht die aktuelle Seite
 * mit (und ueber den Auth-Interceptor das Konto), damit der Admin live sieht, wer gerade wo ist.
 */
@Injectable({ providedIn: 'root' })
export class PresenceService {
  private readonly onlineSubject = new BehaviorSubject<number | null>(null);
  readonly online$ = this.onlineSubject.asObservable();

  private started = false;

  constructor(private readonly http: HttpClient, private readonly router: Router) {}

  start(): void {
    if (this.started) return;
    this.started = true;
    this.ping();
    setInterval(() => {
      if (document.visibilityState === 'visible') this.ping();
    }, INTERVAL_MS);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.ping();
    });
    // Seitenwechsel sofort melden, damit die Live-Anzeige die aktuelle Seite zeigt
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.ping());
  }

  private clientId(): string {
    try {
      let id = localStorage.getItem(CLIENT_KEY);
      if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem(CLIENT_KEY, id);
      }
      return id;
    } catch {
      return crypto.randomUUID();
    }
  }

  private ping(): void {
    const pfad = this.router.url.split(/[?#]/)[0].replace(/[^A-Za-z0-9/_-]/g, '').slice(0, 200) || '/';
    this.http.post<{ online: number }>(`${API_BASE_URL}/presence`, { clientId: this.clientId(), pfad }).subscribe({
      next: res => this.onlineSubject.next(res.online),
      error: () => { /* Anzeige bleibt auf dem letzten Wert */ },
    });
  }
}
