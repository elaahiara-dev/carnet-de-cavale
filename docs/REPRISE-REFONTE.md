# Carnet de Cavale — dossier de validation de la refonte

## Référence et sécurité
- Branche de développement : `feature/ui-ux-recovery`.
- Base de référence : `main` (1.0.1), commit `074d00c6eb7cf4b477fcb1407293133ab326674b`.
- Les données, identifiants de progression et le préfixe CAVALE1 sont conservés.
- Aucun changement sur main, sur le workflow Codemagic, ni sur App Store Connect. Ne pas fusionner ni publier avant validation sur appareils physiques.

## Périmètre réalisé
- **Accueil** : statistiques cliquables, reprise directe de la prochaine mission, suivi et filtres des objectifs de collections. Il s’agit d’un sous-ensemble des conditions du 100 % du jeu.
- **Missions** : filtres statut/personnage, prise en compte des missions communes, progression des secondaires et optionnelles, ouverture/fermeture de tous les chapitres, accès ponctuel aux résultats masqués.
- **Fins** : huit scénarios historiques suivis, filtres vues/non vues, conditions dépliables, estimation explicite, réinitialisation indépendante du simulateur. Les variantes et conditions divergentes entre guides ne sont pas présentées comme garanties.
- **Tenues** : budget strict, surprise compatible, invalidation de l’aperçu quand les critères changent, favoris détaillés, confirmation avant suppression.
- **Boutiques** : recherche multiterme insensible aux accents, compteur, état vide, effacement des filtres ; actualisation du catalogue de garages.
- **Recherche globale** : filtres par catégorie, nombre de résultats, protection renforcée des spoilers, navigation vers la cible malgré certains filtres.
- **Sauvegardes** : schéma versionné, compatibilité CAVALE1, validation des paramètres, copie de secours avant remise à zéro/import, annulation persistante, import/export texte, repli vers le code sur iOS, date et erreurs de sauvegarde. Les données illisibles sont protégées contre un écrasement silencieux ; une copie brute est conservée avant remplacement explicite.
- **Interface** : identité rose flamant/lagon et cinq onglets conservés ; contrastes, zones tactiles, grilles pour iPad, adaptation aux petits écrans, thèmes clair/sombre/automatique.
- **Accessibilité** : libellés des spoilers et état annoncé, clavier, retour du focus, dialogues modaux, mouvement réduit. Validation VoiceOver et conformité complète sur iOS encore nécessaires.
- **Performances** : mise à jour des indicateurs uniquement si leur contenu change ; rendu des onglets à la première ouverture pour éviter la construction de leurs listes au lancement.

## Animations et micro-interactions (ajout avant TestFlight)
- Entrées échelonnées des titres, premières cartes et statistiques ; léger mouvement du panorama de l’accueil.
- Indicateur d’onglet coulissant, retour tactile visuel et ouverture animée des catégories.
- Animation des coches, de la progression, des compteurs et de la prochaine mission ; révélation des couleurs et pièces d’un look, transitions des résultats du simulateur, des recherches, des dialogues et des notifications.
- Durées courtes, nombre d’éléments animé borné, annulation lors d’une navigation rapide, aucun média ni dépendance supplémentaire.
- Interrupteur Animations dans Réglages, mémorisé dans la sauvegarde. Le réglage système de mouvement réduit est prioritaire. Les données et actions ne dépendent pas de la fin des animations.
- Valider fluidité, transitions et accessibilité sur iPhone/iPad physiques avant diffusion.

