// ⚠️ Remplacez par VOTRE clé : https://home.openweathermap.org/api_keys
const API_KEY = "71d6d0ef076e7f2bc131a1a81a91b378";

var app;
window.onload = function () {
    app = new Vue({
        el: "#weatherApp", // cible l'élément HTML où nous pouvons utiliser toutes les variables ci-dessous
        data: {
            // indicateur de chargement de l'application
            loaded: false,

            // variable utilisée dans le formulaire via v-model
            formCityName: "",

            message: "WebApp Loaded.",
            messageForm: "",

            // liste des villes saisies, initialisée avec Paris
            cityList: [
                {
                    name: "Paris",
                },
            ],

            // contiendra les données météo reçues d'OpenWeatherMap
            cityWeather: null,

            // indicateur de chargement
            cityWeatherLoading: false,
        },

        // 'mounted' est exécuté une fois l'application VUE totalement disponible
        mounted: function () {
            this.loaded = true;
            this.readData();
        },

        methods: {
            readData: function (event) {
                console.log("JSON.stringify(this.cityList)", JSON.stringify(this.cityList));
                console.log("this.loaded:", this.loaded);
            },

            // ajout d'une ville à la liste
            addCity: function (event) {
                event.preventDefault(); // ne pas recharger la page à la soumission du formulaire

                const cityName = this.formCityName.trim();
                if (cityName === "") {
                    return;
                }

                if (this.isCityExist(cityName)) {
                    this.messageForm = "existe déjà";
                } else {
                    this.cityList.push({ name: cityName });

                    // remise à zéro du message sous le formulaire et du champ de saisie
                    this.messageForm = "";
                    this.formCityName = "";
                }
            },

            // teste si la ville est déjà dans la liste (sans tenir compte de la casse)
            isCityExist: function (_cityName) {
                return (
                    this.cityList.filter(
                        (item) => item.name.toUpperCase() == _cityName.toUpperCase()
                    ).length > 0
                );
            },

            // suppression d'une ville de la liste
            remove: function (_city) {
                this.cityList = this.cityList.filter((item) => item.name != _city.name);
            },

            // demande de la météo à OpenWeatherMap pour une ville de la liste
            meteo: function (_city) {
                this.fetchWeather(
                    `q=${encodeURIComponent(_city.name)}`,
                    _city.name
                );
            },

            // BONUS : météo selon la position GPS de l'utilisateur
            myPosition: function () {
                if (!navigator.geolocation) {
                    this.message = "La géolocalisation n'est pas supportée par ce navigateur.";
                    return;
                }
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        this.fetchWeather(
                            `lat=${position.coords.latitude}&lon=${position.coords.longitude}`,
                            "votre position"
                        );
                    },
                    () => {
                        this.message = "Impossible d'obtenir votre position (accès refusé ou indisponible).";
                    }
                );
            },

            // appel AJAX avec fetch (utilisé par meteo et myPosition)
            fetchWeather: function (query, label) {
                this.cityWeatherLoading = true;

                fetch(
                    `https://api.openweathermap.org/data/2.5/weather?${query}&units=metric&lang=fr&appid=${API_KEY}`
                )
                    .then((response) => response.json())
                    .then((json) => {
                        this.cityWeatherLoading = false;

                        // 200 = OK ; 404 = ville introuvable ; 401 = clé invalide
                        if (json.cod == 200) {
                            this.cityWeather = json;
                            this.message = null;
                        } else {
                            this.cityWeather = null;
                            this.message = "Météo introuvable pour " + label + " (" + json.message + ")";
                        }
                    })
                    .catch((error) => {
                        this.cityWeatherLoading = false;
                        this.cityWeather = null;
                        this.message = "Erreur réseau : " + error;
                    });
            },
        },

        computed: {
            // heure de la mesure
            cityWheaterDate: function () {
                return this.formatTime(this.cityWeather ? this.cityWeather.dt : null);
            },
            cityWheaterSunrise: function () {
                return this.formatTime(this.cityWeather ? this.cityWeather.sys.sunrise : null);
            },
            cityWheaterSunset: function () {
                return this.formatTime(this.cityWeather ? this.cityWeather.sys.sunset : null);
            },

            // vitesse du vent : OpenWeatherMap donne des m/s en unités métriques -> km/h
            windKmh: function () {
                return this.cityWeather ? Math.round(this.cityWeather.wind.speed * 3.6) : 0;
            },

            // classe CSS de l'icône météo (jour ou nuit selon le code d'icône, ex: "10n")
            weatherIconClass: function () {
                if (this.cityWeather === null) {
                    return "";
                }
                const weather = this.cityWeather.weather[0];
                const moment = weather.icon.endsWith("n") ? "night" : "day";
                return "wi wi-owm-" + moment + "-" + weather.id;
            },

            // calcul de la zone d'affichage de la carte OpenStreetMap
            openStreetMapArea: function () {
                if (this.cityWeather !== null) {
                    // plus on zoome, plus la bbox est petite
                    const zoom = 8;
                    const delta = 0.05 / Math.pow(2, zoom - 10);

                    const bboxEdges = {
                        south: this.cityWeather.coord.lat - delta,
                        north: this.cityWeather.coord.lat + delta,
                        west: this.cityWeather.coord.lon - delta,
                        east: this.cityWeather.coord.lon + delta,
                    };

                    return `${bboxEdges.west}%2C${bboxEdges.south}%2C${bboxEdges.east}%2C${bboxEdges.north}`;
                } else {
                    return "";
                }
            },
        },
    });
};

// Ajoute la méthode formatTime à Vue (heure "H:MM" à partir d'un timestamp en secondes)
Vue.prototype.formatTime = function (timestamp) {
    if (timestamp === null || timestamp === undefined) {
        return "";
    }
    const date = new Date(timestamp * 1000);
    const minutes = date.getMinutes() < 10 ? "0" + date.getMinutes() : date.getMinutes();
    return date.getHours() + ":" + minutes;
};
