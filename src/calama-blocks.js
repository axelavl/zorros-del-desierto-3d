// Visual infill for the distant city only. The empty lots, modeled buildings,
// park and surveyed street corridors take precedence over inferred blocks.
import {overlapsRoad} from './street-layout.js';
import {precinctReserved} from './neighborhood.js';
import {reservedUrbanLot} from './urban-context.js';

export function cityBackdrop(rng,existing,trees){
 const blocks=[],yards=[];
 const paint=[0xc2ac93,0xc4bdb0,0xb8b3a5,0xd9c7ac,0xd6b29b,0xc4b298,0xa7a5a0,0xb7b3aa];
 for(let i=-6;i<=6;i++)for(let j=-10;j<=10;j++){
  const id=121000+(i+6)*2100+(j+10)*90;
  const cx=i*65+6,cz=j*39+10;
  const radius=Math.hypot(cx,cz);
  if(radius>325+62*rng(id)||radius<115||rng(id+1)<.09)continue;
  const wide=rng(id+2)<.23,cols=wide?3:5,span=56/cols;
  for(let row=0;row<2;row++)for(let col=0;col<cols;col++){
   const k=id+5+8*(col+row*cols);
   if(rng(k)<.12)continue;
   const w=span-.8-2.7*rng(k+1),d=9+5*rng(k+2);
   const x=cx-28+span*(col+.5),z=cz+(row?1:-1)*(7.6+rng(k+3));
   if(precinctReserved(x,z,w,d)||reservedUrbanLot(x,z,w,d)||overlapsRoad(x,z,w,d))continue;
   if(existing.some(p=>Math.abs(x-p.x)<(w+p.w)/2+2&&Math.abs(z-p.z)<(d+p.d)/2+3))continue;
   if(trees.some(([u,v])=>Math.abs(x-u)<w/2+2&&Math.abs(z-v)<d/2+2))continue;
   const h=2.9+rng(k+4)*.8+(rng(k+5)<.32?2.65:0);
   const c=paint[Math.floor(paint.length*rng(k+6))];
   blocks.push({x,z,h,w,d,c});
   yards.push({x,z,w:span,d:16});
  }
 }
 return {blocks,yards};
}

// One shared atlas. Side faces use a shaded facade and the top uses folded
// metal, parapet shadows and roof hardware, visible in the high aerial view.
function cityAtlas(T,rng){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#d6d2cc';ctx.fillRect(0,0,256,128);
 for(let x=0;x<256;x+=4){
  ctx.fillStyle=x%32?'#c5c3bc':'#a9a49d';ctx.fillRect(x,0,1,128);
 }
 ctx.fillStyle='#948d82';ctx.fillRect(0,0,256,6);ctx.fillRect(0,0,4,128);
 ctx.fillStyle='#aea9a0';ctx.fillRect(149,31,60,44);
 ctx.fillStyle='#f5eee0';ctx.fillRect(147,38,55,40);
 ctx.fillStyle='#fffdfb';ctx.fillRect(0,128,256,128);
 ctx.fillStyle='#a9a6a4';ctx.fillRect(0,128,256,12);
 ctx.fillStyle='#c6c1b9';ctx.fillRect(0,232,256,24);
 for(let i=0;i<4;i++){
  const x=14+i*62;
  ctx.fillStyle='#716f6a';ctx.fillRect(x,159,38,i===0?97:49);
  if(i>0){
   ctx.fillStyle='#98a2a4';ctx.fillRect(x+3,165,32,40);
   ctx.fillStyle='#dfded8';ctx.fillRect(x+18,162,3,45);
   ctx.fillRect(x-2,207,42,4);
  }
 }
 for(let i=0;i<1300;i++){ctx.fillStyle=i%2?'#fff1':'#381b1412';ctx.fillRect(rng(180500+i)*256,rng(182000+i)*256,2,2);}
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 return tex;
}
export function addBackdrop(T,scene,backdrop,rng){
 const g=new T.BoxGeometry(),{uv,normal}=g.attributes;
 for(let i=0;i<uv.count;i++)uv.setY(i,(normal.getY(i)>.5?.515:.015)+uv.getY(i)*.47);
 const mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial({map:cityAtlas(T,rng)}),backdrop.blocks.length);
 const matrix=new T.Matrix4(),tint=new T.Color();
 backdrop.blocks.forEach(({x,z,w,d,h,c},i)=>{
  matrix.makeScale(w,h+.1,d).setPosition(x,h/2-.05,z);
  mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint.set(c));
 });
 mesh.name='Calama · manzanas de fondo aproximadas';mesh.computeBoundingSphere();scene.add(mesh);
}

