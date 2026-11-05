import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const sources=[],contexts=[],listeners={};let enabled=true,failResume=false,failFetch=false;
function param(){return {value:0,setValueAtTime(v,t){assert.ok(Number.isFinite(v)&&t>=0)},linearRampToValueAtTime(v,t){assert.ok(Number.isFinite(v)&&t>=0)},exponentialRampToValueAtTime(v,t){assert.ok(v>0&&Number.isFinite(v)&&t>=0)},cancelScheduledValues(t){assert.ok(t>=0)},setTargetAtTime(v,t,c){assert.equal(v,0);assert.ok(t>=0&&c>0)}}}
function node(){return {connect(){},disconnect(){this.disconnected=true}}}
function source(){const n={...node(),frequency:param(),start(t){assert.ok(t>=0);this.started=t},stop(t){if(t===undefined||this.end!==undefined&&t<this.end){this.cancelled=true;this.onended?.()}else{assert.ok(t>this.started);this.end=t}}};sources.push(n);return n}
class AudioContext{
  constructor(){this.state="suspended";this.currentTime=0;this.sampleRate=8000;this.destination=node();contexts.push(this)}
  resume(){if(failResume)return Promise.reject(Error("blocked"));this.state="running";return Promise.resolve()}
  createGain(){return {...node(),gain:param()}}
  createDynamicsCompressor(){return {...node(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()}}
  createOscillator(){return source()}
  createBufferSource(){return source()}
  createBiquadFilter(){return {...node(),Q:param(),frequency:param()}}
  createBuffer(channels,length){return {getChannelData(){return new Float32Array(length)}}}
  decodeAudioData(){return Promise.resolve({duration:1.8,recorded:true})}
}
const document={visibilityState:"visible",addEventListener:(name,fn)=>listeners[name]=fn};
const context={window:{AudioContext},document,Promise,Math,fetch:async()=>({ok:!failFetch,arrayBuffer:async()=>new ArrayBuffer(16)})};vm.createContext(context);
vm.runInContext(fs.readFileSync(new URL("../public/foley.js",import.meta.url),"utf8"),context);
const f=context.window.CarnetFoley.create(()=>enabled),flush=async()=>{for(let i=0;i<15;i++)await Promise.resolve()};
f.play("door");await flush();assert.equal(contexts.length,0,"no audio context or autoplay before a gesture");
f.unlock();f.play("door","intro");f.stop("intro");await flush();assert.equal(sources.length,0,"skipping cancels audio queued during unlock");
for(const kind of ["door","page","book","close","pencil","stamp","coin","star"]){
  contexts[0].currentTime+=5;const before=sources.length;f.play(kind,"test");await flush();
  assert.ok(sources.length>before,kind+" produces sound");
  if(["door","page","book","close"].includes(kind))assert.ok(sources.at(-1).buffer.recorded,"door/paper use decoded recordings");
  sources.slice(before).forEach(s=>assert.ok(s.end-s.started<4,"all sounds have finite short lifetimes"));
  f.stop("test");sources.slice(before).forEach(s=>assert.ok(s.cancelled&&s.disconnected,"stopped nodes are released"));
}
contexts[0].currentTime+=5;f.play("page");f.play("page");await flush();const once=sources.length;f.play("page");await flush();assert.equal(sources.length,once,"rapid duplicate clicks are throttled");
document.visibilityState="hidden";listeners.visibilitychange();assert.ok(sources.every(s=>s.cancelled));
f.play("door");await flush();assert.equal(sources.length,once,"hidden tabs stay quiet");
document.visibilityState="visible";enabled=false;f.unlock();f.play("stamp");await flush();assert.equal(sources.length,once,"mute blocks playback");
enabled=true;contexts[0].state="suspended";failResume=true;f.unlock();f.play("door");await flush();assert.equal(sources.length,once,"failed audio permission is handled quietly");
failResume=false;failFetch=true;const missing=context.window.CarnetFoley.create(()=>true);await flush();missing.unlock();missing.play("door");await flush();assert.equal(sources.length,once,"missing recordings stay silent");
console.log("✓ recorded door/paper, gentle feedback, gesture gating, mute, cancellation, hidden tabs, failed loads and cleanup");
