import { NgModule } from '@angular/core';
import { LadeComponent } from '../../../shared/effekte/lade.component';
import { GleisFortschrittComponent } from '../../../shared/effekte/gleis-fortschritt.component';
import { QuizErgebnisComponent } from '../../../shared/effekte/quiz-ergebnis.component';
import { FrageBewertungComponent } from '../../../shared/frage-bewertung/frage-bewertung.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { PROZENTRECHNUNG_ROUTES } from './prozentrechnung.routes';
import { ProzentrechnungPage } from './pages/prozentrechnung.page';
import { ProzentRechnerPage } from './pages/prozent-rechner.page';
import { ProzentrechnungQuizEngineComponent } from './components/quiz-engine.component';

@NgModule({
  declarations: [
    ProzentrechnungPage,
    ProzentRechnerPage,
    ProzentrechnungQuizEngineComponent,
  ],
  imports: [
    CommonModule,
    FrageBewertungComponent,
    GleisFortschrittComponent,
    QuizErgebnisComponent,
    FormsModule,
    IonicModule,
    LadeComponent,
    RouterModule.forChild(PROZENTRECHNUNG_ROUTES),
  ],
})
export class ProzentrechnungModule {}
