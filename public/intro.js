const SESSION_KEY='quartier-libre-atlas-intro-v1';

export function createAtlasIntro({document,storage,reducedMotion=()=>false,setTimer=setTimeout,clearTimer=clearTimeout,onFinish=()=>{},getName=()=>''}){
 const panel=document.createElement('dialog');
 panel.id='atlas-intro';
 panel.setAttribute('aria-labelledby','intro-title');
 panel.innerHTML='<div class="intro-scene" aria-hidden="true"></div><div class="intro-shade" aria-hidden="true"></div><button class="intro-skip" type="button">Passer l’intro →</button><div class="intro-layout"><div class="intro-top"><span class="intro-mark">QL</span><span>QUARTIER LIBRE<small>DÉTACHEMENT ATLAS</small></span></div><div class="intro-panel"><span class="eyebrow">Prise de poste · Forces spéciales</span><h1 id="intro-title">LE BRIEFING<br>COMMENCE ICI.</h1><div class="intro-welcome"><span>VEGA · COMMANDEMENT</span><p id="intro-greeting"></p></div><div class="intro-crew" aria-label="Ton détachement"><span><img src="assets/martin.webp" alt="">Vega</span><span><img src="assets/morel.webp" alt="">Roc</span><span><img src="assets/benali.webp" alt="">Écho</span></div><button class="button intro-enter" type="button">Rejoindre le poste →</button><p class="intro-hint">Retrouve tes cours, tes dossiers et ton équipe.</p></div></div><div class="intro-transition" aria-hidden="true"><span>ATLAS</span><small>AU POSTE.</small></div>';
 document.body.appendChild(panel);
 const enter=panel.querySelector('.intro-enter'),skip=panel.querySelector('.intro-skip');
 let active=false,entering=false,timer=null,previousOverflow='',previousFocus=null;
 function cleanup(){clearTimer(timer);timer=null;entering=false;panel.classList.remove('is-entering');enter.disabled=false;document.body.style.overflow=previousOverflow;}
 function finish(){
  if(!active)return;
  active=false;cleanup();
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
  active=true;document.body.style.overflow='hidden';enter.focus();return true;
 }
 function enterPost(){
  if(!active||entering)return;
  if(reducedMotion()){finish();return}
  entering=true;enter.disabled=true;panel.classList.add('is-entering');
  timer=setTimer(finish,1350);
 }
 enter.addEventListener('click',enterPost);
 skip.addEventListener('click',finish);
 panel.addEventListener('cancel',e=>{e.preventDefault();finish()});
 panel.addEventListener('close',finish);
 panel.addEventListener('animationend',e=>{if(entering&&e.animationName==='atlas-dive'&&e.target.classList.contains('intro-scene'))finish()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&entering)finish()});
 return {start,finish};
}
