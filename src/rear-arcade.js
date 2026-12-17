import {addGalleryRearStructure} from './matta-frontage.js';
// Visual approximation from project video and photographs, not structural engineering.
export const arcadeSpecs={'-1':{edge:54.82,front:39,first:13,rows:17},1:{edge:54.82,front:39,first:12,rows:21},2:{edge:38.30,front:58,first:12,rows:21}};
export function openRearDeck(side,row){return !!arcadeSpecs[side]&&row>=arcadeSpecs[side].first;}
export function arcadeSupports(side,passages){
 const spec=arcadeSpecs[side];if(!spec)return [];
 const edge=spec.edge-.36,clear=.43,values=[-edge,edge];
 for(const p of passages)values.push(p.l-clear,p.h+clear);
 const anchors=[...new Set(values.filter(x=>x>=-edge&&x<=edge))].sort((a,b)=>a-b),result=[];
 const safe=u=>!passages.some(p=>u>p.l-clear+.00001&&u<p.h+clear-.00001);
 for(let i=0;i<anchors.length;i++){
  const a=anchors[i],b=anchors[i+1];if(safe(a))result.push(a);
  if(b===undefined)continue;
  const n=Math.ceil((b-a)/5.8);
  for(let j=1;j<n;j++){const u=a+(b-a)*j/n;if(safe(u))result.push(u);}
 }
 return result;
}
export function addRearArcade(passages,{S,beam,world,concrete,mat,corridorLamp}){
 const plinth=mat(0xb2afa5,.96),joint=mat(0x8f8c83,.97),counts={};
 for(const side of [-1,1,2]){
  if(side===2){counts[side]=addGalleryRearStructure(side,passages[side],{S,beam,world,mat,concrete,corridorLamp:corridorLamp||concrete}).length;continue;}
  const {edge,front,first,rows}=arcadeSpecs[side];
  const v0=front+first*.86-.43,v1=front+(rows-1)*.86+.43;
  const yAt=v=>1+first*.49-.44+(v-(front+first*.86))*.49/.86;
  const us=arcadeSupports(side,passages[side]);
  const L=(u,y,v,U,Y,V,w,m=concrete)=>beam(world(side,u,y,v),world(side,U,Y,V),w,m);
  const active=side===-1?us.filter(u=>Math.abs(u)>14.5):us;
  for(const u of active){
   L(u,yAt(v0),v0,u,yAt(v1),v1,.45);
   for(const v of [v0+.85,v1-.72]){
    const h=yAt(v)-.12;
    S(side,u,h/2,v,.48,h,.54,concrete);
    S(side,u,.12,v,.64,.24,.70,plinth);
    S(side,u,h-.10,v,.62,.20,.74,plinth);
    S(side,u,.26,v+.278,.48,.018,.018,joint,false);
 for(let yy=1.25;yy<h-.3;yy+=1.25)S(side,u,yy,v+.274,.47,.016,.012,joint,false);
   }
  }
  const v=v1-.72,y=yAt(v)-.10;
  // The central VIP bay has its own columns, ceiling and glazing.
  if(side===-1){
   for(const sign of [-1,1])L(sign*14.5,y,v,sign*(edge-.36),y,v,.38);
  }else L(-edge+.36,y,v,edge-.36,y,v,.38);
  counts[side]=active.length;
 }
 return counts;
}

