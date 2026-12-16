import {FIELD_GATE_HALF} from './field-access.js';
// Galería Sur, reference 99694.jpg. Approximate model dimensions; no photo redistributed.
export const southFront={"v":57.6,"base":1.14,"vertical":1.84,"topRise":0.4,"topLean":0.28,"barrierV":56.94,"barrierHeight":1.32,"aisles":[-26,-9,9,26]};
export const southBanners=[{"u":-18.35,"w":10.8,"words":"VAMOS ZORROS"},{"u":-0.85,"w":12,"words":"TE ALENTARÉ HASTA LA MUERTE"},{"u":16.65,"w":10.8,"words":"ARRIBA COBRELOA"}];
export function addSouthFront(T,scene,{S,beam,world,mat,renderer}){
 const f=southFront,frame=mat(0xb0b7b8,.76,.26),foot=mat(0xbc4c27,.84,.18);
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 x.fillStyle='#000';x.fillRect(0,0,256,256);x.fillStyle='#fff';
 for(let i=0;i<256;i+=16)x.fillRect(i,0,2,256);for(let i=0;i<256;i+=64)x.fillRect(0,i,256,2);
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const meshMat=new T.MeshStandardMaterial({color:0xb3b9ba,alphaMap:tex,alphaTest:.37,side:T.DoubleSide,metalness:.42,roughness:.69});
 const pos=[],uv=[],idx=[],L=(a,b,w,m=frame)=>beam(world(-2,...a),world(-2,...b),w,m);
 function panel(a,b,y0,y1,v0,v1){
  const k=pos.length/3;for(const p of [[a,y0,v0],[b,y0,v0],[b,y1,v1],[a,y1,v1]])pos.push(...world(-2,...p));
  const w=(b-a)/1.28,h=Math.hypot(y1-y0,v1-v0)/1.28;uv.push(0,0,w,0,w,h,0,h);idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 function spans(a,b,holes,fn){let left=a;for(const [l,r] of holes){if(l>left)fn(left,Math.min(l,b));left=Math.max(left,r);}if(left<b)fn(left,b);}
 const y=f.base+f.vertical,top=y+f.topRise,v=f.v,tip=v-f.topLean;
 spans(-37,37,f.aisles.map(a=>[a-FIELD_GATE_HALF,a+FIELD_GATE_HALF]),(a,b)=>{
  for(let l=a;l<b-.001;l+=2.1){const r=Math.min(l+2.1,b);
   panel(l,r,f.base,y,v,v);panel(l,r,y,top,v,tip);
   for(const yy of [f.base+.04,f.base+.86,y])L([l,yy,v],[r,yy,v],.072);
   L([l,top,tip],[r,top,tip],.060);
   for(const u of [l,r]){L([u,f.base-.64,v],[u,y,v],.085);L([u,y,v],[u,top,tip],.057);S(-2,u,f.base-.48,v-.05,.14,.22,.045,frame,false);}
  }
 });
 spans(-37,37,f.aisles.map(a=>[a-3.80,a+1.35]),(a,b)=>{
  for(let l=a;l<b-.001;l+=2.4){const r=Math.min(l+2.4,b),vb=f.barrierV,h=f.barrierHeight;
   panel(l,r,.12,h,vb,vb);
   for(const yy of [.13,h])L([l,yy,vb],[r,yy,vb],.042,foot);
   for(const u of [l,r]){L([u,.04,vb],[u,h,vb],.062,foot);S(-2,u,.035,vb,.12,.07,.52,foot,false);}
  }
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const mesh=new T.Mesh(g,meshMat);mesh.receiveShadow=true;scene.add(mesh);
 return {height:top,portable:true,banners:southBanners.length};
}
