# Carnet — Les dernières lueurs

La direction visuelle approuvée est intégrée à l'ambiance Far West : portraits du Veilleur, de Rose et d'Elias, palette crépusculaire, saloon photographique avec ouverture animée et icônes à deux revolvers croisés. Les portraits et l'icône sont extraits de la proposition approuvée ; le décor du saloon a été généré pour cette interface.

Sur l'accueil, « Rencontrer les compagnons » permet de choisir un personnage et lire son histoire. Le choix est conservé sur cet appareil. Chaque personnage possède ses propres salutations, réactions aux notes, conseils et conclusions : 159 répliques au total, rangées dans des sacs mélangés persistants. Une phrase ne revient pas avant l'épuisement de sa catégorie ; la première phrase du cycle suivant diffère de la dernière. Le conseil reste stable pendant la journée, sauf si on touche « Une autre pensée ».

Les images WebP totalisent environ 280 Ko. Aucune police, image ou requête de dialogue externe n'est ajoutée. Les images et les modules font partie du cache hors ligne. Les réglages, succès et données Pronote restent sur l'appareil. L'API et les calculs scolaires ne sont pas modifiés.

## Vérifications

- `npm test` : tests existants de collecte (bonus, facultatives, devoir coché, etc.), syntaxe du script de l'application, 159 répliques, épuisement des catégories et non-répétition après rechargement.
- Le serveur local sert désormais CSS, WebP et WOFF2 avec leur type correct.
- Le mode de réduction des animations supprime les transitions et la frappe progressive. L'introduction gère le clavier, le focus, Échap et l'annulation des temporisations à la fermeture.

## Recette sur la Preview Vercel

1. Ouvrir la Preview sur Safari, idéalement en 375 × 667. Si le thème classique était sélectionné, activer Far West dans Réglages → Personnaliser.
2. Rejouer l'introduction depuis la fiche des compagnons. Entrer, passer les dialogues puis vérifier le bouton Passer.
3. Choisir Rose, puis Elias. Vérifier le portrait, le nom et les répliques sur l'accueil et dans l'introduction ; recharger pour vérifier la persistance.
4. Consulter Notes, EDT, Devoirs et Vie sco. Vérifier les moyennes et cocher un devoir en démo.
5. Tester l'option de réduction des animations d'iOS, les grandes tailles de texte et VoiceOver.
6. Après un premier chargement complet, rouvrir hors ligne et vérifier les portraits et les onglets.
7. Tester la connexion par QR et l'actualisation sur l'appareil avant fusion. Ne jamais transmettre de QR ou de jeton dans une issue.

Le contrôle visuel automatisé local n'a pas pu être exécuté : aucun navigateur Playwright n'était installé et le téléchargement a échoué. Les vérifications sur un iPhone réel et le parcours QR restent à effectuer. Ne pas confondre les tests Node réussis avec une validation Safari.

iOS conserve l'icône au moment de l'installation. Conserver l'installation actuelle tant que les données et la reconnexion ne sont pas assurées : supprimer une PWA peut supprimer son stockage local.
