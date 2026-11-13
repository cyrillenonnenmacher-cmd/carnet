import test from 'node:test';
import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';
import {createAtlasIntro} from '../public/intro.js';

function setup({reduced=false,brokenStorage=false,getBriefing}={}){
 const {window,document}=parseHTML('<html><body><button id="return">Réglages</button></body></html>');
 let focused=document.body,hidden=false,finishes=0,id=0;
 Object.defineProperty(document,'activeElement',{get:()=>focused});
 Object.defineProperty(document,'hidden',{get:()=>hidden});
 window.HTMLElement.prototype.focus=function(){focused=this};
 const create=document.createElement.bind(document);
 document.createElement=(tag)=>{const el=create(tag);if(tag==='dialog'){el.open=false;el.showModal=()=>{el.open=true};el.close=()=>{el.open=false;el.dispatchEvent(new window.Event('close'))}}return el};
 const saved=new Map(),timers=new Map();
 const storage={getItem:k=>{if(brokenStorage)throw Error('blocked');return saved.get(k)},setItem:(k,v)=>{if(brokenStorage)throw Error('blocked');saved.set(k,v)}};
 const intro=createAtlasIntro({document,storage,...(getBriefing?{getBriefing}:{}),reducedMotion:()=>reduced,setTimer:f=>{timers.set(++id,f);return id},clearTimer:i=>timers.delete(i),onFinish:()=>finishes++,getName:()=>'<Atlas>'});
 const click=selector=>document.querySelector(selector).dispatchEvent(new window.Event('click',{bubbles:true}));
 return {intro,document,window,click,timers,saved,finishes:()=>finishes,hide:()=>{hidden=true;document.dispatchEvent(new window.Event('visibilitychange'))}};
}
test('intro allows immediate skip, escapes the greeting and shows once per session',()=>{
 const t=setup();assert.equal(t.intro.start(),true);
 assert.match(t.document.querySelector('#intro-greeting').textContent,/<Atlas>/);
 assert.equal(t.document.querySelector('#intro-greeting atlas'),null);
 t.click('.intro-skip');assert.equal(t.document.querySelector('dialog').open,false);assert.equal(t.finishes(),1);
 assert.equal(t.document.body.style.overflow,'');assert.equal(t.intro.start(),false);
 assert.equal(t.intro.start({force:true,enabled:false}),true);t.intro.finish();assert.equal(t.finishes(),2);
});
test('briefing precedes the fade; double taps and stale timers cannot close a replay',async()=>{
 const t=setup();t.intro.start();t.click('.intro-enter');t.click('.intro-enter');await Promise.resolve();assert.equal(t.timers.size,0);assert.equal(t.document.querySelector('.intro-briefing').hidden,false);assert.equal(t.document.querySelector('dialog').classList.contains('is-entering'),false);t.click('.intro-next');assert.equal(t.timers.size,1);
 const stale=[...t.timers.values()][0];t.click('.intro-skip');assert.equal(t.timers.size,0);t.intro.start({force:true});stale();assert.equal(t.document.querySelector('dialog').open,true);assert.equal(t.finishes(),1);
 assert.equal(t.document.querySelector('.intro-enter').disabled,false);
});
test('reduced motion keeps the briefing and skips only the fade; deep links are respected',async()=>{
 const t=setup({reduced:true});assert.equal(t.intro.start({enabled:false}),false);assert.equal(t.intro.start({hash:'#notes'}),false);
 assert.equal(t.intro.start({hash:'#home'}),true);t.click('.intro-enter');await Promise.resolve();assert.equal(t.timers.size,0);assert.equal(t.finishes(),0);assert.equal(t.document.querySelector('.intro-briefing').hidden,false);t.click('.intro-next');assert.equal(t.finishes(),1);
});
test('fallback timer, Escape, and a hidden tab release the modal and scroll lock',async()=>{
 const t=setup();t.intro.start();t.click('.intro-enter');await Promise.resolve();t.click('.intro-next');[...t.timers.values()][0]();assert.equal(t.finishes(),1);
 t.intro.start({force:true});t.document.querySelector('dialog').dispatchEvent(new t.window.Event('cancel',{cancelable:true}));assert.equal(t.finishes(),2);
 t.intro.start({force:true});t.click('.intro-enter');await Promise.resolve();t.click('.intro-next');t.hide();assert.equal(t.finishes(),3);assert.equal(t.document.querySelector('dialog').open,false);assert.equal(t.timers.size,0);
});
test('unavailable session storage never blocks access and replay restores focus',()=>{
 const t=setup({brokenStorage:true}),button=t.document.querySelector('#return');button.focus();assert.equal(t.intro.start(),true);t.click('.intro-skip');assert.equal(t.document.activeElement,button);
 assert.equal(t.document.querySelector('dialog').open,false);
});

test('all briefing cards are shown before entry and text is inserted safely',async()=>{
 const t=setup({getBriefing:()=>({character:{id:'benali',name:'Lucas Benali',rank:'Écho'},cards:[{label:'Cours',status:'Hors ligne',text:'<img src=x> Mathématiques'},{label:'Notes',text:'18/20'}]})});
 t.intro.start();t.click('.intro-enter');await Promise.resolve();
 assert.equal(t.document.querySelector('#briefing-text img'),null);assert.match(t.document.querySelector('#briefing-text').textContent,/Mathématiques/);
 assert.equal(t.document.querySelector('#briefing-portrait').getAttribute('src'),'assets/benali.webp');
 t.click('.intro-next');assert.equal(t.timers.size,0);assert.equal(t.document.querySelector('#briefing-text').textContent,'18/20');
 t.click('.intro-next');assert.equal(t.timers.size,1);
});
test('skipping a pending briefing cancels its late result, including during replay',async()=>{
 let resolve;const t=setup({getBriefing:()=>new Promise(r=>resolve=r)});
 t.intro.start();t.click('.intro-enter');t.click('.intro-skip');t.intro.start({force:true});
 resolve({character:{id:'morel',name:'Roc'},cards:[{text:'Old data'}]});await Promise.resolve();
 assert.equal(t.document.querySelector('.intro-briefing').hidden,true);assert.equal(t.document.querySelector('.intro-enter').disabled,false);
 assert.equal(t.document.querySelector('dialog').open,true);t.intro.finish();
});
