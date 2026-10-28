# Carnet

Web-app pour iPhone (iOS 16+, donc iPhone 8 compris) qui affiche tes **notes Pronote**, ta **moyenne générale**, un **simulateur de notes**, l'**emploi du temps** (vacances et cours annulés compris), les **devoirs** (cochés jusque dans Pronote), les **absences et retards** et le **menu de la cantine**.

La connexion passe par le **QR code de l'appli Pronote** : ça marche avec un ENT / EduConnect, et ton mot de passe n'est jamais demandé.

## Comment ça marche

```
iPhone (Carnet)  ──jeton──▶  ton serveur Vercel (Paris)  ──▶  Pronote
                 ◀─données + nouveau jeton──
```

- Le **jeton** remplace ton mot de passe. Il est gardé **uniquement sur ton téléphone**.
- Le serveur ne stocke rien : à chaque actualisation il se connecte, récupère les données et renvoie un **nouveau jeton** (Pronote invalide l'ancien).
- Le code de connexion à Pronote vient de [Pawnote] 1.6.2, avec 4 corrections pour Pronote 2026 recopiées de Pawnote-LTS (voir `dev/patch-pawnote.mjs`, qui régénère `lib/pawnote-2026.mjs`). Pawnote(https://github.com/LiterateInk/Pawnote.js) (GPL-3.0), la bibliothèque qu'utilise aussi Papillon.

## Mise en ligne (gratuite, faisable sur iPhone)

1. Va sur **vercel.com** → *Sign Up* → offre **Hobby** → *Continue with GitHub*. (Vercel exige d'avoir au moins 16 ans.)
2. **Add New… → Project** → importe le dépôt `carnet`.
3. Avant *Deploy*, ouvre **Environment Variables** et ajoute :
   - Nom : `CARNET_CODE`
   - Valeur : une phrase secrète de ton choix (ex. `pizza-licorne-42`). Sans elle, n'importe qui connaissant l'adresse pourrait utiliser ton serveur.
4. **Deploy**. Au bout d'une minute, tu as une adresse du type `https://carnet-xxxx.vercel.app`.
5. Ouvre cette adresse dans **Safari** → bouton Partager → **Sur l'écran d'accueil**.
6. Dans Carnet : **Connecter Pronote** et suis les étapes (capture du QR + code à 4 chiffres + ta phrase secrète).

Le serveur tourne à Paris (`cdg1`, réglé dans `vercel.json`).

**Coût : 0 €.** L'offre Hobby est gratuite et sans carte bancaire. Si un jour les limites gratuites sont dépassées, Vercel met le projet en pause, il ne facture rien.

## Limites connues

- **Reconnexion de temps en temps.** Pronote change le jeton à chaque connexion. Si une actualisation est coupée au mauvais moment (réseau qui saute), l'ancien jeton ne marche plus : Carnet affiche « Connexion expirée » et il faut refaire le QR. Tes données restent affichées en attendant.
- **Double authentification.** Si ton lycée impose un code PIN de connexion en plus, ce n'est pas encore géré.
- **Coefficients des matières.** Pronote ne les transmet pas. Règle-les dans la fiche de chaque matière si ton bulletin en utilise.
- **Moyenne générale.** Si Pronote la publie, Carnet affiche celle de Pronote. Sinon, il la recalcule avec les mêmes règles (bonus, facultatives, « ramener sur 20 »). Le bulletin peut différer de quelques centièmes à cause des arrondis.

## Pour développer

```bash
npm install
npm run dev      # http://localhost:3000 avec un faux Pronote (QR de test : voir dev/mock-pawnote.js, code 1234)
npm test         # vérifie la collecte des données sur le faux Pronote
```

- `public/` : l'appli (un seul `index.html`, plus l'icône, le manifeste et le mode hors ligne)
- `api/login.js` : connexion par QR code
- `api/sync.js` : actualisation avec le jeton
- `lib/collect.js` : récupère notes, emploi du temps, devoirs, vie scolaire et cantine

Licence : GPL-3.0-or-later (comme Pawnote).
