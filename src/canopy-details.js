import {galleryScreenLayout} from './gallery-panels.js';
// Corner connections from the existing canopy end and gallery rear screen.
// The open space below remains free of extra cross-bracing.
export function cornerBays(side,g){
 const sign=Math.sign(side),rows=sign<0?22:21,roofH=1+rows*.49+(sign<0?5:3.1)+.27;
 const q=galleryScreenLayout(g);
 const from=[sign*q.v,q.top,sign*q.edge];
 const to=[sign*(sign<0?74:68),roofH,sign*(39+rows*.86-13)];
 const bottom=q.base;
 const distance=Math.hypot(to[0]-from[0],to[2]-from[2]),count=Math.max(2,Math.ceil(distance/2.3));
 const at=t=>from.map((v,i)=>v+(to[i]-v)*t);
 return Array.from({length:count},(_,i)=>{const a=at(i/count),b=at((i+1)/count);return {a,b,c:[b[0],bottom,b[2]],d:[a[0],bottom,a[2]]};});
}
export function addCornerBays(T,scene,g,{beam,rust,material}){
 let panels=0;
 for(const side of [-2,2]){
  const bays=cornerBays(side,g);
  for(const {a,b,c,d} of bays){
   for(const [p,q,w] of [[a,b,.14],[c,d,.14],[a,d,.12],[a,c,.075],[b,d,.075]])beam(p,q,w,rust);
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));
   const w=Math.hypot(b[0]-a[0],b[2]-a[2]),module=galleryScreenLayout(g).width;
   for(const f of [.31,.65])beam(d.map((v,i)=>v+(a[i]-v)*f),c.map((v,i)=>v+(b[i]-v)*f),.065,rust);
   geo.setAttribute('uv',new T.Float32BufferAttribute([0,1,w/module,1,w/module,0,0,0],2));
   geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
   const panel=new T.Mesh(geo,material);panel.receiveShadow=true;scene.add(panel);panels++;
  }
  const last=bays.at(-1);beam(last.b,last.c,.12,rust);
 }
 return panels;
}

