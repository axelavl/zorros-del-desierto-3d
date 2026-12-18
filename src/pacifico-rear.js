import {pacificoServiceLayout,serviceFixtureMaterials,furnishServiceRoom} from './pacifico-services.js';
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

// The north terrace is raised, the south approach meets the lower paving.
// Derive each flight independently so both end flush with the same corridor.
export function pacificoEndStair(q,dir){
 const end=dir<0?q.lo:q.hi,foot=dir<0?q.base:.40;
 const steps=Math.ceil((q.floor-foot)/.16),rise=(q.floor-foot)/steps;
 const lower=3,upper=steps-lower,run=q.run,lowerRun=.46;
 const split=upper*run,landing=1.60,level=foot+lower*rise;
 return {end,foot,steps,rise,lower,upper,run,lowerRun,split,landing,level,
  width:5.08,center:56.75,baseWidth:8.40,baseCenter:dir<0?59.45:58.45,
  reach:split+landing+lower*lowerRun};
}
export function addPacificoRear(T,scene,passages,{S,beam,world,mat,concrete,steel,rust,windscreen,fenceMesh,corridorLamp}){
 const q=pacificoRearLayout(passages),{floor,base,inner,outer,lo,hi,portals,solid,piers,liftHalf,n,run,rise}=q;
 const width=hi-lo,mid=(inner+outer)/2,side=-1;
 const C=(u,y,v,w,h,d,m=concrete,shadow=true)=>S(side,u,y,v,w,h,d,m,shadow);
 const L=(a,b,w,m=steel)=>beam(world(side,...a),world(side,...b),w,m);
 const seam=mat(0x99968e,.96),orangeWall=mat(0xe88a36,.85,.02),
  door=mat(0xd77a31,.78,.06),trim=mat(0x785239,.78),pipe=mat(0xa4a8a7,.65,.21),
  shade=mat(0x67493d,.85,.19),
  nosing=mat(0xd9b044,.91),clad=mat(0x8b7367,.91,.12),rib=mat(0x786257,.88,.16),
  rawConcrete=mat(0xa49c8c,.96),galv=mat(0xbfc3c2,.75,.22);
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
 // Depth of the exposed rakers and the orange upper screen is visible down the arcade.
 for(const x of piers){
  const start=Math.abs(x)<11?55.68:54.47;
  L([x,5.50,start],[x,6.40,59.28],.30,concrete);
 }
 for(const [l,h] of [[lo,-liftHalf],[liftHalf,hi]]){
  C((l+h)/2,5.88,outer-.08,h-l,.76,.09,orangeWall);
  C((l+h)/2,5.48,outer-.08,h-l,.06,.12,trim);
  for(let x=l+.12;x<h;x+=2.56)C(x,5.88,outer-.14,.032,.76,.04,trim,false);
 }
 C(0,6.58,outer-.25,width,.35,.48);
 C(0,6.02,58.52,width,.095,.095,pipe,false);
 C(0,5.87,58.78,width,.068,.068,pipe,false);
 // Complete enclosed service volumes under the stand rather than painted
 // single walls. The narrow central band remains a technical closure because
 // the VIP slab/rooms occupy the space immediately behind it.
 const panels=[],restroomMarks=[],shopMarks=[],serviceRooms=pacificoServiceLayout(q),fm=serviceFixtureMaterials(mat,steel,corridorLamp);
 const plaster=mat(0xa8a89e,.96),shutter=mat(0x777e78,.82,.14),counter=mat(0xaaa89c,.76,.12);
 let furnishings=0;
 for(const r of serviceRooms){
  const {a,b,front:v,back,base:level,height,kind}=r,w=b-a,u=(a+b)/2,depth=v-back,midV=(v+back)/2;
  // Continuous floor, roof, full rear and lateral closures. Side joints
  // end exactly at the room limits, outside every protected passage.
  C(u,level-.085,midV,w,.17,depth+.14,concrete);
  C(u,level+height+.065,midV,w,.13,depth+.14,plaster);
  C(u,level+height/2,back,w,height,.16,plaster);
  for(const x of [a+.08,b-.08])C(x,level+height/2,midV,.16,height,depth,plaster);
  if(kind==='technical'){
   C(u,level+height/2,v,w,height,.16,orangeWall);
   for(let x=a+.025;x<b;x+=2.1){const e=Math.min(b,x+2.1);C((x+e)/2,level+height/2,v+.087,.012,height-.07,.017,trim,false);}
   // Steel service hatches face the public corridor, not a fictitious WC.
   for(let x=a+2.2;x<b-1;x+=4.2){C(x,level+1.08,v+.096,.94,2.12,.045,door);C(x+.30,level+1.04,v+.127,.13,.045,.06,steel,false);}
  }else if(kind==='wc'){
   const {width:dw,u:du}=r.opening,dh=2.14;
   for(const [l,h] of [[a,du-dw/2],[du+dw/2,b]])if(h>l)C((l+h)/2,level+height/2,v,h-l,height,.16,orangeWall);
   C(du,level+(height+dh)/2,v,dw,height-dh,.16,orangeWall);
   C(du,level+dh/2,v-.015,dw,dh,.13,door);
   for(const dx of [-dw/2,dw/2])C(du+dx,level+dh/2,v+.09,.054,dh,.06,trim,false);
   C(du,level+dh,v+.09,dw+.06,.055,.06,trim,false);
   C(du,level+.013,v+.03,dw,.026,.20,galv,false);
   C(du+dw*.34,level+1.04,v+.063,.046,.21,.025,galv,false);
   C(du+dw*.29,level+1.04,v+.091,.15,.037,.055,steel,false);
   for(const y of [.28,1.83])C(du-dw*.48,level+y,v+.066,.028,.13,.028,galv,false);
   const left=du-dw/2-a,right=b-du-dw/2;
   const signU=left>right?du-dw/2-left/2:du+dw/2+right/2;
   restroomMarks.push({u:signU,v:v+.088});
  }else{
   const opening=Math.min(w-1.10,w*.75),sill=1.02,top=2.18;
   C(u,level+sill/2,v,w,sill,.16,orangeWall);
   C(u,level+(top+height)/2,v,w,height-top,.16,orangeWall);
   for(const sign of [-1,1])C(u+sign*(w+opening)/4,level+(sill+top)/2,v,(w-opening)/2,top-sill,.16,orangeWall);
   // Half-raised shutter reveals the recessed counter and shelves behind.
   C(u,level+top-.18,v-.08,opening,.36,.07,shutter);
   for(let y=top-.32;y<top-.01;y+=.09)C(u,level+y,v-.039,opening-.03,.013,.018,steel,false);
   C(u,level+sill,v+.075,opening+.14,.075,.40,counter);
   for(const sign of [-1,1])C(u+sign*opening/2,level+(sill+top)/2,v+.08,.065,top-sill,.07,trim,false);
   C(u,level+top+.02,v+.09,opening+.15,.12,.14,trim,false);
   shopMarks.push({u,v:v+.108,y:level+top+.25});
  }
  const edges=kind==='wc'?[[a,r.opening.u-r.opening.width/2],[r.opening.u+r.opening.width/2,b]]:[[a,b]];
  for(const [l,h] of edges)C((l+h)/2,level+.045,v+.09,h-l-.01,.09,.035,galv,false);
  C(u,level+height-.05,v+.085,w-.02,.10,.044,plaster,false);
  C(u,level+2.50,v+.105,w-.10,.034,.044,pipe,false);
  furnishings+=furnishServiceRoom(C,r,fm);panels.push(r);
 }
 // Short returns follow the offset around the existing VIP rooms and close
 // the gap between the two orange enclosure alignments.
 for(const x of [-11,11])C(x,floor+1.33,55.01,.15,2.66,1.24,orangeWall);
 // Concrete portal jambs frame the existing clear openings without narrowing them.
 for(const p of portals){
  for(const x of [p.l-.11,p.h+.11])C(x,floor+1.35,54.14,.20,2.7,.64);
  C(p.u,floor+2.86,54.10,p.w+.42,.32,.46);
 }
 // Open upper arcade with a waist-high pale gray railing: the street
 // reference shows the orange inner band and structural soffits through it.
 let meshPanels=0;
 for(const [a,b] of [[lo,-liftHalf],[liftHalf,hi]]){
  C((a+b)/2,floor+.09,outer-.06,b-a,.18,.24);
  const panelCount=Math.ceil((b-a)/1.72);
  for(let i=0;i<panelCount;i++){
   const w=(b-a)/panelCount,l=a+i*w,u=l+w/2;
   C(u,floor+.61,outer-.06,w-.056,.86,.024,fenceMesh,false);
   C(l,floor+.63,outer-.06,.055,1.16,.065,galv,false);
   for(const y of [floor+.17,floor+.67,floor+1.16])C(u,y,outer-.06,w,.046,.067,galv,false);
   meshPanels++;
  }
  C(b,floor+.63,outer-.06,.055,1.16,.065,galv,false);
 }
 // Concrete elevator block, recessed pale doors and a sheltered landing.
 // The photographs show unglazed concrete faces and an adjacent open bay,
 // not a black glazed shaft rising beyond the roof. The two lift positions
 // are retained; the precise internal shafts are not visible in the photos.
 const face=outer+2.58,doorFace=face-.43,top=8.91,landing=.34,entryW=8.6;
 const aluminium=mat(0xbfc1bb,.42,.34),reveal=mat(0x62645e,.84),orangeDoor=mat(0xc75c30,.78,.06);
 C(0,(top+base)/2,(outer+doorFace)/2,liftHalf*2,top-base,doorFace-outer,rawConcrete);
 C(0,top-.12,(outer+face)/2,liftHalf*2+.54,.24,face-outer+.16,rawConcrete);
 for(const x of [-liftHalf-.29,liftHalf+.29]){
  C(x,(top+base)/2,(outer+face)/2,.58,top-base,face-outer+.04,rawConcrete);
  for(let y=1.35;y<top;y+=1.55)C(x,y,face+.026,.56,.016,.023,seam,false);
 }
 // Street-level and elevated concourse doors. Frames are flush with the
 // concrete core and the protective side returns project beyond the metalwork.
 for(const [v,level,dir] of [[doorFace,landing,1],[outer,floor,-1],[doorFace,floor,1]]){
  for(const x of [-1.02,1.02]){
   const h=level===landing?1.90:2.02;
   C(x,level+h/2,v+dir*.027,1.53,h,.054,reveal,false);
   for(const dx of [-.325,.325])C(x+dx,level+(h-.09)/2,v+dir*.06,.63,h-.09,.035,aluminium,false);
   for(const dx of [-.74,.74])C(x+dx,level+h/2,v+dir*.098,.078,h,.10,galv);
   C(x,level+h-.03,v+dir*.09,1.55,.105,.10,galv);
   if(level!==landing){C(x,level+h+.16,v+dir*.055,.34,.145,.09,reveal,false);
   C(x,level+h+.16,v+dir*.105,.10,.033,.02,corridorLamp,false);}
  }
 }
 // Covered upper landing and short grey guards. A separate orange service
 // door and red fixture read between concrete columns, as in the reference.
 C(0,floor-.10,face-.10,5.45,.20,1.42,concrete);
 for(const x of [-2.63,2.63])C(x,floor+.55,face-.10,.055,1.10,1.42,galv,false);
 for(const y of [floor+.15,floor+.68,floor+1.07])C(0,y,face+.59,5.30,.045,.055,galv,false);
 for(let x=-2.55;x<=2.56;x+=.51)C(x,floor+.56,face+.59,.036,1.06,.045,galv,false);
 C(4.25,1.20,outer-.92,1.24,2.18,.14,orangeDoor);
 C(4.25,1.20,outer-.82,1.30,.055,.05,galv,false);
 C(4.63,1.10,outer-.82,.12,.055,.055,galv,false);
 C(3.45,floor+.55,outer-.50,.31,1.06,.27,mat(0xb5352b,.83),false);
 // Three broad, one-level access steps (not another stair to the tribune),
 // exposed yellow nosings and a flush concrete platform under the tower.
 const riseEntry=(landing-base)/3,entryRun=.34,landingDepth=.98;
 C(0,(landing+base)/2,face+landingDepth/2,entryW,landing-base,landingDepth,concrete);
 for(let j=0;j<3;j++){
  const y=landing-j*riseEntry,v=face+landingDepth+(j+.5)*entryRun;
  C(0,(y+base)/2,v,entryW,y-base,entryRun,concrete);
  C(0,y+.009,v+entryRun*.39,entryW-.04,.018,.065,nosing,false);
 }
 // Keep the broad middle stair free and provide a short handrail at each edge.
 for(const x of [-entryW/2+.16,entryW/2-.16]){
  L([x,landing+.95,face+.42],[x,base+.95,face+landingDepth+3*entryRun],.045,galv);
  for(const [y,v] of [[landing,face+.42],[landing,face+landingDepth],[base,face+landingDepth+3*entryRun]])L([x,y+.04,v],[x,y+.95,v],.04,galv);
 }
 // Flared plinth, intermediate landing and straight concrete upper run.
 for(const dir of [-1,1]){
  const {end,foot,rise,lower,upper,run,lowerRun,split,landing,level,
   width,center,baseWidth,baseCenter,reach}=pacificoEndStair(q,dir);
  const X=d=>end+dir*d;
  function slab(d,len,v,w,y){
   C(X(d+len/2),(y+base-.12)/2,v,len,y-base+.12,w);
  }
  for(let j=0;j<upper;j++){
   const y=floor-j*rise;
   slab(j*run,run,center,width,y);
   C(X((j+1)*run-.03),y+.004,center,.048,.008,width-.04,seam,false);
  }
  slab(split,landing,baseCenter,baseWidth,level);
  for(let j=0;j<lower;j++){
   const d=split+landing+j*lowerRun,y=level-j*rise;
   slab(d,lowerRun,baseCenter,baseWidth,y);
   C(X(d+lowerRun-.035),y+.005,baseCenter,.05,.01,baseWidth-.06,seam,false);
  }
  // Join the existing terrace without a raised edge or overlapping top faces.
  if(dir<0)slab(reach,3.8,baseCenter,baseWidth,foot);
  else {
   const terraceEdge=59.20,far=baseCenter+baseWidth/2;
   slab(reach,3.8,(terraceEdge+far)/2,far-terraceEdge,foot);
  }
  for(const e of [-1,1]){
   const v=center+e*(width/2+.14);
   for(let j=0;j<upper;j++){
    const y=floor-(j+.5)*rise+.76;
    C(X((j+.5)*run),(base+y)/2,v,run,y-base,.28);
   }
   L([end,floor+.82,v],[X(split),level+.82,v],.28,concrete);
   L([end,floor+1.07,v],[X(split),level+1.07,v],.046,galv);
   for(let j=0;j<=upper;j++)if(j%3===0||j===upper){
    const y=floor-j*rise;
    L([X(j*run),y+.82,v],[X(j*run),y+1.07,v],.036,galv);
   }
  }
  for(const [a,b] of [[inner,center-width/2],[center+width/2,outer]]){
   C(end,floor+.54,(a+b)/2,.035,1.05,b-a,fenceMesh,false);
   C(end,floor+1.09,(a+b)/2,.065,.065,b-a,steel,false);
   for(const z of [a,b])C(end,floor+.55,z,.065,1.1,.065,steel,false);
  }
 }
 // A continuous muted brown vertical-ribbed fascia sits above the
 // open concrete arcade. A narrow ventilated upper strip preserves the
 // visible light openings instead of filling the rear with dark walls.
 const roofV=61.02,skinTop=17.02,skinBottom=8.91,ventBottom=16.30;
 for(let a=-56;a<56;a+=5.1){
  const b=Math.min(a+5.1,56),u=(a+b)/2;
  C(u,(skinBottom+ventBottom)/2,roofV-.07,b-a-.022,ventBottom-skinBottom,.075,clad,false);
  for(let x=a+.055;x<b-.03;x+=.20)C(x,(skinBottom+ventBottom)/2,roofV-.012,.032,ventBottom-skinBottom-.06,.052,rib,false);
  C(u,(ventBottom+skinTop)/2,roofV-.07,b-a-.035,skinTop-ventBottom-.03,.075,windscreen,false);
  L([a,skinBottom,roofV-.04],[a,9.48,59.3],.14,rust);
  L([a,skinBottom,roofV-.04],[a,skinTop,roofV-.04],.095,rust);
  C(u,16.64,roofV-.32,b-a-.06,.13,.34,shade,false);
 }
 // Fill the exposed 18 m roof return over the south access with the
 // perforated copper screen, keeping the plaza and stairs below it open.
 for(let i=0;i<6;i++){
  const u=-57.5-3*i,h=skinTop-skinBottom;
  C(u,skinBottom+h/2,roofV-.07,2.97,h,.045,windscreen,false);
  C(u-1.5,skinBottom+h/2,roofV-.04,.09,h,.12,rust,false);
  for(const y of [skinBottom,skinBottom+h*.48,skinTop])C(u,y,roofV-.04,3,.11,.13,rust,false);
  L([u-1.48,skinBottom,roofV-.15],[u+1.48,skinTop,roofV-.15],.073,rust);
 }
 // Fascia wraps over the outward elevator block, rather than a glass tower
 // cutting through the copper-brown cladding.
 C(0,(skinBottom+ventBottom)/2,face+.025,5.04,ventBottom-skinBottom,.09,clad,false);
 for(let x=-2.45;x<2.49;x+=.20)C(x,(skinBottom+ventBottom)/2,face+.085,.035,ventBottom-skinBottom-.06,.06,rib,false);
 for(const x of [-2.5,2.5])C(x,(skinBottom+ventBottom)/2,(face+roofV)/2,.075,ventBottom-skinBottom,face-roofV,clad,false);
 for(const y of [skinBottom,ventBottom,skinTop])C(0,y,roofV-.04,112,.10,.12,rust,false);
 // Small longitudinal fluorescent-style fixtures; no added expensive lights.
 for(let u=lo+2;u<hi;u+=4.5){
  C(u,6.57,57.86,.83,.14,.19,steel,false);
  C(u,6.456,57.86,.73,.035,.115,corridorLamp,false);
 }
 // Sign visible in supplied real photo; not used to infer the numbered seat map.
 if(T&&scene){
  // Large white symbols sit on the orange wall beside the recessed leaf, as in the render.
  const wc=document.createElement('canvas');wc.width=128;wc.height=224;
  const w=wc.getContext('2d');w.fillStyle='#fff';w.beginPath();w.arc(64,30,13,0,Math.PI*2);w.fill();
  w.fillRect(46,52,36,74);w.fillRect(46,120,14,68);w.fillRect(68,120,14,68);
  w.fillRect(27,53,13,65);w.fillRect(88,53,13,65);w.font='bold 17px sans-serif';w.textAlign='center';w.fillText('BAÑOS',64,211);
  const wt=new T.CanvasTexture(wc);wt.colorSpace=T.SRGBColorSpace;
  const wm=new T.MeshStandardMaterial({map:wt,transparent:true,depthWrite:false,roughness:.85,side:T.DoubleSide});
  for(const {u,v} of restroomMarks){const o=new T.Mesh(new T.PlaneGeometry(.76,1.33),wm);o.position.set(u,floor+1.24,-v);o.rotation.y=Math.PI;scene.add(o);}
  const shop=document.createElement('canvas');shop.width=384;shop.height=92;
  const sh=shop.getContext('2d');sh.fillStyle='#9d5839';sh.fillRect(0,0,384,92);sh.fillStyle='#fff4ea';sh.font='bold 49px Arial';sh.textAlign='center';sh.textBaseline='middle';sh.fillText('LOCAL',192,46);
  const smap=new T.CanvasTexture(shop);smap.colorSpace=T.SRGBColorSpace;
  const shopmat=new T.MeshStandardMaterial({map:smap,roughness:.89,side:T.DoubleSide});
  for(const p of shopMarks){const o=new T.Mesh(new T.PlaneGeometry(1.22,.29),shopmat);o.position.set(p.u,p.y,-p.v);o.rotation.y=Math.PI;scene.add(o);}
  const cv=document.createElement('canvas');cv.width=512;cv.height=256;
  const ctx=cv.getContext('2d');ctx.fillStyle='#e4e2db';ctx.fillRect(0,0,512,256);
  ctx.fillStyle='#353532';ctx.textAlign='center';ctx.font='bold 52px sans-serif';ctx.fillText('PACÍFICO',256,86);
  ctx.font='bold 37px sans-serif';ctx.fillText('N° 112 a N° 166',256,146);
  ctx.fillStyle='#a65942';ctx.fillRect(0,179,512,77);ctx.fillStyle='#fff';ctx.font='bold 35px sans-serif';ctx.fillText('BIENVENIDOS',256,228);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(1.25,.625),new T.MeshStandardMaterial({map:tex,roughness:.87,side:T.DoubleSide}));
  sign.position.set(-11.9,floor+2.20,-54.17);sign.rotation.y=Math.PI;scene.add(sign);
 }
 return {piers:piers.length,meshPanels,servicePanels:panels.length,serviceRooms:serviceRooms.filter(r=>r.kind!=='technical').length,serviceWC:restroomMarks.length,serviceCounters:shopMarks.length,serviceFurnishings:furnishings,technicalClosures:serviceRooms.filter(r=>r.kind==='technical').length,portalFlights:0,passageCount:portals.length,lifts:2,endFlights:2,steps:n,clearWidth:outer-55.85,headroom:3.42,floor,entrySteps:3,fascia:'vertical-ribbed',liftFacade:'exposed-concrete'};
}

export const pacificoRearViews={
 posteriorPacifico:{name:'Pacífico · fachada posterior',p:[-36,8.0,-95],t:[0,7.0,-60],fitWidth:90,fitHeight:17},
 pasilloPacifico:{name:'Pacífico · corredor posterior',p:[-42,3.93,-57.18],t:[-25,3.69,-54.79]},
 ascensoresPacifico:{name:'Pacífico · ascensores centrales',p:[-4.3,1.74,-67.0],t:[0,3.65,-61.5]},
 bajoPacifico:{name:'Pacífico · bajo la tribuna',p:[-43,1.60,-57.25],t:[-26,1.44,-56.4]},
 escaleraNortePacifico:{name:'Pacífico · escalera lateral norte',p:[65,2.02,-57.5],t:[54,2.9,-56.75]},
 escaleraPosteriorPacifico:{name:'Pacífico · escalera lateral sur',p:[-65,1.60,-57.5],t:[-54,2.9,-56.75]}
};

