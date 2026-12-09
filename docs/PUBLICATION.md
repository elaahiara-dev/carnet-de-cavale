# Carnet de Cavale : publier l'appli sur l'App Store depuis un iPad

> Guide pas à pas. Pour la présentation du projet, voir le [README](../README.md).

Tout se fait dans **Safari sur ton iPad**, sans Mac. Un Mac loué à distance (Codemagic) compile l'appli à ta place.

**Il te faut :**
- un compte Apple Developer (99 $ par an) ;
- un compte GitHub (gratuit) ;
- un compte Codemagic (gratuit, 500 minutes de compilation par mois).

**Identifiant de l'appli :** `com.elaahiara.carnetcavale`
Tu le recopieras plusieurs fois. Pour le changer, fais-le **avant la première compilation**, à 3 endroits : `capacitor.config.json` et deux fois dans `codemagic.yaml`.

---

## 1. S'inscrire à l'Apple Developer Program

- Installe l'appli **Apple Developer** sur l'iPad et touche « S'inscrire » (*Enroll*). Tu peux aussi passer par developer.apple.com/programs/enroll.
- Paie les 99 $. Apple valide le compte, parfois en 48 h.
- En compte individuel, **ton nom légal** apparaîtra comme vendeur sur l'App Store.

## 2. Déclarer l'identifiant de l'appli

1. Va sur developer.apple.com/account › **Certificates, IDs & Profiles** › **Identifiers** › **+**.
2. Choisis **App IDs** › **App**.
3. Description : `Carnet de Cavale`. Bundle ID **Explicit** : `com.elaahiara.carnetcavale`.
4. Touche **Continue**, puis **Register**.

## 3. Créer l'appli dans App Store Connect

1. Va sur appstoreconnect.apple.com › **Apps** › **+** › **Nouvelle app**.
2. Plateforme : **iOS**. Nom : `Carnet de Cavale`. Langue principale : **Français**.
3. Bundle ID : `com.elaahiara.carnetcavale`. SKU : `carnetcavale001`.
4. Si le nom est déjà pris, essaie `Carnet de Cavale – Guide`.

## 4. Créer la clé API (elle sert à Codemagic)

1. Dans App Store Connect, va dans **Utilisateurs et accès** › **Intégrations** › **App Store Connect API** › **Clés d'équipe**. La première fois, demande l'accès.
2. Touche **+**. Nom : `Codemagic`. Accès : **Admin**.
3. Note l'**Issuer ID** (en haut) et le **Key ID** de la clé.
4. Touche **Télécharger la clé API** : c'est un fichier `.p8`. ⚠️ **Tu ne peux le télécharger qu'une seule fois.** Garde-le dans l'app Fichiers.

## 5. Mettre le projet sur GitHub

1. Crée un compte sur github.com, puis un **nouveau dépôt** : nom `carnet-de-cavale`, en **Public** (la page de confidentialité sera lisible par Apple).
2. Dans le dépôt vide, touche **uploading an existing file**.
3. Dépose tout le projet en gardant ses dossiers (`src/`, `assets/`, `scripts/`, `docs/`, `.github/`) et les fichiers à la racine (`package.json`, `capacitor.config.json`, `codemagic.yaml`, `PRIVACY.md`, `README.md`).
4. Touche **Commit changes**.

> Autre option : connecte GitHub dans les réglages de Claude, crée le dépôt vide, et Claude y dépose les fichiers pour toi.

## 6. Configurer Codemagic

1. Va sur codemagic.io › **Sign up with GitHub** (compte personnel, pas une équipe, pour avoir les 500 minutes gratuites).
2. Touche **Add application** › **GitHub** › `carnet-de-cavale`. Codemagic trouve tout seul le fichier `codemagic.yaml`.
3. Va dans **Settings** › **Integrations** › **Developer Portal** › **Manage keys** › **Add key** :
   - Nom de la clé : `codemagic` (**exactement ce nom**, en minuscules) ;
   - Issuer ID et Key ID : ceux de l'étape 4 ;
   - Fichier : le `.p8`.

## 7. Le certificat et le profil de signature

1. **Certificat.** Dans Codemagic, va dans **codemagic.yaml settings** › **Code signing identities** › **iOS certificates** › **Generate certificate**. Type : **Apple Distribution**. Clé : `codemagic`. Télécharge le `.p12` et **note son mot de passe** : ils ne s'affichent qu'une fois.
2. **Profil.** Sur developer.apple.com › **Profiles** › **+** › **App Store Connect** (Distribution). Choisis l'App ID `com.elaahiara.carnetcavale`, puis le certificat Apple Distribution que Codemagic vient de créer. Nom : `Carnet de Cavale App Store`. Touche **Generate**.
3. **Récupération.** Dans Codemagic, va dans **Code signing identities** › **iOS provisioning profiles** › **Fetch profiles**. Coche le profil, puis touche **Download selected**.

## 8. Compiler l'appli

1. Dans Codemagic, ouvre l'appli › **Start new build**. Branche : `main`. Workflow : **Carnet de Cavale - App Store**.
2. Compte 15 à 25 minutes. Quand c'est vert, l'appli est envoyée sur App Store Connect.
3. Apple la traite encore 15 à 30 minutes, puis t'envoie un e-mail.
4. **Si ça échoue :** fais une capture de l'étape en rouge (ou télécharge le journal) et envoie-la à Claude.

## 9. (Conseillé) Tester sur ton iPad avec TestFlight

1. Dans App Store Connect › ton appli › **TestFlight**, ajoute-toi comme testeur interne.
2. Installe l'appli **TestFlight** depuis l'App Store, puis installe Carnet de Cavale.

## 10. Remplir la fiche et envoyer à Apple

