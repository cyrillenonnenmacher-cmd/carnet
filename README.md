# Holocarnet — Journal de bord

Application scolaire installable sur téléphone, dérivée de Carnet. Univers Star Wars avec cinq décors photographiques, trois personnages originaux, 135 répliques et douze chapitres du « Signal de Jedha ».

## Utilisation

- Ouvrir le lien de l’application dans Chrome sur Android, puis utiliser **Installer** ou le menu du navigateur → **Installer l’application / Ajouter à l’écran d’accueil**. Samsung Internet et Safari disposent d’instructions dans l’application.
- Connecter son propre compte Pronote depuis Réglages, avec un nouveau QR code et son code à quatre chiffres. Les données d’exemple sont clairement marquées en mode démo.
- Le datapad s’ouvre sur la date du jour. Changer de jour déclenche une dissolution holographique de 440 ms ; l’option système de réduction des animations est respectée. Les devoirs terminés disparaissent de la page et restent synchronisés avec Pronote.
- Les chapitres sont accessibles manuellement dans les archives de l’équipage. Les résultats peuvent avancer le déblocage ; chaque chapitre reste accessible plus tard sans condition de note.
- Le bouton de partage ne transmet que l’URL racine, sans données ni jeton Pronote. Le stockage local et le cache ont leur propre identité Holocarnet. Aucun compte de l’application western n’est copié.

## Développement et déploiement

Branche dédiée : `feat/holocarnet-star-wars`. Projet Vercel distinct : `holocarnet-alliance`. Ne pas déployer cette branche dans le projet western.

Le backend existant utilise Pawnote 1.6.2 avec les corrections Pronote 2026 de `dev/patch-pawnote.mjs`. `lib/pawnote-2026.mjs` est conservé depuis la base validée. Les fonctions `/api/login` et `/api/sync` ne mettent pas les réponses en cache.

`npm run dev` démarre le faux Pronote local. `npm test` vérifie collecte, dialogues, lore, datapad, audio, intro et installation. Dans un environnement sans `/tmp`, exécuter `dev/test.js` avec `CARNET_MOCK_FILE` défini sur un fichier temporaire accessible, puis les autres suites Node.

## Vérification

Les tests ne remplacent pas une connexion au compte Pronote du destinataire ni une installation réelle sur son modèle de téléphone. La disponibilité du bouton d’installation dépend du navigateur ; les instructions manuelles restent accessibles.

L’accès sans compte Vercel nécessite de lever la protection du seul nouveau projet. Aucune modification de la protection du Carnet western n’est prévue.

Documentation : https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/How_to/Trigger_install_prompt et https://support.google.com/chrome/answer/9658361
