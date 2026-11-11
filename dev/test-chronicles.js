import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const elements=new Map(),storage=new Map();
function element(id){
  if(!elements.has(id))elements.set(id,{innerHTML:"",textContent:"",className:"",style:{setProperty(k,v){this[k]=v}},scrollTop:0,listeners:{},addEventListener(type,fn){this.listeners[type]=fn},setAttribute(){},focus(){},classList:{contains(){return false},toggle(){},add(){},remove(){}}});
  return elements.get(id);
}
const context={console,Date,Math,URL,Promise,
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  document:{getElementById:element,querySelectorAll:()=>[],querySelector:()=>element("query"),addEventListener(){},body:element("body"),documentElement:element("root"),visibilityState:"visible"},
  setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},
  location:{hash:"",protocol:"http:"},history:{replaceState(){}},navigator:{},addEventListener(){},scrollTo(){},matchMedia:()=>({matches:true})
};
context.innerWidth=390;context.window=context;vm.createContext(context);
for(const file of ["crew.js","chronicles.js","foley.js","flightdeck.js","exchanges.js"])vm.runInContext(fs.readFileSync(new URL("../public/"+file,import.meta.url),"utf8"),context);
const C=context.CarnetChronicles;
assert.equal(C.schoolYear("2027-08-31"),2026);
assert.equal(C.schoolYear("2027-09-01"),2027);
assert.equal(C.monthInYear("2026-09-01"),0);
assert.equal(C.monthInYear("2027-01-01"),4);
const state={};
C.advance(state,{day:"2026-09-01",month:0});
assert.equal(Object.keys(state.unlocked).length,3,"one opening chapter per companion");
assert.equal(state.pending.length,0,"no cinematic flood on first load");
C.advance(state,{day:"2026-10-01",month:1,grade14:true});
assert.ok(state.unlocked.v2);
assert.equal(state.pending.length,1);
C.advance(state,{day:"2026-10-02",month:1,grade14:true});
assert.equal(state.pending.length,1,"no repeated unlock");
const restored=JSON.parse(JSON.stringify(state));
C.advance(restored,{day:"2027-05-01",month:8});
assert.equal(Object.keys(restored.unlocked).length,12,"all stories eventually available without grade gates");
C.advance(restored,{day:"2027-05-02",month:8});
assert.equal(new Set(restored.pending).size,restored.pending.length);
for(const who of ["veilleur","rose","elias"])assert.equal(C.episodes.filter(e=>e.who===who).length,4);
assert.equal(new Set(C.episodes.map(e=>e.id)).size,12);
const html=fs.readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
let script=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
const boot=script.lastIndexOf("\napplyTheme();\n");
assert.ok(boot>0);
script=script.slice(0,boot)+`
window.TestApp={state:S,buildModel:buildModel,toggleHw:toggleHw,renderHw:renderHw,renderEdt:renderEdt,mergePronoteData:mergePronoteData,renderVieSco:renderVieSco,renderHeader:renderHeader,checkLore:checkLore,storyState:storyState,openStories:openStories,moveJournal:moveJournal,renderHome:renderHome,renderCrewLounge:renderCrewLounge,exchangeState:exchangeState,nextJournalTask:nextJournalTask,rememberNewGrades:rememberNewGrades,maybeStory:maybeStory,expandCrew:function(){crewExpanded=true},playStory:playStory,panelTransparency:panelTransparency,applyPanelTransparency:applyPanelTransparency,openCustomize:openCustomize,
today:function(){return iso(today0())},tomorrow:function(){return iso(addDays(today0(),1))},
openJournal:function(day){journalOpen=true;journalDay=day;renderHw()},
day:function(){return journalDay},model:function(){return M}};
})();`;
vm.runInContext(script,context);
const app=context.TestApp,S=app.state,today=app.today(),tomorrow=app.tomorrow();
S.theme={pack:"galactic"};
S.demo.homework=[
 {id:"a",subj:"Mathématiques",due:today,text:"Exercice à terminer",done:false},
 {id:"b",subj:"Français",due:tomorrow,text:"Lire pour demain",done:false},
 {id:"c",subj:"Histoire",due:today,text:"Déjà terminé",done:true}
];
app.buildModel();app.openJournal(today);
assert.ok(element("hw-list").innerHTML.includes("Exercice à terminer"));
assert.ok(!element("hw-list").innerHTML.includes("Lire pour demain"));
assert.ok(!element("hw-list").innerHTML.includes("Déjà terminé"));
app.toggleHw("a");app.buildModel();app.renderHw();
assert.ok(!element("hw-list").innerHTML.includes("Exercice à terminer"),"completed work disappears immediately");
app.toggleHw("a");app.buildModel();app.renderHw();
assert.ok(element("hw-list").innerHTML.includes("Exercice à terminer"),"undo restores work");
app.moveJournal(1);assert.equal(app.day(),tomorrow);
assert.ok(element("hw-list").innerHTML.includes("Lire pour demain"));
app.moveJournal(-1);assert.equal(app.day(),today);
app.renderHeader();assert.ok(element("hello").textContent.startsWith("Hey"));
app.renderVieSco();assert.ok(!element("vs-body").innerHTML.includes("Cantine"));
app.checkLore();const demo=app.storyState();
S.mode="pronote";S.pro.auth={username:"test"};S.pro.pending={};
S.pro.data={version:2,user:{name:"Élève de test",school:"Lycée de test"},periods:[{id:"T1",name:"Trimestre 1"}],defaultPeriod:"T1",grades:[],homework:[{id:"remote",subj:"Maths",due:today,text:"Devoir Pronote",done:false}],lessons:[],menus:[]};
app.buildModel();assert.notEqual(app.storyState(),demo,"demo and real account progress are isolated");
app.toggleHw("remote");app.buildModel();app.openJournal(today);
assert.equal(S.pro.pending.remote,true,"completion remains queued for Pronote");
assert.ok(!element("hw-list").innerHTML.includes("Devoir Pronote"));
assert.ok(element("hw-list").innerHTML.includes("en attente"));
app.toggleHw("remote");app.buildModel();
assert.equal(S.pro.pending.remote,undefined,"undo before sync coalesces the action");
const real=app.storyState();S.pro.auth=null;app.buildModel();
assert.equal(app.storyState(),real,"expired token does not reset lore");
for(const who of context.CarnetWest.characters)assert.ok(fs.existsSync(new URL("../public/galaxy/"+who.image,import.meta.url)));
const sw=fs.readFileSync(new URL("../public/sw.js",import.meta.url),"utf8");
for(const match of sw.matchAll(/"(\/[^"]*)"/g)){if(match[1]!=="/"&&!match[1].startsWith("/api/"))assert.ok(fs.existsSync(new URL("../public"+match[1],import.meta.url)),"cache asset exists: "+match[1])}
console.log("✓ 12 chapters, seasonal/result unlocks, replay state, account separation, daily pages, completion/undo and pending Pronote actions");

