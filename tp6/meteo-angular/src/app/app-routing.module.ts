import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MeteoComponent } from './meteo/meteo.component';
import { MeteoDetailComponent } from './meteo-detail/meteo-detail.component';

const appRoutes: Routes = [
  {
    path: '', // la page principale utilisera le component suivant
    component: MeteoComponent,
  },
  {
    path: 'meteo/:name', // la page affichant la météo prend comme paramètre 'name'
    component: MeteoDetailComponent, // fait l'appel AJAX et affiche les données d'openWeatherMap
  },
  {
    path: '**', // un chemin vers une page inexistante redirige vers '/'
    redirectTo: '',
    pathMatch: 'full',
  },
];

@NgModule({
  // useHash : les URL ressemblent à index.html#/meteo/Paris, ce qui évite une erreur 404
  // au rechargement d'une page sur GitHub Pages (qui ne sait pas rediriger vers index.html)
  imports: [RouterModule.forRoot(appRoutes, { useHash: true })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
