// Preserve the existing approximate street centerlines; not a survey.
export const roads=[
 {points:[[-175,-78],[-80,-78],[15,-78],[62,-78],[79,-72],[92,-56],[105,-31],[114,0],[120,37],[125,90],[130,145]],half:5.8},
 {points:[[-98,-123],[-98,-78],[-98,0],[-98,94],[-98,145]],half:5.8},
 {points:[[-220,145],[-98,145],[35,145],[130,145],[220,145]],half:5.4},
 {points:[[-220,-123],[-98,-123]],half:5.5},
 {points:[[-210,94],[-104,94]],half:4.5},
 // Local secondary street beyond the vacant parcel, approximate aerial alignment.
 {points:[[-174,-123],[-174,-78],[-174,0],[-174,94],[-174,145]],half:4.3}
];
export const junctions=[[-98,-78],[-98,-123],[-98,94],[-98,145],[130,145],[-174,-123],[-174,-78],[-174,94],[-174,145]];
export function nearJunction(x,z){return junctions.some(([a,b])=>Math.hypot(x-a,z-b)<8.2);}
export function segments(points){return points.slice(1).map(([X,Z],i)=>{const [x,z]=points[i],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);return {x,z,X,Z,len,ux:dx/len,uz:dz/len};});}
export function roadDistance(x,z,s){const t=Math.max(0,Math.min(s.len,(x-s.x)*s.ux+(z-s.z)*s.uz));return Math.hypot(x-s.x-t*s.ux,z-s.z-t*s.uz);}
export function overlapsRoad(x,z,w=0,d=0,pad=0){
 const radius=Math.hypot(w,d)/2;
 return roads.some(r=>segments(r.points).some(s=>roadDistance(x,z,s)<r.half+2.3+radius+pad));
}
export function ribbonEdges(points,offset){
 const ss=segments(points);
 return points.map(([x,z],i)=>{
  const a=ss[Math.max(0,i-1)],b=ss[Math.min(ss.length-1,i)];
  const nx=-a.uz-b.uz,nz=a.ux+b.ux,n=Math.hypot(nx,nz);
  if(n<1e-8)return [x-a.uz*offset,z+a.ux*offset];
  const mx=nx/n,mz=nz/n,scale=offset/Math.max(.5,mx*(-b.uz)+mz*b.ux);
  return [x+mx*scale,z+mz*scale];
 });
}
export function streetRibbon(points,lo,hi){
 const a=ribbonEdges(points,lo),b=ribbonEdges(points,hi),vertices=[],indices=[];
 for(let i=0;i<points.length;i++){
  vertices.push(...a[i],...b[i]);
  if(i){const k=2*(i-1);indices.push(k,k+2,k+1,k+1,k+2,k+3);}
 }
 return {vertices,indices};
}
export function exteriorLights(){
 // Illustrative positions along the modeled roads, not verified individual posts.
 const list=[];
 for(const [x,z,dx,dz] of [[-105.4,-52,1,0],[-105.4,-17,1,0],[-105.4,19,1,0],[-105.4,55,1,0],[-105.4,115,1,0],[-53,138.2,0,1],[-13,138.2,0,1],[27,138.2,0,1],[67,138.2,0,1],[105,138.2,0,1]])if(!nearJunction(x,z))list.push({x,z,dx,dz});
 return list;
}

