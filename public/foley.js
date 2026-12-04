/* Short paper recordings, exclusively for the homework notebook. */
(function(){
  "use strict";
  function create(enabled){
    var ctx=null,master=null,ready=null,activated=false,generation=0,groups={},voices=[],last={},raw={},decoded={},bag=[],previous=null;
    var files={a:"audio/page-1.mp3",b:"audio/page-2.mp3",c:"audio/page-3.mp3"};
    function nextPaper(){
      if(!bag.length){bag=Object.keys(files);for(var i=bag.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),v=bag[i];bag[i]=bag[j];bag[j]=v}
        if(bag[bag.length-1]===previous){var first=bag[0];bag[0]=bag[bag.length-1];bag[bag.length-1]=first}}
      previous=bag.pop();return previous;
    }
    function allowed(){return enabled()&&document.visibilityState!=="hidden"}
    function preload(){
      if(typeof fetch!=="function")return;
      Object.keys(files).forEach(function(key){if(!raw[key])raw[key]=fetch(files[key]).then(function(r){if(!r.ok)throw Error("audio unavailable");return r.arrayBuffer()}).catch(function(){delete raw[key];return null})});
    }
    function buffer(key){
      if(!decoded[key])decoded[key]=Promise.resolve(raw[key]).then(function(bytes){
        if(!bytes)return null;
        // Older WebKit exposes only the callback form.
        return new Promise(function(resolve,reject){
          var result=ctx.decodeAudioData(bytes.slice(0),resolve,reject);
          if(result&&result.then)result.then(resolve,reject);
        });
      }).then(function(b){if(!b)delete decoded[key];return b}).catch(function(){delete decoded[key];return null});
      return decoded[key];
    }
    function unlock(){
      if(!allowed())return null;
      try{
        if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();
          master=ctx.createGain();master.gain.value=.4;
          var filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=3200;filter.Q.value=.5;
          var compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-20;compressor.knee.value=18;compressor.ratio.value=3;compressor.attack.value=.015;compressor.release.value=.18;
          master.connect(filter);filter.connect(compressor);compressor.connect(ctx.destination);
        }
        activated=true;preload();ready=ctx.state==="suspended"||ctx.state==="interrupted"?ctx.resume():Promise.resolve();
        if(ready&&ready.catch)ready.catch(function(){});
      }catch(e){return null}return ctx;
    }
    function stop(group){
      if(!group){generation++;last={}}else groups[group]=(groups[group]||0)+1;
      voices.slice().forEach(function(v){if(!group||v.group===group){try{var gain=v.nodes[v.nodes.length-1].gain;gain.cancelScheduledValues(ctx.currentTime);gain.setTargetAtTime(0,ctx.currentTime,.008);v.source.stop(ctx.currentTime+.04)}catch(e){try{v.source.stop()}catch(x){}v.clean()}}});
    }
    function voice(source,nodes,start,duration,group){
      var v={source:source,nodes:nodes,group:group,clean:function(){var i=voices.indexOf(v);if(i<0)return;voices.splice(i,1);[source].concat(nodes).forEach(function(n){try{n.disconnect()}catch(e){}})}};
      source.onended=v.clean;voices.push(v);source.start(start);source.stop(start+duration);
    }
    function recording(b,group){
      var s=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime+.01,duration=Math.min(b.duration,.95);
      s.buffer=b;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.8,t+.02);
      g.gain.setValueAtTime(.8,t+Math.max(.02,duration-.07));g.gain.linearRampToValueAtTime(0,t+duration);
      s.connect(g);g.connect(master);voice(s,[g],t,duration,group);
    }
    function play(kind,group){
      if(kind!=="page"||!allowed()||!activated||!ctx||ctx.state==="closed")return;
      group="notebook";
      var now=ctx.currentTime;if(last[kind]!==undefined&&now-last[kind]<.12)return;last[kind]=now;
      stop(group);var key=nextPaper();
      var token=generation,groupToken=groups[group]||0,requested=Date.now();
      Promise.resolve(ready).then(function(){return buffer(key)}).then(function(b){
        if(token!==generation||groupToken!==(groups[group]||0)||!allowed()||ctx.state!=="running"||Date.now()-requested>350||voices.length>16)return;
        // Failed/late samples stay silent instead of producing a delayed substitute.
        try{if(b)recording(b,group)}catch(e){stop(group)}
      }).catch(function(){});
    }
    document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")stop()});
    return {unlock:unlock,play:play,stop:stop};
  }
  window.CarnetFoley={create:create};
})();
