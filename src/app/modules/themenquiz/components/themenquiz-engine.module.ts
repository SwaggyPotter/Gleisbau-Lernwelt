import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { GleisFortschrittComponent } from '../../../shared/effekte/gleis-fortschritt.component';
import { QuizErgebnisComponent } from '../../../shared/effekte/quiz-ergebnis.component';
import { FrageBewertungComponent } from '../../../shared/frage-bewertung/frage-bewertung.component';
import { ThemenquizEngineComponent } from './quiz-engine.component';

/** Quiz-Engine der Wissenstests – eigenes Modul, damit andere Seiten (z. B. Trassenplan) sie einbinden können. */
@NgModule({
  declarations: [ThemenquizEngineComponent],
  imports: [CommonModule, IonicModule, FrageBewertungComponent, GleisFortschrittComponent, QuizErgebnisComponent],
  exports: [ThemenquizEngineComponent],
})
export class ThemenquizEngineModule {}
