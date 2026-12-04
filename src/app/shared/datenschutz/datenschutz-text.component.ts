import { Component } from '@angular/core';
import { DATENSCHUTZ_STAND } from './datenschutz';

/**
 * Text der Datenschutzhinweise. Wird in der Login-Maske, im Zustimmungsfenster und unter /datenschutz gezeigt.
 * Inhalt beruht auf dem tatsächlichen Stand der App (Tabellen in backend/src/index.ts, Stand 23.11.2026).
 * Bei neuen Datenerhebungen hier ergänzen und DATENSCHUTZ_VERSION in datenschutz.ts erhöhen.
 */
@Component({
  selector: 'app-datenschutz-text',
  standalone: true,
  templateUrl: './datenschutz-text.component.html',
  styleUrls: ['./datenschutz-text.component.scss'],
})
export class DatenschutzTextComponent {
  readonly stand = DATENSCHUTZ_STAND;
}
