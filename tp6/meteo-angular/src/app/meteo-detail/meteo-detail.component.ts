import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MeteoService } from '../services/meteo.service';

// prévision résumée pour une journée
export interface DayForecast {
  date: number; // timestamp (ms) décalé à l'heure locale de la ville, à afficher en UTC
  min: number;
  max: number;
  weatherId: number;
  description: string;
}

@Component({
  selector: 'app-meteo-detail',
  templateUrl: './meteo-detail.component.html',
  styleUrls: ['./meteo-detail.component.css'],
})
export class MeteoDetailComponent implements OnInit {
  meteo: any;
  latlon: string = '';
  osmUrl: SafeResourceUrl | null = null; // carte OpenStreetMap
  forecast: DayForecast[] = []; // météo des 5 prochains jours
  error: string | null = null;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private meteoService: MeteoService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit() {
    // on s'abonne au paramètre 'name' (path: 'meteo/:name') pour se mettre à jour si l'URL change
    this.route.paramMap.subscribe(() => this.getMeteo());
  }

  getMeteo(): void {
    const name = this.route.snapshot.paramMap.get('name');

    console.log('getmeteo pour', name);
    if (!name) {
      return;
    }

    this.loading = true;
    this.error = null;
    this.meteo = null;
    this.forecast = [];

    this.meteoService
      .getMeteo(name)
      .then((response) => {
        this.meteo = response;
        this.latlon = `${this.meteo.coord.lat},${this.meteo.coord.lon}`;
        this.osmUrl = this.buildMapUrl(this.meteo.coord.lat, this.meteo.coord.lon);
        this.loading = false;
        this.getForecast(name);
      })
      .catch((fail) => {
        this.error = String(fail);
        this.loading = false;
      });
  }

  // prévisions sur 5 jours
  private getForecast(name: string): void {
    this.meteoService
      .getForecast(name)
      .then((response) => {
        this.forecast = this.groupByDay(response);
      })
      .catch((fail) => console.error(fail));
  }

  // regroupe les mesures (toutes les 3 h) par jour : min, max et icône de la mesure la plus proche de midi
  private groupByDay(response: any): DayForecast[] {
    const timezone: number = response.city.timezone; // décalage horaire de la ville (secondes)
    const todayKey = this.dayKey(this.meteo.dt, this.meteo.timezone ?? timezone);

    const days = new Map<string, any[]>();
    for (const item of response.list) {
      const key = this.dayKey(item.dt, timezone);
      if (!days.has(key)) {
        days.set(key, []);
      }
      days.get(key)!.push(item);
    }

    const result: DayForecast[] = [];
    for (const [key, items] of days) {
      if (key <= todayKey) {
        continue; // on ne garde que les jours suivants
      }
      // mesure la plus proche de midi (heure locale)
      const noon = items.reduce((best, item) =>
        Math.abs(this.hour(item.dt, timezone) - 12) < Math.abs(this.hour(best.dt, timezone) - 12)
          ? item
          : best
      );
      result.push({
        date: (items[0].dt + timezone) * 1000,
        min: Math.min(...items.map((i) => i.main.temp_min)),
        max: Math.max(...items.map((i) => i.main.temp_max)),
        weatherId: noon.weather[0].id,
        description: noon.weather[0].description,
      });
    }
    return result.slice(0, 5);
  }

  private dayKey(timestamp: number, timezone: number): string {
    return new Date((timestamp + timezone) * 1000).toISOString().slice(0, 10);
  }

  private hour(timestamp: number, timezone: number): number {
    return new Date((timestamp + timezone) * 1000).getUTCHours();
  }

  // URL de l'iframe OpenStreetMap centrée sur la ville
  private buildMapUrl(lat: number, lon: number): SafeResourceUrl {
    const zoom = 8;
    const delta = 0.05 / Math.pow(2, zoom - 10);
    const bbox = `${lon - delta}%2C${lat - delta}%2C${lon + delta}%2C${lat + delta}`;
    const url = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lon}`;
    // Angular bloque par défaut les URL dynamiques dans une iframe : on indique que celle-ci est sûre
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  // classe CSS de l'icône météo (jour ou nuit selon le code d'icône, ex : "10n")
  iconClass(id: number, icon?: string): string {
    const moment = icon && icon.endsWith('n') ? 'night' : 'day';
    return `wi wi-owm-${moment}-${id}`;
  }

  // OpenWeatherMap donne des m/s en unités métriques -> km/h
  get windKmh(): number {
    return this.meteo ? Math.round(this.meteo.wind.speed * 3.6) : 0;
  }
}
