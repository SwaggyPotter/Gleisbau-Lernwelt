import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { KLEINEISEN_ROUTES } from './kleineisen.routes';
import { KleineisenPage } from './pages/kleineisen.page';

@NgModule({
  declarations: [KleineisenPage],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild(KLEINEISEN_ROUTES),
  ],
})
export class KleineisenModule {}
