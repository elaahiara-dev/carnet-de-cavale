# Historique des versions

## 1.4.1

- **Icône** : nouvelle icône (cabriolet face au coucher de soleil), avec ses versions sombre et teintée pour iOS.
- **Écran de lancement** : fond de nuit, comme l'appli (plus d'éclair rose à l'ouverture).
- **iPhone Duo** : l'appli occupe tout l'écran, plié, déplié, à l'horizontale ou en deux fenêtres ; rien ne passe sous la colonne de l'heure et de la caméra.

## 1.4.0

Même style « Menu pause », mêmes contenus, sauvegardes reprises telles quelles.

- **Accueil** : la prochaine mission passe en premier, juste sous le score ; le soleil ne touche plus le « % ».
- **À ne pas rater** (nouveau) : les six choses manquables réunies, avec leur chapitre. Les cases sont les mêmes que dans Missions.
- **Avant de foncer** : compte à rebours en missions avant chaque point de non-retour ; les avertissements passés disparaissent.
- **0 spoil** : un rideau cache le simulateur et les 8 fins tant qu'on ne l'a pas ouvert ; puces du chapitre 5 floutées ; la recherche ne cite plus les conditions des fins.
- **Réglages** : bouton dans la barre du haut, dans leur propre panneau.
- **Missions** : bouton « Reprendre » qui mène à la mission en cours.
- **Boutiques** : une ligne par enseigne avec toutes ses adresses ; l'adresse filtrée ressort en jaune.
- **Objectif 100 %** : compteurs plus compacts, segments remplis à la bonne taille.
- **Lisibilité** : texte sombre sur les boutons rose et orange, cases plus faciles à toucher.

## 1.3.0

Mêmes contenus, même style « Menu pause », sauvegardes reprises telles quelles.

- **Accueil** : le soleil se lève à mesure que le score monte (à moitié dans l'eau à 0 %, entier à 100 %), étoiles, reflet sur la mer et palmiers qui bougent. Le score ne se confond plus avec le soleil.
- **Première ouverture** : le choix du flou est visible tout de suite, au-dessus des anneaux.
- **Chapitre bouclé** : grand bandeau animé à la place du petit message.
- **0 spoil** : la recherche ne propose plus un code secret ni un personnage lié à la fin ; l'accueil ne nomme plus la mission 90.
- **iPad** : accueil en vraie grille (plus de trous ni de cartes décalées), palmiers entiers, missions, boutiques et fins sur deux colonnes.
- **Corrections** : flèche des chapitres à sa place, espace entre le nom de la mission et le personnage, suggestions de recherche à leur largeur, moins de mots seuls en fin de texte, boutons d'au moins 44 px.

## 1.2.1

- Correction : « Copier ma sauvegarde », « Remettre à zéro » et « Tout cocher » ne débordent plus de leur bouton.
- Contrôle automatique des débordements de texte sur 10 tailles d'écran (`scripts/ui-fit.mjs`).

## Version 1.2.0

### Refonte « Menu pause »
Mêmes contenus (missions, fins, boutiques, objectif 100 %), nouvelle présentation inspirée des menus du jeu. Les sauvegardes existantes sont reprises telles quelles.

- **Accueil « Ton 100 % »** : grand score d'avancement global (moyenne des catégories), barre en segments, six anneaux de progression (histoire, secondaires, secrets, fins, garages, collections) qui mènent chacun à leur liste.
- **À faire maintenant** : la prochaine mission et la collection la plus proche de son objectif.
- **Style** : mode nuit permanent, coucher de soleil animé, titres condensés, ligne choisie qui s'allume en blanc, cases et barres animées, repère lumineux qui glisse sous l'onglet ouvert.
- **Générateur de tenues retiré** (on ne pouvait pas voir les tenues). Les tenues repérées en boutique et les astuces de style passent dans Boutiques › Vêtements. L'onglet Tenues disparaît : 4 onglets.
- Réglage « Apparence » retiré (l'appli est toujours en mode nuit).


### Finition
Mêmes écrans, mêmes couleurs, mêmes polices. Aucune donnée de jeu n'est modifiée et les sauvegardes existantes sont reprises telles quelles.

- **Accueil** : mot de bienvenue à la première ouverture (explique le flou des spoilers et laisse choisir) ; les quatre tuiles mènent à leur écran ; la carte « Prochaine mission » montre l'avancement du chapitre, ses avertissements et un accès direct à la liste.
- **Objectif 100 %** : compteurs réécrits (titre et nombre, barre, puis note et boutons), nombre à toucher pour le saisir directement, pastille jaune et message quand un objectif est atteint, total des objectifs atteints. Sur iPad, deux colonnes.
- **Réglages** : nouvelle ligne « Apparence » (Auto, Clair, Sombre), mémorisée avec la sauvegarde et appliquée dès le lancement.
- **Missions** : chevron et pastille jaune sur les chapitres bouclés, mission « À suivre » repérée, interrupteur « Masquer les terminées » dans l'onglet, nombre de cases cochées par sous-onglet, compteur sur les missions optionnelles. Cocher une mission plus loin propose de cocher les précédentes (avec annulation). Message à chaque chapitre bouclé.
- **Fins** : choix rangés en grilles régulières, listes déroulantes aux couleurs de l'appli, fin prévue rappelée sous l'en-tête pendant qu'on règle, nombre de fins vues.
- **Tenues** : styles en grille avec leur palette, look généré amené à l'écran, palette sur les looks gardés, suppression annulable.
- **Boutiques** : filtre insensible aux accents et à plusieurs mots, nombre de résultats sur chaque sous-onglet, message et raccourcis quand la catégorie ouverte est vide.
- **Recherche** : suggestions à toucher, nombre de résultats, un seul anneau autour du champ. Un résultat masqué par un filtre s'affiche quand même.
- **Navigation** : chaque onglet retient sa hauteur ; toucher l'onglet déjà ouvert remonte en haut ; le sous-onglet choisi revient au milieu de sa rangée.
- **Sécurité des données** : « Tout effacer » et « Restaurer » s'annulent pendant dix secondes.
- **Typographie** : espaces insécables avant « : ; ? ! » et dans les nombres, pour ne plus avoir de ponctuation seule en début de ligne.
- **Confort** : dialogues de saisie placés au-dessus du clavier, plus d'aperçu de lien sur un appui long, contenu hors des encoches en paysage.
- **Tests** : `scripts/ui-qa.mjs` parcourt maintenant tous ces cas et vérifie qu'aucune fenêtre du système ne s'ouvre.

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
