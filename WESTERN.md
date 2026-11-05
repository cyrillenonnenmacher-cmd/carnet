# Carnet — Les dernières lueurs

## Papier bref et collecte Pronote — version 6

Seules l’ouverture et la navigation des pages du carnet de devoirs produisent un son. Trois extraits de papier de 0,65 à 0,71 seconde alternent sans répétition immédiate. Tous les onglets, l’intro, les dialogues, les notes, les récompenses et les cases à cocher restent silencieux. Une navigation annule le son précédent.

La collecte utilise désormais `user.authorizations.tabs` pour reconnaître les rubriques cours et devoirs : `userResource.tabs` décrit les rubriques organisées par période et pouvait omettre ces deux rubriques, même autorisées. Les erreurs partielles apparaissent dans la rubrique concernée et préservent les dernières données disponibles pendant une actualisation. Le carnet signale également les dates hors de la période chargée.

Validation : collecte avec des autorisations réalistes, rubriques non autorisées, erreurs partielles, préservation des données, états vides, audio simulé (durée maximale, variété, annulation), navigation silencieuse et mesures ffprobe des fichiers audio. Aucune vérification sur le compte Pronote réel ; actualiser depuis l’app pour confirmer la récupération.

## Transition et sons discrets — version 5

L'entrée avance doucement vers la photographie complète du saloon (zoom de 20 %), puis devient noire à 1,5 s. Le compagnon apparaît à 1,8 s. Les battants découpés et les pas sont retirés. Le mouvement est supprimé en mode animations réduites.

Le grincement et les pages utilisent désormais des enregistrements de DenisChardonnet / BigSoundBank, servis localement, filtrés et adoucis. Crédits et sources dans public/audio/CREDITS.md. Le résumé du compagnon, les dialogues et le retour à l'accueil sont silencieux. Les sons percussifs et les coups de feu sont retirés ; les quelques confirmations restantes ont une attaque plus douce et un niveau faible. Une nouvelle page remplace le froissement précédent. Un fichier absent ou trop lent ne produit aucun son retardé ni substitut synthétique.

Les histoires restent accessibles manuellement sur l'accueil via « Le journal des compagnons », avec sélection des chapitres déjà débloqués et relecture. Le déblocage saisonnier et la proposition automatique d'une nouvelle scène sont conservés.

Tests : lecture des enregistrements simulée, échec de chargement, annulation, mode muet, silence des dialogues et du retour à l'accueil, déclenchement du papier, passage au noir et réduction des animations. Le rendu et l'écoute sur iPhone restent à apprécier sur la Preview.

## Cadrages, portes et bruitages — version 4

Les cinq fonds sont affichés entièrement, avec des marges sombres adaptées au format de l'écran. Les portraits d'accueil, de sélection et des scènes utilisent également un cadrage sans découpe ; les textes d'accueil passent sous la photo. Le zoom progressif des chroniques est retiré.

La façade du saloon garde son cadrage complet et reste immobile. Deux battants séparés, découpés en CSS dans la même photographie, pivotent sur leurs charnières devant une ouverture sombre. La façade disparaît après 2,05 secondes ; le compagnon commence à apparaître à 2,35 secondes, après un bref passage au noir. Le bouton Passer fonctionne pendant toute l'entrée et annule les temporisations et les sons. Le mode de réduction des animations supprime l'attente.

Quinze bruitages synthétisés localement : portes et charnières, pas sur le bois, cuir, fermeture du carnet, pages, crayon, tampon, éperons, pièces, récompense, entrée de récit, feu, vent, souffle et coup de feu. Les sons correspondent aux gestes et aux scènes, sans boucle permanente. Un gain général modéré, un compresseur et une limite de superposition évitent les pointes. Aucun son avant un premier geste, coupure immédiate à la désactivation ou quand l'onglet devient invisible, libération des nœuds audio après lecture. Le volume suit celui de l'appareil ; le comportement du commutateur silencieux iOS n'est pas garanti.

`npm test` vérifie aussi les 15 sons avec une simulation Web Audio, l'activation par geste, les annulations, le mode muet, l'onglet masqué et le nettoyage audio. Les tests de l'entrée couvrent le passage au noir, les doubles clics, Passer et les animations réduites. Ces tests ne valident pas la qualité sonore ni le rendu graphique réel. Les navigateurs Playwright sont indisponibles ici : comparer la Preview sur PC et sur Safari iPhone, écouter à volume modéré et vérifier les portes, le son coupé et la sortie de scène avant fusion.

## Chroniques et carnets — version 3

