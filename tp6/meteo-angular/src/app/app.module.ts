// debut du fichier
import { LOCALE_ID, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DatePipe, registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { MeteoComponent } from './meteo/meteo.component';
import { MeteoDetailComponent } from './meteo-detail/meteo-detail.component';

// dates affichées en français (lundi, mardi, janvier...)
registerLocaleData(localeFr);

@NgModule({
  declarations: [AppComponent, MeteoComponent, MeteoDetailComponent],
  imports: [
    BrowserModule,
    FormsModule,
    ReactiveFormsModule,
    // le routage est décrit dans app-routing.module.ts
    AppRoutingModule,
  ],
  providers: [DatePipe, { provide: LOCALE_ID, useValue: 'fr' }],
  bootstrap: [AppComponent],
})
export class AppModule {}
