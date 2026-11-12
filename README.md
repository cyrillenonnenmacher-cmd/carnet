# Quartier Libre

Application scolaire personnelle en français, installable sur Android et iPhone. Univers militaire français contemporain, personnages fictifs et images originales. Projet indépendant de Holocarnet et du carnet western.

## Fonctionnalités

- Accueil compact : prochain cours, devoirs prioritaires, nouvelles notes et état de synchronisation.
- Notes et moyennes publiées par l’établissement, emploi du temps, carnet quotidien avec balayage, devoirs terminés masqués et annulation, vie scolaire.
- Détachement Atlas : Jeanne « Vega » Martin, Laurent « Roc » Morel et Lucas « Écho » Benali, avec trois portraits en équipement d’opérations spéciales, 60 répliques et 15 échanges. Neuf scènes racontent une mission nocturne sous trois points de vue ; elles restent accessibles volontairement, débloquées par le temps ou l’activité scolaire. Le renouvellement du récit conserve les données scolaires, les objectifs sportifs et les dates de progression.
- Défi physique configurable : pompes, tractions facultatives, variantes, jours de renforcement, marche facultative, compteurs, minuteur et historique. Aucune progression automatique ni pénalité pour une journée passée.
- Transparence réglable et six ambiances d’entraînement et d’opérations spéciales : camp au coucher du soleil, hélicoptère, piste aérienne, salle de briefing, appui blindé et commandos marins. Le dossier de devoirs reprend une préparation de mission avec voyants animés, bips discrets désactivables et froissements facultatifs. Navigation entre onglets silencieuse.
- Intro Atlas au lancement, transition courte vers le noir, passage immédiat et mode de mouvement réduit. Une présentation par session, désactivation et replay depuis la configuration du poste. Réglages organisés en profil opérateur, liaison ÉcoleDirecte, affichage, ambiance, entraînement, installation et données.
- Mode démonstration explicite, installation PWA et consultation hors ligne des données déjà enregistrées.

## ÉcoleDirecte

Le connecteur vise les **comptes élèves**. Il gère le bootstrap GTK, les questions de sécurité, le code TOTP, la sélection du compte, la rotation des jetons, les chargements partiels et l’envoi des devoirs cochés. Les comptes parents et enseignants ne sont pas pris en charge.

Il s’appuie sur l’interface privée et non garantie d’ÉcoleDirecte. Références techniques : [documentation communautaire](https://github.com/EduWireApps/ecoledirecte-api-docs) et [implémentation EcoleDirecteMCP](https://github.com/jeromeboivin/EcoleDirecteMCP). Version par défaut `4.101.4`, surcharge possible avec `ED_API_VERSION`.

**Limite de validation :** le protocole et les interactions sont testés avec des réponses simulées. Aucun compte réel ÉcoleDirecte n’a été utilisé. La première connexion et les données de l’établissement doivent être vérifiées sur le téléphone du destinataire. Les pièces jointes sont signalées ; leur consultation passe par ÉcoleDirecte.

Le mot de passe n’est jamais enregistré. Les jetons sont scellés AES-256-GCM dans des cookies HttpOnly, Secure et SameSite=Strict. Les routes API refusent les requêtes d’une autre origine. Les données scolaires et préférences restent dans le stockage local de l’appareil ; les réponses API ne sont pas mises en cache par le service worker. La déconnexion retire les données scolaires locales et ferme la session, éventuellement au retour du réseau.

## Développement et déploiement

Node.js 22 ou supérieur. `npm ci`, `npm test`, puis `npm run dev`. Le serveur local crée une clé éphémère pour le développement. Sur Vercel, servir `public` et les fonctions `api/*.js` ; définir `SESSION_SECRET` avec 32 octets aléatoires encodés en hexadécimal. Ne jamais committer cette valeur.

`npm test` couvre la session chiffrée, les contrôles d’origine, le protocole simulé, les chargements partiels, la synchronisation et l’annulation concurrente des devoirs, les défis, le récit et les interactions des six onglets dans un DOM simulé. Ce contrôle ne remplace pas un essai visuel et tactile sur téléphone ; l’aperçu navigateur de l’environnement de développement était indisponible.

Les sons et leur provenance sont décrits dans [CREDITS.md](public/assets/CREDITS.md).
