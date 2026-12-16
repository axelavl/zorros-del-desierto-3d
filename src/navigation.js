// Camera-relative movement shared by every viewpoint, including numbered seats.
// Optional static obstacle avoidance; no gravity or pedestrian physics.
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
const bindings={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyQ:'up',KeyE:'down',PageUp:'up',PageDown:'down'};
export function createNavigation({T,camera,controls,canvas,panel,toggle,reset,speed,readout,mode,collision,onReset,onMove}){
 const held=new Map(),keys=new Set(),direction=new T.Vector3(),offset=new T.Vector3();
 const buttons=Array.from(panel.querySelectorAll('[data-move]'));
 let last=null,moved=false,heading=[0,-1],lastReadout=-Infinity,blocked=false;
 function clear(){held.clear();keys.clear();buttons.forEach(b=>b.classList.remove('moving'));}
 function axes(){const a=new Set([...held.values(),...Array.from(keys,k=>bindings[k]).filter(Boolean)]);
  return [Number(a.has('forward'))-Number(a.has('back')),Number(a.has('right'))-Number(a.has('left')),Number(a.has('up'))-Number(a.has('down'))];
 }
 function translate(a,dt){
  if(!a.some(Boolean))return;
  camera.getWorldDirection(direction);if(Math.hypot(direction.x,direction.z)>.001)heading=[direction.x,direction.z];
  const v=movementDelta(...heading,a,dt,Number(speed.value)*(keys.has('ShiftLeft')||keys.has('ShiftRight')?2:1));
  const old=camera.position.toArray(),target=boundedPosition(old,v);
  const result=mode.value==='protected'&&!controls.enabled?collision.resolve(old,target):{position:target,blocked:false};
  const next=result.position;blocked=result.blocked;
  offset.set(next[0]-old[0],next[1]-old[1],next[2]-old[2]);
  if(offset.lengthSq()<1e-10)return;
  camera.position.add(offset);
  if(controls.enabled){controls.target.add(offset);controls.update();}
  if(!moved){moved=true;onMove();}
 }
 for(const b of buttons){
  b.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;e.preventDefault();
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
 const interactive=e=>e.target?.closest?.('input,select,textarea,button,a,[contenteditable=true]');
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||interactive(e)||!['ShiftLeft','ShiftRight',...Object.keys(bindings)].includes(e.code))return;
  if(bindings[e.code])e.preventDefault();keys.add(e.code);
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
 toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));toggle.textContent=panel.hidden?'Moverse':'Ocultar recorrido';clear();};
 reset.onclick=()=>{clear();moved=false;blocked=false;onReset();};
 mode.onchange=()=>{clear();blocked=false;lastReadout=-Infinity;};
 function update(t){
  if(!axes().some(Boolean))blocked=false;
  const dt=last===null?0:Math.min(.05,Math.max(0,(t-last)/1000));last=t;translate(axes(),dt);
  if(t-lastReadout>220){lastReadout=t;camera.getWorldDirection(direction);const bearing=(Math.atan2(direction.x,-direction.z)*180/Math.PI+360)%360;const guarded=mode.value==='protected'&&!controls.enabled;readout.textContent=(guarded?(blocked?'Obstáculo · ':'Protegido · '):'Libre · ')+'Rumbo '+Math.round(bearing)+'° · '+camera.position.y.toFixed(1)+' m';}
 }
 return {update,resetState(){clear();moved=false;blocked=false;last=null;},clear};
}
