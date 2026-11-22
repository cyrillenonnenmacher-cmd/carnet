import {createHash} from 'node:crypto';
import {EDClient,EDError,students,decode,failCode} from '../lib/ecoledirecte.js';
import {guard,bodyOf,readSession,writeSession,clearSession,reply} from '../lib/session.js';
const attempts=new Map();
export default async function handler(req,res){
 if(!guard(req,res))return;
 try{
  const b=bodyOf(req);if(b.action==='logout'){clearSession(res);return reply(res,200,{ok:true})}
  const old=readSession(req);
  if(b.action==='select'){if(!old?.accounts)throw new EDError('Reconnecte-toi.','reauth');const selected=old.accounts.find(a=>a.id===+b.id);if(!selected)throw new EDError('Compte non autorisé.','input');old.account=selected;writeSession(res,old);return reply(res,200,{ok:true,account:selected})}
  if(typeof b.username!=='string'||!b.username.trim()||b.username.length>200||typeof b.password!=='string'||!b.password||b.password.length>1000)throw new EDError('Renseigne ton identifiant et ton mot de passe.','input');
  const ip=String(req.headers['x-forwarded-for']||'local').split(',')[0];const bucket=attempts.get(ip)||{at:Date.now(),count:0};if(Date.now()-bucket.at>60000){bucket.at=Date.now();bucket.count=0}if(++bucket.count>10)return reply(res,429,{error:'Trop de tentatives. Attends une minute.'});attempts.set(ip,bucket);if(attempts.size>1000)attempts.delete(attempts.keys().next().value);
  const userHash=createHash('sha256').update(b.username.trim()).digest('hex'),continuing=b.action==='answer'||b.action==='totp';
  if(continuing&&(!old?.pending||old.userHash!==userHash))throw new EDError('La validation a expiré. Recommence la connexion.','reauth');
  const client=new EDClient(continuing?old.ed:{});let proof={};
  if(b.action==='answer'){if(old.kind!=='question'||!Number.isInteger(b.choice)||!old.choices?.[b.choice])throw new EDError('Choisis une réponse.','input');const answer=await client.answer(old.choices[b.choice]);if(!answer.cn||!answer.cv)throw new EDError('La réponse n’a pas été acceptée.','input');proof={cn:answer.cn,cv:answer.cv,fa:[...(old.factors||[]),{cn:answer.cn,cv:answer.cv,uniq:false}]}}
  if(b.action==='totp'){if(old.kind!=='totp'||!/^\d{6}$/.test(String(b.code||'')))throw new EDError('Saisis le code à six chiffres.','input');proof={fa:[{cn:'',cv:String(b.code)}]}}
  const r=await client.login(b.username.trim(),b.password,proof);
  if(+r.code===250){const kind=r.data?.totp?'totp':'question';let q;if(kind==='question'){
    q=await client.question();
    if(!q?.question||!Array.isArray(q.propositions)||!q.propositions.length)throw new EDError('La question de sécurité est indisponible. Vérifie ton accès sur le site ÉcoleDirecte puis recommence.','challenge');
   }const session={ed:client.state,pending:true,kind,userHash,factors:proof.fa||[],choices:q?.propositions||[],expires:Date.now()+10*60000};writeSession(res,session);return reply(res,200,{challenge:kind,notice:b.action==='totp'&&kind==='totp'?'Le code n’a pas été accepté. Saisis le code à six chiffres actuellement affiché.':'',question:q?decode(q.question):'',choices:(q?.propositions||[]).map(decode)})}
  failCode(r);const accounts=students(r.data?.accounts);if(!accounts.length){clearSession(res);throw new EDError('Utilise le compte élève ÉcoleDirecte. Les comptes parents et enseignants ne sont pas pris en charge dans cette version.','account')}
  writeSession(res,{ed:client.state,accounts,account:accounts.length===1?accounts[0]:null,expires:Date.now()+7*86400000});reply(res,200,{ok:true,accounts,account:accounts.length===1?accounts[0]:null});
 }catch(e){if(e.code==='reauth')clearSession(res);reply(res,e instanceof EDError?400:500,{error:e instanceof EDError?e.message:'La connexion n’a pas pu être terminée. Réessaie plus tard.',code:e.code||'server'})}
}
