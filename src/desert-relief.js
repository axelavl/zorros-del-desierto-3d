// Interpretación de un horizonte árido de cuenca: no es un levantamiento DEM.
// Siluetas quebradas, abanicos suaves y capas atmosféricas; sin montañas repetidas.
const TAU=2*Math.PI;
const circular=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const ranges=[
 [[.22,.54,10],[1.22,.35,22],[2.62,.48,12],[3.72,.72,8],[5.22,.55,16]],
 [[.15,.62,26],[1.22,.64,38],[2.85,.78,19],[4.25,.49,32],[5.62,.60,24]]
];
export function desertProfile(angle,layer){
 const clusters=ranges[layer];
 const envelope=clusters.reduce((h,[center,width,peak])=>h+peak*Math.exp(-Math.pow(circular(angle,center)/width,2)*2.1),0);
 const eroded=.82+.10*Math.sin(19*angle+layer)+.055*Math.cos(43*angle+2*layer)+.025*Math.sin(77*angle);
 return 1.8+envelope*eroded;
}
export function desertVertex(angle,t,layer){
 const base=layer?395:250,depth=layer?200:134;
 const rho=base+depth*t+13*Math.sin(angle*3+layer)+7*Math.cos(angle*7-layer);
 const crest=.39+.075*Math.sin(angle*7+layer);
 const s=t<=crest?t/crest:(1-t)/(1-crest);
 const slope=Math.pow(Math.max(0,s),t<=crest?1.8:.95);
 const erosion=1+.06*Math.sin(angle*61+t*7)+.045*Math.sin(angle*29-t*18);
 const y=desertProfile(angle,layer)*slope*erosion-.15;
 const bands=.96+.055*Math.sin(t*18+angle*1.6)+.028*Math.sin(t*43+angle*9)+.045*Math.cos(angle*31+t*5);
 return {x:Math.cos(angle)*rho,y,z:Math.sin(angle)*rho,tone:bands};
}
export function desertMeshData(layer,N=320,R=10){
 const vertices=[],indices=[],tones=[];
 for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){
  const p=desertVertex(i*TAU/N,j/R,layer);vertices.push(p.x,p.y,p.z);tones.push(p.tone);
  if(j<R&&i<N){const k=j*(N+1)+i;indices.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}
 }
 return {vertices,indices,tones};
}
