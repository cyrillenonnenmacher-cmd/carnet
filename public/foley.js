/* Local recordings for door/paper; quiet, rounded feedback for other actions. */
(function(){
  "use strict";
  function create(enabled){
    var ctx=null,master=null,ready=null,activated=false,generation=0,groups={},voices=[],last={},raw={},decoded={};
    var files={door:"audio/door-creak.mp3",page:"audio/paper-turn.mp3"};
    function allowed(){return enabled()&&document.visibilityState!=="hidden"}
    function preload(){
      if(typeof fetch!=="function")return;
      Object.keys(files).forEach(function(key){if(!raw[key])raw[key]=fetch(files[key]).then(function(r){if(!r.ok)throw Error("audio unavailable");return r.arrayBuffer()}).catch(function(){delete raw[key];return null})});
    }
    if(enabled())preload();
    function buffer(key){
      if(!decoded[key])decoded[key]=Promise.resolve(raw[key]).then(function(bytes){return bytes?ctx.decodeAudioData(bytes.slice(0)):null}).then(function(b){if(!b)delete decoded[key];return b}).catch(function(){delete decoded[key];return null});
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
        activated=true;preload();ready=ctx.state==="suspended"?ctx.resume():Promise.resolve();
        if(ready&&ready.catch)ready.catch(function(){});
        Object.keys(files).forEach(buffer);
      }catch(e){return null}return ctx;
    }
    function stop(group){
      if(!group){generation++;last={}}else groups[group]=(groups[group]||0)+1;
      voices.slice().forEach(function(v){if(!group||v.group===group){try{var gain=v.nodes[v.nodes.length-1].gain;gain.cancelScheduledValues(ctx.currentTime);gain.setTargetAtTime(0,ctx.currentTime,.008);v.source.stop(ctx.currentTime+.04)}catch(e){try{v.source.stop()}catch(x){}v.clean()}}});
    }
    function voice(source,nodes,start,duration,group){
      var v={source:source,nodes:nodes,group:group,clean:function(){var i=voices.indexOf(v);if(i<0)return;voices.splice(i,1);[source].concat(nodes).forEach(function(n){try{n.disconnect()}catch(e){}})}};
      source.onended=v.clean;voices.push(v);source.start(start);source.stop(start+duration+.025);
    }
    function envelope(start,duration,volume){var g=ctx.createGain();g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(volume,start+Math.min(.07,duration/3));g.gain.exponentialRampToValueAtTime(.0001,start+duration);g.connect(master);return g}
    function tone(f,start,duration,volume,group){var o=ctx.createOscillator(),g=envelope(start,duration,volume);o.type="sine";o.frequency.value=f;o.connect(g);voice(o,[g],start,duration,group)}
    function rustle(start,duration,volume,freq,group){
      var b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),data=b.getChannelData(0);
      for(var i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=envelope(start,duration,volume);
      s.buffer=b;f.type="bandpass";f.Q.value=.6;f.frequency.value=freq;s.connect(f);f.connect(g);voice(s,[f,g],start,duration,group);
    }
    function synth(kind,group){
      var t=ctx.currentTime+.01;
      if(kind==="pencil")rustle(t,.32,.07,1800,group);
      else if(kind==="stamp")rustle(t,.23,.06,450,group);
      else if(kind==="coin"){tone(880,t,.45,.035,group);tone(1320,t+.1,.4,.018,group)}
      else if(kind==="star"){[392,523,659].forEach(function(f,i){tone(f,t+i*.14,.65,.04,group)})}
    }
    function recording(b,kind,group){
      var s=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime+.01;
      s.buffer=b;g.gain.value=kind==="book"?.65:kind==="close"?.45:1;
      s.connect(g);g.connect(master);voice(s,[g],t,b.duration,group);
    }
    function play(kind,group){
      if(!allowed()||!activated||!ctx||ctx.state==="closed")return;
      var key=kind==="door"?"door":["page","book","close"].indexOf(kind)>=0?"page":null;
      if(!key&&["pencil","stamp","coin","star"].indexOf(kind)<0)return;
      group=group||"ui";
      var now=ctx.currentTime;if(last[kind]!==undefined&&now-last[kind]<.12)return;last[kind]=now;
      if(key)stop(group);
      var token=generation,groupToken=groups[group]||0,requested=Date.now();
      Promise.resolve(ready).then(function(){return key?buffer(key):null}).then(function(b){
        if(token!==generation||groupToken!==(groups[group]||0)||!allowed()||ctx.state!=="running"||Date.now()-requested>350||voices.length>16)return;
        // Failed/late samples stay silent instead of producing a delayed substitute.
        try{if(key){if(b)recording(b,kind,group)}else synth(kind,group)}catch(e){stop(group)}
      }).catch(function(){});
    }
    document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")stop()});
    return {unlock:unlock,play:play,stop:stop};
  }
  window.CarnetFoley={create:create};
})();
