/* Local, replayable stories. Progress is isolated by school year and account. */
(function(){
  "use strict";
  var episodes=[
    {id:"v1",who:"veilleur",chapter:1,title:"La lettre",month:0,rule:"start",hint:"Disponible dès la rentrée",lines:[
      "Tu vois l’enveloppe, là ? Non, pas celle du dessus. Celle avec la tache de café.",
      "Ça fait six ans que je la promène. Elle est pour mon frère. J’ai même payé le timbre.",
      "Rose dit que je pourrais au moins la déposer. Comme si c’était le trajet jusqu’à la poste qui me gênait.",
      "Bon. Laisse-la là, tu veux ? Je te raconterai une autre fois."
    ]},
    {id:"v2",who:"veilleur",chapter:2,title:"Le nom sur l’enveloppe",month:1,rule:"grade14",hint:"Dès octobre : une note ≥ 14/20 · sinon en novembre",fallback:2,lines:[
      "Mon frère s’appelle Samuel. Il tenait une petite scierie au nord, près du pont.",
      "On s’est disputés pour de l’argent. Enfin… je racontais que c’était pour l’argent.",
      "Il voulait que je reste travailler avec lui. Moi, je voulais partir. J’ai trouvé des mots assez méchants pour qu’il me laisse faire.",
      "J’ai oublié la moitié de cette conversation. Pas sa tête quand j’ai fermé la porte."
    ]},
    {id:"v3",who:"veilleur",chapter:3,title:"Le pont",month:3,rule:"comeback",hint:"Dès décembre : +2 points entre deux notes d’une matière · sinon en janvier",fallback:4,lines:[
      "Elias m’a dit quelque chose hier. Il conduisait le convoi qui passait près de la scierie.",
      "Samuel les a hébergés trois nuits. Le pont avait cédé. Il a passé la première nuit à chercher si j’étais parmi eux.",
      "Il m’attendait encore. Moi, je pensais qu’il ne voulait plus me voir.",
      "J’ai demandé à Rose si elle allait vers le nord au printemps. Elle a dit oui avant que je finisse ma phrase."
    ]},
    {id:"v4",who:"veilleur",chapter:4,title:"Une réponse",month:6,rule:"done10",hint:"Dès mars : 10 devoirs terminés · sinon en mai",fallback:8,lines:[
      "Hey. Regarde ce que le facteur a apporté. Tu peux lire, cette fois.",
      "« La chambre du fond prend toujours l’eau. Si tu viens, apporte ton marteau. Samuel. »",
      "C’est tout. Pas une ligne sur notre dispute. Juste cette fichue toiture.",
      "Je pars samedi avec Rose. Tu peux garder ma chaise. Pas ma tasse : Elias casse tout."
    ]},
    {id:"r1",who:"rose",chapter:1,title:"Le couvercle cabossé",month:0,rule:"start",hint:"Disponible dès la rentrée",lines:[
      "Tu regardes ma boussole ? Elle marche. C’est le couvercle qui ferme mal.",
      "Elle était à ma mère. Sur ses cartes, elle dessinait même les endroits où on trouvait des mûres.",
      "Moi, j’ai hérité de la boussole et de trois cartes. La quatrième a disparu.",
      "Si tu vois une vieille carte avec des taches violettes, tu me préviens. Ça paraît idiot, mais je suis sérieuse."
    ]},
    {id:"r2",who:"rose",chapter:2,title:"La carte manquante",month:1,rule:"done3",hint:"Dès octobre : 3 devoirs terminés · sinon en novembre",fallback:2,lines:[
      "J’ai trouvé un nom au dos d’une carte : Elias Ward. Oui, notre Elias.",
      "Il a fait semblant de pas entendre quand je lui ai demandé. Pourtant, quand on ouvre les biscuits, il entend très bien.",
      "Il a fini par reconnaître l’écriture de ma mère. Elle guidait parfois ses convois.",
      "Il dit qu’il a peut-être gardé un de ses carnets. Je vais l’aider à fouiller. Sinon on y sera encore l’hiver prochain."
    ]},
    {id:"r3",who:"rose",chapter:3,title:"La quatrième carte",month:3,rule:"grade16",hint:"Dès décembre : une note ≥ 16/20 · sinon en janvier",fallback:4,lines:[
      "Trouvée. Sous une pile de factures. Tu sais combien de factures Elias garde ? Toutes.",
      "La carte mène à une cabane près du pont du nord. Ma mère y a noté : « Revenir quand les pommiers fleurissent. »",
      "Le Veilleur connaît l’endroit. C’est juste derrière la scierie de son frère.",
      "On dirait qu’on a tous une raison d’y aller. Je vais graisser les selles."
    ]},
    {id:"r4",who:"rose",chapter:4,title:"Les pommiers",month:6,rule:"comeback",hint:"Dès mars : +2 points entre deux notes d’une matière · sinon en mai",fallback:8,lines:[
      "On a retrouvé la cabane. Le toit tient, à ma grande surprise.",
      "Il y avait trois pommiers. Ma mère avait gravé son prénom sur une vieille étiquette en fer.",
      "J’ai voulu faire la maligne, puis j’ai pleuré. Le Veilleur a regardé ses bottes. Il a été plutôt gentil.",
      "J’ai dessiné les arbres sur ma propre carte. Et j’ai ajouté où Samuel cache son meilleur café."
    ]},
    {id:"e1",who:"elias",chapter:1,title:"Le convoi de novembre",month:0,rule:"start",hint:"Disponible dès la rentrée",lines:[
      "Cette montre s’arrête à cinq heures douze. Je pourrais la faire réparer. Je n’en ai jamais eu envie.",
      "C’est l’heure à laquelle on a atteint la scierie, l’année de la crue.",
      "Sept chariots, deux chevaux perdus, et une petite fille qui demandait si on était arrivés toutes les dix minutes.",
      "La petite, c’était Rose. Elle prétend qu’elle ne posait jamais la question. Je te laisse choisir qui croire."
    ]},
    {id:"e2",who:"elias",chapter:2,title:"La mauvaise route",month:1,rule:"threeGrades",hint:"Dès octobre : 3 notes reçues · sinon en novembre",fallback:2,lines:[
      "J’avais choisi la route basse. On gagnerait une journée, que je disais.",
      "La mère de Rose voulait passer par les hauteurs. J’ai insisté. J’avais fait ce trajet vingt fois.",
      "Quand l’eau est montée, c’est elle qui nous a sortis de là. Elle connaissait un chemin de bûcherons.",
      "On a perdu du matériel. Pas une personne. Ça, je le dois à quelqu’un qui a osé me contredire."
    ]},
    {id:"e3",who:"elias",chapter:3,title:"Ce qui reste",month:3,rule:"done10",hint:"Dès décembre : 10 devoirs terminés · sinon en janvier",fallback:4,lines:[
      "J’ai gardé ses cartes parce qu’elle me les avait confiées. Puis les années ont passé.",
      "J’aurais dû les rendre à Rose bien plus tôt. Je savais pas comment commencer cette conversation.",
      "Elle m’a laissé parler. Ensuite elle m’a dit : « Bon. Maintenant, tu vas m’aider à lire tes pattes de mouche. »",
      "J’ai ri. Ça faisait un moment que cette histoire ne m’avait pas fait rire."
    ]},
    {id:"e4",who:"elias",chapter:4,title:"Cinq heures douze",month:6,rule:"grade14",hint:"Dès mars : une note ≥ 14/20 · sinon en mai",fallback:8,lines:[
      "J’ai fait réparer la montre. Elle avance un peu, maintenant. Comme son propriétaire.",
      "Rose m’a ramené une branche de pommier. Samuel l’a emballée dans une facture, évidemment.",
      "Le Veilleur raconte qu’il a passé tout le séjour à réparer le toit. Rose raconte autre chose.",
      "Je crois que je vais leur laisser le temps de se mettre d’accord. Assieds-toi, il reste du café."
    ]}
  ];
  function schoolYear(day){var y=+day.slice(0,4);return +day.slice(5,7)>=9?y:y-1}
  function monthInYear(day){return (+day.slice(5,7)+3)%12}
  function advance(state,facts){
    state.unlocked=state.unlocked||{};state.seen=state.seen||{};state.pending=state.pending||[];
    var fresh=[];
    episodes.forEach(function(ep){
      var previous=episodes.find(function(x){return x.who===ep.who&&x.chapter===ep.chapter-1});
      var ready=facts.month>=ep.month&&(ep.rule==="start"||facts[ep.rule]||facts.month>=ep.fallback);
      if(ready&&(!previous||state.unlocked[previous.id])&&!state.unlocked[ep.id]){state.unlocked[ep.id]=facts.day;fresh.push(ep.id)}
    });
    // Existing history is available to replay, but never dumped on first visit.
    if(state.initialized)fresh.forEach(function(id){if(state.pending.indexOf(id)<0)state.pending.push(id)});
    state.initialized=true;return fresh;
  }
  function homeworkForDay(items,day){return items.filter(function(h){return h.due===day&&!h.done})}
  window.CarnetChronicles={episodes:episodes,schoolYear:schoolYear,monthInYear:monthInYear,advance:advance,homeworkForDay:homeworkForDay};
})();
