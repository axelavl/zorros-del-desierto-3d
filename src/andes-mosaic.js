// Seat mosaic fitted to the intersection of actual occupied columns in each panel.
const glyphs={"C":["01111","11000","10000","10000","10000","11000","01111"],"A":["01110","11011","10001","11111","10001","10001","10001"],"L":["10000","10000","10000","10000","10000","10000","11111"],"M":["10001","11011","11111","10101","10001","10001","10001"]};
export const andesPanels=[{"section":5,"word":"CA","columns":[164,163,162,161,160,159,158,157,156,155,154,153,152,151,150,149,148,147,146,145,144,143]},{"section":4,"word":"LA","columns":[125,124,123,122,121,120,119,118,117,116,115,114,113,112,111,110,109,108,107,106,105,104]},{"section":3,"word":"MA","columns":[86,85,84,83,82,81,80,79,78,77,76,75,74,73,72,71,70,69,68,67,66,65]}];
export function andesColor(n,r,section,noise){
 const orange=0xe77545,white=0xece8de,red=0xc95735;
 const panel=andesPanels.find(p=>p.section===section);
 if(r<5)return orange;
 if(!panel)return noise<.72-.49*r/20?orange:white;
 const col=panel.columns.indexOf(n),row=Math.floor((18-r)/2);
 const j=Math.floor(col/2),letter=Math.floor(j/6),pixel=j%6;
 const stroke=col>=0&&r<=18&&pixel<5&&glyphs[panel.word[letter]]?.[row]?.[pixel]==='1';
 return r<=8?(stroke?white:orange):(stroke?red:white);
}
