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
  ├── shared/    (UI : angular components)\
  │   └── header/\
  ├── pages/     (UI : angular components)\
  ├── services/  (singleton pattern + proxy pattern / cache)\
  │   └── data.service.ts\
  └── models/    (constructor pattern?)\
      ├── Entities/\
      │   ├── Olympic.ts\
      │   └── Participation.ts\
      └── ViewModel/

# Anti-pattern relevés :
