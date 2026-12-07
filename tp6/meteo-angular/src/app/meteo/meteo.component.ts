import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { MeteoItem } from '../meteoItem';

@Component({
  selector: 'app-meteo',
  templateUrl: './meteo.component.html',
  styleUrls: ['./meteo.component.css'],
})
export class MeteoComponent implements OnInit {
  city: MeteoItem = {
    name: '',
    id: 0,
    weather: null,
  };

  cityList: MeteoItem[] = [];

  // message affiché sous le formulaire (ex : ville déjà dans la liste)
  messageForm = '';

  constructor() {}

  ngOnInit() {
    const storedList = localStorage.getItem('cityList');

    if (storedList !== undefined && storedList !== null) {
      this.cityList = JSON.parse(storedList);
    } else {
      this.cityList = [];
    }
  }

  onSubmit(form: NgForm) {
    const cityName = (this.city.name ?? '').trim();

    if (cityName !== '' && this.isCityExist(cityName) === false) {
      const currentCity = new MeteoItem();
      currentCity.name = cityName;
      this.cityList.push(currentCity);

      this.saveCityList();
      this.messageForm = '';
      // remise à zéro du champ de saisie (sans afficher les messages d'erreur)
      form.resetForm({ name: '' });

      console.log(cityName, 'ajouté à la liste');
    } else {
      this.messageForm = cityName + ' existe déjà dans la liste';
      console.log(cityName, 'existe déjà dans la liste');
    }
  }

  remove(_city: MeteoItem) {
    // 'filter' retourne une liste avec tous les items ayant un nom différent de _city.name
    this.cityList = this.cityList.filter(
      (item: MeteoItem) => item.name != _city.name
    );
    this.saveCityList();
  }

  isCityExist(_cityName: string) {
    // 'filter' retourne une liste contenant tous les items ayant un nom égal à _cityName
    return (
      this.cityList.filter(
        (item: MeteoItem) => item.name?.toUpperCase() == _cityName.toUpperCase()
      ).length > 0
    );
  }

  saveCityList() {
    localStorage.setItem('cityList', JSON.stringify(this.cityList));
  }
}
