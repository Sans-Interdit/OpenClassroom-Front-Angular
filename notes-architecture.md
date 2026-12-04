# Notes à main levée :
- Responsive à faire : schéma pie, padding vertical?, textes?, comprendre colonnes

- State pattern pour gestions (données virtuellement async)

- données à définir, suivre interfaces envoyés "src/app/models/" (gestion null nécessaire?) :
export interface Participation {
    id: number,
    year: number,
    city: string,
    medalsCount: number,
    athleteCount: number
}
export interface Olympic {
    id: number,
    country: string,
    participations: Participation[]
}

- DataService dans "src/app/services/data.service.ts" : à creer, Singleton?, rôle : "centralise toutes les données (zéro tableau en dur dans les composants)"

- "src/app/pages/country/country.component.ts" et "src/app/pages/home/home.component.ts" : traitement et conversion de données : à déplacer dans DataService? (anti-pattern)

- "src/app/pages/country/country.component.html" et "src/app/pages/home/home.component.html" : header à fusionner en HeaderComponent

- not found à ajouter pour url/country/pas_pays

- creer README.md et ARCHITECTURE.md

# Matrice des taches (importance/complexité) :
![Matrice des taches](docs/matrice.png "Matrice des taches")

# Architecture envisagée :

src/app/\
  ├── shared/                   (UI à réutiliser entre les pages : composants Angular)\
  │   └── header/\
  ├── pages/                    (UI principaux, liés aux routes : composants Angular)\
  ├── services/                 (Outils de gestion des données principaux)\
  │   └── data.service.ts\      (DataService utilisant un Singleton pattern et un Proxy pattern pour mise en cache)
  └── models/                   (Classes et Interfaces pour un typage strict)\
      ├── Entities/             (Modèles proches de la base de données : sources de vérités)\
      │   ├── Olympic.ts\
      │   └── Participation.ts\
      └── ViewModel/            (Modèles proches des données nécessaire à l'UI)

# Anti-pattern relevés :
Dans home.component.ts :
![Anti-pattern home](docs/anti-pattern-home.png "Anti-pattern home")

Dans country.component.ts :
![Anti-pattern country](docs/anti-pattern-country.png "Anti-pattern country")
