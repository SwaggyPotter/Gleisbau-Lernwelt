import { NgModule, isDevMode } from '@angular/core';
import { MeldeFlaggeComponent } from './core/melde-flagge/melde-flagge.component';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ServiceWorkerModule } from '@angular/service-worker';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { SiteGateComponent } from './core/site-gate/site-gate.component';
import { DatenschutzTextComponent } from './shared/datenschutz/datenschutz-text.component';
import { DatenschutzZustimmungComponent } from './shared/datenschutz/datenschutz-zustimmung.component';
import { ChatWidgetComponent } from './core/chat/chat-widget.component';
import { PostfachWidgetComponent } from './core/postfach/postfach-widget.component';
import { ProfilWidgetComponent } from './core/profil/profil-widget.component';
import { LernKalenderComponent } from './shared/effekte/lern-kalender.component';
import { AuthInterceptor } from './core/auth/interceptors/auth.interceptor';

@NgModule({
  declarations: [AppComponent, SiteGateComponent, ChatWidgetComponent, MeldeFlaggeComponent, PostfachWidgetComponent, ProfilWidgetComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    IonicModule.forRoot(),
    AppRoutingModule,
    DatenschutzTextComponent,
    DatenschutzZustimmungComponent,
    LernKalenderComponent,
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:5000',
    }),
  ],
  providers: [{ provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }],
  bootstrap: [AppComponent],
})
export class AppModule {}
