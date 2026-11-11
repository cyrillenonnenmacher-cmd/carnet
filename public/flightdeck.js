(function(){
  "use strict";
  function nextHomeworkDay(items,day){return items.filter(function(h){return !h.done&&h.due>day}).map(function(h){return h.due}).sort()[0]||null}
  function swipe(start,end){
    if(!start||!end||end.time-start.time>900||end.time<start.time)return 0;
    var dx=end.x-start.x,dy=end.y-start.y;
    return Math.abs(dx)>=55&&Math.abs(dx)>Math.abs(dy)*1.7?(dx<0?1:-1):0;
  }
  function stamp(value,now){
    if(!value)return "jamais";
    var date=new Date(value),today=new Date(now||Date.now());
    var time=date.getHours()+" h "+String(date.getMinutes()).padStart(2,"0");
    return date.toDateString()===today.toDateString()?"à "+time:"le "+date.toLocaleDateString("fr-FR",{day:"numeric",month:"short"})+" à "+time;
  }
  function syncStatus(o){
    var last=o.lastSync?" · dernières données "+stamp(o.lastSync,o.now):" · aucune donnée reçue";
    var pending=o.pending?" · "+o.pending+" modification"+(o.pending>1?"s":"")+" en attente":"";
    if(!o.pro)return {kind:"demo",text:"Mode démo · données d’exemple"+(o.offline?" · hors ligne":"")};
    if(o.offline)return {kind:"offline",text:"Données hors ligne"+last+pending};
    if(o.reauth)return {kind:"warn",text:"Pronote à reconnecter"+last+pending};
    if(o.syncing)return {kind:"busy",text:"Actualisation en cours…"+pending};
    if(o.error||o.partial)return {kind:"warn",text:(o.partial?"Chargement partiel":"Actualisation échouée")+last+pending};
    if(o.serverDown)return {kind:"warn",text:"Serveur indisponible"+last+pending};
    return {kind:pending?"pending":"ok",text:(o.lastSync?"Actualisé "+stamp(o.lastSync,o.now):"En attente de la première actualisation")+pending};
  }
  window.HoloFlightdeck={nextHomeworkDay:nextHomeworkDay,swipe:swipe,stamp:stamp,syncStatus:syncStatus};
})();
