// Original synthesized ambient sound. No sampled chants, speech or recordings.
export function createStadiumAudio({button,volume,isMatch}){
 let ctx=null,master=null,requested=false,failed=false,starting=false;
 function refresh(){
  const audible=requested&&isMatch()&&!document.hidden&&!failed;
  if(ctx&&master)master.gain.setTargetAtTime(audible?Number(volume.value)*.36:0,ctx.currentTime,.12);
  button.setAttribute('aria-pressed',String(requested&&!failed));
  button.textContent=failed?'Sonido no disponible':requested?(audible?'Sonido activado':'Sonido en pausa'):'Activar sonido';
 }
 function setup(){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio unavailable');
  ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  const length=ctx.sampleRate*5,buf=ctx.createBuffer(1,length,ctx.sampleRate),data=buf.getChannelData(0);
  let last=0,seed=84123;
  for(let i=0;i<length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/4294967296*2-1;last=.94*last+.06*n;data[i]=last*3;}
  function layer(freq,q,level){
   const src=ctx.createBufferSource();src.buffer=buf;src.loop=true;
   const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;
   const gain=ctx.createGain();gain.gain.value=level;src.connect(filter);filter.connect(gain);gain.connect(master);src.start();return gain;
  }
  const crowd=layer(490,.65,.52),claps=layer(1450,.85,.13);layer(220,.65,.48);
  // Slow irregular swells and a soft rhythmic pulse. No musical melody.
  function mod(gain,hz,depth){const osc=ctx.createOscillator(),amp=ctx.createGain();osc.frequency.value=hz;amp.gain.value=depth;osc.connect(amp);amp.connect(gain.gain);osc.start();}
  mod(crowd,.16,.16);mod(crowd,.29,.09);mod(claps,2.05,.09);
 }
 button.onclick=async()=>{
  if(starting)return;
  if(requested){requested=false;refresh();return;}
  starting=true;
  try{if(!ctx)setup();await ctx.resume();requested=true;failed=false;}
  catch(e){failed=true;requested=false;if(ctx){try{await ctx.close();}catch{}ctx=null;master=null;}}
  finally{starting=false;refresh();}
 };
 volume.oninput=refresh;document.addEventListener('visibilitychange',refresh);
 window.addEventListener('pagehide',()=>{if(master&&ctx)master.gain.setValueAtTime(0,ctx.currentTime);});
 window.addEventListener('pageshow',refresh);refresh();
 return {refresh};
}
