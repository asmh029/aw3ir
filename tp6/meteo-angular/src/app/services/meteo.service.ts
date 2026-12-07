import { Injectable } from '@angular/core';

// ⚠️ Remplacez par VOTRE clé : https://home.openweathermap.org/api_keys
const API_KEY = '71d6d0ef076e7f2bc131a1a81a91b378';
const API_URL = 'https://api.openweathermap.org/data/2.5';

@Injectable({ providedIn: 'root' })
export class MeteoService {
  constructor() {}

  // météo actuelle d'une ville
  getMeteo(name: string): Promise<any> {
    console.log('from service', name);
    return this.call('weather', name);
  }

  // prévisions sur 5 jours (une mesure toutes les 3 heures)
  getForecast(name: string): Promise<any> {
    return this.call('forecast', name);
  }

  private call(endpoint: string, name: string): Promise<any> {
    return fetch(
      `${API_URL}/${endpoint}/?q=${encodeURIComponent(name)}&units=metric&lang=fr&appid=${API_KEY}`
    )
      .then((response) => response.json())
      .then((json) => {
        // test du code retour : 200 = OK ; 404 = ville introuvable ; 401 = clé invalide
        if (json.cod == 200) {
          return Promise.resolve(json);
        } else {
          const message = 'Météo introuvable pour ' + name + ' (' + json.message + ')';
          console.error(message);
          return Promise.reject(message);
        }
      });
  }
}
