/* Local dialogue only. No student data leaves the device. */
(function () {
  "use strict";
  var characters = [
    {id:"veilleur",name:"Le Veilleur",role:"Pas bavard, mais il reste",bio:"Il a travaillé dans assez de ranchs pour ne plus les compter. Il râle quand le café est froid, répare ce qui traîne et ne part jamais avant d’avoir aidé à ranger.",image:"veilleur-v3.webp"},
    {id:"rose",name:"Rose",role:"Elle dit ce qu’elle pense",bio:"Rose connaît tout le monde en ville, même ceux qu’elle prétend éviter. Elle triche aux cartes quand Elias regarde ailleurs. Pour le reste, on peut compter sur elle.",image:"rose-v3.webp"},
    {id:"elias",name:"Elias",role:"Il en a vu d’autres",bio:"Elias a passé trente ans à conduire des convois. Aujourd’hui, il préfère sa chaise près du poêle. Il raconte souvent les mêmes histoires, mais change la fin quand Rose se moque de lui.",image:"elias-v3.webp"}
  ];
  function lines(s){return s.split("|");}
  var bank = {
    veilleur:{
      morning:lines("Hey. T’es déjà debout ?|Entre. Fais pas attention au désordre.|Ah, te voilà. Attends, je pose ma tasse.|Bien dormi ? Bon. Voyons ce que t’as aujourd’hui.|Je pensais avoir cinq minutes tranquille. Allez, approche."),
      day:lines("Tiens. Comment ça s’est passé ?|Hey. Pose tes affaires.|J’allais sortir. Mais j’ai une minute.|Ah, c’est toi. Qu’est-ce qu’on a ?|Entre donc. Reste pas dans le passage."),
      evening:lines("T’es encore là ? Bon, montre-moi ça.|J’allais fermer. Entre quand même.|Longue journée, hein ?|Assieds-toi. Je vais pas te retenir longtemps.|On regarde ça, et après tu files dormir."),
      top:lines("{n} en {s} ? Eh ben.|Bon sang. {n}. T’as fait fort.|Ça, c’est du bon boulot. Vraiment.|Je vais pas te faire un discours. Bravo.|{n} en {s}. Tu peux être content de toi."),
      good:lines("{n} en {s}. C’est bien.|Bon. Là, j’ai rien à redire.|T’as bien bossé en {s}, on dirait.|{n}. Ça me plaît, ça.|Ouais. Une bonne note. T’as le droit de sourire."),
      ok:lines("{n} en {s}. Bon. Ça passe.|C’est pas mauvais. T’as perdu des points sur quoi ?|{n}. Regarde la correction quand t’auras un moment.|En {s}, y a encore deux ou trois trucs à revoir, hein ?|Ça va. Mais laisse pas les questions ratées de côté."),
      low:lines("{n} en {s}. Mince.|Bon. C’est pas fameux. Qu’est-ce qui t’a coincé ?|Tu dois être déçu. Je vais pas en rajouter.|{n}. On regardera la correction. Pas besoin de te punir en plus.|Ça s’est mal passé en {s}. Ça arrive. Tu veux qu’on reprenne ça ?"),
      none:lines("Pas de note en {s}, cette fois.|En {s}, ils ont mis une mention. Pas de chiffre.|Rien à compter pour cette évaluation en {s}."),
      tip:lines("T’as un truc à rendre demain ? Occupe-t’en avant de te poser.|Relis la question. Moi aussi, je saute des mots quand je vais trop vite.|Si tu comprends pas, demande. Personne va le deviner à ta place.|Va boire un verre d’eau. T’as l’air de fixer la même ligne depuis un moment.|T’as fini ? Alors ferme le cahier. Ça suffit pour aujourd’hui.|Prépare ton sac ce soir. Ça t’évitera de courir partout demain.|Commence par un exercice. On verra pour le reste après.|Le téléphone, mets-le un peu plus loin. Oui, je sais, c’est pénible.|Une pause, c’est une pause. Pas la peine de culpabiliser.|T’as noté ce que le prof a demandé ? Vérifie quand même."),
      closer:lines("Bon. File.|Allez, à plus tard.|Ça ira pour le moment.|Je te retiens pas.|Tu sais où me trouver.")
    },
    rose:{
      morning:lines("Ah, enfin ! Non, je plaisante, je viens d’arriver.|Hey ! Prêt ? Moi, pas tout à fait.|T’as vu l’heure ? Allez, on regarde vite fait.|Bonjour toi. Qu’est-ce qu’on a au programme ?|Je te préviens, avant le café je suis pas très aimable."),
      day:lines("Tiens donc. Des nouvelles ?|Fais voir ton carnet.|Ça va ? T’as une drôle de tête.|Hey ! Viens, j’ai gardé ta chaise.|Alors ? Raconte. Enfin, montre-moi les notes d’abord."),
      evening:lines("Tu bosses encore ? T’es courageux. Ou en retard.|On finit ça et on arrête, d’accord ?|Ah, te voilà. Je croyais que t’étais déjà couché.|Bon, montre. Après, je veux plus entendre parler de devoirs.|Je te fais le résumé. Version courte, promis."),
      top:lines("{n} en {s} ! Ah oui, quand même.|Eh ben. Tu m’avais pas dit que t’étais bon à ce point-là.|Attends… {n} ? Fais voir. Ah oui.|Bon, d’accord. Là, tu m’impressionnes.|T’as vu cette note en {s} ? Évidemment que tu l’as vue."),
      good:lines("{n} en {s}. Pas mal du tout !|Voilà. Ça, je prends.|Bon boulot en {s}. Vraiment.|{n}. Tu vois, ça valait le coup.|Tu peux arrêter de faire cette tête. C’est une bonne note."),
      ok:lines("{n} en {s}. Bon, on fait avec.|Ça passe. De justesse ou pas, regarde ce qui manque.|T’avais compris le cours ou t’as improvisé ? Sois honnête.|{n}. Y a quoi dans la correction ?|En {s}, je crois qu’on peut gratter quelques points la prochaine fois."),
      low:lines("Ah. {n} en {s}. Je comprends mieux ta tête.|Bon, raté. On va pas faire semblant.|Ça t’a coincé où ? Le cours, la consigne, le temps ?|{n}. Pas drôle. Mais t’as pas besoin d’un sermon.|En {s}, demande au prof de reprendre ce que t’as pas compris. Ça sert aussi à ça."),
      none:lines("Pas de chiffre en {s}. On passe à la suite ?|Une mention en {s}, pas une note.|Pour cette évaluation en {s}, rien à calculer."),
      tip:lines("Ferme ton cours et essaie de redire le début. C’est plus dur qu’on croit.|Si t’as trois devoirs, commence par en choisir un. On perd du temps à hésiter.|Lis la consigne jusqu’au bout. Oui, même la dernière ligne.|T’as demandé à quelqu’un comment il avait fait ? Parfois ça débloque tout.|Mets un minuteur si ça t’aide. Moi, sinon, je regarde l’heure toutes les deux minutes.|Raye ce qui est fini. C’est bête, mais j’aime bien.|Ton brouillon est là pour être moche. Écris d’abord, arrange après.|Tu vérifies tes réponses ou tu rends dès que t’as fini ?|Note ta question avant de l’oublier. Tu la poseras au prochain cours.|Garde-toi un peu de soirée quand même."),
      closer:lines("Allez, va.|Bon. À tout à l’heure.|C’est tout pour moi.|Et oublie pas tes affaires.|On se revoit demain ?")
    },
    elias:{
      morning:lines("Bonjour. Entre, il fait meilleur ici.|Ah, te voilà. J’ai pas encore rangé la table.|Tu pars tôt aujourd’hui ?|Assieds-toi un instant. On a le temps de regarder.|Bonjour, bonjour. Attends que je retrouve mes lunettes."),
      day:lines("Ça fait plaisir de te voir. Comment tu vas ?|Viens par ici. Qu’est-ce que tu me montres ?|J’étais justement en train de lire. Je peux m’arrêter.|Ah. Du nouveau dans le carnet ?|Prends cette chaise. L’autre a un pied qui tient mal."),
      evening:lines("Bonsoir. Fatigué ? Ça se comprend.|J’ai remis du bois. Assieds-toi si tu veux.|On va pas s’y mettre jusqu’à minuit, hein.|Tu as mangé ? Bon. Voyons ça.|Encore une journée de faite. Il te reste quelque chose à finir ?"),
      top:lines("{n} en {s}. Ah, ça fait plaisir.|Je suis content pour toi. Tu t’es donné du mal.|Une belle note en {s}. Garde-la en tête, celle-là.|{n}… Mes lunettes marchent encore, alors.|Très bien. Tu me raconteras ce que c’était, ce contrôle."),
      good:lines("{n} en {s}. C’est du bon travail.|Tu peux être satisfait. Moi, je le serais.|Ça s’est plutôt bien passé en {s}.|{n}. Eh bien, voilà.|Une bonne nouvelle. Ça fait du bien de temps en temps."),
      ok:lines("{n} en {s}. Voyons ce qui t’a manqué.|C’est correct. Tu sais ce que tu pourrais reprendre ?|La correction peut t’aider. Garde-la, ne la fourre pas au fond du sac.|{n}. D’accord. Et toi, tu en penses quoi ?|Tu t’attendais à mieux en {s} ? Regarde les remarques du professeur."),
      low:lines("Oh. {n} en {s}. Je suis désolé.|Tu as le droit d’être contrarié. On en reparle tout à l’heure si tu préfères.|J’ai raté pas mal de choses, moi aussi. Ça n’aide pas sur le moment, je sais.|Tu avais révisé ? Alors il faut regarder ce qui n’a pas marché.|En {s}, fais-toi expliquer la correction. Rester seul avec une mauvaise note, c’est pas bien utile."),
      none:lines("Il n’y a pas de note chiffrée en {s}.|Une mention seulement pour cette évaluation en {s}.|En {s}, rien de nouveau à mettre dans la moyenne."),
      tip:lines("Reprends la leçon un petit moment demain. Tu verras ce qui est resté.|Essaie de me l’expliquer. Quand on cherche ses mots, on voit ce qu’on a compris.|Écris-le. Je me dis toujours que je vais m’en souvenir, et puis non.|Tu peux demander un coup de main. Ça m’arrive encore à mon âge.|Ne te couche pas trop tard pour un exercice. Tu le reprendras demain.|Commence par ce que tu sais faire. Ça aide à s’y mettre.|Garde tes anciennes corrections. On retrouve souvent les mêmes erreurs.|Vérifie la date du devoir. Ce serait dommage de le finir un jour trop tard.|Va marcher cinq minutes si tu tournes en rond.|T’as travaillé sérieusement ? Alors accorde-toi un peu de repos."),
      closer:lines("Bon, je vais remettre du bois.|À bientôt.|Fais attention à toi.|Je reste encore un peu ici.|Tu repasses quand tu veux.")
    }
  };
  /* Revision invalidates old bags and cached daily text on this device. */
  var revision=3;
  function draw(state,id,kind,random){
    random=random||Math.random;
    var pool=bank[id][kind],key=id+":"+kind;
    var memory=state.dialogue||(state.dialogue={});
    var item=memory[key];
    if(!item||item.revision!==revision||item.size!==pool.length||!Array.isArray(item.bag))item=memory[key]={revision:revision,size:pool.length,bag:[],last:-1};
    if(!item.bag.length){
      item.bag=pool.map(function(_,i){return i;});
      for(var i=item.bag.length-1;i>0;i--){var j=Math.floor(random()*(i+1)),v=item.bag[i];item.bag[i]=item.bag[j];item.bag[j]=v;}
      if(item.bag.length>1&&item.bag[item.bag.length-1]===item.last){var t=item.bag[0];item.bag[0]=item.bag[item.bag.length-1];item.bag[item.bag.length-1]=t;}
    }
    item.last=item.bag.pop();return pool[item.last];
  }
  window.CarnetWest={characters:characters,bank:bank,draw:draw,revision:revision};
})();
