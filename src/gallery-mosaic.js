import {northStencils,southStencils,stencilSeats,inverseBand,edgeBand,mosaicPalette} from './seat-mosaic.js';
export function galleryColumns(g){const out=[];for(let u=-g.length/2+.48;u<g.length/2-.3;u+=.58)out.push(u);return out}
export function buildGalleryMosaic(g,clear,side){
 const columns=galleryColumns(g),words=side===2?['I','M','C']:['Z','DEL','D'],stencils=side===2?northStencils:southStencils;
 const pixels=new Set(),background=new Set(),panelByColumn=new Map(),panels=[];
 // On the South stand the physical u axis runs counter to the pitch-facing
 // viewer. Use the visual order explicitly and do not mirror a glyph.
 for(let i=0;i<3;i++){
  const bay=side===2?i:2-i,lo=g.aisles[bay],hi=g.aisles[bay+1],word=words[i],stencil=stencils[word];
  const first=stencil.top-stencil.rows.length+1,last=stencil.top;
  const common=columns.map((u,j)=>({u,j})).filter(({u})=>u>lo&&u<hi&&Array.from({length:last-first+1},(_,r)=>!clear(u,first+r)).every(Boolean)).sort((a,b)=>side===2?a.u-b.u:b.u-a.u);
  const result=stencilSeats(stencil,common,(r,c)=>r+':'+c.j);
  result.pixels.forEach(key=>pixels.add(key));
  for(let j=0;j<columns.length;j++)if(columns[j]>lo&&columns[j]<hi){
   panelByColumn.set(j,word);
   for(let r=0;r<g.rows;r++)if(!clear(columns[j],r))background.add(r+':'+j);
  }
  panels.push({word,columns:result.columns.length,first,last,indices:result.columns.map(c=>c.j),split:side===2?11:word==='DEL'?7:10});
 }
 return {pixels,background,panelByColumn,panels,columns,side,split:side===2?11:10};
}
export function galleryColor(mosaic,j,r,_noise){
 const key=r+':'+j,word=mosaic.panelByColumn.get(j),stroke=mosaic.pixels.has(key);
 if(word==='DEL'){
  // DEL sits in the upper white field. Below it the image shows a white
  // separating row and the orange base with a few short white seat groups.
  if(r>=8)return stroke?mosaicPalette.orange:mosaicPalette.white;
  if(r>=3&&r<=6&&((Math.floor(j/2)+r*2)%11===1||(Math.floor(j/2)+r*2)%11===2))return mosaicPalette.white;
  return mosaicPalette.orange;
 }
 if(word)return inverseBand(r,mosaic.split,stroke);
 return edgeBand(r,j,mosaic.split,mosaic.side===2?3:6);
}
