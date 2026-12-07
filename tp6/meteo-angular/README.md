# Météo avec Angular (TP6)

Application web qui affiche la météo des villes saisies par l'utilisateur, réalisée avec **Angular 17** et l'API **OpenWeatherMap**.

🔗 **Application en ligne :** https://asmh029.github.io/aw3ir/tp6/meteo-angular/build/browser/index.html

## Fonctionnalités

- Saisie d'une ville avec validation (obligatoire, 3 caractères minimum) et compteur de caractères
- Liste des villes sauvegardée dans le `localStorage` du navigateur (ajout, suppression, détection des doublons)
- Page de détail d'une ville : température, description, nuages, humidité, vent, lever et coucher du soleil, carte OpenStreetMap
- Prévisions sur les 5 prochains jours (température min/max, icône et description)
- Icônes météo (weather-icons) et mise en forme avec Bootstrap

## Prérequis

- [Node.js](https://nodejs.org/) (version LTS)
- Angular CLI : `npm install -g @angular/cli`
- Une clé API gratuite OpenWeatherMap : https://home.openweathermap.org/api_keys

## Installation

```bash
cd meteo-angular
npm install
```

## Configuration de la clé API

Renseigner la clé OpenWeatherMap dans le fichier `src/app/services/meteo.service.ts` :

```ts
const API_KEY = 'VOTRE_CLE_OPENWEATHERMAP';
```

## Lancer l'application en local

```bash
ng serve --open
```

L'application s'ouvre sur http://localhost:4200/ et se recharge automatiquement à chaque modification du code.

## Compiler (build) pour GitHub Pages

```bash
ng build --base-href /aw3ir/tp6/meteo-angular/build/browser/ --output-path build
```

Le projet compilé est généré dans le dossier `build/browser/`. C'est le contenu de ce dossier qui est publié sur GitHub Pages.

## Structure du projet

```
src/app/
├── app.component.*          composant racine (titre, barre de navigation, router-outlet)
├── app.module.ts            module principal (formulaires, dates en français)
├── app-routing.module.ts    routes : accueil et météo d'une ville (météo/:name)
├── meteoItem.ts             modèle d'une ville
├── meteo/                   composant : formulaire et liste des villes
├── meteo-detail/            composant : météo du jour et prévisions sur 5 jours
└── services/meteo.service.ts  appels à l'API OpenWeatherMap
```

## Notes

- Les routes utilisent le mode `useHash` (adresses de la forme `index.html#/meteo/Paris`) pour éviter une erreur 404 au rechargement d'une page sur GitHub Pages.
- Le dossier `node_modules` n'est pas versionné : il se recrée avec `npm install`.

---

Projet réalisé dans le cadre du Master 3IR (TP AW) — Mohamed Houssem AHMED SEGHIR.
