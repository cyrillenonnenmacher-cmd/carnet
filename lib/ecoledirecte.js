const BASE='https://api.ecoledirecte.com/v3/';
export const VERSION=process.env.ED_API_VERSION||'4.101.4';
export class EDError extends Error{constructor(message,code='upstream'){super(message);this.code=code}}
export const plain=x=>String(x??'').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,'').replace(/<br\s*\/?>|<\/p>|<\/li>/gi,'\n').replace(/<[^>]*>/g,'').replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>{const n=v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):+v;return n>0&&n<=0x10ffff?String.fromCodePoint(n):''}).replace(/&(nbsp|amp|lt|gt|quot|apos);/g,(_,k)=>({nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[k])).trim();
export const decode=x=>plain(Buffer.from(String(x||''),'base64').toString('utf8'));
export function number(x){if(x==null||String(x).trim()==='')return null;const n=Number(String(x).replace(',','.'));return Number.isFinite(n)?n:null}
export function validDay(x){return typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x}
export function addDay(d,n){return new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10)}
export function failCode(r){const code=+r?.code;if(code===200)return;const msg=code===505?'ÉcoleDirecte a refusé la connexion. Vérifie que ces identifiants ouvrent bien ton espace élève sur le site ÉcoleDirecte.':code===250?'Validation de sécurité nécessaire.':[520,521,525].includes(code)?'La session ÉcoleDirecte a expiré. Reconnecte-toi.':code===517?'La version du connecteur ÉcoleDirecte doit être mise à jour.':[516,535].includes(code)?'ÉcoleDirecte a bloqué la connexion. Ouvre ton espace élève sur le site officiel pour vérifier ton accès.':'ÉcoleDirecte n’a pas fourni cette rubrique. Réessaie plus tard.';throw new EDError(msg,[520,521,525].includes(code)?'reauth':String(code||'upstream'))}
export class EDClient{
 constructor(state={},fetcher=fetch){this.state={cookies:{},...state};this.fetcher=fetcher}
 async request(path,data={},verb='get',raw=false){
  // All routes are built by this module; no caller-controlled destination or redirect.
  if(!/^[A-Za-z0-9/_-]+\.awp$/.test(path))throw new EDError('Route invalide.','input');
  const h={'Accept':'application/json','User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36'};
  const st=this.state;if(Object.keys(st.cookies).length)h.Cookie=Object.entries(st.cookies).map(([k,v])=>k+'='+v).join('; ');
  if(st.gtk||st.cookies.GTK)h['X-GTK']=st.gtk||st.cookies.GTK;
  if(st.token)h['X-Token']=st.token;if(st.twofa)h['2FA-Token']=st.twofa;
  const bootstrap=verb==='bootstrap';if(!bootstrap)h['Content-Type']='application/x-www-form-urlencoded';
  const query=new URLSearchParams();
  if(bootstrap)query.set('gtk','1');
  else if(path!=='login.awp')query.set('verbe',verb);
  query.set('v',VERSION);
  let response;try{response=await this.fetcher(BASE+path+'?'+query,{method:bootstrap?'GET':'POST',headers:h,...(!bootstrap?{body:'data='+encodeURIComponent(JSON.stringify(data))}:{}),signal:AbortSignal.timeout(12000),redirect:'error'})}catch{throw new EDError('ÉcoleDirecte est injoignable pour le moment.','network')}
  const cookies=response.headers.getSetCookie?.()||[response.headers.get('set-cookie')||''];
  // ED also sets a security cookie whose name is several hundred characters.
  for(const cookie of cookies){for(const part of cookie.split(/,(?=\s*[^;,=]+=[^;,]*)/)){const m=part.trim().match(/^([^=;\s]+)=([^;]*)/);if(m&&m[1].length<=1024&&m[2].length<4000)st.cookies[m[1]]=m[2]}}
  for(const [header,key] of [['X-GTK','gtk'],['X-Token','token'],['2FA-Token','twofa']]){const v=response.headers.get(header);if(v)st[key]=v}
  if(!response.ok)throw new EDError('ÉcoleDirecte est temporairement indisponible.','network');
  if(bootstrap){try{const body=await response.json();if(typeof body.token==='string')st.gtk=body.token}catch{}if(!st.gtk&&!st.cookies.GTK)throw new EDError('ÉcoleDirecte n’a pas fourni la clé de connexion. Réessaie dans un instant.','bootstrap');return {}};
  let body;try{body=await response.json()}catch{throw new EDError('Réponse ÉcoleDirecte illisible.','upstream')}
  if(body.token)st.token=body.token;
  if(!raw)failCode(body);return body;
 }
 async login(username,password,proof={}){delete this.state.gtk;delete this.state.cookies.GTK;await this.request('login.awp',{},'bootstrap');return this.request('login.awp',{identifiant:username,motdepasse:password,isReLogin:false,uuid:'',fa:[],...proof},'post',true)}
 async question(){return (await this.request('connexion/doubleauth.awp')).data}
 async answer(choice){return (await this.request('connexion/doubleauth.awp',{choix:choice},'post')).data}
}
export function students(accounts){return (accounts||[]).filter(a=>a.typeCompte==='E'&&Number.isSafeInteger(+a.id)&&+a.id>0).map(a=>({id:+a.id,name:plain([a.prenom,a.nom].filter(Boolean).join(' ')),school:plain(a.nomEtablissement||a.profile?.nomEtablissement),className:plain(a.profile?.classe?.libelle)}))}
export function gradesData(data={}){
 const display=data.parametrage||{},showNotes=display.affichageNote!==false,showAverage=display.affichageMoyenne!==false;
 return {grades:showNotes?(data.notes||[]).map(g=>({id:String(g.id),subject:plain(g.libelleMatiere),title:plain(g.devoir),date:String(g.date||'').slice(0,10),period:String(g.codePeriode||''),value:g.enLettre?null:number(g.valeur),status:plain(g.valeur),out:number(g.noteSur),coef:number(g.coef),comment:plain(g.commentaire),significant:!g.nonSignificatif})):[],gradesHidden:!showNotes,periods:(data.periodes||[]).map(p=>({id:String(p.codePeriode||p.idPeriode),name:plain(p.periode),from:p.dateDebut,to:p.dateFin,average:showAverage&&(!display.moyenneUniquementPeriodeCloture||p.cloture)?number(p.ensembleMatieres?.moyenneGenerale):null,subjects:showAverage&&(!display.moyenneUniquementPeriodeCloture||p.cloture)?(p.ensembleMatieres?.disciplines||[]).filter(s=>!s.groupeMatiere).map(s=>({name:plain(s.discipline),average:number(s.moyenne)})):[]}))};
}
export function lessonsData(data){return (Array.isArray(data)?data:[]).map(l=>({id:String(l.id),subject:plain(l.matiere||l.text),start:String(l.start_date||'').replace(' ','T'),end:String(l.end_date||'').replace(' ','T'),room:plain(l.salle),teacher:plain(l.prof),canceled:!!l.isAnnule})).sort((a,b)=>a.start.localeCompare(b.start))}
export function homeworkData(data={}){return Object.entries(data).filter(([date,rows])=>validDay(date)&&Array.isArray(rows)).flatMap(([date,rows])=>rows.map(h=>({id:String(h.idDevoir),subject:plain(h.matiere),due:date,done:!!h.effectue,test:!!h.interrogation,text:null,documents:[]}))).filter(h=>/^\d+$/.test(h.id))}
export function homeworkDetail(data,date){return (data?.matieres||[]).filter(m=>m.aFaire&&typeof m.aFaire==='object').map(m=>({id:String(m.aFaire.idDevoir??m.id),subject:plain(m.matiere),due:date,done:!!m.aFaire.effectue,test:!!m.interrogation,text:decode(m.aFaire.contenu),documents:(m.aFaire.documents||[]).map(d=>({name:plain(d.libelle)}))})).filter(h=>/^\d+$/.test(h.id))}
export function schoolData(data={}){return {events:(data.absencesRetards||[]).map(e=>({id:String(e.id),type:plain(e.typeElement),from:plain(e.dateDebut),to:plain(e.dateFin),reason:plain(e.motif),justified:!!e.justifie})),sanctions:(data.sanctionsEncouragements||[]).map(e=>({id:String(e.id),type:plain(e.typeElement||e.libelle),date:plain(e.date),reason:plain(e.motif||e.libelle)}))}}
export async function collect(client,account,day,actions=[]){
 const id=account.id,out={sections:{},errors:[],actions:[],at:Date.now(),account};
 if(actions.length){try{await client.request(`Eleves/${id}/cahierdetexte.awp`,{idDevoirsEffectues:actions.filter(x=>x.done).map(x=>+x.id),idDevoirsNonEffectues:actions.filter(x=>!x.done).map(x=>+x.id)},'put');out.actions=actions.map(x=>x.id)}catch(e){if(e.code==='reauth')throw e;out.errors.push({section:'actions',message:'Les cases cochées restent en attente d’envoi.'})}}
 const routes=[['notes',`eleves/${id}/notes.awp`,{anneeScolaire:''},gradesData],['edt',`E/${id}/emploidutemps.awp`,{dateDebut:addDay(day,-7),dateFin:addDay(day,21),avecTrous:false},x=>({lessons:lessonsData(x),from:addDay(day,-7),to:addDay(day,21)})],['devoirs',`Eleves/${id}/cahierdetexte.awp`,{},x=>({homework:homeworkData(x)})],['viesco',`eleves/${id}/viescolaire.awp`,{},schoolData]];
 for(const [section,route,body,transform] of routes){try{out.sections[section]=transform((await client.request(route,body)).data)}catch(e){if(e.code==='reauth')throw e;out.errors.push({section,message:e.message})}}
 return out;
}
