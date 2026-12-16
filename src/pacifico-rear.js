// Rear of Pacífico: photograph 99869 and the original architectural views
// 99871/99872/99873. Dimensions are interpreted within the existing model,
// not surveyed. All four existing passage axes and numbered seats are retained.
export function pacificoRearLayout(passages){
 const floor=passages[0].floor,base=-.02,inner=53.68,outer=59.55,lo=-54.82,hi=54.82;
 const portals=passages.map(({l,h})=>({l,h,u:(l+h)/2,w:h-l}));
 const spans=portals.map(({l,h})=>[l-.13,h+.13]);
 const solid=[];let a=lo;
 for(const [l,h] of spans.sort((a,b)=>a[0]-b[0])){if(l>a)solid.push([a,l]);a=h;}
 if(a<hi)solid.push([a,hi]);
 const piers=Array.from({length:22},(_,i)=>lo+.7+i*(hi-lo-1.4)/21)
  .filter(u=>!portals.some(p=>u>p.l-.55&&u<p.h+.55));
 const liftHalf=2.17;
 const n=Math.ceil((floor-base)/.16),run=.31,rise=(floor-base)/n;
 return {floor,base,inner,outer,lo,hi,portals,solid,piers,liftHalf,n,run,rise};
}

export function addPacificoRear(T,scene,passages,{S,beam,world,mat,concrete,steel,rust,windscreen,fenceMesh,corridorLamp}){
 const q=pacificoRearLayout(passages),{floor,base,inner,outer,lo,hi,portals,solid,piers,liftHalf,n,run,rise}=q;
 const width=hi-lo,mid=(inner+outer)/2,side=-1;
 const C=(u,y,v,w,h,d,m=concrete,shadow=true)=>S(side,u,y,v,w,h,d,m,shadow);
 const L=(a,b,w,m=steel)=>beam(world(side,...a),world(side,...b),w,m);
 const seam=mat(0x99968e,.96),orangeWall=mat(0xc4764c,.68,.07),
  door=mat(0xb9633a,.62,.12),trim=mat(0x6a6057,.78),pipe=mat(0xa4a8a7,.65,.21),
  shade=mat(0x67493d,.85,.19);
 // One continuous raised concourse, joined to every existing portal floor.
 C(0,floor-.11,mid,width,.22,outer-inner);
 for(let u=lo+.8;u<hi;u+=3.5) C(u,floor+.004,mid,.014,.008,outer-inner-.18,seam,false);
 C(0,floor+.004,57.12,width-.1,.008,.016,seam,false);
 // Cover the lower passage floors without filling the bays underneath.
 // Narrow longitudinal joints and paired recessed fixtures follow the slab.
 for(let x=lo+2.5;x<hi;x+=5.15){
  C(x,base+.004,56.60,.022,.008,5.72,seam,false);
  C(x,floor-.246,56.66,1.04,.052,.19,steel,false);
  C(x,floor-.28,56.66,.90,.016,.13,corridorLamp,false);
 }
 // Pair of concrete piers at each frame, wide clear aisle between the rows.
 // The outer pier line is also the mesh/enclosure line: never block a portal.
 for(const u of piers){
  C(u,(floor-.22+base)/2,outer-.25,.58,floor-.22-base,.58);
  C(u,(floor-.22+base)/2,inner+.28,.54,floor-.22-base,.55);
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
  const bays=v<55.75?[[lo,-10.31],[10.31,hi]]:[[lo,hi]];
  for(const [a,b] of bays){
   C((a+b)/2,y,v,b-a,.20,.67);
   C((a+b)/2,y-.18,v+.29,b-a,.17,.16);
  }
 }
 C(0,6.78,58.72,width,.28,2.10);
 C(0,6.58,outer-.25,width,.35,.48);
 C(0,6.02,58.52,width,.095,.095,pipe,false);
 C(0,5.87,58.78,width,.068,.068,pipe,false);
 // The inner orange service enclosure is segmented at passage mouths.
 // The center shifts behind the existing lower VIP rooms.
 const panels=[],restroomMarks=[];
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
     if(panels.length%9===1)restroomMarks.push({u,v:v+.127});

    }
    C(u,floor+.06,v+.09,w-.02,.12,.035,trim,false);
    panels.push({u,v});
   }
  }
 }
 // Short returns follow the offset around the existing VIP rooms.
 for(const x of [-11,11])C(x,floor+1.33,54.85,.15,2.66,1.56,orangeWall);
 // Concrete portal jambs frame the existing clear openings without narrowing them.
 for(const p of portals){
  for(const x of [p.l-.11,p.h+.11])C(x,floor+1.35,54.10,.20,2.7,.42);
  C(p.u,floor+2.86,54.10,p.w+.42,.32,.46);
 }
 // Transparent gray mesh panels, with a low concrete plinth and handrail, open
 // at the lift thresholds and the two ends. The four tunnel mouths are on the opposite wall.
 let meshPanels=0;
 for(const [a,b] of [[lo,-liftHalf],[liftHalf,hi]]){
  C((a+b)/2,floor+.15,outer-.06,b-a,.30,.24);
  const panelCount=Math.ceil((b-a)/1.72);
  for(let i=0;i<panelCount;i++){
   const w=(b-a)/panelCount,l=a+i*w,u=l+w/2;
   C(u,floor+1.51,outer-.06,w-.056,2.40,.024,fenceMesh,false);
   C(l,floor+1.51,outer-.06,.055,2.42,.065,steel,false);
   for(const y of [floor+.31,floor+1.09,floor+2.72])C(u,y,outer-.06,w,.052,.074,steel,false);
   meshPanels++;
  }
  C(b,floor+1.51,outer-.06,.055,2.42,.065,steel,false);
 }
 // Model of the central lift bank. The doors face the forecourt at ground
 // level and the concourse upstairs. The paired layout is an estimate.
 const face=outer+2.58,top=17.35;
 const aluminium=mat(0xa2a6a5,.40,.42),reveal=mat(0x394243,.75,.23);
 C(0,(top+base)/2,(outer+face)/2,liftHalf*2,top-base,face-outer,concrete);
 C(0,top+.08,(outer+face)/2,liftHalf*2+.22,.16,face-outer+.22,rust);
 for(const dir of [-1,1]){
  const v=dir>0?face:outer,level=dir>0?base:floor;
  for(const x of [-1.02,1.02]){
   C(x,level+1.035,v+dir*.027,1.53,2.07,.054,reveal,false);
   for(const dx of [-.325,.325])C(x+dx,level+.98,v+dir*.06,.63,1.96,.035,aluminium,false);
   for(const dx of [-.74,.74])C(x+dx,level+1.025,v+dir*.098,.078,2.05,.10,steel);
   C(x,level+2.04,v+dir*.09,1.55,.105,.10,steel);
   C(x,level+2.22,v+dir*.055,.34,.145,.09,reveal,false);
   C(x,level+2.22,v+dir*.105,.10,.033,.02,corridorLamp,false);
   C(x,level+.008,v+dir*.11,1.41,.016,.21,steel,false);
  }
  C(0,level+1.08,v+dir*.047,.17,.43,.08,reveal,false);
  for(const h of [1.02,1.15])C(0,level+h,v+dir*.095,.055,.055,.02,corridorLamp,false);
 }
 // Dark vertical inset and slab edges in the projecting central volume.
 C(0,9.74,face+.025,2.82,13.62,.05,reveal);
 for(const x of [-1.43,0,1.43])C(x,9.74,face+.09,.09,13.72,.13,steel);
 for(const y of [2.93,6.77,9.55,12.83,16.55])C(0,y,face+.08,2.94,.14,.14,steel);
 for(const x of [-2.07,2.07])C(x,12.92,face+.09,.19,8.84,.22,rust);
 C(0,2.55,face+.56,4.62,.18,1.27,concrete);
 C(0,2.448,face+.78,2.8,.022,.15,corridorLamp,false);
 C(0,base-.067,face+2.04,8.6,.15,4.08,concrete);
 for(const x of [-3,-1.5,0,1.5,3])C(x,base+.012,face+2.04,.015,.007,4.08,seam,false);
 // Only the two end runs connect the public concourse to the forecourt.
 // Longitudinal end stairs beneath the roof overhang, with heavy concrete
 // side cheeks and grey handrails as in the original end-on architectural view.
 const endV=57.25,endW=4.05;
 for(const dir of [-1,1]){
  const end=dir<0?lo:hi;
  for(let j=0;j<n;j++){
   const y=floor-(j+1)*rise,x=end+dir*(j+.5)*run;
   C(x,(y+base-.10)/2,endV,run,y-base+.10,endW);
   C(x+dir*run*.39,y+.006,endV,.045,.012,endW-.02,seam,false);
  }
  for(const e of [-1,1]){
   const v=endV+e*(endW/2+.15);
   for(let j=0;j<n;j++){
    const y=floor-(j+1)*rise;
    C(end+dir*(j+.5)*run,(base+y+.53)/2,v,run,y+.53-base,.30);
   }
   L([end,floor+.58,v],[end+dir*n*run,base+.58,v],.30,concrete);
   for(let j=0;j<=n;j+=3){
    const x=end+dir*j*run,y=floor-j*rise;
    L([x,y+.56,v],[x,y+1.04,v],.05);
   }
   L([end,floor+1.04,v],[end+dir*n*run,base+1.04,v],.055,steel);
  }
 }
 // Guard the short returns between the stair cheeks and the corridor edges.
 for(const end of [lo,hi])for(const [a,b] of [[inner,endV-endW/2],[endV+endW/2,outer]]){
  C(end,floor+.54,(a+b)/2,.035,1.05,b-a,fenceMesh,false);
  C(end,floor+1.09,(a+b)/2,.065,.065,b-a,steel,false);
  for(const z of [a,b])C(end,floor+.55,z,.065,1.1,.065,steel,false);
 }
 // Keep the high-level technical openings permeable: copper perforated fascia
 // follows the roof edge rather than a dark opaque rear wall.
 const roofV=61.02,skinTop=17.02,skinBottom=8.91;
 for(const [left,right] of [[-56,-liftHalf],[liftHalf,56]])for(let a=left;a<right;a+=5.1){
  const b=Math.min(a+5.1,right),u=(a+b)/2;
  const dh=(skinTop-skinBottom)/3;
  for(let j=0;j<3;j++)C(u,skinBottom+dh*(j+.5),roofV-.07,b-a-.035,dh-.025,.075,windscreen,false);
  L([a,skinBottom,roofV-.04],[a,9.48,59.3],.14,rust);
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
  // The actual corridor photo shows large white restroom pictograms on orange doors.
  const wc=document.createElement('canvas');wc.width=128;wc.height=224;
  const w=wc.getContext('2d');w.fillStyle='#fff';w.beginPath();w.arc(64,30,13,0,Math.PI*2);w.fill();
  w.fillRect(46,52,36,74);w.fillRect(46,120,14,68);w.fillRect(68,120,14,68);
  w.fillRect(27,53,13,65);w.fillRect(88,53,13,65);w.font='bold 17px sans-serif';w.textAlign='center';w.fillText('BAÑOS',64,211);
  const wt=new T.CanvasTexture(wc);wt.colorSpace=T.SRGBColorSpace;
  const wm=new T.MeshStandardMaterial({map:wt,transparent:true,depthWrite:false,roughness:.85,side:T.DoubleSide});
  for(const {u,v} of restroomMarks){const o=new T.Mesh(new T.PlaneGeometry(.44,.77),wm);o.position.set(u,floor+1.44,-v);o.rotation.y=Math.PI;scene.add(o);}
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;
  const ctx=cv.getContext('2d');ctx.fillStyle='#e4e2db';ctx.fillRect(0,0,512,256);
  ctx.fillStyle='#353532';ctx.textAlign='center';ctx.font='bold 52px sans-serif';ctx.fillText('PACÍFICO',256,86);
  ctx.font='bold 37px sans-serif';ctx.fillText('N° 112 a N° 166',256,146);
  ctx.fillStyle='#a65942';ctx.fillRect(0,179,512,77);ctx.fillStyle='#fff';ctx.font='bold 35px sans-serif';ctx.fillText('BIENVENIDOS',256,228);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(1.25,.625),new T.MeshStandardMaterial({map:tex,roughness:.87,side:T.DoubleSide}));
  sign.position.set(-11.9,floor+2.20,-54.17);sign.rotation.y=Math.PI;scene.add(sign);
 }
 return {piers:piers.length,meshPanels,servicePanels:panels.length,portalFlights:0,passageCount:portals.length,lifts:2,endFlights:2,steps:n,clearWidth:outer-55.85,headroom:3.42,floor};
}

export const pacificoRearViews={
 posteriorPacifico:{name:'Pacífico · fachada posterior',p:[-32,7.6,-95],t:[0,7.7,-59],fitWidth:90,fitHeight:15},
 pasilloPacifico:{name:'Pacífico · corredor posterior',p:[-42,3.93,-56.85],t:[-21,4.28,-56.35]},
 ascensoresPacifico:{name:'Pacífico · ascensores centrales',p:[-2.6,1.60,-67.4],t:[0,1.55,-62.1]},
 bajoPacifico:{name:'Pacífico · bajo la tribuna',p:[-43,1.60,-57.25],t:[-26,1.44,-56.4]},
 escaleraNortePacifico:{name:'Pacífico · escalera lateral norte',p:[62,1.60,-57.25],t:[49,4,-57.25]},
 escaleraPosteriorPacifico:{name:'Pacífico · escalera lateral sur',p:[-62,1.60,-57.25],t:[-48,4.0,-56.95]}
};
