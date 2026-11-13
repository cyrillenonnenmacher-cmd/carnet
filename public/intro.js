const SESSION_KEY='quartier-libre-atlas-intro-v2';

export function createAtlasIntro({document,storage,reducedMotion=()=>false,setTimer=setTimeout,clearTimer=clearTimeout,onFinish=()=>{},getName=()=>'',getBriefing=()=>({character:{id:'martin',name:'Jeanne Martin',rank:'Vega · Cheffe de détachement'},cards:[{label:'Prise de poste',status:'Détachement Atlas',text:'Hey. Les informations disponibles t’attendent au poste.'}]})}){
 const panel=document.createElement('dialog');
 panel.id='atlas-intro';
 panel.setAttribute('aria-labelledby','intro-title');
 panel.innerHTML='<div class="intro-scene" aria-hidden="true"></div><div class="intro-shade" aria-hidden="true"></div><button class="intro-skip" type="button">Passer l’intro →</button><div class="intro-layout"><div class="intro-top"><span class="intro-mark">QL</span><span>QUARTIER LIBRE<small>DÉTACHEMENT ATLAS</small></span></div><div class="intro-panel"><span class="eyebrow">Prise de poste · Forces spéciales</span><h1 id="intro-title">LE BRIEFING<br>COMMENCE ICI.</h1><div class="intro-welcome"><span>VEGA · COMMANDEMENT</span><p id="intro-greeting"></p></div><div class="intro-crew" aria-label="Ton détachement"><span><img src="assets/martin.webp" alt="">Vega</span><span><img src="assets/morel.webp" alt="">Roc</span><span><img src="assets/benali.webp" alt="">Écho</span></div><button class="button intro-enter" type="button">Rejoindre le poste →</button><p class="intro-hint">Retrouve tes cours, tes dossiers et ton équipe.</p></div></div><section class="intro-briefing" hidden aria-labelledby="briefing-heading"><div class="intro-portrait"><img id="briefing-portrait" src="assets/martin.webp" alt=""><span>ATLAS · POINT DE SITUATION</span></div><div class="intro-dialogue"><span class="eyebrow" id="briefing-rank"></span><h2 id="briefing-heading" tabindex="-1">Briefing du jour</h2><div class="intro-message" role="status" aria-atomic="true"><p class="intro-section" id="briefing-label"></p><p id="briefing-text"></p><p id="briefing-source"></p></div><div class="intro-briefing-controls"><span id="briefing-progress"></span><button class="button intro-next" type="button">Suite →</button></div><p class="intro-reading-hint">Les informations essentielles, à ton rythme.</p></div></section><div class="intro-transition" aria-hidden="true"><span>ATLAS</span><small>AU POSTE.</small></div>';
 document.body.appendChild(panel);
 const enter=panel.querySelector('.intro-enter'),skip=panel.querySelector('.intro-skip');
 const briefing=panel.querySelector('.intro-briefing'),next=panel.querySelector('.intro-next'),layout=panel.querySelector('.intro-layout');
 let active=false,entering=false,timer=null,previousOverflow='',previousFocus=null,phase='welcome',generation=0,cards=[],card=0;
 function cleanup(){clearTimer(timer);timer=null;entering=false;panel.classList.remove('is-entering');enter.disabled=false;enter.textContent='Rejoindre le poste →';panel.removeAttribute('aria-busy');briefing.hidden=true;layout.hidden=false;panel.classList.remove('is-briefing');phase='welcome';panel.setAttribute('aria-labelledby','intro-title');document.body.style.overflow=previousOverflow;}
 function finish(){
  if(!active)return;
  active=false;generation++;cleanup();
  try{storage?.setItem(SESSION_KEY,'seen')}catch{}
  if(panel.open)panel.close();
  if(previousFocus?.isConnected&&previousFocus!==document.body&&!panel.contains(previousFocus)&&!previousFocus.closest('dialog'))previousFocus.focus();else onFinish();
 }
 function start({enabled=true,force=false,hash=''}={}){
  if(active)return false;
  let seen=false;try{seen=storage?.getItem(SESSION_KEY)==='seen'}catch{}
  if(!force&&(!enabled||seen||(hash&&hash!=='#home')))return false;
  panel.querySelector('#intro-greeting').textContent='Hey'+(getName()?' '+getName():'')+'. Prends place. Ton briefing est sur la table.';
  previousFocus=document.activeElement;previousOverflow=document.body.style.overflow||'';
  try{panel.showModal()}catch{return false}
  active=true;generation++;phase='welcome';panel.setAttribute('aria-labelledby','intro-title');document.body.style.overflow='hidden';enter.focus();return true;
 }
 function fadeToPost(){
  if(!active||entering)return;
  if(reducedMotion()){finish();return}
  phase='fade';entering=true;next.disabled=true;panel.classList.add('is-entering');
  const run=generation;timer=setTimer(()=>{if(run===generation)finish()},1350);
 }
 function showCard(){
  const item=cards[card];
  panel.querySelector('#briefing-label').textContent=item.label;
  panel.querySelector('#briefing-text').textContent=item.text;
  panel.querySelector('#briefing-source').textContent=item.status||'';
  panel.querySelector('#briefing-progress').textContent=String(card+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
  next.textContent=card===cards.length-1?'Briefing reçu →':'Suite →';
 }
 async function enterPost(){
  if(!active||phase!=='welcome')return;
  phase='loading';enter.disabled=true;enter.textContent='Préparation du briefing…';panel.setAttribute('aria-busy','true');
  const run=generation;let result;
  try{result=await getBriefing()}catch{result={character:{id:'martin',name:'Jeanne Martin',rank:'Vega · Commandement'},cards:[{label:'Liaison à vérifier',text:'Je n’ai pas pu préparer le résumé. Les informations déjà enregistrées restent accessibles dans le poste.'}]}}
  if(!active||run!==generation)return;
  const c=result.character;cards=result.cards;card=0;phase='briefing';
  panel.querySelector('#briefing-portrait').src='assets/'+c.id+'.webp';
  panel.querySelector('#briefing-portrait').alt='Portrait de '+c.name;
  panel.querySelector('#briefing-rank').textContent=c.rank;
  panel.querySelector('#briefing-heading').textContent=c.name;
  panel.removeAttribute('aria-busy');panel.setAttribute('aria-labelledby','briefing-heading');layout.hidden=true;briefing.hidden=false;panel.classList.add('is-briefing');next.disabled=false;
  showCard();panel.scrollTop=0;panel.querySelector('#briefing-heading').focus();
 }
 next.addEventListener('click',()=>{if(!active||phase!=='briefing')return;if(card<cards.length-1){card++;showCard()}else fadeToPost()});
 enter.addEventListener('click',enterPost);
 skip.addEventListener('click',finish);
 panel.addEventListener('cancel',e=>{e.preventDefault();finish()});
 panel.addEventListener('close',finish);
 panel.addEventListener('animationend',e=>{if(entering&&e.animationName==='atlas-dive'&&e.target.classList.contains('intro-scene'))finish()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&entering)finish()});
 return {start,finish};
}
