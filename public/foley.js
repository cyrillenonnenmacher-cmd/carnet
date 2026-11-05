/* Small, contextual Web Audio foley. No downloads, autoplay or ambient loop. */
(function(){
  "use strict";
  function create(enabled){
    var ctx=null,master=null,ready=null,activated=false,generation=0,groups={},voices=[],last={};
    function allowed(){return enabled()&&document.visibilityState!=="hidden"}
    function unlock(){
      if(!allowed())return null;
      try{
        if(!ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();
          master=ctx.createGain();master.gain.value=.48;
          var compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-20;compressor.knee.value=18;compressor.ratio.value=5;compressor.attack.value=.006;compressor.release.value=.18;
          master.connect(compressor);compressor.connect(ctx.destination);
        }
        activated=true;ready=ctx.state==="suspended"?ctx.resume():Promise.resolve();
        if(ready&&ready.catch)ready.catch(function(){});
      }catch(e){return null}return ctx;
    }
    function stop(group){
      if(!group){generation++;last={}}
      else groups[group]=(groups[group]||0)+1;
      voices.slice().forEach(function(v){if(!group||v.group===group){try{v.source.stop()}catch(e){}v.clean()}});
    }
    function voice(source,nodes,start,duration,group){
      var v={source:source,group:group,clean:function(){var i=voices.indexOf(v);if(i<0)return;voices.splice(i,1);[source].concat(nodes).forEach(function(n){try{n.disconnect()}catch(e){}})}};
      source.onended=v.clean;voices.push(v);source.start(start);source.stop(start+duration+.025);
    }
    function envelope(start,duration,volume){var g=ctx.createGain();g.gain.setValueAtTime(.0001,start);g.gain.linearRampToValueAtTime(volume,start+Math.min(.018,duration/5));g.gain.exponentialRampToValueAtTime(.0001,start+duration);g.connect(master);return g}
    function tone(f,end,start,duration,volume,type,group){var o=ctx.createOscillator(),g=envelope(start,duration,volume);o.type=type||"sine";o.frequency.setValueAtTime(f,start);o.frequency.exponentialRampToValueAtTime(end||f,start+duration);o.connect(g);voice(o,[g],start,duration,group)}
    function noise(start,duration,volume,freq,end,q,group){
      var b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duration),ctx.sampleRate),data=b.getChannelData(0);
      for(var i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=envelope(start,duration,volume);
      s.buffer=b;f.type="bandpass";f.Q.value=q||.7;f.frequency.setValueAtTime(freq,start);f.frequency.exponentialRampToValueAtTime(end||freq,start+duration);
      s.connect(f);f.connect(g);voice(s,[f,g],start,duration,group);
    }
    function synth(kind,group){
      var t=ctx.currentTime+.01;
      function n(offset,dur,vol,f,end,q){noise(t+offset,dur,vol,f,end,q,group)}
      function p(offset,f,end,dur,vol,type){tone(f,end,t+offset,dur,vol,type,group)}
      function step(offset){p(offset,105,43,.18,.24);n(offset,.13,.2,470,190);n(offset+.03,.2,.09,2100,650)}
      switch(kind){
        case "door":
          p(0,125,56,.18,.22);n(.02,.16,.18,380,200);
          // Several uneven resonances imitate two old, differently pitched hinges.
          [0,.26,.53,.88].forEach(function(d,i){p(.08+d,320-i*38,180+i*13,.42,.075,"triangle");n(.1+d,.36,.085,1450-i*180,620,5)});
          step(.65);step(1.15);step(1.65);n(.2,2.5,.075,220,420);break;
        case "page":n(0,.25,.17,2600,1000);n(.13,.24,.105,1400,3400);p(.31,100,60,.09,.045);break;
        case "book":n(0,.5,.2,800,280,1.4);p(.02,92,44,.24,.22);n(.28,.32,.13,2500,650);break;
        case "close":p(0,135,48,.24,.3);n(0,.16,.19,650,230);break;
        case "pencil":n(0,.08,.16,3200,1700,1.8);n(.09,.17,.14,2400,3800,1.5);p(.27,700,430,.04,.04);break;
        case "stamp":p(0,125,40,.2,.34);n(0,.13,.3,900,230);p(.16,145,80,.09,.08);break;
        case "steps":step(0);step(.28);break;
        case "spurs":p(0,2200,2050,.18,.07);p(.045,3100,2900,.22,.045);n(.02,.1,.05,3600,2200,4);break;
        case "coin":p(0,1760,1740,.32,.12);p(.085,2637,2600,.43,.085);p(.2,2100,2080,.21,.045);break;
        case "star":[392,523,659,784].forEach(function(f,i){p(i*.12,f,f,.6,.09,"triangle")});break;
        case "story":p(0,146.83,146.83,1.8,.1,"triangle");p(.17,220,220,1.6,.07);p(.37,293.66,293.66,1.4,.05);n(0,1.5,.035,500,160);break;
        case "fire":[0,.13,.42,.67,1.15,1.6].forEach(function(d,i){n(d,.055+(i%3)*.045,.075,650+i*230,250);p(d,90+i*8,45,.07,.035)});n(0,2,.035,170,300);break;
        case "wind":case "whoosh":n(0,kind==="wind"?2.8:.8,.15,260,720);break;
        case "shot":n(0,.4,.55,2400,180);p(0,140,38,.22,.35);n(.15,.5,.13,550,130);break;
      }
    }
    function play(kind,group){
      if(!allowed()||!activated||!ctx||ctx.state==="closed")return;
      group=group||"ui";var token=generation,groupToken=groups[group]||0;
      Promise.resolve(ready).then(function(){
        if(token!==generation||groupToken!==(groups[group]||0)||!allowed()||ctx.state!=="running")return;
        var now=ctx.currentTime;
        if(last[kind]!==undefined&&now-last[kind]<.09)return;
        last[kind]=now;if(voices.length>48)return;
        try{synth(kind,group||"ui")}catch(e){stop(group||"ui")}
      }).catch(function(){});
    }
    document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")stop()});
    return {unlock:unlock,play:play,stop:stop};
  }
  window.CarnetFoley={create:create};
})();
