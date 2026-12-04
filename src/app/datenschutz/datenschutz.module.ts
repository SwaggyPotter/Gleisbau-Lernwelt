import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { DatenschutzTextComponent } from '../shared/datenschutz/datenschutz-text.component';
import { DatenschutzPage } from './datenschutz.page';

@NgModule({
  imports: [CommonModule, IonicModule, DatenschutzTextComponent, RouterModule.forChild([{ path: '', component: DatenschutzPage }])],
  declarations: [DatenschutzPage],
})
export class DatenschutzPageModule {}
