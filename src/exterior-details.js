import {serviceFixtureMaterials,furnishServiceRoom} from './pacifico-services.js';
// Architectural reconstruction based on the public project animation at 22–28 s,
// the supplied aerial footage and the built Sur frontage. The full boundary
// and service assignments are illustrative where photographs do not show them.
import {cornerFenceOpening} from './corner-plaza.js';
import {arcadeSupports} from './rear-arcade.js';
import {directAccessFlight} from './open-passages.js';
import {rearSupports} from './matta-frontage.js';
import {pacificoTrees} from './pacifico-landscape.js';
import {addReferenceParking} from './exterior-reference.js';
import {weatherMaterial} from './weathering.js';
export const exteriorBoundary=[
 [[-85.8,-38.1],[-85.8,-49.5]],
 [[-62,-68],[62,-68]],
 [[62,-68],[73,-60]], [[73,-60],cornerFenceOpening.a], [cornerFenceOpening.b,[84,-44]], [[84,-44],[92,-30]], [[92,-30],[92,-5]], [[92,1],[92,10]], [[92,26],[92,43]], [[92,43],[84,66]],
 [[84,66],[67,70]], [[67,70],[45,70]], [[39,70],[-58,70]], [[-58,70],[-85.8,73]]
];
// Open gate leaves are stylized at the broad exterior approaches; the exact
// width and disposition of gates outside Matta are not visible in the sources.
export const exteriorGateBreaks=[[[92,-5],[92,1]],[[45,70],[39,70]]];
const fenceKey=(x,z)=>Math.round(x*10000)+':'+Math.round(z*10000);
// Shared posts at bay joints, at corners and folded gate hinges. Previously
// each panel repeated its end posts, producing coincident faces and flicker.
export function perimeterFenceLayout(boundary=exteriorBoundary,gateBreaks=exteriorGateBreaks){
 const posts=new Map(),runs=[],reserve=(x,z,pacifico=false,reinforced=false,rot=0)=>{
  const key=fenceKey(x,z),old=posts.get(key);
  posts.set(key,{x,z,pacifico:pacifico||!!old?.pacifico,reinforced:reinforced||!!old?.reinforced,rot:pacifico?rot:old?.rot||rot});
 };
 for(const [A,B] of boundary){
  const length=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/length,dz=(B[1]-A[1])/length,rot=-Math.atan2(dz,dx);
  const pacifico=A[1]===-68&&B[1]===-68&&A[0]>=-62,n=Math.ceil(length/2.7),w=length/n;
  runs.push({A,B,length,dx,dz,rot,pacifico,n,w});
  for(let i=0;i<=n;i++)reserve(A[0]+dx*i*w,A[1]+dz*i*w,pacifico,false,rot);
 }
 for(const [x,z] of [cornerFenceOpening.a,cornerFenceOpening.b,...gateBreaks.flat()])reserve(x,z,false,true);
 return {runs,posts:[...posts.values()]};
}
const serviceSpecs={
 '-2':{face:69.6,depth:3.0,limit:38.05},
 '2':{face:70.65,depth:3.0,limit:38.05},
 '1':{face:53.16,depth:2.15,limit:54.40},
 '-1':{face:53.10,depth:2.35,limit:54.40}
};
export function exteriorServiceBays(passages){
 const result=[];
 for(const side of [-2,2,1,-1]){
  const {face,depth,limit}=serviceSpecs[side];
  const supports=(Math.abs(side)===2?rearSupports(passages[side]):arcadeSupports(side,passages[side])).filter(u=>Math.abs(u)<limit);
  const ranges=[-limit,...supports,limit].sort((a,b)=>a-b);
  let index=0;
  for(let i=1;i<ranges.length;i++){
   const a=ranges[i-1]+.48,b=ranges[i]-.48;
   if(b-a<2.35||passages[side].some(p=>b>p.l-.45&&a<p.h+.45))continue;
   if(side===-1&&a<15&&b>-15)continue; // Existing central VIP service rooms.
   // Leave intermittent bays completely open.
   if(Math.abs(side)!==2&&index++%4===3)continue;
   const mid=(a+b)/2;
   // Two central concessions, with restrooms in the neighboring groups.
   const kind=Math.abs(side)===2?(Math.abs(mid)>11&&Math.abs(mid)<24?'wc':'counter'):(result.filter(q=>q.side===side).length%3===1?'wc':'counter');
   result.push({side,a,b,face,depth,kind});
  }
 }
 return result;
}
export function addExteriorDetails(T,scene,passages,{S,put,beam,world,mat,concrete,steel,corridorLamp,weatherDetail}){
 const pale=mat(0xd4d7d3,.78,.20),foot=mat(0xaaa89f,.92),joint=mat(0x8e8d86,.96);
 const orange=mat(0xd5743b,.83),door=mat(0xc66b38,.82),dark=mat(0x4b4d4b,.88),counter=mat(0x7d7e79,.77,.2),plaster=mat(0xc4c3bb,.95),fixture=mat(0x858983,.73,.15);
 let panels=0,pacificoFencePanels=0;const spearTips=[];
 const mattaPale=mat(0xc1c9cd,.76,.23);
 if(weatherDetail){weatherMaterial(pale,'steel',weatherDetail);weatherMaterial(mattaPale,'steel',weatherDetail);}
 const fence=perimeterFenceLayout();
 // Pale welded vertical bars, framed in independent bays on a low concrete curb.
 // Existing Matta ticket offices and gates remain untouched.
 for(const {A,dx,dz,rot,pacifico,n,w} of fence.runs){
  const P=(t,y)=>[A[0]+dx*t,y,A[1]+dz*t];
  for(let i=0;i<n;i++){
   const a=i*w,b=(i+1)*w,c=(a+b)/2;
   // The Pacifico street reference has close-set, light gray rectangular
   // palisades with pointed heads and three rails, not wire or diagonal bracing.
   put(concrete,...P(c,.04),w,.12,.21,rot,false);
   if(pacifico){
    for(const y of [.22,1.03,1.72])put(mattaPale,...P(c,y),w,.055,.050,rot,false);
    const k=Math.ceil(w/.155);
    for(let j=1;j<k;j++){
     const t=a+j*w/k;put(mattaPale,...P(t,1.13),.043,2.00,.039,rot,false);
     spearTips.push({p:P(t,2.13),rot});
    }
    pacificoFencePanels++;
   }else{
    for(const y of [.26,1.94])put(pale,...P(c,y),w,.044,.052,rot,false);
    const k=Math.ceil(w/.145);
    for(let j=1;j<k;j++)put(pale,...P(a+j*w/k,1.075),.027,1.75,.034,rot,false);
    if(i%4===0)beam(P(a,.28),P(b,1.93),.028,pale);
   }
   panels++;
  }
 }
 // One post per junction. Reinforce the free ends at documented model
 // openings without obstructing the route or repeating coincident boxes.
 for(const {x,z,pacifico,reinforced,rot} of fence.posts){
  const m=pacifico?mattaPale:pale;
  if(reinforced){
   put(concrete,x,.065,z,.29,.16,.29,0,false);
   put(m,x,1.09,z,.12,2.14,.12,0,false);
   put(m,x,2.175,z,.15,.035,.15,0,false);
  }else if(pacifico)put(m,x,1.13,z,.095,2.18,.085,rot,false);
  else put(m,x,1.06,z,.075,2.04,.075,0,false);
 }
 // Small triangular steel tips, batched once rather than a mesh per bar.
 if(T&&scene&&spearTips.length){
  const shape=new T.Shape();shape.moveTo(-.0215,0);shape.lineTo(.0215,0);shape.lineTo(0,.115);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:.039,bevelEnabled:false});geo.translate(0,0,-.0195);
  const tips=new T.InstancedMesh(geo,mattaPale,spearTips.length),o=new T.Object3D();
  spearTips.forEach(({p,rot},i)=>{o.position.set(...p);o.rotation.y=rot;o.updateMatrix();tips.setMatrixAt(i,o.matrix);});
  tips.computeBoundingSphere();tips.castShadow=true;tips.receiveShadow=true;scene.add(tips);
 }
 // Paved frontage and narrow grass islands inside the fence, behind the
 // sidewalk. Keep the central lift approach and the two lateral stairs clear.
 const pavingJoint=mat(0x9c9991,.96),planterGreen=mat(0x677750,.99),planterEdge=mat(0xa6a397,.95);
 put(concrete,0,.015,-64.0,112,.16,7.95,0,false);
 for(let x=-53.5;x<55;x+=3.2)put(pavingJoint,x,.1,-64.0,.019,.008,7.85,0,false);
 for(const z of [-61.8,-65.4])put(pavingJoint,0,.1,z,111.9,.008,.018,0,false);
 for(const [x,z] of pacificoTrees){
  put(planterEdge,x,.115,z,3.7,.16,2.30,0,false);
  put(planterGreen,x,.199,z,3.43,.020,2.03,0,false);
 }
 // Slim street lights seen through the palisade; no extra runtime lights.
 for(const x of [-45,-25,5.8,35]){
  const z=-66.9;
  put(steel,x,2.9,z,.105,5.7,.11,0,false);
  beam([x,5.72,z],[x,5.96,z+.70],.072,steel);
  put(steel,x,5.96,z+.79,.30,.10,.38,0,false);
  put(corridorLamp,x,5.90,z+.79,.23,.025,.30,0,false);
 }
 // Model light steel gate leaves folded along the boundary rather than
 // blocking the pedestrian approaches in the virtual walkthrough.
 for(const [A,B] of exteriorGateBreaks){
  const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,rot=-Math.atan2(dz,dx);
  put(concrete,(A[0]+B[0])/2,-.035,(A[1]+B[1])/2,L,.07,2,rot,false);
  for(const [p,dir] of [[A,-1],[B,1]]){
   const P=(t,y)=>[p[0]+ux*t*dir-uz*.13,y,p[1]+uz*t*dir+ux*.13];
   for(const y of [.22,1.97])beam(P(0,y),P(L/2,y),.05,pale);
   beam(P(0,.24),P(L/2,1.94),.035,pale);
   put(pale,...P(L/2,1.09),.07,1.82,.07);
   for(let j=.14;j<L/2;j+=.14)beam(P(j,.23),P(j,1.95),.025,pale);
  }
 }
 const bays=exteriorServiceBays(passages),signs=[],furniture=serviceFixtureMaterials(mat,steel,corridorLamp);let pacificoServiceFurnishings=0;
 for(const {side,a,b,face,depth,kind} of bays){
  const u=(a+b)/2,w=b-a,base=side===-1?.07:.19,h=side===-1?2.10:2.55;
  const C=(x,y,v,W,H,D,m=concrete,shadow=true)=>S(side,x,y,v,W,H,D,m,shadow);
  // Recessed rooms modeled as separated wall and canopy surfaces, not painted
  // over the passages. Public-facing entries are seen behind structural piers.
  C(u,base-.08,face-depth/2,w,.16,depth+.24,concrete);
  C(u,base+h+.07,face-depth/2,w,.14,side===-1?depth+.20:depth,plaster);
  C(u,base+h/2,face-depth,w,h,.14,plaster);
  for(const x of [a+.08,b-.08])C(x,base+h/2,face-depth/2,.16,h,depth,orange);
  if(kind==='wc'){
   const dw=Math.min(1.02,w*.30),x=u+.35;
   for(const [l,r] of [[a,x-dw/2],[x+dw/2,b]])if(r-l>.02)C((l+r)/2,base+h/2,face,r-l,h,.13,orange);
   C(x,base+h/2,face-.10,dw,h,.11,door);
   for(const d of [-dw/2,dw/2])C(x+d,base+h/2,face+.02,.06,h,.09,fixture);
   C(x,base+1.02,face+.01,.16,.045,.09,steel,false);
   for(const yy of [base+.36,base+h-.34])C(x-dw/2+.07,yy,face-.018,.05,.10,.052,fixture,false);
   C(x+dw*.32,base+1.13,face-.027,.037,.078,.026,fixture,false);
   C(x,base+.045,face+.035,dw+.045,.045,.17,foot,false);
   signs.push({side,u:x,v:face+.095,y:base+1.48});
  }else{
   const gallery=Math.abs(side)===2;
   const opening=Math.max(1.3,w-(gallery?.28:.75)),top=base+h-(gallery?.45:.35),sill=base+(gallery?1.03:.95);
   C(u,(sill+base)/2,face,w,sill-base,.15,orange);
   C(u,(base+h+top)/2,face,w,base+h-top,.15,orange);
   for(const x of [a+(w-opening)/4,b-(w-opening)/4])C(x,(top+sill)/2,face,(w-opening)/2,top-sill,.15,orange);
   // Dark recessed rolling shutter and a projecting continuous orange counter.
   if(side===-1){
    C(u,top-.15,face-.14,opening,.30,.06,dark);
    for(let y=top-.27;y<top-.03;y+=.09)C(u,y,face-.103,opening-.04,.014,.018,counter,false);
   }else{
    C(u,(top+sill)/2,face-.14,opening,top-sill,.06,dark);
    if(!gallery)for(let y=sill+.055;y<top-.03;y+=.105)C(u,y,face-.103,opening-.04,.014,.018,counter,false);
   }
   if(gallery){
    for(let j=1;j<3;j++)C(u-opening/2+j*opening/3,(top+sill)/2,face-.065,.045,top-sill,.065,orange,false);
    for(let x=a+.45;x<b-.25;x+=.8)beam(world(side,x,base+h+.13,face-.22),world(side,x,base+h+.91,face-.83),.035,fixture);
   }
   C(u,sill+.025,face+.12,opening+.14,.095,.42,counter);
   C(u,sill-.09,face+.18,opening+.16,.13,.09,orange);
   C(u,top+.03,face+.07,opening+.18,.15,.20,gallery?orange:fixture);
   C(u,top+.025,face+.18,opening*.64,.035,.075,corridorLamp,false);
  }
  C(u,base+.065,face+.08,w-.04,.13,.03,dark,false);
  if(side===-1)pacificoServiceFurnishings+=furnishServiceRoom(C,{a,b,front:face,back:face-depth,base,height:h,kind},furniture);
 }
 // Floor expansion joints and clear approaches to the direct flights.
 for(const side of [1,2,-2]){
  const gallery=Math.abs(side)===2,limit=gallery?38.05:54.4;
  const near=gallery?75.5:57.4,far=side===2?91.65:gallery?81.3:64.5;
  S(side,0,.005,(near+far)/2,limit*2,.12,far-near,concrete,false);
  for(let u=-limit+2.8;u<limit;u+=3.45)S(side,u,.069,(near+far)/2,.014,.008,far-near-.04,joint,false);
  for(const p of passages[side]){
   const u=(p.l+p.h)/2,w=p.h-p.l,end=directAccessFlight(p).entry;
   // A low, flush threshold only; no raised landing or second stair.
   S(side,u,.059,end+.69,w+.12,.122,1.38,concrete,false);
  }
 }
 // Norte ticket-office module, inset roof and six outward-facing openings (municipal project).
 const white=mat(0xe6e5df,.95),roof=mat(0x777b79,.96),glass=mat(0x343c3d,.82);
 const ticket={u:18,v:92,width:16,depth:3.4,windows:6};
 const {u:tu,v:tv,width:tw,depth:td}=ticket;
 S(2,tu,1.25,tv,tw,2.50,td,white);
 S(2,tu,2.51,tv,tw-.22,.09,td-.22,roof,false);
 for(const v of [tv-td/2,tv+td/2])S(2,tu,2.62,v,tw,.27,.13,white);
 for(const u of [tu-tw/2,tu+tw/2])S(2,u,2.62,tv,.13,.27,td,white);
 for(let j=0;j<ticket.windows;j++){
  const u=tu-tw/2+(j+.5)*tw/ticket.windows;
  S(2,u,1.49,tv+td/2+.015,.37,.19,.03,glass,false);
  S(2,u,1.33,tv+td/2+.07,.50,.05,.17,roof,false);
  // Recessed six-window motif with pale frame and protective bars, no
  // invented lettering or change to the ticket building footprint.
  for(const s of [-1,1]){
   S(2,u+s*.195,1.49,tv+td/2+.040,.025,.23,.046,fixture,false);
   S(2,u,1.49+s*.105,tv+td/2+.040,.415,.024,.046,fixture,false);
  }
  for(const du of [-.105,0,.105])S(2,u+du,1.49,tv+td/2+.042,.016,.18,.023,fixture,false);
 }
 // The pale short gates have diagonal braces. Leaves are folded beside the
 // stair walls in the walkable model to preserve the straight route.
 let stairGates=0;
 for(const side of [-2,2])for(const p of passages[side]){
  const f=directAccessFlight(p),w=p.h-p.l;
  // White-grey stair cheek walls, rising toward the interior while leaving
  // the full clear passage untouched. Match the exposed concrete dividers.
  for(const u of [p.l-.12,p.h+.12])for(let i=0;i<8;i++){
   const v=70.45+i*.65,h=4.6-i*.34;
   S(side,u,.12+h/2,v,.23,h,.65,plaster);
  }
  for(const u of [p.l+.06,p.h-.06]){
   const hinge=f.entry+.035,end=hinge+w*.46;
   for(const y of [f.base+.08,f.base+1.12])beam(world(side,u,y,hinge),world(side,u,y,end),.05,pale);
   for(let v=hinge;v<=end+.001;v+=.16)beam(world(side,u,f.base+.08,v),world(side,u,f.base+1.12,v),.029,pale);
   beam(world(side,u,f.base+.08,hinge),world(side,u,f.base+1.12,end),.037,pale);
   S(side,u,f.base+.59,hinge,.075,1.18,.075,pale);
  }
  stairGates++;
 }
 // Simple restroom pictograms on the orange door; approximate distribution
 // and no invented business names or unverified interior bathroom plan.
 if(T&&scene){
  const cv=document.createElement('canvas');cv.width=128;cv.height=224;
  const c=cv.getContext('2d');c.fillStyle='#fff';c.beginPath();c.arc(64,32,14,0,Math.PI*2);c.fill();
  c.fillRect(44,56,40,83);c.fillRect(44,135,15,61);c.fillRect(69,135,15,61);c.fillRect(26,58,13,69);c.fillRect(89,58,13,69);
  c.font='bold 17px sans-serif';c.textAlign='center';c.fillText('BAÑOS',64,219);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.85,side:T.DoubleSide});
  for(const s of signs){const mesh=new T.Mesh(new T.PlaneGeometry(.42,.74),material);mesh.position.set(...world(s.side,s.u,s.y,s.v));mesh.rotation.y=s.side===-1?Math.PI:s.side===2?Math.PI/2:s.side===-2?-Math.PI/2:0;scene.add(mesh);}
 }
 const parking=addReferenceParking(T,scene,{put,mat});
 return {pacificoServiceFurnishings,parking,fencePanels:panels,fencePosts:fence.posts.length,pacificoFencePanels,pacificoSpearTips:spearTips.length,pacificoPlanters:pacificoTrees.length,serviceBays:bays.length,restroomFronts:signs.length,commercialFronts:bays.length-signs.length,northTicketWindows:ticket.windows,stairGates};
}
export const exteriorDetailViews={
 escalerasAndes:{name:'Andes · escalera directa a tribuna',p:[-9.36,1.73,62.1],t:[-9.36,2.5,53.7]},
 escalerasSur:{name:'Sur · escalera directa a galería',p:[-71.8,1.74,-9],t:[-63,4.1,-9]},
 escalerasNorte:{name:'Norte · escalera directa a galería',p:[71.8,1.74,9],t:[63,4.1,9]},
 exterioresMatta:{name:'Sur · rejas y explanada Matta',p:[-91.2,1.68,6],t:[-76,2.7,-9]},
 serviciosSur:{name:'Sur · baños y locales bajo la galería',p:[-74.2,1.68,-20],t:[-65.7,1.7,-3]},
 serviciosNorte:{name:'Norte · servicios de la galería',p:[84,2.6,0],t:[70.5,3.1,0]},
 boleteriaNorte:{name:'Norte · boletería y explanada',p:[103,4.3,5],t:[78,3.8,15]},
 muralPuebla:{name:'Sur–Andes · mural de Puebla',p:[-71.2,2.6,47.3],t:[-70.4,3.9,38.8]},
 serviciosAndes:{name:'Andes · locales bajo la tribuna',p:[-43,1.68,56.3],t:[-19,1.68,53.1]},
 rejasPacifico:{name:'Pacífico · explanada y cerramiento',p:[-23,1.68,-70.65],t:[-7,5.1,-60.8]}
};

