import {insideGoalEnvelope} from './pitch-detail.js';
import {pacificoRooms} from './pacifico-boxes.js';
import {southOccupancy,southStanding} from './south-support.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Illustrative match-day distribution; no attendance or staffing estimate.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function occupancy(s){
 if(s.side===-2)return southOccupancy(s);
 const end=Math.abs(s.side)===2,base=s.side===-2?.88:s.side===2?.50:s.vip?.61:.69;
 const group=.10*Math.sin(s.u*.22+s.v*.19)+.065*Math.cos(s.u*.43-s.v*.34);
 const center=end?0:.075*(1-Math.min(1,Math.abs(s.u)/55));
 return clamp(base+group+center,.18,.97);
}
export function standingChance(s){
 if(s.vip)return 0;
 if(s.side===-2)return southStanding(s);
 const base=s.side===-2?.60:s.side===2?.24:.16;
 return clamp(base+.13*Math.sin(s.u*.25+s.v*.21)+.05*Math.cos(s.u*.12-s.v*.52),.025,.84);
}
export function isStanding(s,i,rng){return !s.vip&&rng(i+602)<standingChance(s);}
export function bannerSlot(side,u,w,accesses,minimum=3.0){
 let spans=[[u-w/2,u+w/2]];
 const cuts=accesses.filter(a=>a.side===side).map(a=>side===-2?[a.center-4.0,a.center+1.55]:[a.center-.85,a.center+.85]);
 if(side===-1)cuts.push([-3,3]);
 for(const [l,r] of cuts)spans=spans.flatMap(([a,b])=>r<=a||l>=b?[[a,b]]:[[a,Math.max(a,l)],[Math.min(b,r),b]].filter(([x,y])=>y-x>1e-6));
 spans.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));
 if(!spans.length||spans[0][1]-spans[0][0]<minimum)return null;
 const [a,b]=spans[0];return {u:(a+b)/2,w:b-a};
}
export function ambienceLayout(cv,cy,accesses,rng){
 const people=[];
 // Stand on the existing suite slab, in front of worktops, clear of mullions.
 for(const [i,room] of pacificoRooms().filter(r=>r.kind==='palco').entries()){
  const center=room.u;
  if(rng(i+2300)<.23)continue;
  const n=1+Math.floor(rng(i+2400)*3);
  for(let j=0;j<n;j++)people.push({role:'suite',side:-1,u:center+[-1.48,.12,1.48][j],y:cy-.88,v:cv-(j===1?.65:1.05),variant:Math.floor(rng(i*3+j+2500)*3)});
 }
 // Turf apron, not the pitch, bench pits or stair flights.
 for(const side of [-1,1,-2,2]){
  const end=Math.abs(side)===2,v=end?54.1:35.1;
  for(const u of end?[-25,-14,Math.sign(side)*6.8,14,25]:[-48,-36,-23,-7,7,23,36,48]){
   if(end&&insideGoalEnvelope(v,u,.65))continue;
   if(accesses.some(a=>a.side===side&&u>a.center-4.0&&u<a.center+1.6))continue;
   people.push({role:'security',side,u,y:.145,v,variant:3});
  }
 }
 // Technical support near the touchline, separated from security and the dugouts.
 for(const u of [-12,12])people.push({role:'staff',side:-1,u,y:.145,v:34.7,variant:4});
 return people;
}
export function addMatchAmbience(T,group,world,people,rng){
 const color=new T.Color(),dummy=new T.Object3D();
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.91});
 const palette=[0xd36a32,0x39424b,0xe0ded5,0x252d32,0x223b50];
 const bins=Array.from({length:5},()=>[]);
 people.forEach((p,i)=>bins[p.variant].push({p,i}));
 function model(k,coarse=false){
  const parts=[];
  function part(g,x,y,z,w,h,d,c){
   g.scale(w,h,d);g.translate(x,y,z);const n=g.attributes.position.count,cs=new Float32Array(n*3);color.set(c);
   for(let i=0;i<n;i++)cs.set([color.r,color.g,color.b],i*3);
   g.setAttribute('color',new T.BufferAttribute(cs,3));parts.push(g);
  }
  const ell=(x,y,z,w,h,d,c)=>part(new T.SphereGeometry(1,coarse?6:8,coarse?3:5),x,y,z,w,h,d,c);
  const box=(x,y,z,w,h,d,c)=>part(new T.BoxGeometry(1,1,1),x,y,z,w,h,d,c);
  const skin=[0xb78362,0x996b50,0xc99e7d,0xb78362,0xa97556][k],pants=0x293139,shirt=palette[k];
  ell(0,1.26,0,.184,.28,.105,shirt);
  ell(0,1.65,.018,.086,.116,.087,skin);
  ell(0,1.704,-.008,.089,.067,.089,0x302923);
  ell(0,1.49,0,.05,.071,.049,skin);
  ell(0,1.01,0,.146,.118,.10,pants);
  for(const sign of [-1,1]){
   ell(sign*.082,.76,0,.077,.27,.077,pants);
   ell(sign*.089,.32,.02,.055,.26,.06,pants);
   ell(sign*.09,.055,.065,.064,.055,.109,0x262a2b);
   ell(sign*.183,1.27,.005,.069,.18,.068,shirt);
   ell(sign*.204,1.02,.038,.045,.13,.045,skin);
  }
  if(k===3){
   // High-visibility vest with reflective bands, not a police uniform.
   box(0,1.275,.10,.30,.37,.038,0xe5e93b);box(0,1.275,-.10,.30,.37,.038,0xe5e93b);
   for(const z of [-.125,.125])for(const y of [1.17,1.25])box(0,y,z,.30,.035,.013,0xc9cdd0);
   for(const sign of [-1,1])box(sign*.115,1.43,0,.07,.16,.21,0xe5e93b);
  }
  if(k===4){box(.14,1.15,.14,.20,.25,.09,0x343c42);box(.14,1.15,.19,.14,.19,.014,0xc9cbc5);}
  const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());if(!g)throw Error('Invalid ambience geometry');g.computeBoundingSphere();return g;
 }
 let batches=0;const lods=[];
 for(let k=0;k<bins.length;k++){
  const items=bins[k];if(!items.length)continue;
  const low=model(k,true),mesh=new T.InstancedMesh(low,material,items.length);lods.push({mesh,low,high:null,k});
  items.forEach(({p,i},j)=>{
   dummy.position.set(...world(p.side,p.u,p.y,p.v));
   const angle=p.side===1?Math.PI:p.side===-1?0:p.side===2?-Math.PI/2:Math.PI/2;
   dummy.rotation.set(0,angle+(rng(i+2600)-.5)*(p.role==='suite'?.8:1.2),0);
   const size=.89+.13*rng(i+2700);dummy.scale.set(size,size,size);dummy.updateMatrix();mesh.setMatrixAt(j,dummy.matrix);
  });
  mesh.receiveShadow=true;mesh.castShadow=false;mesh.computeBoundingSphere();group.add(mesh);batches++;
 }
 return {setQuality(q,mobile=false){const coarse=q==='low'||(q==='auto'&&mobile);for(const l of lods){if(!coarse&&!l.high)l.high=model(l.k,false);const g=coarse?l.low:l.high;if(l.mesh.geometry!==g){l.mesh.geometry=g;l.mesh.computeBoundingSphere();}}},get stats(){return {suite:people.filter(p=>p.role==='suite').length,security:people.filter(p=>p.role==='security').length,staff:people.filter(p=>p.role==='staff').length,batches,triangles:lods.reduce((n,l)=>n+l.mesh.count*l.mesh.geometry.index.count/3,0)};}};
}

