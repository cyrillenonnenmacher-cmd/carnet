import {parseHTML} from 'linkedom';
import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
import {buildBriefing} from '../public/briefing.js';
import {createAtlasIntro} from '../public/intro.js';
import * as core from '../public/core.js';import * as content from '../public/content.js';
const {window,document}=parseHTML(fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8'));
const storage=new Map(),requests=[],sounds=[];const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
window.HTMLElement.prototype.focus=function(){};
const create=document.createElement.bind(document);document.createElement=(tag)=>{const el=create(tag);if(tag==='dialog'){el.open=false;el.showModal=()=>el.open=true;el.close=()=>{el.open=false;el.dispatchEvent(new window.Event('close'))}}return el};
const session=new Map();window.sessionStorage={getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v)};
const dialog=document.querySelector('#dialog');dialog.open=false;dialog.showModal=()=>dialog.open=true;dialog.close=()=>{dialog.open=false;dialog.dispatchEvent(new window.Event('close'))};
const location={hash:'#home',origin:'https://quartier.test',protocol:'http:'};
const context={...core,...content,buildBriefing,createAtlasIntro,console,document,window,localStorage,location,history:{replaceState(a,b,v){location.hash=v}},navigator:{onLine:true},matchMedia:()=>({matches:false}),setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,Date,Math,Intl,URL,AbortSignal,FormData:class{constructor(form){this.form=form}get(name){return this.form.querySelector('[name='+name+']')?.value||null}},innerWidth:390,Audio:function(path){this.path=path;this.paused=false;this.pause=()=>{this.paused=true};this.play=()=>Promise.resolve();sounds.push(this)},fetch:async(path,init)=>{requests.push({path,body:JSON.parse(init.body)});return {ok:true,json:async()=>({day:JSON.parse(init.body).day,homework:[],at:1,sections:{},errors:[],actions:[]})}}};
window.scrollTo=()=>{};Object.assign(window,{location});
vm.createContext(context);let script=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8').replace(/^import .*?;\n/gm,'');script+='\nwindow.QLTest={S,navigate,openJournal,renderHomework,renderHome,renderSport,settings,sportSettings,crewModal,storyList,playStory,toggleHomework,connected,api,sync,loginModal,loginSubmit};';vm.runInContext(script,context);
const app=window.QLTest;assert.equal(document.querySelector('#atlas-intro').open,true);document.querySelector('.intro-skip').dispatchEvent(new window.Event('click',{bubbles:true}));assert.equal(document.querySelector('#atlas-intro').open,false);for(const tab of ['home','notes','edt','devoirs','viesco','sport']){app.navigate(tab);assert.ok(document.querySelector('#main h1'));assert.ok(document.querySelector('#nav [aria-current=page]'));assert.equal(document.querySelector('#scene').getAttribute('src'),'assets/'+tab+'.webp')}
app.openJournal(core.today());assert.ok(document.querySelector('.journal'));const check=document.querySelector('[data-check]');assert.ok(check);const id=check.dataset.check;app.toggleHomework(id);assert.equal(document.querySelector('[data-check="'+id+'"]'),null);app.toggleHomework(id,true);assert.ok(document.querySelector('[data-check="'+id+'"]'));
assert.equal(sounds.length,0,'navigation and automatic journal opening stay silent');
app.openJournal(core.today(),true);assert.equal(sounds.length,1);assert.equal(sounds[0].path,'assets/briefing.wav');assert.ok(sounds[0].volume<=.2);
app.navigate('notes');assert.ok(sounds[0].paused,'leaving the briefing stops audio');app.openJournal(core.today());
document.querySelector('[data-action=mission-sound]').dispatchEvent(new window.Event('click',{bubbles:true}));assert.equal(app.S.missionSound,false);assert.equal(JSON.parse(storage.get(core.STORE)).missionSound,false);app.openJournal(core.today(),true);assert.equal(sounds.length,1,'muted briefing stays silent');
app.settings();assert.ok(dialog.open);const range=document.querySelector('#transparency');range.value='70';range.dispatchEvent(new window.Event('input',{bubbles:true}));assert.equal(app.S.transparency,70);assert.equal(document.documentElement.style.getPropertyValue('--panel-alpha'),'0.30000000000000004');assert.equal(JSON.parse(storage.get(core.STORE)).transparency,70);
const introToggle=document.querySelector('#intro-enabled');assert.equal(app.S.intro,true);introToggle.checked=false;introToggle.dispatchEvent(new window.Event('change',{bubbles:true}));assert.equal(app.S.intro,false);assert.equal(JSON.parse(storage.get(core.STORE)).intro,false);document.querySelector('[data-action=intro-replay]').dispatchEvent(new window.Event('click',{bubbles:true}));assert.equal(dialog.open,false);assert.equal(document.querySelector('#atlas-intro').open,true);document.querySelector('.intro-skip').dispatchEvent(new window.Event('click',{bubbles:true}));assert.equal(document.querySelector('#atlas-intro').open,false);
app.crewModal();assert.equal(document.querySelectorAll('[data-companion]').length,3);app.storyList();assert.equal(document.querySelectorAll('[data-story]').length,9);app.playStory('m1',0);assert.ok(document.querySelector('.story-line'));dialog.close();assert.equal(app.S.lore.seen.m1,undefined);app.playStory('m1',3);assert.equal(app.S.lore.seen.m1,true);
app.S.sport.configured=true;app.S.sport.days=[0,1,2,3,4,5,6];app.navigate('sport');assert.ok(document.querySelector('[data-exercise="push"]'));let w=core.workout(app.S);assert.equal(w.done.push,0);const add=document.querySelector('[data-exercise="push"][data-delta="5"]');add.dispatchEvent(new window.Event('click',{bubbles:true}));assert.equal(w.done.push,5);assert.ok(document.querySelector('.exercise-count').textContent.includes('5'));
app.S.mode='ed';app.S.account={id:1,name:'Compte de test'};app.S.data={};app.S.details={};app.S.errors=[];app.S.pending={};app.openJournal(core.today());await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));assert.equal(requests.at(-1).path,'/api/homework');assert.ok(document.querySelector('.empty').textContent.includes('Aucun devoir'));
console.log('✓ Six rendered tabs, navigation, homework complete/undo, live transparency persistence, crew selection, optional story completion, exercise counters, briefing sound controls, intro/settings persistence and lazy homework request');

