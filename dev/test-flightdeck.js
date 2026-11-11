import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx={Date,Math};ctx.window=ctx;vm.createContext(ctx);
for(const file of ['flightdeck.js','exchanges.js','chronicles.js','crew.js'])vm.runInContext(fs.readFileSync(new URL('../public/'+file,import.meta.url),'utf8'),ctx);
const F=ctx.HoloFlightdeck,E=ctx.HoloExchanges;
const now=new Date(2026,10,11,8,15).getTime();
assert.equal(F.stamp(now,now),'à 8 h 15');
assert.match(F.stamp(now-86400000,now),/^le /);
const opts={pro:true,lastSync:now,now};
assert.equal(F.syncStatus(opts).text,'Actualisé à 8 h 15');
for(const [flag,label] of [['offline','Données hors ligne'],['reauth','Pronote à reconnecter'],['partial','Chargement partiel'],['error','Actualisation échouée'],['serverDown','Serveur indisponible']]){
 const r=F.syncStatus({...opts,[flag]:true,pending:2});assert.ok(r.text.startsWith(label));assert.match(r.text,/dernières données à 8 h 15/);assert.match(r.text,/2 modifications en attente/);
}
assert.match(F.syncStatus({pro:false,offline:true}).text,/Mode démo/);
assert.match(F.syncStatus({pro:true,offline:true}).text,/aucune donnée reçue/);
const start={x:200,y:100,time:1000};
assert.equal(F.swipe(start,{x:130,y:105,time:1100}),1);
assert.equal(F.swipe(start,{x:270,y:105,time:1100}),-1);
for(const end of [{x:180,y:100,time:1100},{x:130,y:160,time:1100},{x:130,y:100,time:2000},{x:130,y:100,time:900}])assert.equal(F.swipe(start,end),0);
assert.equal(F.nextHomeworkDay([{due:'2026-11-14',done:false},{due:'2026-11-12',done:true},{due:'2026-11-13',done:false},{due:'2026-11-10',done:false}],'2026-11-11'),'2026-11-13');
assert.equal(F.nextHomeworkDay([],'2026-11-11'),null);
assert.equal(E.exchanges.length,36);assert.equal(new Set(E.exchanges.map(e=>e.id)).size,36);
assert.equal(E.exchanges.reduce((n,e)=>n+e.lines.length,0),165);
for(const e of E.exchanges){
 assert.ok(new Set(e.lines.map(l=>l.who)).size>=2);
 for(const l of e.lines)assert.ok(ctx.CarnetWest.characters.some(c=>c.id===l.who)&&l.text.length>0);
 for(const id of e.requires||[])assert.ok(ctx.CarnetChronicles.episodes.some(ep=>ep.id===id));
}
const facts={day:'2026-11-11',seen:{},eventKey:''},state={};
assert.ok(E.available(facts).every(e=>!e.requires&&!e.context));
const first=E.choose(state,facts,false);
assert.equal(E.choose(state,facts,false).id,first.id);
const restored=JSON.parse(JSON.stringify(state));assert.equal(E.choose(restored,facts,false).id,first.id,'choice survives reload');
const ids=[first.id];for(let i=1;i<16;i++)ids.push(E.choose(state,facts,true).id);
assert.equal(new Set(ids).size,16,'all casual exchanges are used before cycling');
assert.notEqual(E.choose(state,facts,true).id,ids.at(-1),'no immediate repetition on refill');
const story=E.choose({}, {...facts,seen:{v1:true}},false);assert.equal(story.id,'after-v1');
assert.equal(E.choose({}, {...facts,seen:{v2:true,r2:true,e2:true}},false).id,'shared-voices');
for(const context of ['good','hard','busy','done','offline'])assert.equal(E.choose({}, {...facts,[context]:true},false).context,context);
const allSeen=Object.fromEntries(ctx.CarnetChronicles.episodes.map(e=>[e.id,true]));
const late={};for(let i=0;i<30;i++){
 const e=E.choose(late,{...facts,seen:allSeen},true);
 if(e.requires)assert.ok(e.requires.every(id=>id.endsWith('4')),'old plot stages are not featured after the finale');
}
assert.ok(E.available({...facts,seen:allSeen}).some(e=>e.id==='after-v1'),'older scenes remain available for archives');
console.log('✓ exact sync timestamps and failure states, gesture thresholds, 36 complete exchanges, spoiler gates, persistence and nonrepeating rotation');
