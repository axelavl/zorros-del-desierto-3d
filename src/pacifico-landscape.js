// Exterior Pacífico, based on the July 2026 Street View references (Matta).
// Locations, crown sizes and species are visual estimates, not a survey.
export const pacificoTrees=[
 [-51.8,-65.0,11.8],[-41.9,-65.3,13.0],[-30.8,-65.0,10.8],
 [-20.6,-65.3,13.7],[-11.3,-65.0,12.4],[10.7,-65.1,13.4],
 [19.4,-65.35,11.9],[29.9,-65.15,13.1],[41.0,-65.2,11.6],[51.0,-65.0,10.9]
];
// Mature desert shade trees with irregular, drooping narrow foliage and painted
// bark bases. Shared materials and instanced geometry keep the foreground cheap.
export function addPacificoTrees(T,scene,rng){
 const group=new T.Group();group.name='Pacífico · arbolado de la fachada';scene.add(group);
 const barkCanvas=document.createElement('canvas');barkCanvas.width=128;barkCanvas.height=256;
 const b=barkCanvas.getContext('2d');b.fillStyle='#645244';b.fillRect(0,0,128,256);
 for(let j=0;j<440;j++){
  const x=rng(j+49000)*128,y=rng(j+49500)*256,w=.8+rng(j+50000)*3.4;
  b.strokeStyle=['#3e342a','#4b3d32','#896f56','#77604b','#a08b71'][j%5];b.lineWidth=w;
  b.beginPath();b.moveTo(x,y);b.lineTo(x+(rng(j+51000)-.5)*8,y+16+rng(j+52000)*62);b.stroke();
 }
 const barkMap=new T.CanvasTexture(barkCanvas);barkMap.colorSpace=T.SRGBColorSpace;barkMap.wrapS=barkMap.wrapT=T.RepeatWrapping;
 const bark=new T.MeshStandardMaterial({map:barkMap,roughness:1,bumpMap:barkMap,bumpScale:.065});
 const painted=new T.MeshStandardMaterial({color:0xd1ccc1,roughness:1});
 const oldPaint=new T.MeshStandardMaterial({color:0xb88869,roughness:1});
 const c=document.createElement('canvas');c.width=512;c.height=768;const ctx=c.getContext('2d');ctx.scale(2,2);
 // Thin curved twigs and lance-shaped leaves, tapering towards the bottom.
 for(let i=0;i<28;i++){
  const x=22+rng(i+53000)*212,start=5+rng(i+53100)*80,end=200+rng(i+53200)*178,
   bend=(rng(i+53300)-.5)*78;
  ctx.strokeStyle='#766f4f';ctx.lineWidth=1.15;ctx.beginPath();ctx.moveTo(x,start);ctx.quadraticCurveTo(x+bend*.3,(start+end)/2,x+bend,end);ctx.stroke();
  for(let j=0;j<24;j++){
   const t=(j+.5)/24,xx=x+bend*t*t,yy=start+(end-start)*t,side=j%2?1:-1;
   const len=(6+14*rng(i*31+j+54000))*(1-.35*t);
   ctx.save();ctx.translate(xx+side*len*.38,yy);ctx.rotate(side*(.36+rng(i*29+j+55000)*.65));
   ctx.fillStyle=['#3c5037','#526547','#65734a','#78835b','#8b926b','#45593f'][(i+j)%6];
   ctx.beginPath();ctx.moveTo(0,-len);ctx.quadraticCurveTo(-len*.36,-len*.1,len*.08,len);
   ctx.quadraticCurveTo(len*.28,0,0,-len);ctx.fill();
   ctx.beginPath();ctx.moveTo(0,-len);ctx.quadraticCurveTo(-len*.36,-len*.1,len*.08,len);
   ctx.fillStyle='rgba(26,39,18,.26)';ctx.fill();ctx.restore();
  }
 }
 const leafMap=new T.CanvasTexture(c);leafMap.colorSpace=T.SRGBColorSpace;
 const foliage=new T.MeshStandardMaterial({map:leafMap,alphaTest:.35,alphaToCoverage:true,side:T.DoubleSide,roughness:1});
 const branches=[],paint=[],patina=[],cards=[];
 const add=(list,a,b,r)=>list.push({a,b,r});
 pacificoTrees.forEach(([x,z,h],i)=>{
  const r=.40+(h-10)*.055,lean=(rng(i+56000)-.5)*1.25;
  const base=[x,.10,z],fork=[x+lean,h*.40,z+(rng(i+56100)-.5)*.75];
  add(branches,base,fork,r);
  // Worn off-white and faded terracotta paint bands at the foot of each trunk.
  const at=t=>base.map((v,k)=>v+(fork[k]-v)*t);
  add(paint,at(.005),at(.18),r*1.015);add(patina,at(.18),at(.27),r*.86);
  for(let j=0;j<7;j++){
   const angle=j*2.399+i*.83,reach=h*(.19+.13*rng(i*12+j+57000));
   const k=[fork[0]+Math.cos(angle)*reach,h*(.61+.17*rng(i*13+j+58000)),fork[2]+Math.sin(angle)*reach*.78];
   add(branches,fork,k,r*(.32-.025*(j%3)));
   for(let n=0;n<5;n++){
    const a=angle+(n-2)*.79,rr=h*(.10+.11*rng(i*53+j*5+n+59000));
    const tip=[k[0]+Math.cos(a)*rr,Math.min(h,k[1]+h*(.09+.10*rng(i*37+j*5+n+60000))),k[2]+Math.sin(a)*rr*.79];
    add(branches,k,tip,.067+.031*rng(i*59+j*5+n+61000));
    for(let q=0;q<3;q++){
     const th=a+q*2.09,xx=tip[0]+Math.cos(th)*.62,zz=tip[2]+Math.sin(th)*.62;
     cards.push({x:xx,y:tip[1]-.42-q*.40,z:zz,w:1.65+rng(i*113+j*15+n*3+q+62000)*.96,h:2.5+rng(i*119+j*15+n*3+q+63000)*1.62,angle:th});
    }
   }
  }
 });
 const dummy=new T.Object3D(),up=new T.Vector3(0,1,0);
 function drawBranches(list,material){
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(.72,1,1,9),material,list.length);
  list.forEach(({a,b,r},i)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);dummy.position.copy(A.add(B).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(up,d.clone().normalize());dummy.scale.set(r,d.length(),r);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
  mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 }
 drawBranches(branches,bark);drawBranches(paint,painted);drawBranches(patina,oldPaint);
 // Bend the hanging clusters and shade their underside. Share one curved
 // surface across the row of trees on Matta.
 const spray=new T.PlaneGeometry(1,1,3,4),pos=spray.attributes.position,tones=[];
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i),v=pos.getY(i),tip=.5-v;
  pos.setZ(i,.16*tip*tip-.28*u*u);pos.setX(i,u*(1.-.26*tip));
  const shade=1.02-.27*tip+.13*Math.abs(u);
  tones.push(shade,shade,shade*.96);
 }
 spray.computeVertexNormals();spray.setAttribute('color',new T.Float32BufferAttribute(tones,3));
 foliage.vertexColors=true;
 const leaf=new T.InstancedMesh(spray,foliage,cards.length*2);
 const tint=new T.Color();
 cards.forEach((a,i)=>{for(let j=0;j<2;j++){dummy.position.set(a.x,a.y,a.z);dummy.rotation.set(j===1?.64+.16*Math.sin(i):.10*Math.sin(i),a.angle+j*Math.PI/2,.12*Math.cos(i));dummy.scale.set(a.w,a.h,1);dummy.updateMatrix();leaf.setMatrixAt(i*2+j,dummy.matrix);
  const light=.80+.25*rng(i+88010)+.08*j;
  leaf.setColorAt(i*2+j,tint.setRGB(light*(.90+.21*rng(i+88120)),light,light*(.83+.25*rng(i+88330))));}});
 leaf.computeBoundingSphere();leaf.castShadow=true;leaf.receiveShadow=true;group.add(leaf);
 return {trees:pacificoTrees.length,branches:branches.length,foliageCards:leaf.count,batches:4};
}
