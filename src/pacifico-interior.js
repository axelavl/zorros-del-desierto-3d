// Pacífico interior based on the supplied 23.2 s video 100200.mp4.
// Preserve the numbered seat map; photo-derived dimensions are approximations.
import {seatAnchor} from './source-layout.js';

export function pacificoInteriorLayout(pacLayout){
 const backRow=16,rowV=39+backRow*.86,rowY=1+backRow*.49;
 const foyerY=rowY+.49,front=rowV+.43+.012;
 const sourceBack=39+22*.86,cv=sourceBack-1.45,glassV=cv-1.98,back=glassV-.09;
 const edge=51.45,guards=[];
 // Keep openings at the stair heads, based on the actual unoccupied aisle
 // intervals rather than putting a solid fence across every entry.
 const gaps=[...pacLayout.rows[16].map(q=>[q.l-.04,q.h+.04]),[-16.5,-14.8],[14.8,16.5]]
  .map(([l,h])=>[Math.max(-edge,l),Math.min(edge,h)]).filter(([l,h])=>h>l).sort((a,b)=>a[0]-b[0]);
 let cursor=-edge;
 for(const [l,h] of gaps){if(l>cursor+.06)guards.push([cursor,l]);cursor=Math.max(cursor,h);}
 if(cursor<edge-.06)guards.push([cursor,edge]);
 // A full-width intermediate landing at the base of VIP's first tier.
 // It sits just beneath the VIP bridge, above the lower glazed corridor.
 const vip={floor:1+12*.49,front:48.50,back:49.62,half:14.34};
 return {edge,front,back,foyerY,glassV,cv,gaps,guards,vip};
}

export function pacificoInteriorViews(plan,layout){
 // Explicitly anchor these presets to real seats instead of arbitrary
 // positions inside the VIP front fence. No change to the seating plan.
 const regular=seatAnchor('pacifico',3,9,155,plan);
 const vip=seatAnchor('vip',2,0,29,plan);
 if(!regular||!vip)throw Error('Pacífico/VIP camera seat missing from plan');
 const aisleZ=-(layout.front+layout.back)/2,eye=layout.foyerY+1.62;
 return {
  pacifico:{name:'Pacífico · Fernando Cornejo Jiménez',p:regular.eye,t:[0,1.6,4],seatId:regular.id},
  vip:{name:'VIP central · fila superior',p:vip.eye,t:[0,1.3,3],seatId:vip.id},
  palcos:{name:'Palcos · vista hacia la cancha',p:[0,eye,aisleZ],t:[0,2.5,4],fieldPan:true},
  pasarelaPalcos:{name:'Palcos · pasarela y ventanales',p:[5.4,eye,aisleZ],t:[-33,8.7,-51.7],fieldPan:true}
 };
}

