// Architectural reconstruction based on the public project animation at 22–28 s,
// the supplied aerial footage and the built Sur frontage. The full boundary
// and service assignments are illustrative where photographs do not show them.
import {arcadeSupports} from './rear-arcade.js';
import {galleryAccessFlight} from './open-passages.js';
import {rearSupports} from './matta-frontage.js';
export const exteriorBoundary=[
 [[-85.8,-38.1],[-85.8,-56]], [[-85.8,-56],[-73.5,-68]],
 [[-73.5,-68],[-65,-68]], [[-59,-68],[62,-68]],
 [[62,-68],[73,-60]], [[73,-60],[84,-44]], [[84,-44],[84,-5]], [[84,1],[84,66]],
 [[84,66],[67,70]], [[67,70],[45,70]], [[39,70],[-58,70]], [[-58,70],[-85.8,73]]
];
// Open gate leaves are stylized at the broad exterior approaches; the exact
// width and disposition of gates outside Matta are not visible in the sources.
export const exteriorGateBreaks=[[[-65,-68],[-59,-68]],[[84,-5],[84,1]],[[45,70],[39,70]]];
const serviceSpecs={
 '-2':{face:65.74,depth:2.1,limit:38.05},
 '2':{face:72.48,depth:2.05,limit:38.05},
 '1':{face:53.16,depth:2.15,limit:54.40},
 '-1':{face:53.10,depth:1.7,limit:54.40}
};
export function exteriorServiceBays(passages){
 const result=[];
 for(const side of [-2,2,1,-1]){
  const {face,depth,limit}=serviceSpecs[side];
  const supports=(side===-2?rearSupports(passages[side]):arcadeSupports(side,passages[side])).filter(u=>Math.abs(u)<limit);
  const ranges=[-limit,...supports,limit].sort((a,b)=>a-b);
  let index=0;
  for(let i=1;i<ranges.length;i++){
   const a=ranges[i-1]+.48,b=ranges[i]-.48;
   if(b-a<2.35||passages[side].some(p=>b>p.l-.45&&a<p.h+.45))continue;
   if(side===-1&&a<15&&b>-15)continue; // Existing central VIP service rooms.
   // Leave intermittent bays completely open.
   if(side!==-2&&index++%4===3)continue;
   const kind=(result.filter(q=>q.side===side).length%3===1)?'wc':'counter';
   result.push({side,a,b,face,depth,kind});
  }
 }
 return result;
}
export function addExteriorDetails(T,scene,passages,{S,put,beam,world,mat,concrete,steel,corridorLamp}){
 const pale=mat(0xd4d7d3,.78,.20),foot=mat(0xaaa89f,.92),joint=mat(0x8e8d86,.96);
 const orange=mat(0xc66c42,.83),door=mat(0xbc6036,.82),dark=mat(0x4b4d4b,.88),counter=mat(0x7d7e79,.77,.2),plaster=mat(0xc4c3bb,.95),fixture=mat(0x858983,.73,.15);
 let panels=0;
 // Pale welded vertical bars, framed in independent bays on a low concrete curb.
 // Existing Matta ticket offices and gates remain untouched.
 for(const [A,B] of exteriorBoundary){
  const length=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/length,dz=(B[1]-A[1])/length,rot=-Math.atan2(dz,dx);
  const P=(t,y)=>[A[0]+dx*t,y,A[1]+dz*t];
  const n=Math.ceil(length/2.7),w=length/n;
  for(let i=0;i<n;i++){
   const a=i*w,b=(i+1)*w,c=(a+b)/2;
   // low curb, upright bars and two rails; repeated thin boxes remain instanced.
   put(concrete,...P(c,.04),w,.12,.21,rot,false);
   for(const y of [.26,1.94])put(pale,...P(c,y),w,.044,.052,rot,false);
   for(const t of [a,b])put(pale,...P(t,1.06),.075,2.04,.075,0,false);
   const k=Math.ceil(w/.145);
   for(let j=1;j<k;j++)put(pale,...P(a+j*w/k,1.075),.027,1.75,.034,rot,false);
   if(i%4===0)beam(P(a,.28),P(b,1.93),.028,pale);
   panels++;
  }
 }
 // Model light steel gate leaves folded along the boundary rather than
 // blocking the pedestrian approaches in the virtual walkthrough.
 for(const [A,B] of exteriorGateBreaks){
  const dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,rot=-Math.atan2(dz,dx);
  put(concrete,(A[0]+B[0])/2,-.035,(A[1]+B[1])/2,L,.07,2,rot,false);
  for(const [p,dir] of [[A,-1],[B,1]]){
   const P=(t,y)=>[p[0]+ux*t*dir-uz*.13,y,p[1]+uz*t*dir+ux*.13];
   put(pale,...P(0,1.08),.11,2.16,.11);
   for(const y of [.22,1.97])beam(P(0,y),P(L/2,y),.05,pale);
   beam(P(0,.24),P(L/2,1.94),.035,pale);
   put(pale,...P(L/2,1.09),.07,1.82,.07);
   for(let j=.14;j<L/2;j+=.14)beam(P(j,.23),P(j,1.95),.025,pale);
  }
 }
 const bays=exteriorServiceBays(passages),signs=[];
 for(const {side,a,b,face,depth,kind} of bays){
  const u=(a+b)/2,w=b-a,base=.19,h=side===-1?2.0:2.55;
  const C=(x,y,v,W,H,D,m=concrete,shadow=true)=>S(side,x,y,v,W,H,D,m,shadow);
  // Recessed rooms modeled as separated wall and canopy surfaces, not painted
  // over the passages. Public-facing entries are seen behind structural piers.
  C(u,base-.08,face-depth/2,w,.16,depth+.24,concrete);
  C(u,base+h+.07,face-depth/2,w,.14,depth,plaster);
  C(u,base+h/2,face-depth,w,h,.14,plaster);
  for(const x of [a+.08,b-.08])C(x,base+h/2,face-depth/2,.16,h,depth,orange);
  if(kind==='wc'){
   const dw=Math.min(1.02,w*.30),x=u+.35;
   for(const [l,r] of [[a,x-dw/2],[x+dw/2,b]])if(r-l>.02)C((l+r)/2,base+h/2,face,r-l,h,.13,orange);
   C(x,base+h/2,face-.10,dw,h,.11,door);
   for(const d of [-dw/2,dw/2])C(x+d,base+h/2,face+.02,.06,h,.09,fixture);
   C(x,base+1.02,face+.01,.16,.045,.09,steel,false);
   signs.push({side,u:x,v:face+.095,y:base+1.48});
  }else{
   const opening=Math.max(1.3,w-.75),top=base+h-.35,sill=base+.95;
   C(u,(sill+base)/2,face,w,sill-base,.15,orange);
   C(u,(base+h+top)/2,face,w,base+h-top,.15,orange);
   for(const x of [a+(w-opening)/4,b-(w-opening)/4])C(x,(top+sill)/2,face,(w-opening)/2,top-sill,.15,orange);
   // Dark recessed rolling shutter and a projecting continuous orange counter.
   C(u,(top+sill)/2,face-.14,opening,top-sill,.06,dark);
   for(let y=sill+.055;y<top-.03;y+=.105)C(u,y,face-.103,opening-.04,.014,.018,counter,false);
   C(u,sill+.025,face+.12,opening+.14,.095,.42,counter);
   C(u,sill-.09,face+.18,opening+.16,.13,.09,orange);
   C(u,top+.03,face+.07,opening+.18,.15,.20,fixture);
   C(u,top+.025,face+.18,opening*.64,.035,.075,corridorLamp,false);
  }
  C(u,base+.065,face+.08,w-.04,.13,.03,dark,false);
 }
 // Floor expansion joints and fixtures in the rear arcades, retaining clear
 // circulation space. Sur and Norte repeated stair bays keep the original access
 // layout; add concrete landing nosings to distinguish their approaches.
 for(const side of [1,2,-2]){
  const gallery=Math.abs(side)===2,limit=gallery?38.05:54.4;
  const near=gallery?75.5:57.4,far=gallery?81.3:64.5;
  S(side,0,.005,(near+far)/2,limit*2,.12,far-near,concrete,false);
  for(let u=-limit+2.8;u<limit;u+=3.45)S(side,u,.069,(near+far)/2,.014,.008,far-near-.04,joint,false);
  for(const p of passages[side]){
   const u=(p.l+p.h)/2,w=p.h-p.l;
   const back=p.front+p.rows*.86-.43,n=Math.ceil((p.floor-.21)/.17),end=gallery?galleryAccessFlight(p).outer:back+1.85+n*.29;
   if(gallery){
    S(side,u,.059,end+.69,w+.12,.122,1.38,concrete,false);
    continue;
   }
   S(side,u,.095,end+.53,w+.12,.21,1.06,concrete);
   for(const x of [p.l-.09,p.h+.09])S(side,x,.28,end+.37,.14,.35,.76,concrete);
  }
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
 return {fencePanels:panels,serviceBays:bays.length,restroomFronts:signs.length,commercialFronts:bays.length-signs.length};
}
export const exteriorDetailViews={
 escalerasSur:{name:'Sur · escalera directa a galería',p:[-81.5,1.65,-9],t:[-70,2.7,-9]},
 escalerasNorte:{name:'Norte · escalera directa a galería',p:[81.7,1.65,9],t:[70,2.7,9]},
 exterioresMatta:{name:'Sur · rejas y explanada Matta',p:[-91.2,1.68,6],t:[-76,2.7,-9]},
 serviciosSur:{name:'Sur · baños y locales bajo la galería',p:[-74.2,1.68,-20],t:[-65.7,1.7,-3]},
 serviciosNorte:{name:'Norte · servicios de la galería',p:[80.9,1.68,-24],t:[72.4,1.7,-4]},
 serviciosAndes:{name:'Andes · locales bajo la tribuna',p:[-43,1.68,56.3],t:[-19,1.68,53.1]},
 rejasPacifico:{name:'Pacífico · explanada y cerramiento',p:[-23,1.68,-70.2],t:[-5,3.0,-61.0]}
};
