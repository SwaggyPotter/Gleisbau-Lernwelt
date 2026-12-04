import { NgModule } from '@angular/core';
import { LadeComponent } from '../../../shared/effekte/lade.component';
import { GleisFortschrittComponent } from '../../../shared/effekte/gleis-fortschritt.component';
import { QuizErgebnisComponent } from '../../../shared/effekte/quiz-ergebnis.component';
import { FrageBewertungComponent } from '../../../shared/frage-bewertung/frage-bewertung.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { GESAMTQUIZ_ROUTES } from './gesamtquiz.routes';
import { ZusatzGesamtquizPage } from './pages/gesamtquiz.page';
import { GesamtquizEngineComponent } from './components/quiz-engine.component';

@NgModule({
  declarations: [
    ZusatzGesamtquizPage,
    GesamtquizEngineComponent,
  ],
  imports: [
    CommonModule,
    FrageBewertungComponent,
    GleisFortschrittComponent,
    QuizErgebnisComponent,
    FormsModule,
    IonicModule,
    LadeComponent,
    RouterModule.forChild(GESAMTQUIZ_ROUTES),
  ],
})
export class GesamtquizModule {}
