// Rear of Pacífico: photograph 99869 and the original architectural views
// 99871/99872/99873. Dimensions are interpreted within the existing model,
// not surveyed. All four existing passage axes and numbered seats are retained.
export function pacificoRearLayout(passages){
 const floor=passages[0].floor,base=.21,inner=53.68,outer=59.55,lo=-54.82,hi=54.82;
 const stairs=passages.map(({l,h})=>({l,h,u:(l+h)/2,w:h-l}));
 const spans=stairs.map(({l,h})=>[l-.13,h+.13]);
 const solid=[];let a=lo;
 for(const [l,h] of spans.sort((a,b)=>a[0]-b[0])){if(l>a)solid.push([a,l]);a=h;}
 if(a<hi)solid.push([a,hi]);
 const piers=Array.from({length:22},(_,i)=>lo+.7+i*(hi-lo-1.4)/21)
  .filter(u=>!stairs.some(p=>u>p.l-.55&&u<p.h+.55));
 const n=Math.ceil((floor-base)/.16),run=.31,rise=(floor-base)/n;
 return {floor,base,inner,outer,lo,hi,stairs,solid,piers,n,run,rise};
}

export function addPacificoRear(T,scene,passages,{S,beam,world,mat,concrete,steel,rust,windscreen,fenceMesh,corridorLamp}){
 const q=pacificoRearLayout(passages),{floor,base,inner,outer,lo,hi,stairs,solid,piers,n,run,rise}=q;
 const width=hi-lo,mid=(inner+outer)/2,side=-1;
 const C=(u,y,v,w,h,d,m=concrete,shadow=true)=>S(side,u,y,v,w,h,d,m,shadow);
 const L=(a,b,w,m=steel)=>beam(world(side,...a),world(side,...b),w,m);
 const seam=mat(0x99968e,.96),orangeWall=mat(0xc4764c,.68,.07),
  door=mat(0xb9633a,.62,.12),trim=mat(0x6a6057,.78),pipe=mat(0xa4a8a7,.65,.21),
  shade=mat(0x67493d,.85,.19);
 // One continuous raised concourse, joined to every existing portal floor.
 C(0,floor-.17,mid,width,.34,outer-inner);
 for(let u=lo+.8;u<hi;u+=3.5) C(u,floor+.004,mid,.014,.008,outer-inner-.18,seam,false);
 C(0,floor+.004,57.12,width-.1,.008,.016,seam,false);
 // Pair of concrete piers at each frame, wide clear aisle between the rows.
 // The outer pier line is also the mesh/enclosure line: never block a portal.
 for(const u of piers){
  C(u,(floor-.34)/2,outer-.25,.58,floor-.34,.58);
  C(u,(floor-.34)/2,inner+.28,.54,floor-.34,.55);
  C(u,(floor+9.54)/2,outer-.25,.54,9.54-floor,.62);
  const iv=Math.abs(u)<11?55.58:inner+.24;
  C(u,(floor+5.75)/2,iv,.48,5.75-floor,.52);
  // Inclined precast raker bears on the outer frame and meets the existing stand.
  L([u,5.78,iv],[u,6.83,outer-.25],.47,concrete);
  L([u,6.83,outer-.25],[u,9.54,57.75],.42,concrete);
  C(u,6.78,outer-.24,.80,.30,.83);
  C(u,9.39,57.73,.76,.30,.67);
  // Gray services follow the underside, with brackets fixed to the concrete.
  C(u,6.02,58.52,.10,.14,.27,pipe,false);
  L([u,5.91,58.52],[u,6.38,58.52],.045,pipe);
 }
 // Stepped exposed soffit: shallow transverse ribs and continuous longitudinal
 // edges; read as the underside of a grandstand, not a suspended false ceiling.
 for(let i=0;i<7;i++){
  const v=54.0+i*.67,y=5.83+i*.15;
  C(0,y,v,width,.20,.67);
  C(0,y-.18,v+.29,width,.17,.16);
 }
 C(0,6.78,58.72,width,.28,2.10);
 C(0,6.58,outer-.25,width,.35,.48);
 C(0,6.02,58.52,width,.095,.095,pipe,false);
 C(0,5.87,58.78,width,.068,.068,pipe,false);
 // The inner orange service enclosure is segmented at passage mouths.
 // The center shifts behind the existing lower VIP rooms.
 const panels=[];
 for(const [l,h] of solid){
  const cuts=[l,...[-11,11].filter(x=>x>l&&x<h),h];
  for(let i=1;i<cuts.length;i++){
   const a=cuts[i-1],b=cuts[i],v=Math.abs((a+b)/2)<11?55.63:54.07;
   for(let x=a;x<b-.001;x+=2.1){
    const r=Math.min(x+2.1,b),w=r-x,u=(x+r)/2;
    C(u,floor+1.33,v,w-.022,2.66,.16,orangeWall);
    if(w>1.30&&panels.length%3===1){
     C(u,floor+1.08,v+.096,.92,2.12,.045,door);
     for(const dx of [-.49,.49])C(u+dx,floor+1.10,v+.124,.036,2.2,.05,trim,false);
     C(u,floor+2.19,v+.124,1.02,.045,.05,trim,false);
     C(u-.31,floor+1.04,v+.16,.13,.037,.06,steel,false);
    }
    C(u,floor+.06,v+.09,w-.02,.12,.035,trim,false);
    panels.push({u,v});
   }
  }
 }
 // Concrete portal jambs frame the existing clear openings without narrowing them.
 for(const p of stairs){
  for(const x of [p.l-.11,p.h+.11])C(x,floor+1.35,54.10,.20,2.7,.42);
  C(p.u,floor+2.86,54.10,p.w+.42,.32,.46);
 }
 // Transparent gray mesh panels, with a low concrete plinth and handrail, open
 // only at the same four passage axes and at the ends of the longitudinal aisle.
 let meshPanels=0;
 for(const [a,b] of solid){
  C((a+b)/2,floor+.15,outer-.06,b-a,.30,.24);
  for(let l=a;l<b-.001;l+=1.72){
   const r=Math.min(l+1.72,b),w=r-l,u=(l+r)/2;
   C(u,floor+1.51,outer-.06,w-.056,2.40,.024,fenceMesh,false);
   C(l,floor+1.51,outer-.06,.055,2.42,.065,steel,false);
   for(const y of [floor+.31,floor+1.09,floor+2.72])C(u,y,outer-.06,w,.052,.074,steel,false);
   meshPanels++;
  }
  C(b,floor+1.51,outer-.06,.055,2.42,.065,steel,false);
 }
 // Re-use the exact portal axes for the four short exterior approaches.
 // Stair treads use the main concrete material so the walking index recognises them.
 function flight(coord,box,rail,width){
  for(let j=0;j<n;j++){
   const y=floor-(j+1)*rise,d=(j+.5)*run;
   if(y>base+.001)box(d,(y+base)/2,width,y-base,run,concrete);
   else box(d,y-.05,width,.10,run,concrete);
   box(d+run*.39,y+.007,width-.03,.014,.045,seam);
  }
  for(const e of [-1,1]){
   const x=e*(width/2-.07);
   for(const k of [.25,1.04])rail(coord(x,floor+k,0),coord(x,base+k,n*run),.053);
   for(let j=0;j<=n;j++)rail(coord(x,floor-j*rise+.07,j*run),coord(x,floor-j*rise+1.04,j*run),j%2===0?.046:.022);
  }
 }
 for(const p of stairs){
  flight((x,y,d)=>[p.u+x,y,outer+d],
   (d,y,w,h,depth,m)=>C(p.u,y,outer+d,w,h,depth,m),
   (a,b,r)=>L(a,b,r),p.w);
 }
 // Longitudinal end stairs beneath the roof overhang, with heavy concrete
 // side cheeks and grey handrails as in the original end-on architectural view.
 const endV=57.25,endW=4.05;
 for(const dir of [-1,1]){
  const end=dir<0?lo:hi;
  flight((x,y,d)=>[end+dir*d,y,endV+x],
   (d,y,w,h,depth,m)=>C(end+dir*d,y,endV,depth,h,w,m),
   (a,b,r)=>L(a,b,r),endW);
  for(const e of [-1,1]){
   const v=endV+e*(endW/2+.15);
   for(let j=0;j<n;j++){
    const y=floor-(j+1)*rise;
    C(end+dir*(j+.5)*run,(base+y+.53)/2,v,run,y+.53-base,.30);
   }
   L([end,floor+.58,v],[end+dir*n*run,base+.58,v],.30,concrete);
   L([end,floor+1.04,v],[end+dir*n*run,base+1.04,v],.055,steel);
  }
 }
 // Keep the high-level technical openings permeable: copper perforated fascia
 // follows the roof edge rather than a dark opaque rear wall.
 const roofV=61.02,skinTop=17.02,skinBottom=14.98;
 for(let a=-56;a<56;a+=5.1){
  const b=Math.min(a+5.1,56),u=(a+b)/2;
  C(u,(skinTop+skinBottom)/2,roofV-.07,b-a-.035,skinTop-skinBottom,.075,windscreen,false);
  L([a,skinBottom,roofV-.04],[a,skinTop,roofV-.04],.095,rust);
  L([a,skinBottom,roofV-.04],[b,skinTop,roofV-.04],.065,rust);
  C(u,16.64,roofV-.32,b-a-.06,.13,.34,shade,false);
 }
 for(const y of [skinBottom,skinTop])C(0,y,roofV-.04,112,.10,.12,rust,false);
 // Small longitudinal fluorescent-style fixtures; no added expensive lights.
 for(let u=lo+2;u<hi;u+=4.5){
  C(u,6.57,57.86,.83,.14,.19,steel,false);
  C(u,6.456,57.86,.73,.035,.115,corridorLamp,false);
 }
 // Sign visible in supplied real photo; not used to infer the numbered seat map.
 if(T&&scene){
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;
  const ctx=cv.getContext('2d');ctx.fillStyle='#e4e2db';ctx.fillRect(0,0,512,256);
  ctx.fillStyle='#353532';ctx.textAlign='center';ctx.font='bold 52px sans-serif';ctx.fillText('PACÍFICO',256,86);
  ctx.font='bold 37px sans-serif';ctx.fillText('N° 112 a N° 166',256,146);
  ctx.fillStyle='#a65942';ctx.fillRect(0,179,512,77);ctx.fillStyle='#fff';ctx.font='bold 35px sans-serif';ctx.fillText('BIENVENIDOS',256,228);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(1.25,.625),new T.MeshStandardMaterial({map:tex,roughness:.87,side:T.DoubleSide}));
  sign.position.set(-11.9,floor+2.20,-54.17);sign.rotation.y=Math.PI;scene.add(sign);
 }
 return {piers:piers.length,meshPanels,servicePanels:panels.length,portalFlights:stairs.length,endFlights:2,steps:n,clearWidth:outer-55.85,headroom:3.42,floor};
}

export const pacificoRearViews={
 posteriorPacifico:{name:'Pacífico · fachada posterior',p:[-45,11,-74.5],t:[-21,8.2,-57.5],fitWidth:72,fitHeight:20},
 pasilloPacifico:{name:'Pacífico · corredor posterior',p:[-42,3.93,-56.85],t:[-21,4.28,-56.35]},
 escaleraPosteriorPacifico:{name:'Pacífico · escalinata bajo cubierta',p:[-60.9,1.83,-57.1],t:[-48,4.0,-56.95]}
};
