import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const sources=[],contexts=[],listeners={};let enabled=true,failResume=false,failFetch=false,bufferId=0;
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
  decodeAudioData(){return Promise.resolve({duration:1.8,recorded:true,id:++bufferId})}
}
const document={visibilityState:"visible",addEventListener:(name,fn)=>listeners[name]=fn};
const context={window:{AudioContext},document,Promise,Math,fetch:async()=>({ok:!failFetch,arrayBuffer:async()=>new ArrayBuffer(16)})};vm.createContext(context);
vm.runInContext(fs.readFileSync(new URL("../public/foley.js",import.meta.url),"utf8"),context);
const f=context.window.CarnetFoley.create(()=>enabled),flush=async()=>{for(let i=0;i<15;i++)await Promise.resolve()};
f.play("page");await flush();assert.equal(contexts.length,0,"no audio context or autoplay before a gesture");
f.unlock();f.play("page");f.stop();await flush();assert.equal(sources.length,0,"skipping cancels audio queued during unlock");
for(const kind of ["door","book","close","pencil","stamp","coin","star"]){
  contexts[0].currentTime+=5;f.play(kind);await flush();assert.equal(sources.length,0,kind+" stays silent");
}
const played=[];
for(let i=0;i<12;i++){
  contexts[0].currentTime+=5;const before=sources.length;f.play("page");await flush();
  assert.equal(sources.length,before+1);const sample=sources.at(-1);
  assert.ok(sample.buffer.recorded,"use an actual paper recording");played.push(sample.buffer.id);
  assert.ok(sample.end-sample.started<=1,"even an oversized file is capped at one second");
  f.stop();assert.ok(sample.cancelled&&sample.disconnected,"stopped nodes are released");
}
assert.equal(new Set(played).size,3,"all three variants are used");
assert.ok(played.every((id,i)=>!i||id!==played[i-1]),"never repeat the same variant consecutively");
contexts[0].currentTime+=5;f.play("page");f.play("page");await flush();const once=sources.length;f.play("page");await flush();assert.equal(sources.length,once,"rapid duplicate clicks are throttled");
document.visibilityState="hidden";listeners.visibilitychange();assert.ok(sources.every(s=>s.cancelled));
f.play("page");await flush();assert.equal(sources.length,once,"hidden tabs stay quiet");
document.visibilityState="visible";enabled=false;f.unlock();f.play("page");await flush();assert.equal(sources.length,once,"mute blocks playback");
enabled=true;contexts[0].state="suspended";failResume=true;f.unlock();f.play("page");await flush();assert.equal(sources.length,once,"failed audio permission is handled quietly");
failResume=false;failFetch=true;const missing=context.window.CarnetFoley.create(()=>true);await flush();missing.unlock();missing.play("page");await flush();assert.equal(sources.length,once,"missing recordings stay silent");
console.log("✓ paper only, three variants, under one second, gesture gating, mute, cancellation, hidden tabs, failed loads and cleanup");