// Correcting credentials must change the next payload, without writing secrets to storage.
// Older mobile browsers have AbortController without AbortSignal.timeout.
context.AbortSignal={};context.AbortController=AbortController;
const loginCalls=[];context.fetch=async(path,init)=>{loginCalls.push(JSON.parse(init.body));return {ok:false,status:400,json:async()=>({error:'Accès refusé',code:'505'})}};
app.loginModal();let form=document.querySelector('#login-form');form.querySelector('[name=username]').value='student';form.querySelector('[name=password]').value='wrong-first';
await app.loginSubmit(form);form.querySelector('[name=password]').value='corrected-second';await app.loginSubmit(form);
assert.equal(loginCalls[1].password,'corrected-second');assert.match(document.querySelector('#login-error').textContent,/505/);
assert.ok(!JSON.stringify([...storage.values()]).includes('corrected-second'));
// Security questions retain the submitted credentials only through their own flow.
context.fetch=async(path,init)=>{loginCalls.push(JSON.parse(init.body));return {ok:true,json:async()=>({challenge:'question',question:'Ville ?',choices:['Lyon']})}};
await app.loginSubmit(form);form=document.querySelector('#login-form');assert.equal(form.dataset.challenge,'question');assert.ok(form.querySelector('[data-action=login]'));
form.querySelector('[name=choice]').setAttribute('checked','');
context.fetch=async(path,init)=>{loginCalls.push(JSON.parse(init.body));return {ok:false,json:async()=>({error:'Validation expirée',code:'reauth'})}};
await app.loginSubmit(form);assert.equal(loginCalls.at(-1).password,'corrected-second');assert.equal(loginCalls.at(-1).action,'answer');
assert.ok(document.querySelector('[name=username]'));assert.match(document.querySelector('#login-error').textContent,/expirée/);
// A response from a dismissed login cannot replace a newly opened login.
let release;context.fetch=()=>new Promise(resolve=>release=resolve);form=document.querySelector('#login-form');form.querySelector('[name=username]').value='student';form.querySelector('[name=password]').value='test-only';
const pendingLogin=app.loginSubmit(form);await new Promise(r=>setImmediate(r));dialog.close();app.loginModal();
release({ok:true,json:async()=>({challenge:'totp'})});await pendingLogin;assert.ok(document.querySelector('[name=username]'));assert.equal(document.querySelector('[name=code]'),null);
dialog.close();
console.log('✓ Login retries, challenge continuation, expired challenge recovery and dismissed request isolation');
