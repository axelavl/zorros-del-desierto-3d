// Visual reconstruction of the park from 2017/2019 aerial photographs and
// Timeline's 2023 photograph; coordinates fit the existing approximate city.
export function roundedPool(cx,cz,w,h,r){
 const out=[];
 for(const [sx,sz,a] of [[1,1,0],[-1,1,Math.PI/2],[-1,-1,Math.PI],[1,-1,3*Math.PI/2]])
  for(let i=0;i<=8;i++){const t=a+i*Math.PI/16;out.push([cx+sx*(w/2-r)+Math.cos(t)*r,cz+sz*(h/2-r)+Math.sin(t)*r]);}
 return out;
}
export const poolOutlines={
 main:roundedPool(-5,102,67,22,5),
 children:[[5,116],[12,115.8],[20,115.8],[27,117],[30,119],[31,122],[30,125],[27,128],[23,129],[20,128],[16,130],[11,129],[7,127],[5,124]]
};
export function polygonArea(p){return Math.abs(p.reduce((a,v,i)=>{const n=p[(i+1)%p.length];return a+v[0]*n[1]-n[0]*v[1]},0))/2}
export function addAquaticPark(T,scene){
 const group=new T.Group();scene.add(group);
 const mat=(color,roughness=.9)=>new T.MeshStandardMaterial({color,roughness});
 const paving=mat(0xc5c1b5),coping=mat(0xe1dfd3),blue=mat(0x2582ae,.65),grass=mat(0x8d9568);
 const water=new T.MeshPhysicalMaterial({color:0x23aeca,roughness:.28,metalness:.05,clearcoat:.65,clearcoatRoughness:.25});
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
 ctx.fillStyle='#8bc6d1';ctx.fillRect(0,0,128,128);
 for(let i=0;i<56;i++){const y=i*2.4;ctx.strokeStyle=i%3===0?'rgba(255,255,255,.18)':'rgba(33,124,157,.14)';ctx.beginPath();for(let x=0;x<=128;x+=2){const z=y+2*Math.sin(x*.18+i*.71)+1.5*Math.sin(x*.35+i);if(x===0)ctx.moveTo(x,z);else ctx.lineTo(x,z);}ctx.stroke();}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,1);water.map=tex;water.bumpMap=tex;water.bumpScale=.025;
 const boxes=[],bars=[];
 function box(x,y,z,w,h,d,m){boxes.push({x,y,z,w,h,d,m});}
 function beam(a,b,r,m=blue){bars.push({a,b,r,m});}
 function outline(points,f){const center=points.reduce((a,p)=>[a[0]+p[0]/points.length,a[1]+p[1]/points.length],[0,0]);return points.map(p=>[center[0]+(p[0]-center[0])*f,center[1]+(p[1]-center[1])*f]);}
 function surface(points,y,m,hole){
  const shape=new T.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
  if(hole){const path=new T.Path();[...hole].reverse().forEach(([x,z],i)=>i?path.lineTo(x,-z):path.moveTo(x,-z));path.closePath();shape.holes.push(path);}
  const geo=new T.ShapeGeometry(shape);const uv=geo.attributes.uv,pos=geo.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/5,pos.getY(i)/5);
  const mesh=new T.Mesh(geo,m);mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.receiveShadow=true;group.add(mesh);
 }
 box(-5,.03,110,100,.18,54,paving);
 // Broad straight pool with curved ends and a smaller asymmetric family pool.
 for(const [name,p] of Object.entries(poolOutlines)){
  surface(outline(p,1.13),.135,paving);surface(outline(p,1.035),.16,coping,p);surface(p,.145,water);
  const f=outline(p,1.12);
  for(let i=0;i<f.length;i++){
   const a=f[i],b=f[(i+1)%f.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(len<.01)continue;
   // Split both rails and pickets at the same opening; no floating top rail.
   const gaps=name==='main'?[[-6.2,-3.8]]:[[15.0,17.4]];
   const isGateSide=name==='main'?Math.max(a[1],b[1])<102:Math.min(a[1],b[1])>127;
   const cuts=[0,1];
   if(isGateSide&&Math.abs(b[0]-a[0])>1e-8)for(const g of gaps.flat()){const t=(g-a[0])/(b[0]-a[0]);if(t>0&&t<1)cuts.push(t);}
   cuts.sort((a,b)=>a-b);
   for(let k=0;k<cuts.length-1;k++){
    const t0=cuts[k],t1=cuts[k+1],mid=a[0]+(b[0]-a[0])*(t0+t1)/2;
    if(isGateSide&&gaps.some(([l,h])=>mid>l&&mid<h))continue;
    const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],A=at(t0),B=at(t1),n=Math.ceil(len*(t1-t0)/.21);
    for(let j=0;j<n;j++){const [x,z]=at(t0+(t1-t0)*j/n);beam([x,.16,z],[x,1.05,z],.023);}
    for(const y of [.31,1.04])beam([A[0],y,A[1]],[B[0],y,B[1]],.037);
   }
  }
 }
 // Patches of lawn outside the deck; keep walking space and shade row clear.
 for(const [x,z,w,h] of [[-24,119,19,5],[-23,131,30,5],[39,118,10,10],[40,96,9,8]])box(x,.135,z,w,.045,h,grass);
 // Two short yellow trough slides visible in the aerial photograph.
 const yellow=mat(0xeec92e,.55),support=mat(0x9b6e37,.8);
 for(const z of [98.9,100.0]){
  const vertices=[],idx=[];
  for(let i=0;i<=24;i++){const t=i/24,x=-41+6.8*t,y=2.6*(1-t)*(1-t)+.19;
   for(let j=0;j<=8;j++){const q=(j-4)/4;vertices.push(x,y+.20*q*q,z+q*.38);}
   if(i)for(let j=0;j<8;j++){const k=(i-1)*9+j;idx.push(k,k+1,k+9,k+1,k+10,k+9);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(idx);g.computeVertexNormals();
  const m=yellow.clone();m.side=T.DoubleSide;const mesh=new T.Mesh(g,m);mesh.castShadow=true;group.add(mesh);
  for(const x of [-41,-39])beam([x,.15,z-.42],[x,x===-41?2.8:1.55,z-.42],.07,support);
 }
 // Bench seats below the already modeled shade structures.
 const wood=mat(0x826244),metal=mat(0x727b78);
 for(let i=0;i<10;i++){const x=-42+i*8.2,z=84.5;box(x,.43,z,1.72,.10,.44,wood);for(const a of [-.63,.63])box(x+a,.24,z,.10,.38,.38,metal);}
 const unit=new T.BoxGeometry(1,1,1),dummy=new T.Object3D(),up=new T.Vector3(0,1,0);
 for(const m of new Set([...boxes.map(b=>b.m),...bars.map(b=>b.m)])){
  const bs=boxes.filter(b=>b.m===m),ls=bars.filter(b=>b.m===m),mesh=new T.InstancedMesh(unit,m,bs.length+ls.length);let i=0;
  for(const b of bs){dummy.position.set(b.x,b.y,b.z);dummy.rotation.set(0,0,0);dummy.scale.set(b.w,b.h,b.d);dummy.updateMatrix();mesh.setMatrixAt(i++,dummy.matrix);}
  for(const b of ls){const a=new T.Vector3(...b.a),v=new T.Vector3(...b.b),dir=v.clone().sub(a);dummy.position.copy(a.add(v).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(up,dir.clone().normalize());dummy.scale.set(b.r,dir.length(),b.r);dummy.updateMatrix();mesh.setMatrixAt(i++,dummy.matrix);}
  mesh.computeBoundingSphere();mesh.receiveShadow=true;group.add(mesh);
 }
 return {pools:2,waterArea:Math.round(Object.values(poolOutlines).reduce((s,p)=>s+polygonArea(p),0)),slides:2,railElements:bars.length,benches:10};
}
