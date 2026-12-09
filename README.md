# Carnet de Cavale

Guide de fan **non officiel** pour suivre sa cavale à Leonida : missions d'histoire, secondaires et cachées, simulateur de fin, générateur de tenues, boutiques et lieux, objectif 100 %.
Application iPhone et iPad (Capacitor 7), 100 % hors ligne, par **elaahïara.**

> Carnet de Cavale n'a aucun lien avec Rockstar Games ni Take-Two Interactive. L'appli ne contient aucune image ni aucun logo du jeu.

## Fonctionnalités

- **Accueil** : progression de l'histoire, prochaine mission, points de non-retour, compteurs du 100 %, sauvegarde par code.
- **Missions** : 91 missions d'histoire par chapitre, missions secondaires et secrets, à cocher.
- **Fins** : simulateur qui prédit la fin selon la relation Jason/Lucia, leurs profils et l'épargne.
- **Tenues** : générateur de looks avec la boutique où trouver chaque pièce.
- **Boutiques** : vêtements, chaussures, armes et garages, filtrables par quartier.
- Recherche globale, spoilers floutés, thème clair ou sombre, progression stockée sur l'appareil.

## Structure du dépôt

```
carnet-de-cavale/
├── src/
│   └── index.html        L'appli complète (structure, styles, données, logique)
├── assets/
│   ├── icon.png          Icône de l'appli (1024 × 1024)
│   └── splash.png        Écran de lancement
├── scripts/
│   ├── build-web.sh      Construit www/ (polices et stockage natif embarqués)
│   └── ui-qa.mjs         Tests d'interface et aperçus (iPhone, iPhone sombre, iPad)
├── docs/
│   └── PUBLICATION.md    Publier sur l'App Store depuis un iPad, pas à pas
├── .github/workflows/    Vérifications automatiques à chaque pull request
├── PRIVACY.md            Politique de confidentialité (adresse déclarée à Apple : ne pas déplacer)
├── capacitor.config.json Réglages de l'appli native (webDir : www)
└── codemagic.yaml        Compilation iOS dans le cloud et envoi sur App Store Connect
```

`www/` et `ios/` sont générés à la compilation et ne sont pas versionnés.

## Développement

```bash
npm install
bash scripts/build-web.sh                 # produit www/
npx playwright install chromium webkit
node scripts/ui-qa.mjs www                # tests d'interface et aperçus dans shots/
```

## Publication

Codemagic (workflow `ios-release`) installe les dépendances, lance `scripts/build-web.sh`, crée le projet iOS, signe et envoie le build sur App Store Connect. Guide complet : [docs/PUBLICATION.md](docs/PUBLICATION.md).

- Bundle ID : `com.elaahiara.carnetcavale`
- Politique de confidentialité : https://github.com/elaahiara-dev/carnet-de-cavale/blob/main/PRIVACY.md
- Historique : [CHANGELOG.md](CHANGELOG.md)

© elaahïara. Tous droits réservés.
