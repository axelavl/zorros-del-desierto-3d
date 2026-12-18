// The two supplied Street View images establish a white six-window ticket
// wing, four tall jambs, three grated portals and a darker service gate.
// Corner location and metre dimensions are estimates in model coordinates.
export const pacificoEntrance={a:[-62,-68],b:[-85.8,-49.5],gateFractions:[.32,.49,.66,.83],windows:6};
const {a,b,gateFractions}=pacificoEntrance;
const length=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/length,dz=(b[1]-a[1])/length,rot=-Math.atan2(dz,dx);
const P=(t,y,d=0)=>[a[0]+dx*t+dz*d,y,a[1]+dz*t-dx*d];
export const pacificoEntranceViews={
 acceso:{name:'Acceso Pacífico · boleterías y portones',p:[-99,2.05,-82],t:P(length*.54,2.4),fitWidth:length+4,fitHeight:6},
 portones:{name:'Pacífico · detalle de los tres portones',p:P(length*.575,1.8,-12),t:P(length*.575,2.0),fitWidth:length*.55,fitHeight:5},
 fachada:{name:'Pacífico · fachada de acceso',p:[-98,2.15,-76],t:P(length*.49,2.3),fitWidth:length+3,fitHeight:6}
};
export function addPacificoEntrance({T,scene,put,beam,mat,concrete,steel,corridorLamp,finish}){
 const white=mat(0xe1e0d8,.93),frame=mat(0xa2a6a1,.82,.22),brown=mat(0x604a3e,.89,.08),ribs=mat(0x765e50,.85,.18),dark=mat(0x3c3d3b,.91),pave=mat(0xb6b2a7,.96),joint=mat(0x8f8d83,.96),barrier=mat(0x9c7153,.86,.18),leaf=mat(0x73805b,.99);
 finish?.({white,pave,frame,brown,ribs,dark,barrier});
 const C=(m,t,y,w,h,d,dep=0,shadow=true)=>put(m,...P(t,y,dep),w,h,d,rot,shadow);
 const L=(m,t,y,d,T,Y,D,w)=>beam(P(t,y,d),P(T,Y,D),w,m);
 const g=gateFractions.map(f=>f*length),ticketEnd=g[0]-.29,serviceStart=g[3]+.29;
 // The forecourt is paved only inside the street curbs. Subdivide into
 // horizontal strips to preserve the diagonal edge without covering roads.
 for(let z=-72;z<-49.5;z+=.50){
  const right=Math.min(-62,-62+dx*(z+.25+68)/dz);
  const x0=-92.0,x1=Math.max(x0,Math.min(-62,right+1.15));
  if(x1-x0>.04)put(pave,(x0+x1)/2,.025,z+.25,x1-x0,.13,.50,0,false);
  if(Math.round((z+72)*2)%6===0&&x1-x0>.04)put(joint,(x0+x1)/2,.091,z+.25,x1-x0,.008,.018,0,false);
 }
 // Joint line across the apron, only in open paving.
 for(const x of [-89.3,-86.2,-83.1,-80,-76.9,-73.8,-70.7,-67.6,-64.5]){
  const zEnd=-68+(x+62)*dz/dx;
  if(zEnd>-72)put(joint,x,.097,(zEnd-72)/2,.016,.008,zEnd+72,0,false);
 }
 const panel=(l,r,y,h)=>{
  if(r<=l)return;
  C(brown,(l+r)/2,y,r-l,h,.22);
  for(let t=l+.13;t<r;t+=.31)C(ribs,t,y,.038,h,.045,-.13,false);
 };
 // Large white ticket block with six actual recessed opening frames.
 C(white,ticketEnd/2,1.31,ticketEnd,2.62,2.17,.95);
 C(white,ticketEnd/2,2.69,ticketEnd+.10,.14,2.26,.95);
 for(let i=0;i<pacificoEntrance.windows;i++){
  const t=(i+.5)*ticketEnd/pacificoEntrance.windows,w=ticketEnd/pacificoEntrance.windows;
  C(white,t,1.30,w-.12,2.30,.045,-.16,false);
  C(dark,t,1.31,.40,.22,.045,-.19,false);
  for(const q of [-.15,-.05,.05,.15])C(frame,t+q,1.31,.022,.20,.024,-.218,false);
  C(frame,t,1.16,.53,.065,.20,-.23,false);
  C(frame,t,1.45,.46,.043,.035,-.218,false);
 }
 panel(0,ticketEnd,3.14,.76);
 // Three equal access bays separated by tall white piers that protrude above the lintel.
 for(const t of g){C(white,t,2.18,.58,4.36,.72);C(white,t,4.38,.64,.13,.78);}
 for(let i=0;i<3;i++){
  const l=g[i]+.29,r=g[i+1]-.29,m=(l+r)/2,w=r-l;
  C(white,m,2.63,w,.23,.56);panel(l,r,3.18,.86);C(white,m,3.67,w,.14,.56);
  C(pave,m,.03,w,.15,2.1,.65,false);
  for(const t of [l,m-.035,m+.035,r])C(frame,t,1.31,.075,2.35,.09,-.015);
  for(const y of [.22,1.25,2.43])C(frame,m,y,w,.065,.09,-.015);
  for(let t=l+.14;t<r-.07;t+=.14)C(frame,t,1.33,.031,2.15,.032,-.035,false);
  for(const t of [m-.13,m+.13])C(steel,t,1.13,.052,.25,.10,-.085,false);
 }
 C(white,ticketEnd/2,3.61,ticketEnd,.16,.62);
 // Dark lateral service access, separate from the three pale public gates.
 const serviceWidth=length-serviceStart,m=(serviceStart+length)/2;
 C(dark,m,1.31,serviceWidth,2.62,.20);
 panel(serviceStart,length,3.10,.85);C(white,m,3.61,serviceWidth,.15,.48);
 for(let t=serviceStart+.17;t<length;t+=.25)C(ribs,t,1.28,.032,2.46,.045,-.12,false);
 C(steel,m,1.33,.06,2.48,.06,-.15);C(steel,m+.12,1.14,.10,.21,.09,-.18);
 // Low freestanding queue rails, flanking (not spanning) the passage.
 for(const t of [length*.42,length*.72]){
  const dep=-3.0;
  for(const dt of [-2.0,2.0]){C(barrier,t+dt,.52,.045,.98,.045,dep);C(barrier,t+dt,.08,.08,.055,.76,dep);}
  for(const y of [.46,.98])L(barrier,t-2,y,dep,t+2,y,dep,.045);
  L(barrier,t,.46,dep,t,.98,dep,.035);
 }
 // Modest planted strip, flagpoles and twin-arm streetlight on the Matta side.
 const planters=[[length-2.6,-1.1,4.1],[1.9,1.7,2.9]];
 for(const [t,dep,w] of planters){
  C(concrete,t,.10,w,.18,1.2,dep);C(leaf,t,.20,w-.18,.035,.97,dep,false);
  // Pale kerbed grass strip, lower ornamental planting and blooms as visible
  // in the supplied July 2026 street views. No extra trees in the access lane.
  const soil=mat(0x79715c,.98);C(soil,t,.224,w-.27,.024,.35,dep-.28,false);
 }
 if(T&&scene){
  const geometry=new T.IcosahedronGeometry(1,1),m=new T.MeshStandardMaterial({color:0xffffff,roughness:1}),o=new T.Object3D(),color=new T.Color();
  const shrubs=new T.InstancedMesh(geometry,m,54),flowers=new T.InstancedMesh(geometry,m,48);let si=0,fi=0;
  for(const [t,dep,w] of planters)for(let j=0;j<9;j++){
   const at=t-w*.42+(j+.5)*w*.84/9;
   for(let k=0;k<3;k++){const n=Math.sin(j*4.6+k*2.4),pos=P(at+.065*n,.27+.06*k,dep-.28+.065*(k-1));o.position.set(...pos);o.scale.set(.15+.023*n,.12,.14);o.rotation.set(j,k,0);o.updateMatrix();shrubs.setMatrixAt(si,o.matrix);shrubs.setColorAt(si++,color.set(0x4b5c3d).lerp(new T.Color(0x818953),.5+.45*n));}
   if(j%3!==2)for(let k=0;k<4;k++){const pos=P(at+.075*Math.cos(k*2.4),.39+.018*Math.sin(j+k),dep-.28+.09*Math.sin(k*2.4));o.position.set(...pos);o.scale.set(.031,.025,.031);o.updateMatrix();flowers.setMatrixAt(fi,o.matrix);flowers.setColorAt(fi++,color.set(k%3===0?0xb4504b:0xb97b6a));}
  }
  shrubs.computeBoundingSphere();flowers.computeBoundingSphere();shrubs.receiveShadow=true;shrubs.castShadow=true;scene.add(shrubs,flowers);
 }
 // Keep the three masts beside the service wing. Two Chilean flags
 // follow the architectural aerial reference, not a permanent site survey.
 const poles=[length-4.82,length-2.72,length-.62];
 for(const t of poles){
  C(steel,t,3.22,.075,6.2,.075,-1.1,false);
  C(white,t,.28,.23,.35,.23,-1.1);
  C(frame,t,6.36,.12,.12,.12,-1.1);
 }
 if(T&&scene){
  const cloth=document.createElement('canvas');cloth.width=384;cloth.height=256;
  const ctx=cloth.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,384,128);
  ctx.fillStyle='#cf2637';ctx.fillRect(0,128,384,128);
  ctx.fillStyle='#123c82';ctx.fillRect(0,0,128,128);
  ctx.fillStyle='#fff';ctx.beginPath();
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5-Math.PI/2,r=i%2?14:35;
   ctx.lineTo(64+r*Math.cos(a),64+r*Math.sin(a));
  }
  ctx.closePath();ctx.fill();
  const tex=new T.CanvasTexture(cloth);tex.colorSpace=T.SRGBColorSpace;
  const fabric=new T.MeshStandardMaterial({map:tex,side:T.DoubleSide,roughness:.93});
  for(const t of [poles[0],poles[2]]){
   const g=new T.PlaneGeometry(1,1,24,8),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
    const f=.5+p.getX(i),v=p.getY(i),wave=Math.sin(f*9+v+t);
    p.setXYZ(i,...P(t+1.8*f,5.68+1.2*v-.19*f+.07*f*wave,-1.1+.28*f*wave));
   }
   g.computeVertexNormals();
   const flag=new T.Mesh(g,fabric);flag.castShadow=true;flag.receiveShadow=true;scene.add(flag);
  }
 }
 // Recessed roof and coping the full length of the gate, open below.
 C(brown,(ticketEnd+length)/2,3.56,length-ticketEnd,.12,1.38,.56);
 C(white,length/2,3.72,length,.085,.24,.025);
 for(const t of g)C(white,t,3.31,.24,.64,1.20,.69);
 for(const t of [g[0],g[3]]){
  for(let d=-.8;d>-5.7;d-=.62)C(joint,t,.094,.053,.008,.59,d,false);
 }
 const t=length-3.3,d=-.8;
 C(steel,t,3.23,.16,6.4,.16,d);
 for(const sign of [-1,1]){
  // The original lamp arms curve out from the head of the pole.
  const arm=j=>[t+sign*(j/9)*1.68,6.36+.63*Math.sin(j/9*Math.PI/2),d];
  for(let j=0;j<9;j++)L(steel,...arm(j),...arm(j+1),.065-(j/9)*.019);
  C(barrier,t+sign*1.79,7.015,.55,.13,.22,d,false);C(corridorLamp,t+sign*1.79,6.94,.42,.04,.16,d,false);
 }
 return {windows:pacificoEntrance.windows,publicGates:3,serviceGate:1,pierCount:4,length,landscapedPlanters:planters.length,curvedLampArms:2};
}
