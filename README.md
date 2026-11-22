# Holocarnet — Journal de bord

Application scolaire installable sur téléphone, dérivée de Carnet. Univers Star Wars avec cinq décors photographiques, trois personnages originaux, 150 répliques, 42 conversations entre les trois compagnons et douze chapitres du « Signal de Jedha ».

## Utilisation

- Ouvrir le lien de l’application dans Chrome sur Android, puis utiliser **Installer** ou le menu du navigateur → **Installer l’application / Ajouter à l’écran d’accueil**. Samsung Internet et Safari disposent d’instructions dans l’application.
- Connecter son propre compte Pronote depuis Réglages, avec un nouveau QR code et son code à quatre chiffres. Les données d’exemple sont clairement marquées en mode démo.
- Le datapad s’ouvre sur la date du jour. Changer de jour déclenche une dissolution holographique de 440 ms ; l’option système de réduction des animations est respectée. Les devoirs terminés disparaissent de la page et restent synchronisés avec Pronote.
- Les chapitres sont accessibles manuellement dans les archives de l’équipage. Les résultats peuvent avancer le déblocage ; chaque chapitre reste accessible plus tard sans condition de note.
- Le bouton de partage ne transmet que l’URL racine, sans données ni jeton Pronote. Le stockage local et le cache ont leur propre identité Holocarnet. Aucun compte de l’application western n’est copié.

## Décors

Un seul fond par onglet : portrait centré, proportions conservées, sans agrandissement pour remplir l’écran. Un dégradé sombre protège la lecture et raccorde le décor au fond de page. Les grandes images répétées entre le titre et les données ont été retirées ; les notes, cours et devoirs arrivent directement sous leur en-tête.

Dans Réglages → Personnaliser, le curseur **Transparence des panneaux** (0 à 85 %) agit immédiatement sur leur fond, avec aperçu. Les textes restent opaques. La préférence est enregistrée sur l’appareil.

## Vie à bord et accueil

- L’essentiel apparaît avant les décors : prochain cours, devoirs prioritaires (retards compris), notes non encore consultées.
- Glissement horizontal dans le datapad, boutons de jour et raccourci vers le prochain jour contenant des devoirs inachevés. Le défilement vertical et les cases à cocher restent indépendants.
- Statut global : heure des dernières données, hors ligne, chargement partiel, reconnexion ou modifications en attente.
- 42 conversations (189 répliques) : vie quotidienne, réactions aux résultats et aux chapitres déjà lus. Lecture volontaire, échange stable pendant la lecture, archives des conversations lues. Les scènes ne surgissent plus automatiquement. Passer une scène ne la marque pas comme lue.

## Développement et déploiement

Branche dédiée : `feat/holocarnet-star-wars`. Projet Vercel distinct : `holocarnet-alliance`. Ne pas déployer cette branche dans le projet western.

Le backend existant utilise Pawnote 1.6.2 avec les corrections Pronote 2026 de `dev/patch-pawnote.mjs`. `lib/pawnote-2026.mjs` est conservé depuis la base validée. Les fonctions `/api/login` et `/api/sync` ne mettent pas les réponses en cache.

`npm run dev` démarre le faux Pronote local. `npm test` vérifie collecte, dialogues, lore, datapad, audio, intro et installation. Dans un environnement sans `/tmp`, exécuter `dev/test.js` avec `CARNET_MOCK_FILE` défini sur un fichier temporaire accessible, puis les autres suites Node.

## Vérification

Les tests ne remplacent pas une connexion au compte Pronote du destinataire ni une installation réelle sur son modèle de téléphone. La disponibilité du bouton d’installation dépend du navigateur ; les instructions manuelles restent accessibles.

URL publique : https://holocarnet-alliance.vercel.app/ — aucun compte Vercel nécessaire. Les protections des déploiements de prévisualisation sont conservées.

Documentation : https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Trigger_install_prompt et https://support.google.com/chrome/answer/9658361

## Android et lecture du QR Pronote

Le lecteur traite la capture localement, essaie plusieurs cadrages et utilise BarcodeDetector lorsque le navigateur le propose. Repli automatique sur jsQR, taille des canevas limitée et progression affichée. Une image floue ou trop petite peut demander un recadrage avec sa bordure blanche. Les tests utilisent des QR fictifs, jamais un compte réel. Le Motorola e13 du destinataire reste à tester directement.

Les icônes Destroyer utilisent de nouveaux noms de fichiers pour faciliter leur actualisation, avec une variante maskable Android. L’actualisation d’une icône déjà installée dépend du lanceur Android.

## Pilote Scaleway à Paris

La branche `pilot/holocarnet-scaleway` construit une image Linux/amd64 avec Node 22. Par défaut, l’agenda présente les données fictives intégrées sur chaque téléphone. Les deux routes de connexion et de synchronisation scolaires sont fermées dans ce mode. La boutique, les e-mails et les paiements restent sur leur hébergement actuel.

1. Dans Scaleway, créer ou sélectionner un projet à Paris (`fr-par`) puis un namespace **privé** dans Container Registry. Ajouter une alerte au budget du projet et choisir le seuil souhaité. Une alerte informe du dépassement sans bloquer la facturation.
2. Dans le dépôt GitHub, ouvrir **Settings → Secrets and variables → Actions**. Renseigner la variable `SCW_REGISTRY_NAMESPACE` avec le nom du namespace et le secret `SCW_REGISTRY_SECRET` avec une clé IAM autorisée à y pousser l’image. Ne mettre aucune clé dans le code.
3. Dans **Actions → Pilote Holocarnet Paris**, relancer le dernier run (Re-run all jobs). Les tests précèdent la publication de l’image. Copier la référence complète de l’image depuis le résumé du run.
4. Dans **Serverless → Containers**, sélectionner Paris, créer un namespace puis déployer cette image. Choisir le port **8080**, accès public avec HTTPS, zéro instance minimale et une instance maximale pour le pilote. Ouvrir l’URL indiquée par Scaleway. Le chemin `/api/ping` doit répondre avec `demoOnly: true`. Sur téléphone, vérifier le lancement, les cinq rubriques, l’ajout à l’écran d’accueil et la réouverture hors ligne après une première visite en ligne.
5. Pour envoyer cet essai avec Mon Agenda Perso, enregistrer l’origine exacte (https + hôte, sans chemin) comme variable de la boutique `SCALEWAY_TRIAL_ORIGIN`, puis republier la boutique pour appliquer la variable. Si le domaine `essais.mon-agenda-perso.fr` est préféré, l’associer au conteneur, créer le CNAME indiqué chez OVH et attendre le certificat avant l’envoi. Cette adresse est déjà acceptée par la boutique.
6. Pour le test ultérieur avec un élève volontaire, régler `HOLOCARNET_MODE=connected` et `PRONOTE_ORIGIN` sur l’origine HTTPS réelle de son établissement (exemple de format : `https://lycee.example.org`). Le code d’accès facultatif `CARNET_CODE` se configure comme secret du conteneur. Redéployer, puis tester avec l’élève sur son propre appareil. Remettre `HOLOCARNET_MODE=demo` pour revenir au pilote fictif.

En local : `npm ci`, `npm run patch`, `node dev/test-pilot.mjs`, puis `node server.mjs`. Pour tester l’image localement, la construire avec `docker build --platform linux/amd64 -t holocarnet-pilote .`, la démarrer avec `docker run --rm -p 8080:8080 holocarnet-pilote`, puis exécuter `node dev/test-pilot.mjs http://localhost:8080`.
