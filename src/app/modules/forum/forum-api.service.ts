import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../core/api-config';

export type ForumKategorie = 'allgemein' | 'fragen' | 'pruefung' | 'baustelle' | 'technik' | 'offtopic';

export const KATEGORIE_INFO: Record<ForumKategorie, { name: string; icon: string; farbe: string }> = {
  allgemein: { name: 'Allgemein', icon: '💬', farbe: '#64748b' },
  fragen: { name: 'Fragen zum Lernstoff', icon: '❓', farbe: '#3b82f6' },
  pruefung: { name: 'Prüfung', icon: '🎓', farbe: '#a855f7' },
  baustelle: { name: 'Baustelle & Praxis', icon: '🦺', farbe: '#f59e0b' },
  technik: { name: 'Technik & Maschinen', icon: '🚆', farbe: '#22c55e' },
  offtopic: { name: 'Pausenraum', icon: '☕', farbe: '#ec4899' },
};

export interface ForumThread {
  id: number;
  title: string;
  kategorie: ForumKategorie;
  authorName: string;
  istGast: boolean;
  createdAt: string;
  lastPostAt: string;
  postCount: number;
  letzterName: string | null;
  anfang: string | null;
  canDelete: boolean;
}

export interface ForumPost {
  id: number;
  authorName: string;
  istGast: boolean;
  body: string;
  createdAt: string;
  canDelete: boolean;
}

const NAME_KEY = 'glw-forum-name';
const GERAET_KEY = 'glw-forum-key';
const SITE_AUTH_KEY = 'glw-site-auth';
const COOKIE_SALT = ':glw-gate-cookie-v1';

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Forum-API (seit 2026-11-15 für alle mit Seiten-Login): Mit Konto schickt der Auth-Interceptor das Token.
 * Ohne Konto weist sich der Browser mit dem Gate-Nachweis aus (derselbe Wert wie das Gate-Cookie) und
 * schreibt unter einem selbst gewählten Anzeigenamen; ein zufälliger Geräte-Schlüssel erlaubt das Löschen
 * der eigenen Beiträge (backend/src/routes/forum.ts).
 */
@Injectable({ providedIn: 'root' })
export class ForumApiService {
  private gateWert: string | null = null;

  constructor(private readonly http: HttpClient) {}

  get anzeigename(): string {
    try { return localStorage.getItem(NAME_KEY) ?? ''; } catch { return ''; }
  }
  set anzeigename(n: string) {
    try { localStorage.setItem(NAME_KEY, n.trim()); } catch { /* ohne Speicher nur für diese Sitzung */ }
    this.namenFallback = n.trim();
  }
  private namenFallback = '';

  private geraet(): string {
    try {
      let k = localStorage.getItem(GERAET_KEY);
      if (!k) { k = crypto.randomUUID(); localStorage.setItem(GERAET_KEY, k); }
      return k;
    } catch {
      return 'sitzung-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    }
  }

  private async gate(): Promise<string> {
    if (this.gateWert !== null) return this.gateWert;
    let wert = /(?:^|;\s*)glw_gate=([a-f0-9]{64})/.exec(document.cookie)?.[1] ?? '';
    if (!wert) {
      try {
        const z = JSON.parse(localStorage.getItem(SITE_AUTH_KEY) || '{}') as { password?: string };
        if (z.password) wert = await sha256Hex(z.password + COOKIE_SALT);
      } catch { /* kein Seiten-Login gespeichert */ }
    }
    return (this.gateWert = wert);
  }

  private async kopf(): Promise<{ headers: HttpHeaders }> {
    const name = this.anzeigename || this.namenFallback;
    return {
      headers: new HttpHeaders({
        'x-glw-gate': await this.gate(),
        'x-forum-key': this.geraet(),
        'x-forum-name': encodeURIComponent(name),
      }),
    };
  }

  private async get<T>(pfad: string): Promise<T> {
    return (await this.http.get<T>(`${API_BASE_URL}/forum${pfad}`, await this.kopf()).toPromise()) as T;
  }
  private async post<T>(pfad: string, body: unknown): Promise<T> {
    return (await this.http.post<T>(`${API_BASE_URL}/forum${pfad}`, body, await this.kopf()).toPromise()) as T;
  }
  private async del(pfad: string): Promise<void> {
    await this.http.delete<void>(`${API_BASE_URL}/forum${pfad}`, await this.kopf()).toPromise();
  }

  themen(): Promise<{ threads: ForumThread[]; ich: { name: string; konto: boolean } }> {
    return this.get('/threads');
  }

  themaErstellen(title: string, body: string, kategorie: ForumKategorie): Promise<{ id: number }> {
    return this.post('/threads', { title, body, kategorie });
  }

  thema(id: number): Promise<{ thread: ForumThread; posts: ForumPost[] }> {
    return this.get(`/threads/${id}`);
  }

  antworten(id: number, body: string): Promise<{ ok: boolean }> {
    return this.post(`/threads/${id}/posts`, { body });
  }

  beitragLoeschen(id: number): Promise<void> {
    return this.del(`/posts/${id}`);
  }

  themaLoeschen(id: number): Promise<void> {
    return this.del(`/threads/${id}`);
  }
}

/** Fehlermeldung des Servers lesbar machen. */
export function forumFehler(e: unknown, standard: string): string {
  const x = e as { status?: number; error?: { error?: string; message?: string } };
  if (x?.status === 401) return 'Bitte melde dich auf der Seite an, um das Forum zu nutzen.';
  if (x?.status === 0) return 'Keine Verbindung zum Server.';
  return x?.error?.error ?? x?.error?.message ?? standard;
}

/** Initialen + Farbe für den runden Namens-Avatar. */
export function avatar(name: string): { kuerzel: string; farbe: string } {
  const teile = name.trim().split(/\s+/).filter(Boolean);
  const kuerzel = ((teile[0]?.[0] ?? '?') + (teile.length > 1 ? teile[teile.length - 1][0] : teile[0]?.[1] ?? '')).toUpperCase();
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return { kuerzel, farbe: `hsl(${h} 55% 45%)` };
}

/** „vor 5 Min.“, „gestern“, sonst Datum. */
export function wannText(iso: string): string {
  const d = new Date(iso);
  const s = (Date.now() - d.getTime()) / 1000;
  if (s < 60) return 'gerade eben';
  if (s < 3600) return `vor ${Math.floor(s / 60)} Min.`;
  if (s < 86400) return `vor ${Math.floor(s / 3600)} Std.`;
  if (s < 2 * 86400) return 'gestern';
  if (s < 7 * 86400) return `vor ${Math.floor(s / 86400)} Tagen`;
  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' });
}
