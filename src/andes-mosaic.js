import {andesStencils,stencilSeats,inverseBand,edgeBand} from './seat-mosaic.js';
// Viewed from Pacífico towards Andes: descending seat numbers read left
// to right. The three central sectors spell CA | LA | MA.
export function buildAndesMosaic(plan){
 const pixels=new Set(),panels=[{section:5,word:'CA'},{section:4,word:'LA'},{section:3,word:'MA'}].map(p=>{
  const sec=plan.find(s=>s.section===p.section),stencil=andesStencils[p.word];
  const first=stencil.top-stencil.rows.length+1,last=stencil.top;
  const common=sec.rows[first].filter(n=>Array.from({length:last-first+1},(_,i)=>sec.rows[first+i].includes(n)).every(Boolean)).sort((a,b)=>b-a);
  if(common.length<stencil.rows[0].length)throw Error('Not enough occupied columns for '+p.word);
  const result=stencilSeats(stencil,common,(r,n)=>r+':'+n);
  result.pixels.forEach(key=>pixels.add(key));
  return {...p,columns:result.columns,first,last};
 });
 return {panels,pixels,first:5,last:16,split:9};
}
export function andesColor(mosaic,n,r,section,_noise){
 const panel=mosaic.panels.find(p=>p.section===section);
 if(!panel)return edgeBand(r,n,mosaic.split,4);
 return inverseBand(r,mosaic.split,mosaic.pixels.has(r+':'+n));
}
