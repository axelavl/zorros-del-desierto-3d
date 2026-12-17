// Interpretación visual de la fotografía 99358 y del dron 99383.
// No es catastro: se reproducen agrupaciones, densidades, alturas y tipologías,
// no domicilios, deslindes ni coordenadas exactos.
import {overlapsRoad} from './street-layout.js';
import {reservedUrbanLot} from './urban-context.js';
export const openGround=[
 {x:-140,z:0,w:58,d:125,c:0xc5b7a2},
 {x:2,z:-105,w:180,d:37,c:0xc7b9a3},
 {x:39,z:-136,w:62,d:22,c:0xbdae99}
];
export const neighborhoodTrees=[
 // Aquatic park / Andes shade and isolated trees in the dry plots.
 [-51,80,8.5],[-42,79,7.4],[-29,79,8.1],[-13,79,7.2],[0,79,8.8],[16,79,7.5],[34,79,7.9],[52,81,8.6],
 [-125,-47,5.4],[-150,-26,7],[-132,12,5.4],[-152,47,6.5],[-119,51,5.5],
 [-66,-111,7],[-42,-115,6],[-12,-118,5.8],[24,-116,6.3],[55,-113,6.8],
 [82,77,6.3],[86,95,7.4],[72,116,7.7],[59,126,6.6],[-75,110,7],[-69,126,7.1]
];
export function precinctReserved(x,z,w,d){
 const r=(p)=>Math.abs(x-p.x)<(w+p.w)/2+2&&Math.abs(z-p.z)<(d+p.d)/2+2;
 return openGround.some(r)||Math.abs(x)<110&&Math.abs(z)<153||x>-177&&x<-104&&Math.abs(z)<82;
}
const colors=[0xd6d0bf,0xddd9cd,0xbcb4a2,0xcfb69d,0xe7ded0,0xa7aaa2];
export function neighborhoodGeometry(rng){
 const buildings=[],roofs=[],windows=[],yards=[],walls=[],surfaces=[],lots=[];
 const B=(list,x,y,z,w,h,d,c,angle=0,pitch=0)=>list.push({x,y,z,w,h,d,c,angle,pitch});
 const safe=(x,z,w,d)=>!overlapsRoad(x,z,w,d)&&!reservedUrbanLot(x,z,w,d);
 function house(x,z,w,d,face,id){
  if((Math.abs(x)<(38+w)/2+1&&Math.abs(z+153)<(25+d)/2+1)||!safe(x,z,w+1,d+2)||openGround.some(p=>Math.abs(x-p.x)<(w+p.w)/2&&Math.abs(z-p.z)<(d+p.d)/2))return;
  const h=(id%6===0?5.4:2.75+.5*rng(id+500)),c=colors[id%colors.length],roof=[0xa7a69d,0xc0bcb1,0x9b8073,0x8e9391][id%4];
  lots.push({x,z,w,d});B(buildings,x,h/2,z,w,h,d,c);
  // Flat roofs and shallow corrugated double-sloped roofs, frequently attached.
  if(id%3===0){const slope=.14,half=d/2+.12;for(const sign of [-1,1])B(roofs,x,h+.19,z+sign*d/4,w+.3,.105,half/Math.cos(slope),roof,0,sign*slope);}
  else{B(roofs,x,h+.08,z,w+.24,.16,d+.24,roof);if(id%4===0)B(roofs,x+w*.24,h+.38,z-d*.24,w*.28,.46,d*.32,c);}
  const front=z+face*(d/2+.025),entry=x-w*.32;
  // Painted masonry plinth, shaded openings, steel/wood lintels and roof edge.
  // Small trim is batched with the existing urban boxes, not individual meshes.
  B(walls,x,.15,front,w,.30,.05,0x9c9384);
  if(id%3!==0)B(walls,x,h-.13,front,w,.18,.09,0xb6aa98);
  for(let u=-w/2+1.05;u<w/2-.65;u+=2.45)for(let y=1.6;y<h-.45;y+=2.6){
   if(y<2.3&&Math.abs(x+u-entry)<1.12)continue;
   const ww=id%4===0?1.40:1.08,hh=.92;
   B(walls,x+u,y,front,ww+.15,hh+.13,.053,id%3===0?0xaaa397:0xc8c3b5);
   B(windows,x+u,y,front+face*.045,ww,hh,.025,id%4===0?0x596263:0x707c7b);
   B(walls,x+u,y-.51,front+face*.045,ww+.16,.075,.16,0xd4d0c1);
   B(walls,x+u,y,front+face*.064,.045,hh,.035,0xaca99d);
   if(id%5===0&&y<2.3)B(walls,x+u,y+.60,front+face*.19,ww+.28,.085,.43,0x948a7b);
  }
  B(walls,entry,1.06,front,.96,2.15,.055,0xb7ad98);
  B(walls,entry,1.06,front+face*.06,.82,2.08,.06,[0x77776c,0x68574b,0x8c8071][id%3]);
  B(walls,entry+.29,1.04,front+face*.105,.065,.045,.035,0xbab6aa);
  // Windows visible from the street corners, avoiding identical four-sided boxes.
  if(id%3!==1){const side=id%2?1:-1,sx=x+side*(w/2+.025);B(windows,sx,1.73,z+.75*face,.05,.67,1.06,0x697574);B(walls,sx+side*.028,1.34,z+.75*face,.13,.065,1.19,0xc6beb0);}
  if(id%4===0&&id%3!==0)B(roofs,x-w*.22,h+.38,z+d*.18,.45,.56,.44,0xb2a696);
  const yZ=z+face*(d/2+1.4);B(yards,x,.025,yZ,w+.5,.06,2.6,0xc0b6a6);
  B(walls,x+w/2+.15,.63,yZ,.15,1.25,2.7,0xb0aba0);
 }
 // Dense low-rise blocks near pool, north of the curved road and opposite Matta.
 let id=1;
 for(const [xa,xb,z,face] of [[-222,-180,-52,1],[-222,-180,-29,-1],[-222,-180,7,1],[-222,-180,30,-1],[-220,-181,59,1],[-216,-178,81,-1],[-76,-60,108,1],[-76,-60,123,-1],[57,94,105,1],[57,94,123,-1],[146,219,12,1],[146,219,30,-1],[151,219,64,1],[151,219,86,-1],[-87,99,-165,1],[-87,99,-184,-1]]){
  for(let x=xa;x<=xb;x+=8.8){const w=6.9+rng(id+630)*.9,d=9.4+rng(id+720)*2.3;house(x,z,w,d,face,id++);}
 }
 // Low utility buildings and open recreational land across the Pacifico road.
 for(const [x,z,w,d,c,roof] of [[-60,-97,15,9,0x8b8a72,0xb86e56],[-25,-99,9,6,0xa8a49a,0xf0ece0],[39,-99,14,9,0x94a094,0xb66e58],[70,-105,11,7,0xc1b8a6,0xc6c4b8],[-35,-147,22,10,0xb8aa95,0xb76b55]]){
  if(!safe(x,z,w,d))continue;
  B(buildings,x,1.65,z,w,3.3,d,c);B(roofs,x,3.41,z,w+.35,.22,d+.35,roof);
  for(let dx=-w/2+1.7;dx<w/2-1;dx+=3.8)B(windows,x+dx,1.64,z+d/2+.025,1.7,.85,.05,0x596663);
 }
 // Exposed dusty surface, faint dirt tracks and small pale concrete patches.
 for(const p of openGround){B(surfaces,p.x,.009,p.z,p.w,.022,p.d,p.c);}
 for(const [x,z,w,d] of [[-143,-16,8,86],[-124,30,18,14],[-155,48,14,4],[-7,-107,74,3.1],[36,-129,45,3]])if(safe(x,z,w,d))B(surfaces,x,.026,z,w,.012,d,0xd1c4af);
 // Small neighborhood sports field visible across the road in the aerial recording.
 const court={x:0,z:-153,w:36,d:23};
 for(const [x,z,w,d,c] of [[court.x,court.z,38,25,0xb0aa95],[court.x,court.z,36,23,0x657c53]])B(surfaces,x,.034+(w===36?.013:0),z,w,.014,d,c);
 for(const x of [-17,0,17])B(surfaces,x,.058,-153,.10,.008,21.4,0xe4e3ce);
 for(const z of [-163.7,-142.3])B(surfaces,0,.058,z,34,.008,.1,0xe4e3ce);
 // Fine perimeter rails on the adjacent playing area, not part of stadium security.
 for(const z of [-165,-141]){
  for(let x=-19;x<=19;x+=2.7)B(walls,x,1.15,z,.065,2.3,.065,0x626d60);
  for(const y of [.22,1.24,2.29])B(walls,0,y,z,38,.04,.045,0x626d60);
 }
 for(const x of [-19,19]){
  for(let z=-165;z<=-141;z+=2.7)B(walls,x,1.15,z,.065,2.3,.065,0x626d60);
  for(const y of [.22,1.24,2.29])B(walls,x,y,-153,.045,.04,24,0x626d60);
 }
 return {buildings,roofs,windows,yards,walls,surfaces,lots,court};
}

