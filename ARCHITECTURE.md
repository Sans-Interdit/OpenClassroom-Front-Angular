# Architecture Front-end

## 1. Vue d'ensemble
L'application suit une architecture simple composée de services injectables pour la gestion des données et de composants Angular pour l'affichage des données et les interactions utilisateur.

## 2. Arborescence :

```text
src/app/
├── shared/                   # Composants UI réutilisables entre les pages
│   └── header/
├── pages/                    # Vues principales liées aux routes
├── services/
│   └── data.service.ts       # Gestion des données, cache et exposition de l'état
└── models/
    ├── entities/             # Modèles métier de référence (proches des données sources)
    │   ├── olympic.ts
    │   └── participation.ts
    └── view-model/           # Modèles adaptés aux besoins d'affichage des vues
```

## 3. Service et flux de données
- **`DataService`** centralise les données (`Olympic`) et expose l'état aux composants via le signal `olympics`.
- Les composants ne contiennent pas de jeux de données en dur : ils lisent le signal `olympics` et en extraient les données à afficher.

## 4. Entities et ViewModels
- **`entities/`** représentent la structure brute et normalisée des données. Elles servent de référence métier stable et restent indépendantes des besoins d'un écran particulier.
- **`view-model/` :** modélisent exactement ce dont les vues ont besoin (données agrégées, champs dérivés ou formatés pour l'affichage), ce qui garde les composants simples.

## 5. Préparation à une future connexion back-end
- Les entrées de données sont centralisés dans `services/data.service.ts`, et l'appel aux données mockées en JSON se fait de façon asynchrone pour simuler le comportement d'un appel au backend.
- Le traitement des données devra être amélioré via l'utilisation de DTO ou équivalent une fois l'application connecté à un backend.