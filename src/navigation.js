// Camera-relative movement shared by every viewpoint, including numbered seats.
// Optional static obstacle avoidance and grounded walking camera.
import {startWalking,walkStep} from './walking.js';
export function movementDelta(forwardX,forwardZ,axes,dt,speed){
 const norm=Math.hypot(forwardX,forwardZ);
 const fx=norm>1e-6?forwardX/norm:0,fz=norm>1e-6?forwardZ/norm:-1;
 const [f,r,u]=axes,scale=Math.min(1,Math.max(0,dt))*speed/Math.max(1,Math.hypot(f,r,u));
 return [(fx*f-fz*r)*scale,u*scale,(fz*f+fx*r)*scale];
}
export function boundedPosition(p,delta){
 const min=[-235,.55,-215],max=[235,175,215];
 return p.map((v,i)=>Math.max(min[i],Math.min(max[i],v+delta[i])));
}
// Normalized analog input, radial dead zone and bounded output.
export function joystickAxes(dx,dy,radius,dead=.14){
 if(!(radius>0)||![dx,dy,radius].every(Number.isFinite))return [0,0];
 const length=Math.hypot(dx,dy),n=Math.min(1,length/radius);if(n<=dead||!length)return [0,0];
 // Finer control close to the centre, unchanged full deflection.
 const u=(n-dead)/(1-dead),scale=u*(.48+.52*u)/length;return [-dy*scale,dx*scale];
}
const bindings={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyQ:'up',KeyE:'down',PageUp:'up',PageDown:'down'};
export function createNavigation({T,camera,controls,canvas,panel,toggle,reset,speed,readout,mode,collision,surfaces,onReset,onMove}){
 const held=new Map(),keys=new Set(),direction=new T.Vector3(),offset=new T.Vector3();
 const buttons=Array.from(panel.querySelectorAll('[data-move]'));
 let last=null,moved=false,heading=[0,-1],lastReadout=-Infinity,blocked=false,walking=null,notice='';
 const stick=panel.querySelector('#joystick'),knob=panel.querySelector('#joystick-knob');let stickId=null,stickAxis=[0,0];
 function releaseStick(){const id=stickId;stickId=null;stickAxis=[0,0];knob.style.transform='translate(0px,0px)';stick.classList.remove('moving');if(id!==null&&stick.hasPointerCapture(id))stick.releasePointerCapture(id);}
 function moveStick(e){const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,limit=Math.min(r.width,r.height)*.30,scale=Math.min(1,limit/(Math.hypot(dx,dy)||1));stickAxis=joystickAxes(dx,dy,limit);knob.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';}
 stick.addEventListener('pointerdown',e=>{if(e.button!==0||stickId!==null)return;e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(e.pointerId);stick.classList.add('moving');moveStick(e);translate(axes(),.035);});
 stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e);});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(event,e=>{if(e.pointerId===stickId)releaseStick();});
 function clear(){releaseStick();held.clear();keys.clear();last=null;buttons.forEach(b=>b.classList.remove('moving'));}
 function axes(){const a=new Set([...held.values(),...Array.from(keys,k=>bindings[k]).filter(Boolean)]);
  const f=Number(a.has('forward'))-Number(a.has('back'))+stickAxis[0],r=Number(a.has('right'))-Number(a.has('left'))+stickAxis[1],n=Math.max(1,Math.hypot(f,r));return [f/n,r/n,Number(a.has('up'))-Number(a.has('down'))];
 }
 function syncView(){
  walking=null;notice='';
  if(mode.value==='walk'){
   walking=controls.enabled?null:startWalking(camera.position.toArray(),surfaces);
   if(!walking){mode.value='protected';notice='Sin suelo cercano · ';}
  }
  for(const b of buttons)if(['up','down'].includes(b.dataset.move))b.disabled=!!walking;
  const foot=panel.querySelector('#ground-step');
  foot.setAttribute('aria-pressed',String(!!walking));
  foot.textContent=walking?'A pie · 1,62 m':notice?'Sin suelo cercano':controls.enabled?'Caminar desde Pacífico':'A pie';
  lastReadout=-Infinity;
 }
 function translate(a,dt){
  if(walking)a=[a[0],a[1],0];
  if(!a.some(Boolean)&&!walking)return;
  if(!walking&&dt<=0)return;
  camera.getWorldDirection(direction);if(Math.hypot(direction.x,direction.z)>.001)heading=[direction.x,direction.z];
  const fast=keys.has('ShiftLeft')||keys.has('ShiftRight');
  const velocity=walking?Math.min(Number(speed.value)*(fast?1.4:1),fast?3.2:2.3):Number(speed.value)*(fast?2:1);
  const v=movementDelta(...heading,a,dt,velocity);
  const old=camera.position.toArray(),target=boundedPosition(old,v);
  let result;
  if(walking){walking=walkStep(walking,[target[0]-old[0],0,target[2]-old[2]],dt,surfaces,collision.canWalk);result=walking;}
  else result=mode.value==='protected'&&!controls.enabled?collision.resolve(old,target):{position:target,blocked:false};
  const next=result.position;blocked=result.blocked;
  offset.set(next[0]-old[0],next[1]-old[1],next[2]-old[2]);
  if(offset.lengthSq()<1e-10)return;
  camera.position.add(offset);
  if(controls.enabled){controls.target.add(offset);controls.update();}
  if(!moved){moved=true;onMove();}
 }
 for(const b of buttons){
  b.addEventListener('pointerdown',e=>{
   if(e.button!==0||b.disabled)return;e.preventDefault();
   b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.move);b.classList.add('moving');
   // A quick tap always moves a small amount, a held button continues smoothly.
   const a=axes();translate(a,.045);
  });
  const release=e=>{held.delete(e.pointerId);if(!Array.from(held.values()).includes(b.dataset.move))b.classList.remove('moving');};
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,release);
  b.addEventListener('click',e=>{if(e.detail===0){
   const key=b.dataset.move,a=[Number(key==='forward')-Number(key==='back'),Number(key==='right')-Number(key==='left'),Number(key==='up')-Number(key==='down')];translate(a,.16);
  }});
 }
 const interactive=e=>e.target?.closest?.('dialog,input,select,textarea,[contenteditable=true]')||e.code.startsWith('Arrow')&&e.target?.closest?.('button,a');
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||interactive(e)||!['ShiftLeft','ShiftRight',...Object.keys(bindings)].includes(e.code))return;
  if(bindings[e.code])e.preventDefault();keys.add(e.code);
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
 toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));toggle.setAttribute('aria-label',panel.hidden?'Mover cámara':'Cerrar controles de movimiento');toggle.querySelector('span').textContent=panel.hidden?'Mover':'Cerrar';clear();};
 reset.onclick=()=>{clear();moved=false;blocked=false;onReset();};
 mode.onchange=()=>{clear();blocked=false;syncView();};
 function update(t){
  if(!axes().some(Boolean))blocked=false;
  const dt=last===null?0:Math.min(.05,Math.max(0,(t-last)/1000));last=t;translate(axes(),dt);
  if(t-lastReadout>220){lastReadout=t;camera.getWorldDirection(direction);const bearing=(Math.atan2(direction.x,-direction.z)*180/Math.PI+360)%360;const guarded=mode.value==='protected'&&!controls.enabled;readout.textContent=notice+(walking?(blocked?'Obstáculo · ':'A pie · '):guarded?(blocked?'Obstáculo · ':'Protegido · '):'Libre · ')+'Rumbo '+Math.round(bearing)+'° · '+camera.position.y.toFixed(1)+' m';}
 }
 return {update,syncView,resetState(){clear();moved=false;blocked=false;walking=null;last=null;},clear};
}

