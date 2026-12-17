// Fit actual architectural landmarks to the viewport, with a little breathing room.
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const normal=a=>{const len=Math.hypot(...a)||1;return a.map(v=>v/len)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function frameBounds(p,t,points,aspect,margin=1.12,minFov=50){
 const f=normal(t.map((v,i)=>v-p[i])),r=normal(cross(f,[0,1,0])),u=cross(r,f);
 let limit=0;
 for(const point of points){const delta=point.map((v,i)=>v-p[i]),depth=dot(delta,f);
  if(depth<=.12)continue;
  limit=Math.max(limit,Math.abs(dot(delta,u))/depth,Math.abs(dot(delta,r))/(depth*Math.max(.20,aspect)));
 }
 return Math.max(minFov,Math.min(155,2*Math.atan(limit*margin)*180/Math.PI));
}
export function galleryBounds(g,side){
 const points=[],sign=Math.sign(side),top=1+(g.rows-1)*g.rise+g.rearScreenBaseOffset+g.rearScreenHeight,rear=g.front+g.rows*g.depth;
 for(const x of [g.front,rear])for(const z of [-g.length/2,g.length/2])for(const y of [0,x===g.front?3.5:top])points.push([sign*x,y,z]);
 if(side===-2){const s=g.score;for(const y of [s.y-s.h/2,s.y+s.h/2])for(const z of [s.u-s.w/2,s.u+s.w/2])points.push([-s.v+.161,y,z]);}
 return points;
}


