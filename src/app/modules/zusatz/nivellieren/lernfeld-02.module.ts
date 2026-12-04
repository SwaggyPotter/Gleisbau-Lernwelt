import { NgModule } from '@angular/core';
import { LadeComponent } from '../../../shared/effekte/lade.component';
import { GleisFortschrittComponent } from '../../../shared/effekte/gleis-fortschritt.component';
import { QuizErgebnisComponent } from '../../../shared/effekte/quiz-ergebnis.component';
import { FrageBewertungComponent } from '../../../shared/frage-bewertung/frage-bewertung.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { NIVELLIEREN_ROUTES } from './lernfeld-02.routes';
import { NivellierenPage } from './pages/lernfeld-02.page';
import { QuizEngineComponent } from './components/quiz-engine.component';

@NgModule({
  declarations: [
    NivellierenPage,
    QuizEngineComponent,
  ],
  imports: [
    CommonModule,
    FrageBewertungComponent,
    GleisFortschrittComponent,
    QuizErgebnisComponent,
    FormsModule,
    IonicModule,
    LadeComponent,
    RouterModule.forChild(NIVELLIEREN_ROUTES),
  ],
})
export class NivellierenModule {}
