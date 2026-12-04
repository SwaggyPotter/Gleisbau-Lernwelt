import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { BibliothekPage } from './bibliothek.page';

@NgModule({
  declarations: [BibliothekPage],
  imports: [CommonModule, IonicModule, RouterModule.forChild([{ path: '', component: BibliothekPage }])],
})
export class BibliothekModule {}
