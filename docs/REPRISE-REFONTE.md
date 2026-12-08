# Carnet de Cavale — suivi de la refonte

## Référence de développement
- Branche unique de travail : `feature/ui-ux-recovery`.
- Base : `main` (1.0.1), commit `074d00c6eb7cf4b477fcb1407293133ab326674b`.
- Aucun changement sur main, Codemagic, les certificats ou App Store Connect. Ne pas fusionner ni publier avant validation.

## Changements réalisés
- **Accueil** : statistiques cliquables, reprise de la prochaine mission, progression des catégories de collections et filtres objectifs atteints/restants. Cet indicateur ne représente pas le pourcentage global du jeu.
- **Missions** : filtres statut/personnage, suivi des missions communes, progression des secondaires et optionnelles, ouverture/fermeture de tous les chapitres. Un résultat de recherche reste accessible malgré les filtres.
- **Fins** : suivi des huit fins, filtres vues/non vues, conditions dépliables, réinitialisation indépendante du simulateur sans effacer les fins découvertes.
- **Tenues** : respect strict de la catégorie de budget, surprise compatible, impossibilité de sauvegarder un ancien aperçu après changement des critères, favoris détaillés et confirmation de suppression.
- **Boutiques** : recherche multiterme insensible aux accents, compteur de lieux, message sans résultat, réinitialisation du filtre.
- **Recherche globale** : catégories, nombre de résultats et masquage des informations narratives sensibles.
- **Sauvegardes** : schéma versionné, code CAVALE1 inchangé, migration tolérante, contrôle des imports, copie de secours avant opération destructive, annulation persistante, import/export texte avec repli vers le code sur iOS, état de sauvegarde.
- **Interface** : identité rose flamant/lagon et cinq onglets conservés ; contraste, zones tactiles, petits écrans et accueil deux colonnes dès 1000 px ; thème clair/sombre/automatique mémorisé.
- **Accessibilité** : retour du focus, dialogue modal et navigation clavier, prise en compte du mouvement réduit. Audit VoiceOver et conformité complète non encore validés.

## Tests reproductibles
- Logique : `node --test tests/regression.test.mjs` (16 tests, dont 192 combinaisons par pièce et les huit fins).
- Navigateurs : `node --test tests/browser.test.mjs` après installation de Playwright et des moteurs Chromium et WebKit. Deux scénarios de bout en bout avec tailles iPhone compact et iPad paysage, trafic externe bloqué.
- GitHub Actions : deux jobs distincts, aucun déploiement. Ubuntu 24.04 pour les navigateurs.
- Premier passage complet des deux jobs validé sur le commit `51a39c9018572c111c4c7a922f835d5107f3822a`. Consulter la CI du commit final pour les changements suivants.

## Avant toute fusion ou bêta
1. Confirmer la CI verte sur le commit final.
2. Capturer et comparer le rendu des cinq onglets en portrait/paysage, clair/sombre, petits iPhone et iPad.
3. Mesurer les performances et corriger les éventuels débordements ou régressions.
4. Sur iPhone et iPad physiques : tester hors connexion, progression, fermeture/reprise, sauvegarde, restauration, annulation, mise à jour depuis la 1.0.1.
5. Valider le partage et le sélecteur de fichiers natifs, VoiceOver, la taille du texte et la navigation au clavier. Une émulation navigateur ne remplace pas ces tests.
6. Effectuer un audit éditorial des informations GTA VI et de leurs sources. Les données existantes n'ont pas été réécrites pendant cette refonte.
7. Préparer une pull request et un build TestFlight uniquement après validation de la propriétaire. Aucun changement de version de publication pendant cette phase.

## Retour arrière
Tant que cette branche n'est pas fusionnée, main reste intacte. Conserver une copie externe du code de progression avant toute mise à jour. Ne pas désinstaller l'application pour vérifier la migration. La rétrocompatibilité complète sur une installation iOS réelle reste à vérifier.
