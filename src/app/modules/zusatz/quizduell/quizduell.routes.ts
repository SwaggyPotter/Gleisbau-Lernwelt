import { Routes } from '@angular/router';
import { LoginPage } from './pages/login/login.page';
import { DuellPage } from './pages/duell/duell.page';
import { StatistikPage } from './pages/statistik/statistik.page';
import { ArenaPage } from './pages/arena/arena.page';
import { SpielPage } from './pages/spiel/spiel.page';

export const QUIZDUELL_ROUTES: Routes = [
  // Duellmodus gegen echte Mitspieler (2026-11-24) ist jetzt die Startseite des Quiz-Duells
  { path: '', pathMatch: 'full', component: ArenaPage },
  { path: 'spiel/:id', component: SpielPage },
  // bisheriges Duell gegen einen Bot (lokal, ohne Backend)
  { path: 'bot', component: DuellPage },
  { path: 'duell', component: DuellPage },
  { path: 'login', component: LoginPage },
  { path: 'statistik', component: StatistikPage },
];
