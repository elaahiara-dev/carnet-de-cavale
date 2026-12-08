# Reprise de la refonte de Carnet de Cavale

## Point de départ
- Base GitHub : `main`, commit `074d00c6eb7cf4b477fcb1407293133ab326674b` (1.0.1).
- La branche `feature/ui-ux-improvements` annoncée par Claude n'était pas disponible sur GitHub au moment de la reprise. Ses 5 commits locaux, ses 48 tests, ses 40 captures et son tag n'ont pas été récupérés.
- La branche `feature/ui-ux-recovery` est une reconstruction indépendante. Ne pas fusionner les deux branches sans comparer les changements et résoudre les doublons.

## Changements
- Générateur : respect strict de la catégorie de budget choisie, message si aucune tenue complète n'existe, surprise limitée aux styles compatibles.
- Recherche : conditions des fins masquées tant que l'affichage global des spoilers est désactivé ; mission terminée rendue visible ponctuellement ; filtre boutique réinitialisé si nécessaire.
- Sauvegardes : version de schéma 1, code CAVALE1 inchangé, migration tolérante des anciennes données locales, rejet des imports inconnus, confirmation avec résumé, copie de secours avant opération destructive, annulation persistante, import/export texte avec repli vers le code sur iOS, état de sauvegarde.
- Interface : identité rose flamant/lagon et cinq onglets conservés ; contraste, zones tactiles, petits écrans et accueil deux colonnes à partir de 1000 px.
- Tests : `node --test tests/regression.test.mjs`, sans dépendance externe ; workflow GitHub Actions dédié, sans build ni publication Apple.

## À vérifier avant fusion
1. Exécuter les tests Node et les tests navigateur sur le commit final.
2. Tester les cinq onglets, les missions terminées masquées, les filtres boutiques, les huit fins et les tenues enregistrées.
3. Sur iPhone et iPad, tester hors connexion : modifier progression, fermer et relancer, copier/exporter, importer, annuler, remettre à zéro, annuler ; tester après une mise à jour depuis la 1.0.1.
4. Vérifier la feuille de partage et le sélecteur de fichiers natifs ; si la feuille ne fonctionne pas, vérifier le code de secours.
5. Contrôler VoiceOver, taille du texte, clair/sombre, portrait/paysage, petits écrans et clavier.
6. Refaire les captures de référence et les mesures de performance, non disponibles dans la session de reprise.
7. Terminer les améliorations détaillées de chaque page et l'audit éditorial des données GTA VI, sans ajouter de nouveaux modules avant la bêta.
8. Ne pas modifier le workflow Codemagic ni soumettre un build à Apple sans validation explicite.

## Retour arrière
Tant que cette branche n'est pas fusionnée, main reste intacte. Pour tester une version antérieure, partir du commit de base ci-dessus et conserver une copie externe du code de progression. La rétrocompatibilité complète sur une installation iOS réelle reste à valider. Ne pas effacer l'application pour effectuer un test de mise à jour.
