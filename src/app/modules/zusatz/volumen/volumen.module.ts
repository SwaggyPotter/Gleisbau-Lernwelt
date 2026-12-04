import { NgModule } from '@angular/core';
import { LadeComponent } from '../../../shared/effekte/lade.component';
import { GleisFortschrittComponent } from '../../../shared/effekte/gleis-fortschritt.component';
import { QuizErgebnisComponent } from '../../../shared/effekte/quiz-ergebnis.component';
import { FrageBewertungComponent } from '../../../shared/frage-bewertung/frage-bewertung.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { VOLUMEN_ROUTES } from './volumen.routes';
import { VolumenPage } from './pages/volumen.page';
import { VolumenRechnerPage } from './pages/volumen-rechner.page';
import { VolumenQuizEngineComponent } from './components/quiz-engine.component';

@NgModule({
  declarations: [
    VolumenPage,
    VolumenRechnerPage,
    VolumenQuizEngineComponent,
  ],
  imports: [
    CommonModule,
    FrageBewertungComponent,
    GleisFortschrittComponent,
    QuizErgebnisComponent,
    FormsModule,
    IonicModule,
    LadeComponent,
    RouterModule.forChild(VOLUMEN_ROUTES),
  ],
})
export class VolumenModule {}
