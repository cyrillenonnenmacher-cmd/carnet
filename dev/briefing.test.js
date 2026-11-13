import test from 'node:test';
import assert from 'node:assert/strict';
import {initial,seed} from '../public/core.js';
import {buildBriefing} from '../public/briefing.js';
const day='2026-11-13',now=day+'T09:00';
test('briefing selects the operator and real priorities, omitting completed tasks and canceled lessons',()=>{
 const s=initial();s.mode='ed';s.companion='morel';s.data=seed(day);s.updated={edt:1,devoirs:2,notes:3};
 s.pending={d1:true};s.data.edt.lessons.unshift({subject:'Canceled',start:day+'T09:30',end:day+'T10:00',canceled:true});
 s.unread=['demo-1'];const b=buildBriefing(s,{day,now});
 assert.equal(b.character.id,'morel');assert.ok(!b.cards[1].text.includes('Canceled'));
 assert.match(b.cards[2].text,/1 devoir/);assert.match(b.cards[2].text,/Français/);
 assert.match(b.cards[3].text,/1 nouvelle note/);assert.match(b.cards[3].text,/13\/20/);
});
test('missing or stale sections, reauthentication, offline and demo are explicitly identified',()=>{
 const s=initial();s.data=seed(day);assert.match(buildBriefing(s,{day,now}).cards[0].text,/exemples/);
 s.mode='ed';s.data={};let b=buildBriefing(s,{day,now});assert.match(b.cards[1].text,/pas encore arrivé/);assert.match(b.cards[2].text,/pas encore confirmé/);assert.match(b.cards[3].status,/Pas encore reçu/);
 s.data=seed(day);s.updated={edt:1};s.reauth=true;b=buildBriefing(s,{day,now});assert.match(b.cards[0].text,/reconnexion/);assert.match(b.cards[1].status,/reconnecter/);
 s.reauth=false;b=buildBriefing(s,{day,now,online:false});assert.match(b.cards[1].status,/Hors ligne/);
 s.errors=[{section:'edt'}];b=buildBriefing(s,{day,now});assert.match(b.cards[1].status,/incomplète/);assert.match(b.cards[1].status,/1970/);
});
