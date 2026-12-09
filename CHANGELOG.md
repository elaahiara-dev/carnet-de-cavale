# Historique des versions

## Prochaine version

### Interface
- Barre d'onglets flottante en verre dépoli ; sur iPad, barre centrée avec icône et libellé côte à côte.
- Barre du haut en dégradé coucher de soleil, cartes aux ombres douces avec repère de couleur, compteurs colorés.
- Onglets internes collants translucides, boutons et choix en dégradé, cases à cocher animées.
- Barres de progression en dégradé animées, résultat du simulateur et fiche de tenue plus lisibles.
- Transitions douces entre les écrans (désactivées si « Réduire les animations » est activé).
- iPad : contenu plus large et accueil sur deux colonnes.
- Colline du décor de l'accueil adoucie (plus de bord coupé).

### Dépôt
- L'appli dans `src/`, les images dans `assets/`, le guide de publication dans `docs/`.
- Construction de `www/` regroupée dans `scripts/build-web.sh`, utilisée par Codemagic et par la CI.
- Nouvelle CI : syntaxe, construction comme Codemagic, tests iPhone/iPad et aperçus d'écrans.

## 1.0.1
- Fins : les conditions s'affichent en liste normale.

## 1.0.0
- Première version.
