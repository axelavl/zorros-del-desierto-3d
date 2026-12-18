// Model-space anchors and approximate selectable footprints; no architecture
// is added to the scene. The labels follow the live perspective camera.
export const overviewSectors=[
 {key:'cancha',label:'Cancha',name:'Cancha',anchor:[0,.16,0],areas:[[-53,53,-34,34,.16]]},
 {key:'andes',label:'Andes',name:'Tribuna Andes',anchor:[0,14,49],areas:[[-56,56,38,61,13.9]]},
 {key:'pacifico',label:'Pacífico',name:'Tribuna Pacífico',anchor:[44,15.8,-49],areas:[[-55,-15,-61,-38,15.8],[15,55,-61,-38,15.8],[-15,15,-49,-38,10.5]]},
 {key:'vip',label:'VIP',name:'VIP central',anchor:[-12,15.8,-53],areas:[[-15,15,-61,-49,15.8]]},
 {key:'norte',label:'Norte',name:'Galería Norte',anchor:[69,9,0],areas:[[58,77,-39,39,9]]},
 {key:'sur',label:'Sur',name:'Galería Sur',anchor:[-69,9,0],areas:[[-77,-58,-39,39,9]]},
 {key:'exterior',label:'Exterior',name:'Exterior y acceso Pacífico',anchor:[-84,.2,-55],areas:[[-97,-59,-72,-41,.2]]}
];
const bounds=[];for(const x of [-90,90])for(const z of [-69,69])bounds.push([x,0,z]);
for(const x of [-56,56])for(const z of [-62,62])bounds.push([x,17,z]);
for(const x of [-77,77])for(const z of [-39,39])bounds.push([x,14,z]);
export function overviewPose(aspect){return {name:'Vista aérea',overview:true,p:aspect>=1.2?[0,172,60]:[-55,172,0],margin:aspect>=1.2?1.34:1.10,t:[0,3,0],bounds};}
// Intersect the camera ray with inexpensive horizontal proxy surfaces, then
// choose the nearest positive intersection instead of raycasting 3D crowds.
export function pickOverviewSector(origin,direction){
 let closest=Infinity,key=null;if(direction[1]>=-1e-5)return null;
 for(const sector of overviewSectors)for(const [x0,x1,z0,z1,y] of sector.areas){
  const d=(y-origin[1])/direction[1];if(d<=0||d>=closest)continue;
  const x=origin[0]+direction[0]*d,z=origin[2]+direction[2]*d;
  if(x>=x0&&x<=x1&&z>=z0&&z<=z1){closest=d;key=sector.key;}
 }
 return key;
}
export function setupOverviewNavigation({T,camera,canvas,layer,stage,onSelect}){
 const ray=new T.Raycaster(),ndc=new T.Vector2(),point=new T.Vector3();
 const focus=document.createElementNS('http://www.w3.org/2000/svg','svg');
 focus.setAttribute('aria-hidden','true');focus.classList.add('sector-outline');
 const shape=document.createElementNS(focus.namespaceURI,'path');
 focus.append(shape);layer.append(focus);
 let highlight=null,lastPath='';
 function preview(key){
  highlight=overviewSectors.find(s=>s.key===key);
  if(!highlight){shape.removeAttribute('d');lastPath='';}
 }
 const items=overviewSectors.map(s=>{
  const button=document.createElement('button');button.type='button';button.className='sector-hotspot';button.dataset.sector=s.key;
  button.setAttribute('aria-label','Ir a '+s.name);button.textContent=s.label;button.addEventListener('click',()=>onSelect(s.key));
  for(const trigger of [button,stage.querySelector('[data-place="'+s.key+'"]')]){
   for(const event of ['pointerenter','focus','pointerdown'])trigger.addEventListener(event,()=>preview(s.key));
   for(const event of ['pointerleave','blur','pointercancel'])trigger.addEventListener(event,()=>preview(null));
  }
  const line=document.createElement('span');line.className='sector-leader';line.hidden=true;layer.append(line,button);return {s,button,line,last:''};
 });
 let active=false,gesture=null,pointers=new Set();
 function update(){
  if(!active||stage.classList.contains('cinema'))return;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  camera.updateMatrixWorld();
  if(highlight){
   let path='';
   for(const [x0,x1,z0,z1,y] of highlight.areas){
    let part='';
    for(const [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){
     point.set(x,y,z).project(camera);
     if(Math.abs(point.z)>1){part='';break;}
     part+=(part?'L':'M')+((point.x+1)*w/2).toFixed(1)+' '+((1-point.y)*h/2).toFixed(1);
    }
    if(part)path+=part+'Z';
   }
   if(lastPath!==path){shape.setAttribute('d',path);lastPath=path;}
  }
  for(const item of items){
   const {s,button,line}=item;
   point.set(...s.anchor).project(camera);const x=(point.x+1)*w/2,y=(1-point.y)*h/2;
   const visible=point.z>=-1&&point.z<=1&&x>=0&&x<=w&&y>=0&&y<=h;
   const half=Math.max(31,(s.label.length*7.6+34)/2),lx=Math.max(half+3,Math.min(w-half-3,x)),ly=Math.max(77,Math.min(h-24,y));
   const shift=Math.hypot(x-lx,y-ly);
   // Pin exactly to the projected sector whenever it is visible; no floating
   // offscreen labels over the surrounding streets.
   const state=visible?[x,y,lx,ly].map(v=>v.toFixed(1)).join(':'):'hidden';
   if(state!==item.last){item.last=state;button.hidden=!visible;line.hidden=!visible||shift<6;
    if(visible){button.style.left=lx.toFixed(1)+'px';button.style.top=ly.toFixed(1)+'px';
     if(!line.hidden){line.style.left=x.toFixed(1)+'px';line.style.top=y.toFixed(1)+'px';line.style.width=shift.toFixed(1)+'px';line.style.transform='rotate('+Math.atan2(ly-y,lx-x)+'rad)';}
    }
   }
  }
 }
 function hit(e){
  const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
  camera.updateMatrixWorld();ray.setFromCamera(ndc,camera);
  return pickOverviewSector(ray.ray.origin.toArray(),ray.ray.direction.toArray());
 }
 canvas.addEventListener('pointerleave',()=>preview(null));
 canvas.addEventListener('pointermove',e=>{
  if(active&&e.pointerType==='mouse'&&!e.buttons)preview(hit(e));
 });
 canvas.addEventListener('pointerdown',e=>{if(!active||e.button!==0)return;preview(hit(e));pointers.add(e.pointerId);if(pointers.size===1)gesture={id:e.pointerId,x:e.clientX,y:e.clientY,valid:true};else if(gesture)gesture.valid=false;});
 canvas.addEventListener('pointermove',e=>{if(gesture?.id===e.pointerId&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8){gesture.valid=false;preview(null);}});
 canvas.addEventListener('pointerup',e=>{const click=active&&gesture?.id===e.pointerId&&gesture.valid&&pointers.size===1&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)<=8;pointers.delete(e.pointerId);if(!pointers.size)gesture=null;preview(null);if(click&&!stage.classList.contains('cinema')){const key=hit(e);if(key)onSelect(key);}});
 for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{pointers.delete(e.pointerId);if(gesture?.id===e.pointerId)gesture=null;});
 return {setActive(value){active=value;preview(null);gesture=null;pointers.clear();stage.classList.toggle('is-overview',value);layer.hidden=!value;if(value)update();},update};
}
