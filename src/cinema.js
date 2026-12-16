// Fixed-position panorama and fade cuts: no flight through unverified geometry.
export const FADE_MS=760,PAN_MS=12000;
export const smoothstep=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
export function fadeFrame(elapsed,duration=FADE_MS){
 const t=Math.max(0,Math.min(1,elapsed/duration));
 return {opacity:t<.5?smoothstep(2*t):smoothstep(2-2*t),switchView:t>=.5,done:t>=1};
}
export function panoramaOffset(elapsed,span=.12){
 const t=Math.max(0,elapsed)/PAN_MS;
 return span*(1-Math.cos(t*2*Math.PI))*.5;
}
export function setupCinema({stage,button,exit,fade,screenshot,download,feedback,renderCapture,onPan,resetPan,clearInput}){
 let active=false,pending=null,panStart=null,url=null,busy=false;
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function finishCut(){
  if(pending&&!pending.switched){pending.switched=true;pending.apply();}
  pending=null;fade.style.opacity='0';
 }
 function cancelPan(){panStart=null;resetPan();}
 function setActive(v){
  if(!v){finishCut();cancelPan();}
  active=v;stage.classList.toggle('cinema',v);button.setAttribute('aria-pressed',String(v));
  button.textContent=v?'Salir del cine':'Modo cine';exit.hidden=!v;
  clearInput();
  if(v&&!reduced())panStart=performance.now();
 }
 button.onclick=()=>setActive(!active);exit.onclick=()=>setActive(false);
 function cut(apply){
  finishCut();cancelPan();
  if(!active||reduced()){apply();if(active&&!reduced())panStart=performance.now();return;}
  clearInput();pending={start:performance.now(),apply,switched:false};fade.style.opacity='0';
 }
 function interrupt(){finishCut();cancelPan();}
 stage.addEventListener('pointerdown',e=>{if(e.target===stage.querySelector('#view'))interrupt();},{capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt();});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&active){setActive(false);return;}if(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&!e.target?.closest?.('input,select,textarea,button,a'))interrupt();});
 screenshot.onclick=()=>{
  if(busy)return;busy=true;screenshot.disabled=true;feedback.textContent='Preparando PNG…';
  try{
   finishCut();
   const canvas=renderCapture();
   canvas.toBlob(blob=>{
    try{
     if(!blob)throw Error('No se obtuvo imagen');
     if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);
     download.href=url;download.download='Zorros-del-Desierto-'+canvas.width+'x'+canvas.height+'.png';download.hidden=false;
     feedback.textContent='PNG listo · '+canvas.width+' × '+canvas.height+' px';
     download.click();
    }catch(e){feedback.textContent='No se pudo generar la imagen';}
    finally{busy=false;screenshot.disabled=false;}
   },'image/png');
  }catch(e){feedback.textContent='Captura no disponible en este navegador';busy=false;screenshot.disabled=false;}
 };
 window.addEventListener('pagehide',()=>{if(url){URL.revokeObjectURL(url);url=null;download.hidden=true;}});
 return {cut,interrupt,setActive,get active(){return active;},update(t){
  if(pending){
   const f=fadeFrame(t-pending.start);
   if(f.switchView&&!pending.switched){pending.switched=true;pending.apply();}
   fade.style.opacity=String(f.opacity);
   if(f.done){pending=null;fade.style.opacity='0';if(active&&!reduced())panStart=t;}
   return;
  }
  if(active&&panStart!==null&&!reduced())onPan(panoramaOffset(t-panStart));
 }};
}
