# Carnet de Cavale

Guide de fan **non officiel** pour suivre sa cavale à Leonida : missions d'histoire, secondaires et cachées, simulateur de fin, boutiques et lieux, objectif 100 %.
Application iPhone et iPad (Capacitor 7), 100 % hors ligne, par **elaahïara.**

> Carnet de Cavale n'a aucun lien avec Rockstar Games ni Take-Two Interactive. L'appli ne contient aucune image ni aucun logo du jeu.

## Fonctionnalités

- **Ton 100 %** (accueil) : score global, anneaux par catégorie, progression de l'histoire, prochaine mission, points de non-retour, compteurs du 100 % (boutons ou saisie directe), sauvegarde par code. Les quatre tuiles servent de raccourcis.
- **Missions** : 91 missions d'histoire par chapitre, missions secondaires et secrets, à cocher. La mission à suivre est repérée ; cocher une mission plus loin propose de cocher les précédentes.
- **Fins** : simulateur qui prédit la fin selon la relation Jason/Lucia, leurs profils et l'épargne. La fin prévue reste affichée sous l'en-tête pendant les réglages.
- **Boutiques** : vêtements (avec les tenues repérées en magasin), chaussures, armes et garages, filtrables par enseigne, quartier ou comté (sans se soucier des accents).
- Recherche globale avec suggestions, spoilers floutés, mode nuit, progression stockée sur l'appareil.
- Chaque onglet retient où l'on s'était arrêté ; toucher l'onglet ouvert remonte en haut. Les suppressions et la remise à zéro s'annulent pendant quelques secondes.

## Structure du dépôt

```
carnet-de-cavale/
├── src/
│   ├── index.html        L'appli complète (structure, données, logique)
│   └── app.css           Le style « Menu pause »
├── assets/
│   ├── icon.png          Icône de l'appli (1024 × 1024) ; icon-sombre et icon-teintee : versions iOS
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

## Repères dans le code

Tout est dans `src/index.html`, dans cet ordre : styles de base, les cinq vues, la couche « design 1.1 », la couche « finition », puis le script (données, état et sauvegarde, rendu de chaque vue, navigation, recherche, événements).

- **Sauvegarde** : l'objet `S` (clé `carnet-cavale-v1`, code `CAVALE1:`). Tout nouveau champ passe par `blank()` et `clean()`, avec une valeur par défaut pour les anciennes sauvegardes.
- **Texte affiché** : toujours via `esc()`, qui échappe le HTML et pose les espaces insécables du français.
- **Message du bas** : `toast("Texte")`, ou `toast("Texte", {label: "Annuler", fn})` pour proposer une action.
- **Raccourcis** : `data-go="vue:sous-onglet:repère"` sur n'importe quel bouton (par exemple `missions:story:m38`).
- **Couleurs** : variables `--pink`, `--teal`, `--sun`, `--card`, `--ink`…, définies pour le clair et le sombre. Pas de couleur en dur pour un fond ou un texte courant.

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
