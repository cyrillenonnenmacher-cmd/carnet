export const STORE='quartier-libre-v1';
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const offset=(date,n)=>new Date(Date.parse(date+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
export const weekday=date=>new Date(date+'T12:00:00Z').getUTCDay();
export const nowStamp=()=>today()+'T'+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const fmt=n=>n==null?'—':new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(n);
export const dateLabel=(d,options={weekday:'long',day:'numeric',month:'long'})=>Number.isNaN(Date.parse(d+'T12:00:00Z'))?'Date non précisée':new Date(d+'T12:00:00Z').toLocaleDateString('fr-FR',options);
export function clamp(value,min,max,fallback){const n=Number(value);return value==null||value===''||!Number.isFinite(n)?fallback:Math.min(max,Math.max(min,Math.round(n)))}
export function seed(day=today()){
 const subjects=['Mathématiques','Français','Histoire-géographie','Anglais','Sciences'];const lessons=[];
 for(let n=-7;n<22;n++){const d=offset(day,n);if([0,6].includes(weekday(d)))continue;[8,10,14].forEach((h,i)=>lessons.push({id:d+'-'+h,subject:subjects[(n+35+i)%5],start:d+'T'+String(h).padStart(2,'0')+':00',end:d+'T'+String(h+1).padStart(2,'0')+':00',room:['B12','A08','C04'][i],teacher:['Mme Dupont','M. Girard','Mme Robert'][i],canceled:false}))}
 return {notes:{grades:subjects.map((subject,i)=>({id:'demo-'+i,subject,title:['Fonctions','Commentaire de texte','Les institutions','Expression écrite','Énergie'][i],date:offset(day,-i),period:'T1',value:[15,13,16,14,12][i],out:20,coef:1,comment:'Exemple de résultat',significant:true})),periods:[{id:'T1',name:'Trimestre en cours',average:14,subjects:subjects.map((name,i)=>({name,average:[15,13,16,14,12][i]}))}]},edt:{lessons,from:offset(day,-7),to:offset(day,21)},devoirs:{homework:[{id:'d1',subject:'Mathématiques',due:day,text:'Exercices 4 et 5, page 82. Justifier les étapes du calcul.',done:false,documents:[]},{id:'d2',subject:'Français',due:offset(day,1),text:'Lire le chapitre 6 et relever deux passages à commenter.',done:false,documents:[]},{id:'d3',subject:'Anglais',due:offset(day,3),text:'Préparer une présentation orale de deux minutes.',done:false,documents:[]}]},viesco:{events:[],sanctions:[]}};
}
export function initial(){return {mode:'demo',name:'',companion:'martin',transparency:12,sound:false,missionSound:true,intro:true,data:seed(),account:null,updated:{},errors:[],pending:{},details:{},unread:[],known:[],lore:{started:today(),seen:{}},banter:{day:'',current:0},sport:{configured:false,push:8,pull:0,walk:10,variant:'support',pullVariant:'assisted',days:[1,3,5],history:{}}}}
export function load(storage){try{const s=JSON.parse(storage.getItem(STORE));if(!s)return initial();const d=initial();return {...d,...s,sport:{...d.sport,...s.sport,history:s.sport?.history||{}},lore:{...d.lore,...s.lore,seen:s.lore?.seen||{}}}}catch{return initial()}}
export function applySync(s,result,sent){
 const old=s.data?.notes?.grades||[],known=s.known.length?s.known:old.map(g=>g.id);
 if(result.sections.notes){const ids=result.sections.notes.grades.map(g=>g.id);s.unread=[...new Set([...s.unread,...(old.length?ids.filter(id=>!known.includes(id)):[])])];s.known=[...new Set([...known,...ids])].slice(-2000)}
 for(const [key,value] of Object.entries(result.sections)){s.data[key]=value;s.updated[key]=result.at}
 for(const id of result.actions||[]){for(const detail of Object.values(s.details||{}))for(const h of detail.homework||[])if(h.id===id)h.done=sent[id];if(s.pending[id]===sent[id])delete s.pending[id]}
 s.errors=result.errors||[];s.lastAttempt=result.at;s.reauth=false;
}
export function allHomework(s){const map=new Map((s.data.devoirs?.homework||[]).map(h=>[h.id,{...h}]));for(const detail of Object.values(s.details||{}))for(const h of detail.homework||[])map.set(h.id,{...h,...(map.has(h.id)?{done:map.get(h.id).done}: {})});return [...map.values()].map(h=>({...h,done:Object.hasOwn(s.pending,h.id)?s.pending[h.id]:h.done})).sort((a,b)=>a.due.localeCompare(b.due)||a.subject.localeCompare(b.subject))}
export function nextTaskDay(items,date){return items.find(h=>!h.done&&h.due>date)?.due||null}
export function swipe(a,b){if(!a||!b||b.t-a.t<0||b.t-a.t>900)return 0;const x=b.x-a.x,y=b.y-a.y;return Math.abs(x)>=55&&Math.abs(x)>Math.abs(y)*1.7?(x<0?1:-1):0}
export function workout(s,date=today()){
 const conf=s.sport,rest=!conf.days.includes(weekday(date));
 if(!conf.history[date])conf.history[date]={targets:{push:rest?0:conf.push,pull:rest?0:conf.pull,walk:rest?conf.walk:0},done:{push:0,pull:0,walk:0},rest,variant:conf.variant,pullVariant:conf.pullVariant,skipped:false};
 return conf.history[date];
}
export function workoutDone(w){const enabled=Object.keys(w.targets).filter(k=>w.targets[k]>0);return !w.skipped&&enabled.length>0&&enabled.every(k=>(w.done[k]||0)>=w.targets[k])}
export function adjustWorkout(w,key,delta){if(!Object.hasOwn(w.targets,key))return;w.skipped=false;w.done[key]=clamp((w.done[key]||0)+delta,0,w.targets[key],0)}
export function storyOpen(ep,s,date=today()){const elapsed=Math.floor((Date.parse(date)-Date.parse(s.lore.started))/86400000);return ep.chapter===1||elapsed>=ep.day||(ep.chapter===2&&allHomework(s).filter(h=>h.done).length>=3)||(ep.chapter===3&&(s.data.notes?.grades||[]).some(g=>g.value!=null&&g.out>0&&g.value/g.out>=.8))}