- Douze épisodes originaux : quatre pour le Veilleur (la lettre à son frère), quatre pour Rose (les cartes de sa mère), quatre pour Elias (le convoi de novembre). Les trois histoires se rejoignent. Scènes illustrées animées légèrement, avec dialogues à avancer, bouton Passer, navigation clavier et relecture dans « Le journal des compagnons ».
- Un chapitre initial par personnage à la rentrée. Les suivants s'ouvrent à partir d'octobre, décembre et mars, avec des critères de notes, progression de deux points entre deux notes d'une matière ou devoirs terminés. Tous disposent d'une date de déblocage de secours, respectivement novembre, janvier et mai. Les conditions exactes apparaissent dans le journal.
- Les notes utilisées pour les conditions sont limitées à l'année scolaire courante (septembre–août), jusqu'à aujourd'hui. Les déblocages acquis sont conservés, même si une note disparaît ensuite. La progression est locale, séparée par compte et année ; la démo est indépendante de Pronote. Une seule nouvelle scène s'ouvre automatiquement par session, les autres restent à découvrir dans le journal. Les résultats déjà présents au premier lancement ouvrent les épisodes sans lancer une série de cinématiques.
- Trois nouveaux portraits autonomes, dont une mâchoire plus naturelle pour le Veilleur. Cinq décors verticaux optimisés pour l'iPhone et une texture d'affiche ancienne. La typographie décorative utilise les polices locales, avec les consignes et chiffres gardés lisibles.
- Carnet de devoirs : couverture ouvrable à aujourd'hui, une page par jour (week-ends inclus), précédent/suivant, choix de date et retour à aujourd'hui. Une case cochée disparaît immédiatement, avec annulation de la dernière action. Les modifications Pronote restent en attente dans le mécanisme existant et sont signalées sous la page.
- Vie scolaire transformée en bureau du shérif, avec tampon animé respectant la réduction des animations. Cantine retirée de l'interface et de la collecte. Champ de données menus conservé vide pour compatibilité.
- Accueil : « Hey », vraie texture d'affiche avec bordure imprimée, titre en caractères western. Notes : registre aux tons papier et cuir. EDT : billets de passage sur fond de gare.

### Vérifications de cette version

`npm test` inclut désormais les déblocages saisonniers et sur résultats, leur persistance sans doublons, la séparation démo/Pronote, l'expiration du jeton sans perte de progression, la sélection de pages, le masquage immédiat des devoirs terminés, l'annulation et la conservation des actions en attente de synchronisation. Les ressources du cache hors ligne sont vérifiées sur disque. Ce sont des tests Node et de rendu HTML dans un environnement simulé, pas une validation graphique Safari.

Sur iPhone, vérifier également : le cadrage des cinq décors, le texte agrandi, les changements de page et le sélecteur de date, une scène complète puis son bouton Passer, le journal en mode démo puis avec Pronote, et le fonctionnement hors ligne après chargement. Les nouvelles images utilisées totalisent environ 1 Mo, hors saloon et icônes existantes ; aucune vidéo ni bibliothèque lourde n'a été ajoutée.

La direction visuelle approuvée est intégrée à l'ambiance Far West : portraits du Veilleur, de Rose et d'Elias, palette crépusculaire, façade photographique de saloon et icônes à deux revolvers croisés. Les portraits et l'icône sont extraits de la proposition approuvée ; le décor du saloon a été généré pour cette interface.

Sur l'accueil, « Rencontrer les compagnons » permet de choisir un personnage et lire son histoire. Le choix est conservé sur cet appareil. Chaque personnage possède ses propres salutations, réactions aux notes, conseils et conclusions : 159 répliques au total, rangées dans des sacs mélangés persistants. Une phrase ne revient pas avant l'épuisement de sa catégorie ; la première phrase du cycle suivant diffère de la dernière. Le conseil reste stable pendant la journée, sauf si on touche « Une autre pensée ».

Les quatre images WebP utilisées totalisent environ 400 Ko. Aucune police, image ou requête de dialogue externe n'est ajoutée. Les images et les modules font partie du cache hors ligne. Les réglages, succès et données Pronote restent sur l'appareil. L'API et les calculs scolaires ne sont pas modifiés.

## Retours intégrés — version 2

Les 159 répliques ont été réécrites dans un français parlé, avec des échanges courts et concrets. Les anciennes métaphores systématiques ont été retirées, y compris dans le résumé des moyennes, les succès et les biographies. La révision de la banque renouvelle aussi le conseil déjà mémorisé, sans toucher aux autres données.

L'entrée montre maintenant une façade complète, avec murs latéraux, fenêtres et plancher du porche. L'image conserve ses proportions et remplit l'écran. La transition vers le personnage se fait par un fondu : la façade et son cadre ne pivotent plus comme deux portes géantes. Le plafond de largeur de l'introduction a été retiré pour ne plus laisser de bandes vides sur grand écran. Le cache hors ligne utilise la nouvelle image saloon-v2.webp.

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
