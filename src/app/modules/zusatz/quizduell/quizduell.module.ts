import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { QUIZDUELL_ROUTES } from './quizduell.routes';
import { LoginPage } from './pages/login/login.page';
import { DuellPage } from './pages/duell/duell.page';
import { StatistikPage } from './pages/statistik/statistik.page';
import { ArenaPage } from './pages/arena/arena.page';
import { SpielPage } from './pages/spiel/spiel.page';
import { DuellFrageComponent } from './components/duell-frage/duell-frage.component';
import { GleisFortschrittComponent } from '../../../shared/effekte/gleis-fortschritt.component';
import { LadeComponent } from '../../../shared/effekte/lade.component';

@NgModule({
  declarations: [LoginPage, DuellPage, StatistikPage, ArenaPage, SpielPage, DuellFrageComponent],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild(QUIZDUELL_ROUTES),
    GleisFortschrittComponent,
    LadeComponent,
  ],
})
export class QuizduellModule {}
