// CALAMA is generated from the occupied seat intersection across all glyph rows.
// Viewed from Pacífico towards Andes: descending seat numbers read left to right.
const glyphs={"C":["01111","11000","10000","10000","10000","11000","01111"],"A":["01110","11011","10001","11111","10001","10001","10001"],"L":["10000","10000","10000","10000","10000","10000","11111"],"M":["10001","11011","11111","10101","10001","10001","10001"]};
export function buildAndesMosaic(plan){
 const first=5,last=18,panels=[{section:5,word:"CA"},{section:4,word:"LA"},{section:3,word:"MA"}].map(p=>{
 const sec=plan.find(s=>s.section===p.section);const common=sec.rows[first].filter(n=>Array.from({length:last-first+1},(_,i)=>sec.rows[first+i].includes(n)).every(Boolean)).sort((a,b)=>b-a);
 const span=23;if(common.length<span)throw Error("Not enough occupied columns for "+p.word);
 const offset=Math.floor((common.length-span)/2);return {...p,columns:common.slice(offset,offset+span)};});
 const pixels=new Set();for(const p of panels)for(let r=first;r<=last;r++)for(let c=0;c<p.columns.length;c++){
 const letter=c<10?0:c>=13?1:-1,j=c<10?Math.floor(c/2):Math.floor((c-13)/2),y=Math.floor((last-r)/2);
 if(letter>=0&&glyphs[p.word[letter]][y][j]==="1")pixels.add(r+":"+p.columns[c]);
 }
 return {panels,pixels,first,last};
}
export function andesColor(mosaic,n,r,section,noise){
 const orange=0xe77545,white=0xece8de,red=0xbd462c;
 if(r<4)return orange;
 const panel=mosaic.panels.find(p=>p.section===section);
 if(!panel)return noise<.72-.49*r/20?orange:white;
 const stroke=mosaic.pixels.has(r+":"+n);
 // Orange lower tiers carry the white inverse of the same continuous glyph.
 return r<=7?(stroke?white:orange):(stroke?red:white);
}
