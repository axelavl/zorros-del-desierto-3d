// Match-day interpretation of the supplied Galería Sur photograph.
// All coordinates are model metres; these are simulated attendance values.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
export function southIntensity(u){return 1-smooth(10,38.5,Math.abs(u));}
export function southOccupancy(s){
 const core=southIntensity(s.u),row=clamp((s.v-58)/18,0,1);
 const cluster=.026*Math.sin(s.u*.29+s.v*.52)+.022*Math.cos(s.u*.57-s.v*.26);
 return clamp(.58+.414*core+.018*(1-row)+cluster*(1-.78*core),.50,1);
}
export function southStanding(s){
 const core=southIntensity(s.u),wave=.045*Math.sin(s.u*.3+s.v*.49);
 return clamp(.36+.60*core+wave,.30,.995);
}
export function southFanVariant(standing,index,rng){
 // Favor orange/red shirts and raised arms. Preserve dark and pale accents.
 const choices=standing?[12,12,12,12,13,13,10,10,11,14,15]:[0,0,1,2,7,7,8,8,6,3,4,5,9];
 return choices[Math.min(choices.length-1,Math.floor(rng(index+500)*choices.length))];
}
export function southCrowdStats(gallery,fans,isStanding,rng){
 const bands=[{label:'centro',min:0,max:12,places:0,occupied:0,standing:0},{label:'intermedio',min:12,max:27,places:0,occupied:0,standing:0},{label:'costados',min:27,max:Infinity,places:0,occupied:0,standing:0}];
 const band=s=>bands.find(b=>Math.abs(s.u)>=b.min&&Math.abs(s.u)<b.max);
 for(const s of gallery)if(s.side===-2)band(s).places++;
 fans.forEach((s,i)=>{if(s.side===-2){const b=band(s);b.occupied++;if(isStanding(s,i,rng))b.standing++;}});
 return bands;
}
export function selectGalleryFlags(fans,isStanding,rng){
 const selected=[];
 for(const side of [-2,2]){
  const candidates=fans.map((s,i)=>({s,i})).filter(({s,i})=>s.side===side&&isStanding(s,i,rng)&&s.v>=59.7&&s.v<=73.6&&[-26,-9,9,26].every(a=>Math.abs(s.u-a)>2.1));
  candidates.forEach(c=>c.rank=rng(c.i+672)+(side===-2?.45*southIntensity(c.s.u):0));
  candidates.sort((a,b)=>b.rank-a.rank||a.i-b.i);
  const max=side===-2?19:4,spacing=side===-2?4.0:5.0;
  // Separate near, middle and upper rows, so flags don't all land in front.
  for(const [lo,hi,limit] of [[59.7,64.4,side===-2?6:1],[64.4,69.1,side===-2?7:2],[69.1,73.6,side===-2?6:1]]){
   let count=0;
   for(const c of candidates){
    if(count>=limit||selected.filter(q=>q.s.side===side).length>=max)break;
    if(c.s.v<lo||c.s.v>=hi||selected.some(q=>q.s.side===side&&Math.hypot(q.s.u-c.s.u,q.s.v-c.s.v)<spacing))continue;
    selected.push(c);count++;
   }
  }
 }
 return selected;
}
// Rear screen: leave the central LED screen unblocked; approximate fabric
// lengths/phrases from the photograph rather than inventing exact artwork.
export function southRearBanners(g,screen){
 const ranges=[[-37.5,-28.6,'ORGULLO LOÍNO'],[-28.2,-18.9,'VAMOS ZORROS'],[-18.5,-10,'LOS LOÍNOS'],[-9.6,-3.2,'INDEPE'],[5.2,15.5,'FUGITIVOS'],[15.9,24.9,'COBRELOA'],[25.3,32.8,'CALAMA'],[33.2,37.5,'ZDD']];
 const min=g.score.u-g.score.w/2-.55,max=g.score.u+g.score.w/2+.55;
 return ranges.map(([a,b,words],i)=>{
  if(a<max&&b>min){if(a<min)b=min;else a=max;}
  return {u:(a+b)/2,w:b-a,h:.83+(i%3)*.11,y:screen.base+1.14+(i%2)*.10,v:screen.v-.23,words,style:i%4};
 }).filter(b=>b.w>2);
}
// Ground ribbons, confined around the South goal. No new obstacles.
export function southRibbonPaths(rng,count=38){
 const paths=[];
 for(let i=0;i<count;i++){
  const x0=-54.8+rng(i+6410)*10.3,z0=(rng(i+6510)-.5)*26,length=1.15+rng(i+6610)*4.2,angle=rng(i+6710)*Math.PI*2;
  const p=[];for(let j=0;j<=18;j++){
   const t=j/18,curl=Math.sin(t*(6.3+rng(i+6810)*6)+i*.9)*(.12+.15*Math.sin(t*Math.PI));
   const x=clamp(x0+Math.cos(angle)*length*t-Math.sin(angle)*curl,-56.0,-41.0),z=clamp(z0+Math.sin(angle)*length*t+Math.cos(angle)*curl,-15,15);
   p.push([x,(x>=-52.5&&x<=52.5?.16:.145)+.012,z]);
  }
  paths.push({points:p,width:.028+rng(i+6910)*.037});
 }
 return paths;
}
export function addSouthRibbons(T,group,rng){
 const paths=southRibbonPaths(rng),vertices=[],indices=[];
 for(const {points,width} of paths){
  const o=vertices.length/3;
  for(let i=0;i<points.length;i++){
   const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
   for(const sign of [-1,1])vertices.push(p[0]+sign*dz/l*width/2,p[1],p[2]-sign*dx/l*width/2);
   if(i<points.length-1){const k=o+i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:0xeae7dc,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));
 mesh.receiveShadow=true;group.add(mesh);return paths.length;
}
// Used by both near and distant instanced supporters. Only the South upper
// body shares a chant rhythm; legs retain their original tread contact.
export function applyCrowdMovement(shader,time,motion){
 shader.uniforms.uCrowdTime=time;shader.uniforms.uCrowdMotion=motion;
 shader.vertexShader='uniform float uCrowdTime;\nuniform float uCrowdMotion;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 if(uCrowdMotion>.5){
  vec2 zddCell=floor(instanceMatrix[3].xz/3.4);
  float zddPhase=dot(zddCell,vec2(.69,1.13))+dot(instanceMatrix[3].xz,vec2(.07,.11));
  float zddWeight=smoothstep(.45,1.28,position.y);
  float zddPerson=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.9898,7.153,78.233)))*43758.5453);
  float zddIndividual=zddPerson*6.283185;
  transformed.x+=zddWeight*(.017*sin(uCrowdTime*1.8+zddPhase)+.013*sin(uCrowdTime*(.73+zddPerson*.41)+zddIndividual));
  transformed.z+=zddWeight*(.012*sin(uCrowdTime*2.1+zddPhase*.8)+.011*sin(uCrowdTime*1.2+zddIndividual));
  // South is negative X, lateral coordinate is Z. A rhythmic central block
  // fades into independent swaying toward both outer corners.
  float zddSouth=1.-step(-57.,instanceMatrix[3].x);
  float zddCore=(1.-smoothstep(10.,38.,abs(instanceMatrix[3].z)))*zddSouth;
  float zddStanding=smoothstep(.94,1.46,position.y);
  // Intermittent chanting waves move from the center toward the wings,
  // with a small independent phase per person rather than uniform bouncing.
  float zddDistance=abs(instanceMatrix[3].z);
  float zddWave=.40+.60*smoothstep(-.2,.85,sin(uCrowdTime*.47-zddDistance*.075));
  float zddBeat=max(0.,sin(uCrowdTime*5.7-zddDistance*.072+zddPhase*.29+zddPerson*.62));
  float zddHands=smoothstep(1.42,1.91,position.y);
  transformed.y+=zddStanding*(.019*sin(uCrowdTime*3.2+zddPhase)+zddCore*.069*zddWave*zddBeat);
  transformed.x+=zddCore*zddStanding*.034*zddWave*sin(uCrowdTime*5.7+zddPhase);
  transformed.z+=zddCore*zddStanding*.026*zddWave*sin(uCrowdTime*4.4+zddPhase);
  transformed.x+=zddCore*zddHands*.035*sin(uCrowdTime*4.8+zddIndividual);
  transformed.z+=zddCore*zddHands*.023*cos(uCrowdTime*4.2+zddIndividual);
 }
 #endif`);
}