Dans App Store Connect › ton appli › version **1.0** :

1. **Captures d'écran :**
   - iPhone 6,9" : les fichiers `iphone-…png` ;
   - iPad 13" : les fichiers `ipad-…png`.
2. **Textes :** copie ceux de la section « Fiche App Store » ci-dessous.
3. **Build :** choisis celui envoyé par Codemagic.
4. **Confidentialité de l'app :** « Les données ne sont pas collectées ».
5. **Classification par âge :** réponds honnêtement au questionnaire. Le guide mentionne de la violence, de la drogue et des clubs de striptease, comme dans le jeu.
6. **Prix et disponibilité :** Gratuit.
7. Touche **Ajouter pour vérification**, puis **Soumettre pour vérification**. Apple répond en général en 1 à 3 jours.

> ⚠️ Apple peut refuser les guides non officiels de jeux (propriété intellectuelle) ou les applis jugées trop simples. Si c'est refusé, copie le message d'Apple et envoie-le à Claude pour la réponse ou la correction.

---

## Licences et contenus (à savoir)

- **Nom et visuels originaux** : ni « GTA », ni nom de lieu du jeu dans le nom de l'appli ; aucune image, aucun logo ni aucune capture du jeu.
- **Textes** : écrits pour l'appli à partir d'informations publiques (noms de missions, de lieux et de boutiques), sans copier de guides.
- **Mention** : « appli de fan non officielle, sans lien avec Rockstar Games ni Take-Two Interactive », dans l'appli et sur la fiche.
- **Logiciels libres** : Capacitor (MIT) et les polices Inter et Righteous (SIL OFL 1.1). Leurs licences complètes sont copiées dans l'appli à chaque compilation.
- **Reste gratuit, sans pub ni achat intégré.** Si Apple, Rockstar ou Take-Two te demandent de retirer l'appli, retire-la (App Store Connect › Tarifs et disponibilité › Retirer de la vente).

## Sauvegardes des utilisateurs

- La progression est enregistrée dans le **stockage natif d'iOS**, qui n'est pas vidé automatiquement. Elle survit aux fermetures et aux mises à jour de l'appli.
- Elle est effacée si l'utilisateur supprime l'appli. Pour éviter ça, Accueil › **Copier ma sauvegarde** donne un code à garder dans Notes. **Restaurer** le recolle sur n'importe quel appareil.

---

## Fiche App Store (à copier-coller)

**Nom** (30 caractères max)
```
Carnet de Cavale
```

**Sous-titre** (30 max)
```
Guide de fan non officiel
```

**Texte promotionnel** (170 max)
```
Missions, fins, tenues, boutiques et secrets réunis dans une seule appli, avec les spoilers floutés par défaut. Coche ta progression et vise le 100 %.
```

**Description**
```
Carnet de Cavale, c'est tout le jeu dans ta poche : missions, fins, tenues et secrets, sans spoiler par défaut.

MISSIONS
• Les 91 missions de l'histoire, chapitre par chapitre, à cocher au fur et à mesure.
• Les choix importants, les points de non-retour et ce qui peut se rater, signalés avant d'y arriver.
• Les missions secondaires, les missions optionnelles et les 30 activités.

MISSIONS CACHÉES ET SECRETS
• Plus de 30 missions secrètes avec l'endroit, la marche à suivre, les codes et la récompense.
• Des easter eggs à dénicher partout sur la carte.

SIMULATEUR DE FIN
• Règle la relation du couple, les profils criminels, l'épargne et tes choix : l'appli te dit quelle fin t'attend.
• La check-list de la meilleure fin et les 8 fins à cocher.

TENUES
• Un générateur de looks pour elle, pour lui ou en duo assorti, par style et par budget, avec la boutique où trouver chaque pièce.
• Garde tes looks préférés et pioche dans les looks repérés par les joueurs.

BOUTIQUES
• Toutes les boutiques de vêtements et de chaussures, les armureries, les garages de mods et les garages à acheter, rangés par comté.

ET AUSSI
• Une recherche qui trouve tout : missions, boutiques, secrets, codes.
• Les compteurs du 100 % (cartes, flamants, scans, cascades…).
• Les spoilers sont floutés : touche-les pour les lire.
• Fonctionne hors ligne, sans compte, sans publicité. Ta progression reste sur ton appareil.
• Un code de sauvegarde à copier pour retrouver ta progression sur un autre appareil ou après une réinstallation.

Application de fan non officielle, sans lien avec Rockstar Games ni Take-Two Interactive. Les noms cités appartiennent à leurs propriétaires respectifs.
```

**Mots-clés** (100 max)
```
guide,soluce,missions,fins,secrets,tenues,looks,checklist,progression,astuces,codes,trophées,100%
```

**Catégories :** principale **Référence**, secondaire **Divertissement**.

**URL d'assistance :** l'adresse de ton dépôt GitHub, par exemple `https://github.com/elaahiara-dev/carnet-de-cavale`

**URL de politique de confidentialité :** `https://github.com/elaahiara-dev/carnet-de-cavale/blob/main/PRIVACY.md`

**Copyright :** `2026 Ton Nom`

**Notes pour l'équipe de vérification** (champ « Notes », en anglais)
```
Carnet de Cavale is an unofficial, offline fan guide and progress tracker. It has no login, no ads, no network access and collects no data. Main features: a story mission checklist with chapter progress, an interactive ending simulator, an outfit generator with saved looks, a searchable shop directory, completion counters and global search. All progress is stored locally on the device (UserDefaults), and users can copy a backup code to restore it on another device. Spoilers are blurred and revealed on tap. The app is not affiliated with Rockstar Games or Take-Two Interactive.
```
