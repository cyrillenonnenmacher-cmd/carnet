import test from 'node:test';import assert from 'node:assert/strict';import {randomBytes} from 'node:crypto';
import {EDClient,gradesData,lessonsData,homeworkData,homeworkDetail,collect,students,validDay} from '../lib/ecoledirecte.js';
import {seal,unseal,writeSession,readSession,guard} from '../lib/session.js';
import auth from '../api/auth.js';
process.env.SESSION_SECRET=randomBytes(32).toString('hex');
const reply=(data,headers={})=>new Response(JSON.stringify(data),{status:200,headers});
const res=()=>({headers:{},setHeader(k,v){this.headers[k]=v},end(b){this.body=JSON.parse(b)}});
const req=(body,cookie='')=>({method:'POST',headers:{host:'example.test',origin:'https://example.test','content-type':'application/json',cookie,'x-forwarded-for':'127.0.0.1'},body});
const cookies=r=>r.headers['Set-Cookie'].map(c=>c.split(';')[0]).join('; ');
test('encrypted sessions authenticate data, expire, split into secure cookies',()=>{const original={ed:{token:'test-only-'+('x'.repeat(6000))},expires:Date.now()+60000},v=seal(original);assert.ok(!v.includes('test-only'));assert.deepEqual(unseal(v),original);assert.equal(unseal(v.slice(0,-5)+'aaaaa'),null);assert.equal(unseal(seal({expires:1})),null);const r=res();writeSession(r,original);assert.equal(r.headers['Set-Cookie'].length,4);assert.ok(r.headers['Set-Cookie'].every(c=>c.includes('HttpOnly; Secure; SameSite=Strict')&&c.length<4096));assert.deepEqual(readSession(req({},cookies(r))),original)});
test('cross-origin and non-JSON requests are rejected',()=>{let r=res();assert.equal(guard({...req({}),headers:{...req({}).headers,origin:'https://evil.test'}},r),false);assert.equal(r.statusCode,403);r=res();assert.equal(guard({...req({}),method:'GET'},r),false);assert.equal(r.statusCode,405)});
test('source visibility flags, mentions, encoded homework and real calendar dates',()=>{const d={parametrage:{affichageNote:false,affichageMoyenne:false},notes:[{id:1,valeur:'18'}],periodes:[{idPeriode:'T1',periode:'T1',ensembleMatieres:{moyenneGenerale:'17,5'}}]};assert.equal(gradesData(d).grades.length,0);assert.equal(gradesData(d).periods[0].average,null);assert.equal(gradesData({notes:[{id:2,valeur:'Abs',noteSur:'20'}]}).grades[0].value,null);const h=homeworkDetail({matieres:[{matiere:'Français',aFaire:{idDevoir:12,contenu:Buffer.from('<p>Lire &amp; écrire</p>').toString('base64'),effectue:false}}]},'2026-11-12');assert.equal(h[0].text,'Lire & écrire');assert.equal(validDay('2026-02-31'),false);assert.equal(validDay('2026-11-12'),true);assert.equal(students([{id:12,typeCompte:'F'}]).length,0)});
test('ED client sends form data, GTK cookie, token and consumes rotations',async()=>{const calls=[];const client=new EDClient({},async(url,init)=>{calls.push({url,init});return calls.length===1?new Response('',{headers:{'set-cookie':'GTK=bootstrap; Path=/','X-GTK':'gtk'}}):reply({code:200,token:'rotated',data:{accounts:[]}})});await client.login('nom+élève','a&b=+');assert.equal(calls[0].init.method,'GET');assert.match(calls[1].init.headers.Cookie,/GTK=bootstrap/);assert.equal(calls[1].init.headers['X-GTK'],'gtk');const body=JSON.parse(new URLSearchParams(calls[1].init.body).get('data'));assert.deepEqual([...new URL(calls[1].url).searchParams.keys()],['v']);assert.deepEqual(body.fa,[]);assert.equal(body.motdepasse,'a&b=+');assert.equal(client.state.token,'rotated');assert.equal(calls[1].init.redirect,'error')});
test('collect reports partial failure without fake empty sections',async()=>{const c={request:async path=>{if(path.includes('emploidutemps'))throw Error('EDT indisponible');if(path.includes('notes'))return {data:{notes:[]}};if(path.includes('cahierdetexte'))return {data:{'2026-11-12':[{idDevoir:14,matiere:'Maths',effectue:false}]}};return {data:{}}}};const r=await collect(c,{id:5},'2026-11-12');assert.equal(r.sections.edt,undefined);assert.equal(r.errors[0].section,'edt');assert.equal(r.sections.devoirs.homework[0].id,'14')});
test('security question login retains no password and validates the answer explicitly',async()=>{const oldFetch=globalThis.fetch;let stage=0;globalThis.fetch=async(url,init)=>{stage++;if(url.includes('gtk=1'))return new Response('',{headers:{'set-cookie':'GTK=gtk; Path=/'}});if(stage===2)return reply({code:250,token:'challenge-token',data:{totp:false}});if(stage===3)return reply({code:200,data:{question:Buffer.from('Quelle ville ?').toString('base64'),propositions:[Buffer.from('Lyon').toString('base64')]}});if(stage===4)return reply({code:200,data:{cn:'proof-name',cv:'proof-value'}});if(stage===6){const b=JSON.parse(new URLSearchParams(init.body).get('data'));assert.equal(b.cn,'proof-name');assert.equal(b.fa[0].cv,'proof-value');return reply({code:200,token:'session-token',data:{accounts:[{id:4,typeCompte:'E',prenom:'Test',nom:'Élève'}]}})}throw Error('Unexpected stage '+stage)};try{const r=res();await auth(req({username:'student',password:'never-save-me'}),r);assert.equal(r.body.challenge,'question');assert.equal(r.body.choices[0],'Lyon');const state=readSession(req({},cookies(r)));assert.ok(!JSON.stringify(state).includes('never-save-me'));const done=res();await auth(req({action:'answer',username:'student',password:'never-save-me',choice:0},cookies(r)),done);assert.equal(done.body.account.id,4);const final=readSession(req({},cookies(done)));assert.equal(final.ed.token,'session-token');assert.ok(!JSON.stringify(final).includes('never-save-me'));const denied=res();await auth(req({action:'select',id:999},cookies(done)),denied);assert.equal(denied.statusCode,400)}finally{globalThis.fetch=oldFetch}});
test('ED login preserves long security cookie names and refreshes GTK for a challenge replay',async()=>{
 const name='security'.repeat(60),calls=[];let boot=0;
 const client=new EDClient({gtk:'stale',cookies:{GTK:'stale-cookie'},token:'challenge'},async(url,init)=>{
  calls.push({url,init});if(url.includes('gtk=1')){boot++;const h=new Headers();h.append('set-cookie','GTK=fresh-'+boot+'; Path=/');h.append('set-cookie',name+'=guard-value; Path=/');return new Response('',{headers:h})}
  return reply({code:250});
 });
 await client.login('test','not-real');await client.login('test','not-real',{fa:[{cn:'c',cv:'v'}]});
 for(const i of [1,3]){assert.ok(calls[i].init.headers.Cookie.includes(name+'=guard-value'));assert.equal(calls[i].init.headers['X-GTK'],'fresh-'+(i===1?1:2))}
 assert.equal(calls[3].init.headers['X-Token'],'challenge');
});
test('missing GTK stops before credentials are posted, and a body-only bootstrap token is supported',async()=>{
 let count=0;const missing=new EDClient({gtk:'old',cookies:{GTK:'old'}},async()=>{count++;return new Response('')});
 await assert.rejects(missing.login('test','never-post'),{code:'bootstrap'});assert.equal(count,1);
 const body=new EDClient({},async(url,init)=>url.includes('gtk=1')?reply({token:'body-gtk'}):(assert.equal(init.headers['X-GTK'],'body-gtk'),reply({code:200})));
 await body.login('test','test-only');
});
test('a refused TOTP prompts for a fresh code, then accepts a valid one',async()=>{
 const original=globalThis.fetch;
 let posts=0;
 globalThis.fetch=async(url,init)=>{
  if(url.includes('gtk=1'))return reply({token:'gtk'});
  const data=JSON.parse(new URLSearchParams(init.body).get('data'));
  posts++;
  if(posts===1){assert.deepEqual(data.fa,[]);return reply({code:250,token:'challenge',data:{totp:true}})}
  assert.equal(init.headers['X-Token'],'challenge');
  if(posts===2){assert.equal(data.fa[0].cv,'000000');return reply({code:250,data:{totp:true}})}
  assert.equal(data.fa[0].cv,'123456');
  return reply({code:200,token:'test-session',data:{accounts:[{id:7,typeCompte:'E'}]}});
 };
 try{
  const who={username:'test-student',password:'mock-only'};
  const initial=res();await auth(req(who),initial);assert.equal(initial.body.challenge,'totp');
  const retry=res();await auth(req({...who,action:'totp',code:'000000'},cookies(initial)),retry);
  assert.match(retry.body.notice,/code/);
  const ok=res();await auth(req({...who,action:'totp',code:'123456'},cookies(retry)),ok);
  assert.equal(ok.body.account.id,7);
 }finally{globalThis.fetch=original}
});
