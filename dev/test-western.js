import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL("../public/western.js",import.meta.url),"utf8"),context);
const {characters,bank,draw}=context.window.CarnetWest;
const legacy={dialogue:{"veilleur:tip":{size:10,bag:[999],last:999}}};
assert.ok(bank.veilleur.tip.includes(draw(legacy,"veilleur","tip")),"Old dialogue memory is replaced on revision");
assert.equal(legacy.dialogue["veilleur:tip"].revision,context.window.CarnetWest.revision);
let count=0;
for(const c of characters){
  const state={};
  for(const kind of Object.keys(bank[c.id])){
    const pool=bank[c.id][kind];count+=pool.length;
    const seen=new Set();
    let last;
    for(let i=0;i<pool.length;i++){last=draw(state,c.id,kind);assert(!seen.has(last),"No repeats before exhaustion");seen.add(last);}
    const restored=JSON.parse(JSON.stringify(state));
    assert.notEqual(draw(restored,c.id,kind),last,"No repeat across refill or reload");
    assert.equal(new Set(pool).size,pool.length);
  }
}
const html=fs.readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(match[1]);
console.log("✓ "+count+" lines, 3 characters, no repeats across reloads; inline JS parses");
