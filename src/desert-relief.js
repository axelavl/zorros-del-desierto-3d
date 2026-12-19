// Two modeled ridgelines around the Loa basin. Distances and erosion are
// visual estimates, not a DEM. All angular functions close across north.
const TAU=2*Math.PI;
const circular=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const ranges=[
 [[.22,.54,10],[1.22,.35,22],[2.62,.48,12],[3.72,.72,8],[5.22,.55,16]],
 [[.15,.62,26],[1.22,.64,38],[2.85,.78,19],[4.25,.49,32],[5.62,.60,24]]
];
const clamp=x=>Math.max(0,Math.min(1,x));
function relief(angle,steps,seed){
 const x=(angle/TAU-Math.floor(angle/TAU))*steps,i=Math.floor(x),t=x-i;
 const knot=j=>{
  const n=Math.sin((j%steps)*79.73+seed*21.31)*34532.3;
  return 2*(n-Math.floor(n))-1;
 };
 const a=knot(i);
 return a+(knot(i+1)-a)*t*t*(3-2*t);
}
export function desertProfile(angle,layer){
 const envelope=ranges[layer].reduce((h,[center,width,peak])=>h+peak*Math.exp(-Math.pow(circular(angle,center)/width,2)*2.1),0);
 const eroded=.94+.17*relief(angle,26,layer+1)+.097*relief(angle,83,layer+3)+.056*relief(angle,198,layer+5);
 return (.24+envelope)*eroded;
}
export function desertVertex(angle,t,layer){
 // Continuous alluvial skirt with projecting foothills and long gaps between
 // ranges. Leave space for low residential blocks on the valley floor.
 const base=layer?554:438,depth=layer?246:195;
 const toe=relief(angle,8,layer+10),offset=relief(angle,19,layer+11);
 const rho=base+depth*t+toe*(layer?56:24)+offset*12;
 const crest=.51+.15*relief(angle,24,layer+9)+.068*offset;
 const rise=t<=crest?t/crest:(1-t)/(1-crest);
 const slope=Math.pow(clamp(rise),t<=crest?1.65:.93);
 const bend=angle+.04*Math.sin(9*angle+5*t)+.009*Math.cos(34*angle+t*9);
 const fold=relief(bend,102,layer+15);
 const channel=1-Math.abs(relief(bend+.005*t,187,layer+21));
 const wash=channel**5;
 const erosion=1+(.20*fold-.16*wash)*Math.sin(t*Math.PI);
 const y=desertProfile(angle,layer)*slope*erosion-.16;
 const vein=Math.sin(y*1.38+offset*4+toe*2);
 const tone=1+clamp(slope*3)*(.105*fold-.16*wash+.062*vein+.047*relief(bend,251,17));
 return {x:Math.cos(angle)*rho,y,z:Math.sin(angle)*rho,tone};
}
export function desertMeshData(layer,N=320,R=10){
 const vertices=[],indices=[],tones=[];
 for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){
  const p=desertVertex(i*TAU/N,j/R,layer);vertices.push(p.x,p.y,p.z);tones.push(p.tone);
  if(j<R&&i<N){const k=j*(N+1)+i;indices.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}
 }
 return {vertices,indices,tones};
}