const previous={...S.pro.data,lessons:[{start:today+"T08:00",end:today+"T09:00",subj:"Cours enregistré"}],lessonsRange:{from:today,to:tomorrow}};
const failed={...previous,lessons:[],homework:[],notebook:null,errors:[{part:"emploi du temps"},{part:"devoirs"},{part:"vie scolaire"}]};
S.pro.data=app.mergePronoteData(previous,failed);
assert.equal(S.pro.data.lessons,previous.lessons);
assert.equal(S.pro.data.homework,previous.homework);
assert.equal(app.mergePronoteData(previous,{...failed,errors:[]}).lessons.length,0,"a successful empty result clears old courses");
assert.equal(previous.errors,undefined,"merging does not mutate old data");
app.buildModel();app.renderEdt();app.openJournal(today);
assert.match(element("hw-list").innerHTML,/Chargement impossible/);
assert.match(element("hw-list").innerHTML,/dernières données/);
assert.match(element("hw-list").innerHTML,/Devoir Pronote/);
assert.match(element("edt-list").innerHTML,/Cours enregistré/);
assert.match(element("edt-list").innerHTML,/Chargement impossible/);
S.pro.data=failed;app.buildModel();app.renderEdt();app.openJournal(today);app.renderVieSco();
assert.match(element("edt-list").innerHTML,/Chargement impossible/);
assert.ok(!element("edt-list").innerHTML.includes("Pas de cours"));
assert.equal(element("hw-count").textContent,"Chargement incomplet");
assert.match(element("vs-body").innerHTML,/Chargement impossible/);
S.pro.data={...failed,errors:[],availability:{lessons:false,homework:false,notebook:false}};
app.buildModel();app.renderEdt();app.openJournal(today);app.renderVieSco();
for(const id of ["edt-list","hw-list","vs-body"])assert.match(element(id).innerHTML,/ne rend pas cette rubrique accessible/);
console.log("✓ section errors, unavailable sections and preservation of previously loaded data");

