import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const html=fs.readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
const source=html.slice(html.indexOf("function showIntro(){"),html.indexOf("/* ================= carnet quotidien"));
function run(reduced){
  let now=0,id=0,current=null,pumps=0,restored=0;const timers=new Map(),sounds=[],stops=[];
  const previous={focus(){restored++}};
  function el(){const classes=new Set(),children=new Map();return {innerHTML:"",style:{},listeners:{},classList:{add:n=>classes.add(n),contains:n=>classes.has(n)},setAttribute(){},focus(){document.activeElement=this},querySelector(s){if(!children.has(s))children.set(s,el());return children.get(s)},addEventListener(n,fn){this.listeners[n]=fn}}}
  const document={activeElement:previous,createElement:el,body:{appendChild(e){current=e;e.parentNode={removeChild(){current=null}}}}};
  const context={document,window:{matchMedia:()=>({matches:reduced})},introOn:false,W:()=>({name:"Le Veilleur"}),iso:()=>"2026-11-05",today0:()=>null,save(){},introLines:()=>["Hey.","Entre."],outlaw:()=>"",esc:x=>x,foley:{stop:g=>stops.push(g)},actx(){},sfx:k=>sounds.push(k),pump(){pumps++},setTimeout(fn,delay){timers.set(++id,{fn,at:now+delay});return id},clearTimeout:i=>timers.delete(i),setInterval:()=>999,clearInterval(){}};
  vm.createContext(context);vm.runInContext(source,context);context.showIntro();const scene=current;
  function click(skip=false){scene.listeners.click({target:{closest:s=>skip&&s===".skip"?{}:null}})}
  function advance(ms){now+=ms;for(const [key,t] of [...timers])if(t.at<=now){timers.delete(key);t.fn()}}
  return {context,scene,click,advance,sounds,stops,current:()=>current,pumps:()=>pumps,restored:()=>restored};
}
const normal=run(false);normal.click();normal.click();assert.deepEqual(normal.sounds,[],"double taps do not restart entrance");
normal.advance(1600);assert.equal(normal.scene.classList.contains("arrived"),false,"black interval before portrait");
normal.advance(200);assert.ok(normal.scene.classList.contains("arrived"));assert.deepEqual(normal.sounds,[]);
normal.click();normal.click();assert.deepEqual(normal.sounds,[],"summary dialogue stays silent");
normal.click(true);normal.advance(420);assert.equal(normal.current(),null);assert.equal(normal.pumps(),1);assert.equal(normal.restored(),1);assert.deepEqual(normal.stops,["intro","intro"]);
const skipped=run(false);skipped.click();skipped.click(true);skipped.advance(3000);assert.equal(skipped.current(),null);assert.deepEqual(skipped.sounds,[],"no late reveal or sound after skip");
const quiet=run(true);quiet.click();quiet.advance(0);assert.ok(quiet.scene.classList.contains("arrived"),"reduced motion skips the door animation delay");
console.log("✓ entrance timing, black interval, repeated taps, skip cleanup and reduced motion");
let navigation;const soundCalls=[],stopCalls=[];
const start=html.indexOf('document.addEventListener("click",function(e){\n  if(!isWest())return;');
const end=html.indexOf('},true);',start)+8;
vm.runInNewContext(html.slice(start,end),{document:{addEventListener:(n,f)=>navigation=f},isWest:()=>true,actx(){},cur:"notes",foley:{stop:()=>stopCalls.push(true)},sfx:k=>soundCalls.push(k)});
function target(attrs){return {disabled:false,getAttribute:k=>attrs[k]??null,hasAttribute:k=>k in attrs,closest:()=>null}}
for(const tab of ["accueil","notes","edt","devoirs","viesco"]){navigation({target:{closest:()=>target({"data-tab":tab})}})}
assert.equal(soundCalls.length,0,"all navigation tabs are silent");assert.equal(stopCalls.length,5,"navigation cancels previous sounds");
for(const attrs of [{"data-hw":"a"},{"data-grade":"g"},{"data-day":"2026-11-05"},{"data-week":"1"},{"data-act":"stories"},{"data-act":"trophies"}])navigation({target:{closest:()=>target(attrs)}});
assert.equal(soundCalls.length,0,"checkboxes, grades, timetable and stories are silent");
navigation({target:{closest:()=>target({"data-journal-step":"1"})}});
assert.deepEqual(soundCalls,["page"],"notebook page requests paper recording");
