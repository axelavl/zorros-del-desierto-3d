// Exterior Pacífico, based on the July 2026 Street View references (Matta).
// Locations, crown sizes and species are visual estimates, not a survey.
export const pacificoTrees=[
 [-51.8,-65.0,11.8],[-41.9,-65.3,13.0],[-30.8,-65.0,10.8],
 [-20.6,-65.3,13.7],[-11.3,-65.0,12.4],[10.7,-65.1,13.4],
 [19.4,-65.35,11.9],[29.9,-65.15,13.1],[41.0,-65.2,11.6],[51.0,-65.0,10.9]
];
// Mature desert shade trees with irregular, drooping narrow foliage and painted
// bark bases. Shared materials and instanced geometry keep the foreground cheap.
// Three continuous sections share the exact same taper. Previously the paint
// was a second tube that disappeared inside the trunk near the band joins.
export function mattaGrove(rng){
 const branches=[],paint=[],patina=[],cards=[];
 const add=(list,a,b,r)=>list.push({a,b,r});
 pacificoTrees.forEach(([x,z,h],i)=>{
  const r=.37+(h-10)*.05,lean=(rng(i+56000)-.5)*1.18;
  const base=[x,.16,z],fork=[x+lean,h*(.255+.122*rng(i+55800)),z+(rng(i+56100)-.5)*.75];
  const at=t=>base.map((v,k)=>v+(fork[k]-v)*t);
  const edge=.88/(fork[1]-base[1]),band=1.19/(fork[1]-base[1]);
  add(paint,base,at(edge),r);add(patina,at(edge),at(band),r*.95);add(branches,at(band),fork,r*.92);
  const spread=.83+.36*rng(i+56250);
  for(let j=0;j<7;j++){
   const seed=i*12+j,angle=j*2.399+i*.83,reach=h*spread*(.145+.18*rng(seed+57000));
   const root=at(.74+.26*rng(seed+57500));
   const k=[fork[0]+Math.cos(angle)*reach,h*(.50+.26*rng(i*13+j+58000)),fork[2]+Math.sin(angle)*reach*.69];
   const bend=[root[0]+(k[0]-root[0])*.35+.23*Math.sin(angle),root[1]+(k[1]-root[1])*.59,root[2]+(k[2]-root[2])*.35];
   add(branches,root,bend,r*.45);add(branches,bend,k,r*.33);
   for(let n=0;n<5;n++){
    const a=angle+(n-2)*.79,rr=h*(.08+.111*rng(i*53+j*5+n+59000));
    const tip=[k[0]+Math.cos(a)*rr,Math.min(h,k[1]+h*(.07+.17*rng(i*37+j*5+n+60000))),k[2]+Math.sin(a)*rr*.71];
    add(branches,k,tip,.048+.041*rng(i*59+j*5+n+61000));
    for(let q=0;q<3;q++){
     const th=a+q*2.09,xx=tip[0]+Math.cos(th)*.58,zz=tip[2]+Math.sin(th)*.58;
     const length=2.45+rng(i*119+j*15+n*3+q+63000)*1.83;
     const y=Math.max(2.55+length/2,tip[1]-.27-q*.49);
     cards.push({x:xx,y,z:zz,w:1.76+rng(i*113+j*15+n*3+q+62000)*1.02,h:length,angle:th,
      shade:.58+.46*(y/h)+.16*rng(i+56500),warmth:rng(i+56600)});
    }
   }
  }
 });
 return {branches,paint,patina,cards};
}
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
 for(let i=0;i<34;i++){
  const x=44+rng(i+53000)*168,start=23+rng(i+53100)*99,end=197+rng(i+53200)*156,
   bend=(rng(i+53300)-.5)*50;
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
 const foliage=new T.MeshStandardMaterial({map:leafMap,alphaTest:.26,alphaToCoverage:true,side:T.DoubleSide,roughness:1});
 const {branches,paint,patina,cards}=mattaGrove(rng);
 const dummy=new T.Object3D(),up=new T.Vector3(0,1,0);
 function drawBranches(list,material){
  const mesh=new T.InstancedMesh(new T.CylinderGeometry(material===bark?.72:material===painted?.95:.92/.95,1,1,9),material,list.length);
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
  const shade=1.16-.54*tip+.13*Math.abs(u);
  tones.push(shade,shade,shade*.96);
 }
 spray.computeVertexNormals();spray.setAttribute('color',new T.Float32BufferAttribute(tones,3));
 foliage.vertexColors=true;
 const leaf=new T.InstancedMesh(spray,foliage,cards.length*2);
 const tint=new T.Color();
 cards.forEach((a,i)=>{for(let j=0;j<2;j++){dummy.position.set(a.x,a.y,a.z);dummy.rotation.set(j===1?.92+.28*Math.sin(i):.18*Math.sin(i),a.angle+j*Math.PI/2,.25*Math.cos(i));dummy.scale.set(a.w,a.h,1);dummy.updateMatrix();leaf.setMatrixAt(i*2+j,dummy.matrix);
  const light=a.shade*(.74+.36*rng(i+88010)+.09*j);
  leaf.setColorAt(i*2+j,tint.setRGB(light*(.82+.26*a.warmth+.07*rng(i+88120)),light,light*(.98-.22*a.warmth+.10*rng(i+88330))));}});
 leaf.computeBoundingSphere();leaf.castShadow=true;leaf.receiveShadow=true;group.add(leaf);
 return {trees:pacificoTrees.length,branches:branches.length,foliageCards:leaf.count,batches:4};
}
