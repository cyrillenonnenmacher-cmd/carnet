import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

async function checkDemo(base) {
  const response=await fetch(base+'/api/ping');
  assert.equal(response.status,200);
  assert.equal((await response.json()).demoOnly,true);
  assert.equal(response.headers.get('cache-control'),'no-store');
  const index=await fetch(base+'/');
  assert.match(await index.text(),/Cet essai|cet essai/);
  const worker=await fetch(base+'/sw.js');assert.equal(worker.headers.get('cache-control'),'no-cache');
  const paths=JSON.parse((await worker.text()).match(/const SHELL = (\[[^;]+\]);/)[1]);
  for(const path of paths){
    const asset=await fetch(base+path,{method:'HEAD'});assert.equal(asset.status,200,path);
  }
  assert.equal((await fetch(base+'/api/login',{method:'POST'})).status,403);
  assert.equal((await fetch(base+'/api/sync',{method:'POST'})).status,403);
  assert.equal((await fetch(base+'/package.json')).status,404);
}

async function withServer(env,check){
  const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,...env,PORT:'0'},stdio:['ignore','pipe','inherit']});
  const closed=once(child,'exit');
  const lines=createInterface({input:child.stdout});
  const deadline=AbortSignal.timeout(10000);
  try{
    const line=await Promise.race([once(lines,'line',{signal:deadline}),closed.then(()=>{throw Error('Le serveur a quitté avant son démarrage.')})]);
    const port=Number(line[0].split(' ').pop());assert.ok(port>0);await check('http://127.0.0.1:'+port);
  }finally{lines.close();child.kill();await closed}
}

if(process.argv[2]){
  await checkDemo(process.argv[2]);
}else{
  await withServer({HOLOCARNET_MODE:'demo'},checkDemo);
  const dir=await mkdtemp(join(tmpdir(),'holocarnet-'));
  try{
    await withServer({HOLOCARNET_MODE:'connected',PRONOTE_ORIGIN:'https://0000000a.index-education.net',CARNET_MOCK:'1',CARNET_MOCK_FILE:join(dir,'mock.json')},async base=>{
      const post=(path,body)=>fetch(base+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const qr={login:'demo',jeton:'MOCK-JETON',url:'https://0000000a.index-education.net/pronote'};
      const attempt={qr,pin:'1234',deviceUUID:'pilot-phone-demo'};
      assert.equal((await post('login',{...attempt,qr:{...qr,url:'https://other.example'}})).status,400);
      const login=await post('login',attempt);assert.equal(login.status,200);
      const first=await login.json();assert.ok(first.auth.token);
      const sync=await post('sync',{auth:first.auth});assert.equal(sync.status,200);
      const next=await sync.json();assert.ok(next.data.grades.length && next.data.homework.length);
      assert.notEqual(next.auth.token,first.auth.token);
    });
  }finally{await rm(dir,{recursive:true,force:true})}
}
console.log('Pilote Holocarnet vérifié.');
