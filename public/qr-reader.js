/* Local-only image decoding. No screenshot or QR credential leaves this reader. */
(function(root){
  'use strict';
  function payload(raw){
    var data;
    try{data=JSON.parse(String(raw).replace(/^\uFEFF/,'').trim())}catch(_){return null}
    if(!data||typeof data.jeton!=='string'||!data.jeton||typeof data.login!=='string'||!data.login||typeof data.url!=='string'||!/^https?:\/\//i.test(data.url))return null;
    return {jeton:data.jeton,login:data.login,url:data.url};
  }
  function regions(w,h,point){
    if(point){
      var side=Math.min(w,h);
      var sizes=[320,640,1100,Math.round(side*.65),side],seen={},crops=[];
      for(var k=0;k<sizes.length;k++){
        var size=Math.min(side,sizes[k]);
        if(seen[size])continue;
        seen[size]=true;
        var left=Math.max(0,Math.min(w-size,Math.round(point.x*w-size/2)));
        var top=Math.max(0,Math.min(h-size,Math.round(point.y*h-size/2)));
        crops.push([left,top,size,size,800]);
      }
      return crops;
    }
    var out=[[0,0,w,h,900],[0,0,w,h,1200]],s=Math.min(w,h);
    // Preserve QR detail in tall phone screenshots before trying smaller crops.
    if(w!==h)for(var i=0;i<3;i++)out.push([Math.round((w-s)*i/2),Math.round((h-s)*i/2),s,s,1000]);
    s=Math.round(s*.68);
    for(var y=0;y<3;y++)for(var x=0;x<3;x++)out.push([Math.round((w-s)*x/2),Math.round((h-s)*y/2),s,s,850]);
    return out;
  }
  function tick(){return new Promise(function(resolve){setTimeout(resolve,0)})}
  async function decode(file,loadFallback,onProgress,point,isCurrent){
    if(!file||!file.size)throw new Error('Choisis une capture d’écran ou une photo du QR Pronote.');
    if(file.size>25*1024*1024)throw new Error('Cette image est trop volumineuse. Recadre-la autour du QR puis réessaie.');
    var url=URL.createObjectURL(file),img=new Image(),canvas=document.createElement('canvas'),foundOther=false;
    try{
      await new Promise(function(ok,ko){img.onload=ok;img.onerror=function(){ko(new Error('Image illisible. Utilise une capture d’écran PNG ou une photo JPEG.'))};img.src=url});
      if(!img.naturalWidth||!img.naturalHeight)throw new Error('Cette image ne contient aucun pixel lisible.');
      var ctx=canvas.getContext('2d',{willReadFrequently:true});
      if(!ctx)throw new Error('Le lecteur d’images est indisponible. Recharge la page dans Chrome.');
      var plans=regions(img.naturalWidth,img.naturalHeight,point),native=null;
      try{if(root.BarcodeDetector){var supported=await Promise.race([root.BarcodeDetector.getSupportedFormats(),new Promise(function(r){setTimeout(function(){r([])},1200)})]);if(supported.indexOf('qr_code')>=0)native=new root.BarcodeDetector({formats:['qr_code']})}}catch(_){}
      for(var i=0;i<plans.length;i++){
        if(isCurrent&&!isCurrent())throw new Error('Lecture annulée.');
        var p=plans[i],scale=Math.min(2,p[4]/Math.max(p[2],p[3]));
        canvas.width=Math.max(1,Math.round(p[2]*scale));canvas.height=Math.max(1,Math.round(p[3]*scale));
        ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=scale<1;
        ctx.drawImage(img,p[0],p[1],p[2],p[3],0,0,canvas.width,canvas.height);
        if(onProgress)onProgress(i+1,plans.length);await tick();
        if(native&&i<2){try{var hits=await Promise.race([native.detect(canvas),new Promise(function(r){setTimeout(function(){r([])},1500)})]);for(var j=0;j<hits.length;j++){var valid=payload(hits[j].rawValue);if(valid)return valid;foundOther=true}}catch(_){native=null}}
        await loadFallback();
        var pixels=ctx.getImageData(0,0,canvas.width,canvas.height),result=root.jsQR(pixels.data,pixels.width,pixels.height,{inversionAttempts:'attemptBoth'});
        if(result){var data=payload(result.data);if(data)return data;foundOther=true}
      }
      throw new Error(foundOther?'Un QR est lisible, mais ce n’est pas le QR de configuration Pronote. Génère celui de ton compte élève, avec un code à quatre chiffres.':'QR non repéré. Touche le centre du QR sur l’image ci-dessous, ou recadre la capture en gardant la bordure blanche.');
    }finally{URL.revokeObjectURL(url);canvas.width=canvas.height=1;img.src=''}
  }
  root.HolocarnetQR={decode:decode,payload:payload,regions:regions};
})(typeof window==='undefined'?globalThis:window);
