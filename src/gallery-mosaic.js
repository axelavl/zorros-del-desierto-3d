// Visual reconstruction, not a seat-by-seat survey. Glyphs use only columns
// that exist through the whole letter height, so no stair slices a character.
const glyphs={I:['11111','00100','00100','00100','00100','00100','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],C:['01111','10000','10000','10000','10000','10000','01111'],Z:['11111','00001','00010','00100','01000','10000','11111'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],L:['10000','10000','10000','10000','10000','10000','11111']};
export function galleryColumns(g){const out=[];for(let u=-g.length/2+.48;u<g.length/2-.3;u+=.58)out.push(u);return out}
export function buildGalleryMosaic(g,clear,side){
 const columns=galleryColumns(g),first=5,last=18,words=side===2?['I','M','C']:['Z','DEL','D'],pixels=new Set(),background=new Set(),panels=[];
 // Each of the three inner blocks lies between adjacent access shafts.
 for(let i=0;i<3;i++){
  const lo=g.aisles[i],hi=g.aisles[i+1],word=words[i];
  const common=columns.map((u,j)=>({u,j})).filter(({u})=>u>lo&&u<hi&&Array.from({length:last-first+1},(_,r)=>!clear(u,first+r)).every(Boolean)).sort((a,b)=>side===2?a.u-b.u:b.u-a.u);
  const visualWord=side===2?word:words[2-i];
  const span=visualWord.length===1?Math.min(15,common.length):Math.min(17,common.length);
  const chosen=common.slice(Math.floor((common.length-span)/2),Math.floor((common.length-span)/2)+span);
  const width=6*visualWord.length-1;
  for(let r=first;r<=last;r++)for(let c=0;c<chosen.length;c++){
   const key=r+':'+chosen[c].j,px=Math.min(width-1,Math.floor(c*width/chosen.length)),ch=Math.floor(px/6),x=px%6,y=Math.floor((last-r)/2);
   if(x<5&&glyphs[visualWord[ch]][y][x]==='1')pixels.add(key);
  }
  for(let r=4;r<g.rows;r++)for(let j=0;j<columns.length;j++)if(columns[j]>lo&&columns[j]<hi&&!clear(columns[j],r))background.add(r+':'+j);
  panels.push({word:visualWord,columns:chosen.length});
 }
 return {pixels,background,panels:side===2?panels:panels.slice().reverse(),columns};
}
export function galleryColor(mosaic,j,r,noise){
 const orange=0xe77545,white=0xece8de,red=0xcf5537,key=r+':'+j,stroke=mosaic.pixels.has(key);
 if(r<4)return orange;
 if(mosaic.background.has(key))return r<=7?(stroke?white:orange):(stroke?red:white);
 // irregular orange/white on the outer blocks, becoming paler at the top
 return noise<.82-.48*r/20?orange:white;
}
