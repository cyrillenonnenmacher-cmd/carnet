/* Local dialogue only. No student data leaves the device. */
(function () {
  "use strict";
  var characters = [
    {id:"veilleur",name:"Le Veilleur",role:"Le courage tranquille",bio:"Il a beaucoup roulé sa bosse et parle peu de ses regrets. Sous son chapeau usé, il garde une conviction : personne ne devrait traverser une mauvaise passe seul.",image:"veilleur.webp"},
    {id:"rose",name:"Rose",role:"L’esprit libre",bio:"Elle connaît les raccourcis, mais préfère comprendre la route. Une boussole dans la poche, une répartie toujours prête : Rose t’aide à trouver ta propre manière d’avancer.",image:"rose.webp"},
    {id:"elias",name:"Elias",role:"La mémoire des pistes",bio:"Ancien guide, collectionneur de carnets et d’histoires, Elias sait écouter. Il mesure les progrès à la patience qu’ils demandent, et trouve toujours une place pour toi près du feu.",image:"elias.webp"}
  ];
  function lines(s){return s.split("|");}
  var bank = {
    veilleur:{
      morning:lines("Le jour se lève. On commence par une chose à la fois.|J’ai mis du café sur le feu. Toi, ouvre ton carnet.|Une nouvelle journée. Pas besoin d’être une légende avant midi.|La ville dort encore. On a un peu d’avance sur le bruit.|Le chapeau est cabossé, mais les idées sont claires. Voyons les tiennes."),
      day:lines("Te voilà. J’ai gardé une place à l’ombre.|Pose ton sac. On va regarder la route ensemble.|Le monde peut attendre une minute. Faisons le point.|J’ai vu ton carnet sur la table. Il a des choses à raconter.|Les nouvelles viennent d’arriver. On les lit calmement."),
      evening:lines("La lumière baisse. Tu as le droit de souffler.|On ferme bientôt le saloon. Un dernier regard au carnet ?|Même les longues journées finissent par lâcher prise.|Le feu est encore chaud. Raconte-moi où tu en es.|Garde un peu de force pour demain. Ce soir, on fait simple."),
      top:lines("{n} en {s}. Là, je retire mon chapeau.|Ce résultat en {s}, tu l’as gagné. Prends le temps d’en être fier.|{n}. Je ne suis pas bavard, mais ça mérite qu’on s’arrête.|Belle maîtrise en {s}. Pas un coup de chance : du chemin parcouru.|Il y a des jours qu’on garde dans son carnet. Celui-ci en fait partie."),
      good:lines("{n} en {s}. Du travail qui tient debout.|Une bonne étape en {s}. On avance sans faire de bruit.|{n}. Rien de tapageur, juste du solide.|Tu trouves ton rythme en {s}. Ça se voit.|Je reconnais le travail bien fait quand je le vois."),
      ok:lines("{n} en {s}. On a un point de départ.|La route n’est pas parfaite. Elle reste ouverte.|On garde ce qui fonctionne en {s}, puis on ajuste le reste.|{n}. Regarde la correction : elle indique la prochaine étape.|Ce résultat ne raconte pas tout. Les progrès viennent aussi entre deux notes."),
      low:lines("{n} en {s}. Ça pique. Mais je reste avec toi.|Une mauvaise note ne décide pas de ce que tu vaux.|On laisse retomber la poussière, puis on reprend une difficulté.|Le cheval a trébuché. Le voyage n’est pas terminé.|En {s}, cherche la première chose que tu peux éclaircir. Une seule suffit pour repartir."),
      none:lines("Pas de note chiffrée en {s}. On laisse le carnet tel quel.|Rien à calculer pour cette évaluation en {s}.|Ce résultat en {s} n’a pas de valeur chiffrée."),
      tip:lines("Commence par dix minutes. La motivation arrive parfois après le premier pas.|Une correction comprise vaut mieux qu’une page recopiée.|Garde tes questions pour le cours. Les poser, c’est avancer.|Ne confonds pas une mauvaise journée avec une mauvaise route.|Range une chose sur ton bureau. Ça fait de la place dans la tête.|Ferme le carnet assez tôt pour dormir. Demain aura besoin de toi.|Travaille un peu, fais une pause, puis reviens. Même les chevaux changent d’allure.|Le résultat compte. La manière dont tu te relèves aussi.|Tu n’as rien à prouver à chaque minute.|Relis la consigne. Les petits mots cachent parfois les grands détours."),
      closer:lines("Allez. Je garde le feu.|À ton rythme. Mais en avant.|Le carnet est à toi. La route aussi.|On se retrouve à la prochaine étape.|Garde la tête haute.")
    },
    rose:{
      morning:lines("Debout ! La boussole ne va pas choisir à ta place.|J’ai un plan. D’abord ton carnet, ensuite le reste du monde.|Une journée neuve. Essaie de ne pas la remplir d’inquiétudes d’avance.|On part léger : une priorité, pas quinze.|Le soleil est ponctuel. C’est agaçant, je sais."),
      day:lines("Alors, quelle direction aujourd’hui ?|Pose les cartes sur la table. Voyons ce qui a changé.|Bonne nouvelle : tu n’as pas besoin de tout résoudre maintenant.|J’ai retrouvé la boussole. À toi de retrouver tes priorités.|Un détour par le carnet, puis on repart."),
      evening:lines("Le soleil se couche. Même lui connaît ses limites.|Dernier point de route, puis repos.|Ne révise pas jusqu’à oublier ton propre prénom.|On garde les idées utiles et on laisse la poussière dehors.|Demain n’a encore rien demandé. Profite de ce soir."),
      top:lines("{n} en {s} ! Voilà une piste que tu maîtrises.|Je voulais faire une remarque sarcastique. Ce résultat m’a coupé l’herbe sous le pied.|{n}. Prends la victoire, elle est à toi.|En {s}, tu viens de déplacer les montagnes sur la carte.|Si tu cherches une preuve de tes progrès, la voilà."),
      good:lines("{n} en {s}. La boussole pointe dans la bonne direction.|Ça avance en {s}. Et pas seulement sur le papier.|{n}. Une bonne raison de sourire, même discrètement.|Solide ! Maintenant, repère ce qui t’a aidé à réussir.|La méthode commence à payer en {s}. Garde-la sous la main."),
      ok:lines("{n} en {s}. Une étape, pas une adresse définitive.|On peut changer de méthode sans changer d’objectif.|Regarde où sont partis les points. C’est là que la carte devient utile.|{n}. Il y a de quoi construire la suite.|Pas besoin de courir plus vite si on peut trouver un meilleur chemin."),
      low:lines("{n} en {s}. On respire avant de tirer des conclusions.|La note est basse. Ton potentiel n’a pas reçu le mémo.|On change d’approche, pas d’ambition.|Un détour en {s}. Agaçant, oui. Une impasse, non.|Demande une explication sur la correction. Aucun trophée pour souffrir en silence."),
      none:lines("Pas de chiffre en {s}. Pas question d’en inventer un.|Cette évaluation en {s} n’entre pas dans les notes chiffrées.|En {s}, on garde l’information sans calcul."),
      tip:lines("Teste-toi sans regarder le cours. C’est là que les trous dans la carte apparaissent.|Découpe le gros devoir. Les montagnes se montent par petits pas.|Explique la leçon à voix haute. Même à une chaise, si elle écoute.|Commence par la tâche que tu repousses, pendant cinq minutes seulement.|Ton planning a besoin de pauses, pas de miracles.|Ne compare pas ton brouillon au résultat final des autres.|Une liste de trois priorités vaut mieux qu’une liste qui donne envie de fuir.|Si une méthode ne marche pas, essaie autrement. Ce n’est pas un serment.|Les notifications peuvent patienter. Ton attention, elle, se fatigue.|Vérifie le matériel de demain avant de partir dans tes rêves."),
      closer:lines("À toi de choisir la piste.|On avance. Et on ajuste.|La boussole est dans ta poche.|Fais simple, puis fais-le.|On se retrouve au prochain virage.")
    },
    elias:{
      morning:lines("Le matin laisse de la place aux idées neuves.|Viens t’asseoir. On ouvre le carnet doucement.|Une petite habitude peut changer une grande journée.|Le feu a tenu toute la nuit. À nous de prendre le relais.|J’aime cette heure où rien n’est encore pressé."),
      day:lines("Je t’attendais. Il reste une place près du feu.|Chaque journée ajoute une ligne à ton histoire.|Avant de repartir, regardons le chemin déjà fait.|Ton carnet a voyagé. Voyons ce qu’il rapporte.|Prends ton temps. Je sais écouter."),
      evening:lines("La nuit remet les montagnes à leur place.|Une dernière page, puis on ferme le carnet.|Les étoiles ne demandent pas ton bulletin.|Ce que tu n’as pas compris aujourd’hui peut s’éclaircir demain.|Le repos fait aussi partie du voyage."),
      top:lines("{n} en {s}. Voilà une page qu’on gardera.|Tu sais, le progrès fait parfois très peu de bruit. Aujourd’hui, on l’entend.|Ce résultat en {s} mérite un moment de fierté.|{n}. Pense au chemin entre la première question et cette réponse.|Je vais remettre une bûche. Les bonnes nouvelles méritent un feu qui dure."),
      good:lines("{n} en {s}. Les efforts laissent des traces.|Un pas sûr vaut souvent mieux qu’un grand bond.|Ça prend forme en {s}. Laisse-toi le temps de le remarquer.|{n}. Tu construis quelque chose de solide.|La régularité a sa propre élégance."),
      ok:lines("{n} en {s}. Une pierre de plus sur le chemin.|Ne juge pas toute la saison à une seule journée.|Un résultat moyen peut cacher une difficulté enfin comprise.|Il y a encore à apprendre en {s}. C’est pour cela qu’on est là.|On avance parfois sans le voir tout de suite."),
      low:lines("{n} en {s}. Assieds-toi un instant. Tu n’es pas seul.|La déception a le droit d’être là. Elle n’a pas à prendre toute la place.|J’ai appris davantage de certains détours que de mes lignes droites.|Reprends une notion en {s}, avec quelqu’un si tu peux.|Cette note est une information. Elle n’est pas ton portrait."),
      none:lines("Une évaluation sans chiffre en {s}. On la garde ainsi.|Tout ne se mesure pas avec une note, même dans un carnet.|Pas de valeur chiffrée pour cette ligne en {s}."),
      tip:lines("Reviens demain sur ce que tu as appris aujourd’hui. La mémoire aime les visites.|Raconte la leçon avec tes mots. C’est là qu’elle devient un peu la tienne.|Garde la trace de ce qui te résistait et que tu comprends maintenant.|Demander de l’aide, c’est laisser quelqu’un tenir la lampe.|Le sommeil remet les idées en ordre. Accorde-lui sa place.|Quelques minutes régulières peuvent déplacer une montagne de retard.|Écris ta question avant de chercher la réponse.|Un carnet sert aussi à se souvenir de ses petites victoires.|Sois aussi patient avec toi qu’avec un ami qui apprend.|Prends un peu l’air. Les idées ont parfois besoin d’horizon."),
      closer:lines("Le feu restera allumé.|Bonne route, et prends soin de toi.|Nous reprendrons l’histoire demain.|Un pas après l’autre.|Tu peux refermer le carnet sereinement.")
    }
  };
  /* A shuffled bag persisted with the existing device-only settings.
     Every line is used once before a refill; no duplicate across cycles. */
  function draw(state,id,kind,random){
    random=random||Math.random;
    var pool=bank[id][kind],key=id+":"+kind;
    var memory=state.dialogue||(state.dialogue={});
    var item=memory[key];
    if(!item||item.size!==pool.length||!Array.isArray(item.bag))item=memory[key]={size:pool.length,bag:[],last:-1};
    if(!item.bag.length){
      item.bag=pool.map(function(_,i){return i;});
      for(var i=item.bag.length-1;i>0;i--){var j=Math.floor(random()*(i+1)),v=item.bag[i];item.bag[i]=item.bag[j];item.bag[j]=v;}
      if(item.bag.length>1&&item.bag[item.bag.length-1]===item.last){var t=item.bag[0];item.bag[0]=item.bag[item.bag.length-1];item.bag[item.bag.length-1]=t;}
    }
    item.last=item.bag.pop();return pool[item.last];
  }
  window.CarnetWest={characters:characters,bank:bank,draw:draw};
})();
