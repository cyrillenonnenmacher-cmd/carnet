import test from 'node:test';
import assert from 'node:assert/strict';
import {parseHTML} from 'linkedom';
import {createAtlasIntro} from '../public/intro.js';

function setup({reduced=false,brokenStorage=false}={}){
 const {window,document}=parseHTML('<html><body><button id="return">Réglages</button></body></html>');
 let focused=document.body,hidden=false,finishes=0,id=0;
 Object.defineProperty(document,'activeElement',{get:()=>focused});
 Object.defineProperty(document,'hidden',{get:()=>hidden});
 window.HTMLElement.prototype.focus=function(){focused=this};
 const create=document.createElement.bind(document);
 document.createElement=(tag)=>{const el=create(tag);if(tag==='dialog'){el.open=false;el.showModal=()=>{el.open=true};el.close=()=>{el.open=false;el.dispatchEvent(new window.Event('close'))}}return el};
 const saved=new Map(),timers=new Map();
 const storage={getItem:k=>{if(brokenStorage)throw Error('blocked');return saved.get(k)},setItem:(k,v)=>{if(brokenStorage)throw Error('blocked');saved.set(k,v)}};
 const intro=createAtlasIntro({document,storage,reducedMotion:()=>reduced,setTimer:f=>{timers.set(++id,f);return id},clearTimer:i=>timers.delete(i),onFinish:()=>finishes++,getName:()=>'<Atlas>'});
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
test('entry transition ignores double taps and can be skipped while running',()=>{
 const t=setup();t.intro.start();t.click('.intro-enter');t.click('.intro-enter');assert.equal(t.timers.size,1);
 const stale=[...t.timers.values()][0];t.click('.intro-skip');assert.equal(t.timers.size,0);stale();assert.equal(t.finishes(),1);
 assert.equal(t.document.querySelector('.intro-enter').disabled,false);
});
test('reduced motion completes immediately; disabled intro and deep links are respected',()=>{
 const t=setup({reduced:true});assert.equal(t.intro.start({enabled:false}),false);assert.equal(t.intro.start({hash:'#notes'}),false);
 assert.equal(t.intro.start({hash:'#home'}),true);t.click('.intro-enter');assert.equal(t.timers.size,0);assert.equal(t.finishes(),1);
});
test('fallback timer, Escape, and a hidden tab release the modal and scroll lock',()=>{
 const t=setup();t.intro.start();t.click('.intro-enter');[...t.timers.values()][0]();assert.equal(t.finishes(),1);
 t.intro.start({force:true});t.document.querySelector('dialog').dispatchEvent(new t.window.Event('cancel',{cancelable:true}));assert.equal(t.finishes(),2);
 t.intro.start({force:true});t.click('.intro-enter');t.hide();assert.equal(t.finishes(),3);assert.equal(t.document.querySelector('dialog').open,false);assert.equal(t.timers.size,0);
});
test('unavailable session storage never blocks access and replay restores focus',()=>{
 const t=setup({brokenStorage:true}),button=t.document.querySelector('#return');button.focus();assert.equal(t.intro.start(),true);t.click('.intro-skip');assert.equal(t.document.activeElement,button);
 assert.equal(t.document.querySelector('dialog').open,false);
});
