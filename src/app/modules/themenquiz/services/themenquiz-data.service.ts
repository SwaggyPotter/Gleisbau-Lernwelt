import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, combineLatest } from 'rxjs';
import { map, shareReplay, take } from 'rxjs/operators';
import { QuizAenderungenService } from '../../../core/quiz-aenderungen/quiz-aenderungen.service';
import { ThemenquizFile, ThemenquizProgress, ThemenquizTopic } from '../models/themenquiz.models';
import { ProfilSyncService } from '../../../core/auth/services/profil-sync.service';

const STORAGE_PREFIX = 'themenquiz-progress-';

@Injectable({ providedIn: 'root' })
export class ThemenquizDataService {
  private topics$?: Observable<ThemenquizTopic[]>;
  private readonly quizCache = new Map<string, Observable<ThemenquizFile>>();

  constructor(
    private readonly http: HttpClient,
    private readonly profilSync: ProfilSyncService,
    private readonly aenderungen: QuizAenderungenService,
  ) {}

  getTopics(): Observable<ThemenquizTopic[]> {
    if (!this.topics$) {
      this.topics$ = this.http
        .get<ThemenquizTopic[]>('assets/themenquiz/topics.json')
        .pipe(shareReplay(1));
    }
    return this.topics$;
  }

  /** Originalfragen ohne Admin-Änderungen (für „Original wiederherstellen“ im Editor). */
  getOriginalQuiz(topicId: string): Observable<ThemenquizFile> {
    if (!this.quizCache.has(topicId)) {
      this.quizCache.set(
        topicId,
        this.http.get<ThemenquizFile>(`assets/themenquiz/${topicId}.json`).pipe(shareReplay(1)),
      );
    }
    return this.quizCache.get(topicId)!;
  }

  /** Fragen mit den vom Admin gespeicherten Änderungen (Texte, Antworten, Bilder). */
  getQuiz(topicId: string): Observable<ThemenquizFile> {
    return combineLatest([this.getOriginalQuiz(topicId), this.aenderungen.aenderungen$]).pipe(
      map(([quiz, ae]) => {
        const t = ae[topicId] ?? {};
        return { ...quiz, questions: quiz.questions.map(q => this.aenderungen.aufbereiten(q, t[q.id])) };
      }),
      take(1), // einmal liefern und abschließen (forkJoin/firstValueFrom bei den Aufrufern)
    );
  }

  loadProgress(topicId: string): ThemenquizProgress {
    const raw = localStorage.getItem(STORAGE_PREFIX + topicId);
    if (!raw) {
      return { quizStats: {} };
    }
    try {
      return JSON.parse(raw) as ThemenquizProgress;
    } catch {
      return { quizStats: {} };
    }
  }

  recordResult(topicId: string, questionId: string, correct: boolean, frage?: string): ThemenquizProgress {
    const state = this.loadProgress(topicId);
    const prev = state.quizStats[questionId] ?? { correct: 0, wrong: 0 };
    const next: ThemenquizProgress = {
      quizStats: {
        ...state.quizStats,
        [questionId]: {
          correct: prev.correct + (correct ? 1 : 0),
          wrong: prev.wrong + (correct ? 0 : 1),
        },
      },
    };
    localStorage.setItem(STORAGE_PREFIX + topicId, JSON.stringify(next));
    this.profilSync.melde(`themenquiz:${topicId}`, correct, { id: questionId, text: frage });
    return next;
  }
}
