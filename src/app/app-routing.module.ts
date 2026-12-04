import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { siteGateGuard } from './core/site-gate/site-gate.guard';
import { authGuard } from './core/auth/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    // Erlaubt ohne Login nur Routen mit `data: { oeffentlich: true }` --
    // siehe site-gate.guard.ts.
    canActivateChild: [siteGateGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadChildren: () => import('./dashboard/dashboard.module')
          .then(m => m.DashboardPageModule)
      },
      {
        path: 'oeffentlich',
        data: { oeffentlich: true },
        loadChildren: () => import('./modules/oeffentlich/oeffentlich.module')
          .then(m => m.OeffentlichModule)
      },
      {
        path: 'themenquiz/:topicId',
        loadChildren: () => import('./modules/themenquiz/themenquiz.module')
          .then(m => m.ThemenquizModule)
      },
      {
        path: 'zusatz/nivellieren',
        loadChildren: () => import('./modules/zusatz/nivellieren/lernfeld-02.module')
          .then(m => m.NivellierenModule)
      },
      {
        path: 'zusatz/volumen',
        loadChildren: () => import('./modules/zusatz/volumen/volumen.module')
          .then(m => m.VolumenModule)
      },
      {
        path: 'zusatz/prozentrechnung',
        loadChildren: () => import('./modules/zusatz/prozentrechnung/prozentrechnung.module')
          .then(m => m.ProzentrechnungModule)
      },
      {
        path: 'zusatz/quizshow',
        loadChildren: () => import('./modules/zusatz/quizshow/quizshow.module')
          .then(m => m.QuizshowModule)
      },
      {
        path: 'zusatz/trassenplan',
        loadChildren: () => import('./modules/zusatz/trassenplan/trassenplan.module')
          .then(m => m.TrassenplanModule)
      },
      {
        path: 'zusatz/gesamtquiz',
        loadChildren: () => import('./modules/zusatz/gesamtquiz/gesamtquiz.module')
          .then(m => m.GesamtquizModule)
      },
      {
        path: 'zusatz/materialrechner',
        loadChildren: () => import('./modules/zusatz/materialrechner/materialrechner.module')
          .then(m => m.MaterialrechnerModule)
      },
      {
        path: 'zusatz/nivellierlatte',
        // Offiziell freigegeben: ohne Login zugaenglich, siehe OEFFENTLICH_FREIGEGEBENE_IDS
        // in modules/oeffentlich/pages/oeffentlich.page.ts.
        data: { oeffentlich: true },
        loadChildren: () => import('./modules/zusatz/nivellierlatte/nivellierlatte.module')
          .then(m => m.NivellierlatteModule)
      },
      {
        path: 'zusatz/tycoon',
        canActivate: [authGuard],
        loadChildren: () => import('./modules/zusatz/tycoon/tycoon.module')
          .then(m => m.TycoonModule)
      },
      {
        path: 'zusatz/schienenmesser',
        loadChildren: () => import('./modules/zusatz/schienenmesser/schienenmesser.module')
          .then(m => m.SchienenmesserModule)
      },
      {
        path: 'zusatz/schienenraten',
        loadChildren: () => import('./modules/zusatz/schienenraten/schienenraten.module')
          .then(m => m.SchienenratenModule)
      },
      {
        path: 'zusatz/kleineisen',
        loadChildren: () => import('./modules/zusatz/kleineisen/kleineisen.module')
          .then(m => m.KleineisenModule)
      },
      {
        path: 'zusatz/quizduell',
        loadChildren: () => import('./modules/zusatz/quizduell/quizduell.module')
          .then(m => m.QuizduellModule)
      },
      // Trassierungsrechner entfernt (2026-11-10, doppelt zu Formelsammlung + Trassenplan) – alte Links umleiten
      { path: 'zusatz/trassierung', redirectTo: 'berufsschule/formelsammlung', pathMatch: 'full' },
      {
        path: 'zusatz/weichenrechner',
        loadChildren: () => import('./modules/zusatz/weichenrechner/weichenrechner.module')
          .then(m => m.WeichenrechnerModule)
      },
      {
        path: 'zusatz/schienendehnung',
        loadChildren: () => import('./modules/zusatz/schienendehnung/schienendehnung.module')
          .then(m => m.SchienendehnungModule)
      },
      {
        path: 'zusatz/schotterbett',
        loadChildren: () => import('./modules/zusatz/schotterbett/schotterbett.module')
          .then(m => m.SchotterbettModule)
      },
      {
        path: 'zusatz/pruefungssimulation',
        loadChildren: () => import('./modules/zusatz/pruefungssimulation/pruefungssimulation.module')
          .then(m => m.PruefungssimulationModule)
      },
      {
        path: 'postfach',
        loadChildren: () => import('./modules/postfach/postfach.module')
          .then(m => m.PostfachModule)
      },
      {
        path: 'zusatz/lernfortschritt',
        loadChildren: () => import('./modules/zusatz/lernfortschritt/lernfortschritt.module')
          .then(m => m.LernfortschrittModule)
      },
      {
        path: 'bibliothek',
        loadChildren: () => import('./modules/bibliothek/bibliothek.module')
          .then(m => m.BibliothekModule)
      },
      {
        path: 'zusatz/glossar',
        loadChildren: () => import('./modules/zusatz/glossar/glossar.module')
          .then(m => m.GlossarModule)
      },
      {
        path: 'zusatz/baumaschinen',
        loadChildren: () => import('./modules/zusatz/baumaschinen/baumaschinen.module')
          .then(m => m.BaumaschinenModule)
      },
      {
        path: 'berufsschule/formelsammlung',
        loadChildren: () => import('./modules/berufsschule/formelsammlung/formelsammlung.module')
          .then(m => m.FormelsammlungModule)
      },
      {
        // seit 2026-11-15 für alle mit Seiten-Login (Seiten-Gate-Guard gilt weiter), kein Konto nötig
        path: 'forum',
        loadChildren: () => import('./modules/forum/forum.module')
          .then(m => m.ForumModule)
      },
      {
        path: 'konto',
        loadChildren: () => import('./modules/konto/konto.module')
          .then(m => m.KontoModule)
      },
      {
        path: 'offline',
        loadChildren: () => import('./modules/offline/offline.module')
          .then(m => m.OfflineModule)
      },
      // Alte Kategorie-Ansicht ist durch den Homescreen ersetzt (Tim, 2026-10-19).
      { path: 'kategorie/:id', redirectTo: 'dashboard' },
      {
        path: 'modelle',
        loadChildren: () => import('./modelle/modelle.module')
          .then(m => m.ModellePageModule)
      },
      { path: 'apps', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'bildnachweise',
        loadChildren: () => import('./bildnachweise/bildnachweise.module')
          .then(m => m.BildnachweisePageModule)
      },
      {
        path: 'bahnspiel-assets',
        loadChildren: () => import('./bahnspiel-assets/bahnspiel-assets.module')
          .then(m => m.BahnspielAssetsPageModule)
      },
      {
        path: 'quellenverzeichnis',
        loadChildren: () => import('./quellenverzeichnis/quellenverzeichnis.module')
          .then(m => m.QuellenverzeichnisPageModule)
      },
      {
        path: 'datenschutz',
        data: { oeffentlich: true },
        loadChildren: () => import('./datenschutz/datenschutz.module')
          .then(m => m.DatenschutzPageModule)
      },
      {
        path: 'rechte',
        loadChildren: () => import('./rechte/rechte.module')
          .then(m => m.RechtePageModule)
      },
      { path: '**', redirectTo: 'dashboard' }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
