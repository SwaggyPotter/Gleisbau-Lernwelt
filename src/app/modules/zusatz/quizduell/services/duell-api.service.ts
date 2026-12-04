import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, firstValueFrom, forkJoin, map, of } from 'rxjs';
import { API_BASE_URL } from '../../../../core/api-config';
import { ThemenquizDataService } from '../../../themenquiz/services/themenquiz-data.service';
import { ThemenquizQuestion } from '../../../themenquiz/models/themenquiz.models';

export interface DuellSpieler {
  name: string;
  bild: string | null;
  richtig: number;
  beantwortet: number;
  zeitMs: number;
}

export interface DuellKurz {
  id: string;
  kategorie: string;
  kategorieTitel: string;
  status: 'offen' | 'laeuft' | 'fertig';
  erstellt: string;
  beendet: string | null;
  ich: DuellSpieler;
  gegner: DuellSpieler | null;
  ergebnis: 'sieg' | 'niederlage' | 'unentschieden' | null;
}

export interface DuellSuchender {
  id: string;
  kategorie: string;
  kategorieTitel: string;
  erstellt: string;
  online: boolean;
  name: string;
  bild: string | null;
  siege: number;
  vorgelegt: boolean;
}

export interface DuellBilanz {
  siege: number;
  niederlagen: number;
  unentschieden: number;
  gespielt: number;
}

export interface DuellLobby {
  suchende: DuellSuchender[];
  meine: DuellKurz[];
  bilanz: DuellBilanz;
  fragenJeDuell: number;
  zeitJeFrageMs: number;
}

export interface DuellStand extends DuellKurz {
  fragen: { q: string; k: number | null }[];
  meineAntworten: { nr: number; gewaehlt: number | null; richtig: boolean; zeitMs: number }[];
  gegnerAntworten: { nr: number; richtig: boolean | null; zeitMs: number | null }[];
  zeitJeFrageMs: number;
}

export interface DuellKategorie {
  id: string;
  titel: string;
  anzahl: number;
}

export interface DuellAntwortErgebnis {
  richtig: boolean;
  k: number;
  beendet: boolean;
  neueErrungenschaften: { key: string; title: string; description: string; icon: string }[];
}

/** Kategorie „alles gemischt“ zieht aus allen Themen. */
export const GEMISCHT = 'gemischt';
const AUSGEBLENDET = ['lf01']; // LF01 ist auch im Quiz-Duell gegen Bot ausgeblendet (2026-11-15)
export const FRAGEN_JE_DUELL = 10;

/**
 * Duellmodus gegen echte Mitspieler (Tim, 2026-11-24). Backend: backend/src/routes/duelle.ts.
 * Die Fragen kommen aus den Themenquiz-Dateien (mit den Admin-Änderungen); der Server kennt nur
 * Frage-Schlüssel „thema:id“ und die richtige Antwort.
 */
@Injectable({ providedIn: 'root' })
export class DuellApiService {
  private readonly basis = `${API_BASE_URL}/duelle`;

  constructor(
    private readonly http: HttpClient,
    private readonly themenquiz: ThemenquizDataService,
  ) {}

  lobby(): Observable<DuellLobby> {
    return this.http.get<DuellLobby>(`${this.basis}/lobby`);
  }

  stand(id: string): Observable<DuellStand> {
    return this.http.get<DuellStand>(`${this.basis}/${id}`);
  }

  annehmen(id: string): Observable<{ id: string }> {
    return this.http.post<{ id: string }>(`${this.basis}/${id}/annehmen`, {});
  }

  abbrechen(id: string): Observable<void> {
    return this.http.delete<void>(`${this.basis}/${id}`);
  }

  antworten(id: string, nr: number, gewaehlt: number | null, zeitMs: number): Observable<DuellAntwortErgebnis> {
    return this.http.post<DuellAntwortErgebnis>(`${this.basis}/${id}/antwort`, { nr, gewaehlt, zeitMs });
  }

  kategorien(): Observable<DuellKategorie[]> {
    return this.themenquiz.getTopics().pipe(
      map(topics => {
        const liste = topics
          .filter(t => !AUSGEBLENDET.includes(t.topicId) && t.questionCount >= FRAGEN_JE_DUELL)
          .map(t => ({ id: t.topicId, titel: t.title, anzahl: t.questionCount }));
        const summe = liste.reduce((s, k) => s + k.anzahl, 0);
        return [{ id: GEMISCHT, titel: 'Alles gemischt', anzahl: summe }, ...liste];
      }),
    );
  }

  /** Neues Duell suchen: 10 zufällige Fragen der Kategorie ziehen und als offenes Duell anlegen. */
  async suchen(kategorie: DuellKategorie): Promise<string> {
    const themen = kategorie.id === GEMISCHT
      ? (await firstValueFrom(this.kategorien())).filter(k => k.id !== GEMISCHT).map(k => k.id)
      : [kategorie.id];
    const dateien = await firstValueFrom(forkJoin(themen.map(t => this.themenquiz.getQuiz(t))));
    const pool = dateien.flatMap(d => d.questions.map(q => ({ q: `${d.topicId}:${q.id}`, k: q.correctIndex })));
    const fragen = mischen(pool).slice(0, FRAGEN_JE_DUELL);
    const res = await firstValueFrom(
      this.http.post<{ id: string }>(this.basis, { kategorie: kategorie.id, kategorieTitel: kategorie.titel, fragen }),
    );
    return res.id;
  }

  /** Frage-Schlüssel „thema:id“ in die echten Fragen auflösen (fehlende Fragen bleiben null). */
  fragenLaden(schluessel: string[]): Observable<(ThemenquizQuestion | null)[]> {
    const themen = [...new Set(schluessel.map(s => s.split(':')[0]))];
    if (!themen.length) return of([]);
    return forkJoin(themen.map(t => this.themenquiz.getQuiz(t))).pipe(
      map(dateien => {
        const karte = new Map<string, ThemenquizQuestion>();
        for (const d of dateien) for (const q of d.questions) karte.set(`${d.topicId}:${q.id}`, q);
        return schluessel.map(s => karte.get(s) ?? null);
      }),
    );
  }
}

export function mischen<T>(liste: T[]): T[] {
  const kopie = [...liste];
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}