// Dashboard, stable crew exchanges and the actual delegated touch handlers.
S.mode="demo";S.theme={pack:"galactic"};app.buildModel();app.renderHome();
assert.match(element("home-brief").innerHTML,/Prochain cours|Cours en cours/);
assert.match(element("home-brief").innerHTML,/Devoirs prioritaires/);
assert.ok(html.indexOf('id="home-brief"')<html.indexOf('id="crew-lounge"'));
assert.match(element("sync-status").innerHTML,/Mode démo/);
app.renderCrewLounge(false);const first=app.exchangeState().current;
app.renderCrewLounge(false);assert.equal(app.exchangeState().current,first,"refresh preserves the conversation");
app.renderCrewLounge(true);assert.notEqual(app.exchangeState().current,first);
app.expandCrew();const reading=app.exchangeState().current;
app.storyState().seen.v1=true;app.renderCrewLounge(false);
assert.equal(app.exchangeState().current,reading,"unlock does not replace a conversation being read");
app.maybeStory();assert.equal(app.exchangeState().current,reading);
app.openJournal(today);app.nextJournalTask();assert.equal(app.day(),tomorrow);
app.nextJournalTask();assert.equal(app.day(),tomorrow,"no future homework does not wrap back");
const events=element("hw-list").listeners,page={isConnected:true};
const target={closest:s=>s===".journal-page"?page:null};
function touch(x,y,customTarget=target){return {target:customTarget,touches:[{clientX:x,clientY:y}],changedTouches:[{clientX:x,clientY:y}],cancelable:true,preventDefault(){this.prevented=true}}}
app.openJournal(today);events.touchstart(touch(240,100));events.touchend(touch(120,110));assert.equal(app.day(),tomorrow);
let click={preventDefault(){this.prevented=true},stopPropagation(){this.stopped=true}};events.click(click);assert.ok(click.prevented&&click.stopped,"swiping text cannot also open or check homework");
events.touchstart(touch(120,100));events.touchend(touch(240,110));assert.equal(app.day(),today);
events.touchstart(touch(120,100));events.touchmove(touch(130,180));events.touchend(touch(240,180));assert.equal(app.day(),today,"vertical scrolling never turns a page");
events.touchstart(touch(5,100));events.touchend(touch(120,100));assert.equal(app.day(),today,"native edge navigation is untouched");
events.touchstart(touch(240,100,{closest:s=>s===".journal-page"?page:{}}));events.touchend(touch(120,100));assert.equal(app.day(),today,"buttons remain clickable");
events.touchstart(touch(240,100));events.touchcancel();events.touchend(touch(120,100));assert.equal(app.day(),today);
const oldGrade={subj:"Maths",date:today,title:"Premier",v:12,out:20};
const newGrade={...oldGrade,title:"Nouveau",v:16};
S.pro.knownGradeKeys=undefined;S.pro.unreadGrades=[];
app.rememberNewGrades({grades:[oldGrade]},{grades:[oldGrade,newGrade]});assert.equal(S.pro.unreadGrades.length,1);
app.rememberNewGrades({grades:[]},{grades:[oldGrade,newGrade]});assert.equal(S.pro.unreadGrades.length,1,"repeated sync doesn't duplicate new grades");
// Skipping a scene must not mark its content read or unlock its reactions.
let cinema;context.document.createElement=()=>{const children=new Map();cinema={setAttribute(){},remove(){},addEventListener(){},querySelector(sel){if(!children.has(sel))children.set(sel,{listeners:{},addEventListener(t,f){this.listeners[t]=f},focus(){}});return children.get(sel)}};return cinema};
context.document.body.appendChild=()=>{};
app.checkLore();const lore=app.storyState();delete lore.seen.v1;
app.playStory("v1");cinema.querySelector(".cinema-skip").listeners.click();assert.equal(lore.seen.v1,undefined);
app.playStory("v1");const length=C.episodes.find(e=>e.id==="v1").lines.length;
for(let i=0;i<length;i++)cinema.querySelector(".cinema-next").listeners.click();assert.equal(lore.seen.v1,true);
console.log("✓ compact dashboard, stable crew, swipe/scroll/edge controls, next homework day, unread grades and spoiler-safe cinematic completion");

S.theme={pack:"galactic"};app.openCustomize();
assert.match(element("sheet").innerHTML,/Transparence des panneaux/);
assert.equal(app.panelTransparency(undefined),10);assert.equal(app.panelTransparency('bad'),10);
assert.equal(app.panelTransparency(-20),0);assert.equal(app.panelTransparency(999),85);
assert.equal(app.panelTransparency(43),45);
const slider=element("panel-transparency");
slider.listeners.input({target:{value:'60'}});
assert.equal(S.theme.panelTransparency,60);
assert.equal(element("root").style['--panel-alpha'],'0.4');
assert.equal(element("panel-transparency-value").textContent,'60 %');
const saved=JSON.parse(storage.get('holocarnet-v1'));
assert.equal(saved.theme.panelTransparency,60,"slider saves immediately");
S.theme=JSON.parse(JSON.stringify(saved.theme));app.applyPanelTransparency();
assert.equal(element("root").style['--panel-alpha'],'0.4',"restored preference applies after reopening");
slider.listeners.input({target:{value:'0'}});assert.equal(element("root").style['--panel-alpha'],'1');
slider.listeners.input({target:{value:'85'}});assert.equal(element("root").style['--panel-alpha'],'0.15');
S.theme={pack:"galactic"};app.applyPanelTransparency();assert.equal(element("root").style['--panel-alpha'],'0.9');
console.log("✓ live transparency slider, numeric bounds, percentage label, saved preference and default reset");
