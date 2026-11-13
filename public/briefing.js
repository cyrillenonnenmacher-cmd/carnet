import {today,nowStamp,offset,dateLabel,allHomework,fmt} from './core.js';
import {crew} from './content.js';

// Snapshot the information available when the operator starts the briefing.
// Every section carries its own receipt date: partial syncs never look complete.
export function buildBriefing(s,{online=true,syncing=false,day=today(),now=nowStamp()}={}){
 const character=crew.find(c=>c.id===s.companion)||crew[0],demo=s.mode==='demo';
 const date=d=>dateLabel(d,{weekday:'long',day:'numeric',month:'short'});
 const status=key=>{
  if(demo)return 'Démonstration · informations d’exemple';
  const at=s.updated[key];
  const saved=at?'Enregistré le '+new Date(at).toLocaleString('fr-FR',{timeZone:'Europe/Paris',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'Pas encore reçu';
  const issue=(s.errors||[]).some(e=>e.section===key||e.section==='sync');
  return [s.reauth?'ÉcoleDirecte à reconnecter':!online?'Hors ligne':syncing?'Actualisation en cours':issue?'Actualisation incomplète':'',saved].filter(Boolean).join(' · ');
 };
 const ready=key=>demo||!!s.updated[key];
 const greeting={martin:'Hey. Prends place. On fait le point avant de rejoindre le poste.',morel:'Hey. Trois points à regarder, et on passe à la suite. Le café attendra.',benali:'Hey. Écho à l’écoute. J’ai rassemblé les infos sur la console.'}[character.id];
 const warning=demo?' On est en démo : ce sont des exemples. Connecte ton compte élève pour recevoir tes propres informations.':s.reauth?' La liaison ÉcoleDirecte demande une reconnexion. Je peux seulement te montrer ce qui a déjà été enregistré.':!online?' La liaison est coupée. On consulte les informations enregistrées sur cet appareil.':syncing?' La liaison travaille encore. Je te donne les dernières informations déjà reçues.':'';
 const cards=[{label:'Prise de poste',status:demo?'Mode démo':'Détachement Atlas',text:greeting+warning}];
 const lesson=(s.data.edt?.lessons||[]).filter(l=>!l.canceled&&l.end>now).sort((a,b)=>a.start.localeCompare(b.start))[0];
 cards.push({label:'Le prochain cours',status:status('edt'),text:!ready('edt')?'L’emploi du temps n’est pas encore arrivé. Je ne peux pas confirmer ton prochain cours.':lesson?(lesson.start<=now?'Le cours en cours : ':'Prochain cours : ')+lesson.subject+', '+date(lesson.start.slice(0,10))+' à '+lesson.start.slice(11,16)+(lesson.room?', salle '+lesson.room:'')+'.':'Aucun cours à venir dans la période chargée. Tu peux consulter le planning dans le poste.'});
 const tasks=allHomework(s).filter(h=>!h.done&&h.due<=offset(day,2)).sort((a,b)=>a.due.localeCompare(b.due)),first=tasks[0],late=tasks.filter(h=>h.due<day).length;
 cards.push({label:'Les dossiers prioritaires',status:status('devoirs'),text:!ready('devoirs')?'Le cahier de textes n’est pas encore confirmé. Garde un œil sur son actualisation.':first?tasks.length+' devoir'+(tasks.length>1?'s':'')+' à faire d’ici '+date(offset(day,2))+(late?', dont '+late+' avec une date déjà passée':'')+'. Le premier : '+first.subject+', pour '+date(first.due)+(first.test?' — une évaluation est signalée.':'.'):'Aucun devoir urgent parmi ceux qui sont chargés. Le dossier reste ouvert pour les prochaines échéances.'});
 const grades=(s.data.notes?.grades||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)),fresh=grades.filter(g=>(s.unread||[]).includes(g.id)),last=(fresh.length?fresh:grades)[0];
 cards.push({label:'Les derniers résultats',status:status('notes'),text:!ready('notes')?'Les résultats ne sont pas encore arrivés. Tu les retrouveras dans l’onglet Notes.':s.data.notes?.gradesHidden?'L’établissement ne rend pas les notes visibles pour le moment.':last?(fresh.length?fresh.length+' nouvelle'+(fresh.length>1?'s notes':' note')+' à consulter. ':'Dernier résultat reçu : ')+last.subject+' · '+(last.value==null?last.status||'mention publiée':fmt(last.value)+'/'+fmt(last.out))+(last.title?' — '+last.title:'')+', le '+date(last.date)+'.':'Aucune note transmise pour le moment.'});
 return {character,cards};
}