// One ground texture captures occupancy around the city at about 80 cm/texel.
// Repaint only when the sun changes. The soil shader uses the same coordinates
// on adjacent ground slabs, regardless of the different box transforms.
export function urbanGround(T,backdrop,buildings,trees,rng){
 const size=1024,span=832,c=document.createElement('canvas');c.width=c.height=size;
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 ctx.setTransform(size/span,0,0,size/span,size/2,size/2);
 const houses=[...backdrop.blocks,...buildings];
 function refresh(sun){
  ctx.fillStyle='#fff';ctx.fillRect(-span/2,-span/2,span,span);
  for(let i=0;i<2600;i++){
   ctx.fillStyle=i%3?'#6838140a':'#655d5c10';
   const x=rng(190000+i)*818-409,z=rng(193000+i)*818-409;
   ctx.beginPath();ctx.ellipse(x,z,1+rng(196000+i)*11,.7+rng(199000+i)*4,x*.017,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#73645544';
  for(const {x,z,w,d} of backdrop.yards)ctx.fillRect(x-w/2,z-d/2,w,d);
  const scale=sun?Math.min(1/sun[1],2.2/Math.hypot(sun[0],sun[2])):0;
  for(const {x,z,w,d,h} of houses){
   const left=x-w/2,right=x+w/2,top=z-d/2,bottom=z+d/2;
   ctx.fillStyle='#58453433';ctx.fillRect(left-1,top-1,w+2,d+2);
   if(!sun)continue;
   const dx=-sun[0]*scale*h,dz=-sun[2]*scale*h;
   const a=dx>0?left:right,b=dz>0?top:bottom;
   const u=2*x-a,v=2*z-b;
   ctx.fillStyle='#332e2b66';ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(u,b);
   ctx.lineTo(u+dx,b+dz);ctx.lineTo(u+dx,v+dz);ctx.lineTo(a+dx,v+dz);ctx.lineTo(a,v);ctx.fill();
  }
  for(const [x,z,h] of trees){
   const r=h*.41,dx=sun?-sun[0]*scale*h*.62:0,dz=sun?-sun[2]*scale*h*.62:0;
   for(const [px,pz,rad] of [[x,z,r*.53],[x+dx,z+dz,r]]){
    const g=ctx.createRadialGradient(px,pz,0,px,pz,rad);
    g.addColorStop(0,'#26231998');g.addColorStop(.68,'#39342660');g.addColorStop(1,'#39342600');
    ctx.fillStyle=g;ctx.fillRect(px-rad,pz-rad,rad*2,rad*2);
   }
  }
  // Keep clamped texture edges neutral on the outer desert.
  ctx.strokeStyle='#fff';ctx.lineWidth=12;ctx.strokeRect(-span/2,-span/2,span,span);
  map.needsUpdate=true;
 }
 function apply(material,outer=false){
  material.map=map;
  if(outer)material.transparent=true;
  material.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec4 soilPosition=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    soilPosition=instanceMatrix*soilPosition;
    #endif
    vMapUv=vec2(.5)+(modelMatrix*soilPosition).xz*vec2(1.,-1.)/${span}.;`);
   // Beyond both sets of homes, blend the finite ground into the same
   // skydome seen above the ridgeline. Keep the urban floor fully opaque.
   if(outer)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float soilRadius=length((vMapUv-.5)*${span}.);
    diffuseColor.a*=1.-smoothstep(535.,862.,soilRadius);
    #include <opaque_fragment>`);
  };
  material.customProgramCacheKey=()=> 'zdd-soil-141-'+outer;
 }
 return {refresh,apply};
}