// Narrow wire-mesh panels with rectangular gray frames as visible in the
// clip. Rendered with the existing instanced primitives / cutout mesh.
export function addPacificoInterior(T,layout,{S,beam,world,mat,concrete,steel,fenceMesh}){
 const side=-1,rail=mat(0xa4aaa8,.79,.24),joint=mat(0x97948d,.95),
  plate=mat(0xa85837,.87,.22),trim=mat(0x6e716d,.82,.22);
 const {edge,front,back,foyerY,guards,vip}=layout;
 const C=(u,y,v,w,h,d,m=concrete,shadow=true)=>S(side,u,y,v,w,h,d,m,shadow);
 const L=(a,b,w,m=rail)=>beam(world(side,...a),world(side,...b),w,m);
 let panels=0,landings=0;
 function barrier(a,b,v,y,height=1.04){
  const n=Math.ceil((b-a)/1.54);
  for(let j=0;j<n;j++){
   const l=a+(b-a)*j/n,h=a+(b-a)*(j+1)/n,u=(l+h)/2,w=h-l;
   if(w<=.065)continue;
   C(u,y+height*.52,v,w-.07,height-.21,.022,fenceMesh,false);
   C(l,y+height*.5,v,.055,height,.066,rail,false);
   for(const yy of [y+.11,y+height-.045])C(u,yy,v,w,.055,.067,rail,false);
   panels++;
  }
  C(b,y+height*.5,v,.055,height,.066,rail,false);
 }
 // One open, walkable exterior gallery immediately in front of the glass.
 C(0,foyerY-.13,(front+back)/2,edge*2,.26,back-front,concrete);
 for(let x=-edge+.85;x<edge;x+=3.5)C(x,foyerY+.004,(front+back)/2,.012,.008,back-front-.05,joint,false);
 for(const [a,b] of guards)barrier(a,b,front+.045,foyerY,1.04);
 for(const x of [-edge,edge]){
  L([x,foyerY+1.02,front],[x,foyerY+1.02,back],.055);
  for(let v=front;v<=back+.001;v+=.25)L([x,foyerY+.08,v],[x,foyerY+1.02,v],.027);
 }
 // The recording starts on a rust-orange metal landing with two shallow
 // treads next to the glazing. Reproduce threshold strips on the same deck;
 // they remain level in the main walkway and do not close it.
 if(T&&typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');
  ctx.fillStyle='#ae5936';ctx.fillRect(0,0,128,128);
  for(let x=0;x<128;x+=16)for(let y=0;y<128;y+=16){
   ctx.save();ctx.translate(x+6,y+6);ctx.rotate((x+y)%32===0?Math.PI/4:-Math.PI/4);
   ctx.fillStyle='#c4794c';ctx.fillRect(-4,-1.3,8,2.6);ctx.restore();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(3,2);plate.map=map;plate.bumpMap=map;plate.bumpScale=.008;
 }
 // Red metal threshold pads align with the main box bays without filling
 // the entire passage with steps or creating fictional door positions.
 for(const x of [-41.4,-20.7,0,20.7,41.4]){
  C(x,foyerY+.012,(front+back)/2,2.10,.024,back-front-.13,plate,false);
  for(const off of [-1.05,1.05])C(x+off,foyerY+.026,(front+back)/2,.035,.025,back-front-.10,trim,false);
  landings++;
 }
 // A short tread/landing alongside the glazing represents the metal access
 // visible in the opening seconds of the video. Place it at the inner edge,
 // leaving the main forward lane uninterrupted. Its precise bay is estimated.
 const thresholdX=4.40,thresholdDepth=.43,vThreshold=back-thresholdDepth/2-.045;
 const thresholdRise=.16;
 for(const [u,w,h] of [[thresholdX-.73,.36,thresholdRise],[thresholdX,.1+1,2*thresholdRise],[thresholdX+.73,.36,thresholdRise]]){
  C(u,foyerY+h/2,vThreshold,w,h,thresholdDepth,concrete);
  C(u,foyerY+h+.01,vThreshold,w-.012,.020,thresholdDepth-.018,plate,false);
  for(const x of [u-w/2+.025,u+w/2-.025])C(x,foyerY+h+.018,vThreshold,.035,.025,thresholdDepth-.025,trim,false);
 }
 // Exposed second circulation strip, below VIP's front railing. Continue
 // the adjacent central stair geometry at the two uncovered ends.
 C(0,vip.floor-.13,(vip.front+vip.back)/2,vip.half*2,.26,vip.back-vip.front,concrete);
 for(const side of [-1,1]){
  C(side*14.80,vip.floor-.13,(vip.front+vip.back)/2,.92,.26,vip.back-vip.front,concrete);
 }
 for(let x=-vip.half+1.5;x<vip.half;x+=3)C(x,vip.floor+.006,(vip.front+vip.back)/2,.014,.010,vip.back-vip.front-.04,joint,false);
 // Mesh is at the drop-facing edge only. Both ends connect to the lateral
 // central stairs, while the VIP first row maintains its original guard.
 barrier(-vip.half,vip.half,vip.front+.045,vip.floor,1.03);
 return {panels,landings,thresholdRise,openings:layout.gaps.length,walkwayWidth:back-front,intermediateWidth:vip.back-vip.front,foyerY};
}