## Tests et preuves
- `node --test tests/regression.test.mjs` : 17 contrôles de logique, y compris les 192 combinaisons par pièce, les huit scénarios du simulateur, les sauvegardes historiques et les filtres.
- `node --test tests/browser.test.mjs` : 5 scénarios Chromium/WebKit, incluant la navigation et la progression, les fins et les tenues, un écran compact, la protection des sauvegardes illisibles, le stockage natif **simulé** et les animations (respect du mouvement réduit, désactivation persistante). Aucun accès réseau externe pendant les parcours.
- `node tests/visual-qa.mjs` (avec BASELINE_HTML ou /tmp/cavale-baseline.html) : 40 captures WebKit des cinq onglets, quatre formats d’écran, deux thèmes, contrôle du débordement horizontal et comparaison de cinq démarrages par version. Polices embarquées servies localement.
- Workflow GitHub Actions : deux jobs, pas de déploiement. Ubuntu 24.04 pour les navigateurs. Les captures et le rapport JSON sont attachés à l’exécution sous `carnet-cavale-qa` (rétention 14 jours).
- Premier rapport complet avec les polices locales : https://github.com/elaahiara-dev/carnet-de-cavale/actions/runs/48182803452 — 40 captures, aucune erreur de débordement détectée ; 80,3 ms contre 90,1 ms sur format iPhone compact avant l’optimisation du chargement à la demande. Ces chiffres sont des mesures Chromium sur CI, pas des mesures iOS natives. Consulter le rapport du commit final pour l’effet de l’optimisation.

## Audit éditorial partiel (8 décembre 2026)
Sources et vérifications :
- Rockstar, sortie du jeu le 19 novembre 2026 : https://www.rockstargames.com/VI
- PC Gamer, cinq chapitres et 91 missions : https://www.pcgamer.com/games/grand-theft-auto/gta-6-mission-list/
- PowerPyx, objectifs de complétion et collections : https://www.powerpyx.com/gta-6-100-completion-checklist-guide/
- GTA Base, liste de missions et guide des fins : https://www.gtabase.com/gta-6/missions/
- PC Gamer, variantes des fins : https://www.pcgamer.com/games/grand-theft-auto/gta-6-endings/
- PowerPyx, vêtements, chaussures, salons, garages : https://www.powerpyx.com/gta-6-all-clothing-stores-locations/ ; https://www.powerpyx.com/gta-6-all-footwear-stores-locations/ ; https://www.powerpyx.com/gta-6-all-tattoo-studios-locations/ ; https://www.powerpyx.com/gta-6-all-garage-locations

Constats : le guide PowerPyx confirme 67 boutiques de vêtements, 17 de chaussures, 11 salons de tatouage, 8 garages achetables pour 160 000 $, et 50 armes standard à découvrir parmi 66. Les sources divergent sur le nombre de variantes des fins et certains déclencheurs, ainsi que sur le nombre total de lieux WAiNK (objectif 100 inchangé). Les anciennes progressions sont conservées ; les hypothèses du simulateur sont explicitement signalées. Les lieux précis, descriptions individuelles, secrets, prix, règles de jeu et conditions finales n’ont pas tous fait l’objet d’une vérification indépendante en jeu. Ne pas présenter l’audit comme exhaustif.

## TestFlight — actions nécessaires
1. Ouvrir la pull request en brouillon et vérifier la dernière CI verte et les captures disponibles.
2. Choisir la prochaine version bêta (par exemple 1.0.2 si elle est disponible dans App Store Connect). La configuration Codemagic existante vise encore 1.0.1 ; ne pas relancer ce workflow tel quel si 1.0.1 est en cours de validation ou si son numéro n'est plus disponible.
3. Préparer un numéro de version distinct dans la branche, puis lancer un build Codemagic depuis cette branche. Ne pas sélectionner main. Ne pas soumettre le build à la publication App Store.
4. Installer via TestFlight sur iPhone/iPad physiques, idéalement après une installation 1.0.1 contenant une progression de test. Conserver un code de sauvegarde externe. Ne pas désinstaller l'application pour vérifier la migration.
5. Contrôler démarrage hors connexion, navigation, progression persistante après fermeture et mise à jour, import/export fichier, partage iOS, annulation, VoiceOver, clavier, tailles du texte, portrait/paysage, thèmes.
6. Tester les conditions du simulateur et les informations éditoriales non confirmées dans le jeu. Signaler les écarts avant diffusion publique.
7. Si la bêta est validée, autoriser explicitement la fusion de la PR et décider de la publication. Sinon, corriger sur la branche et produire un nouveau build.

## Retour arrière
Tant que cette branche n'est pas fusionnée, main reste intacte. La rétrocompatibilité complète avec une vraie installation iOS ne peut être garantie sans test sur appareil physique. Ne jamais écraser une sauvegarde de production pour effectuer un test.
