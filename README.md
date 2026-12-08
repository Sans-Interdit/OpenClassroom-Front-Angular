# Olympic Games

Application web Angular permettant de visualiser et d'analyser les performances historiques des pays participants aux Jeux Olympiques (nombre de participations, total de médailles et évolution par édition).

## Installation et lancement

### Prérequis
- Node.js
- Angular CLI

### Installation
```bash
npm install
```

### Lancement en développement
```bash
ng serve
```
Accessible sur `http://localhost:4200/`.

## Fonctionnalités
- **Home page / Dashboard** : présentation globale des données olympiques via un diagramme circulaire.
- **Country page** : consultation des statisques et de l'évolution du pays sélectionné via un diagramme linéaire.
- **Données mockées** : chargement asynchrone depuis le fichier JSON local (`olympic.json`).

## Structure du projet
Aperçu rapide de l'organisation du code :
- `src/app/pages/` : pages associées aux routes
- `src/app/shared/` : composants d'interface réutilisables
- `src/app/services/` : récupération et mise à disposition des données
- `src/app/models/` : structures de données et modèles d'affichage

Pour le détail de l'organisation, des signaux et des choix de conception, voir [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## Limites actuelles
Le projet a été prévu pour l'implémentation future d'un backend pour la récupération des données, mais certaines fonctionnalités comme l'ajout d'un DTO à ce front-end restent à prévoir.

# Captures d'ecrans de l'UI (desktop et mobile) :
![Dashboard desktop](docs/screenshots/dashboard_desktop.png "Dashboard desktop")
![Country desktop](docs/screenshots/country_desktop.png "Country desktop")
![Dashboard mobile](docs/screenshots/dashboard_mobile.png "Dashboard mobile")
![Country mobile](docs/screenshots/country_mobile.png "Country mobile")