// Reference: frontal night photograph supplied December 2026.
// Relative widths estimated visually. 8 radio / 2 TV positions documented
// at inauguration. The user confirms the central hospitality area is joined
// continuously; the six modules below are furniture/glazing rhythms, not rooms.
export const PACIFICO_BOX_LAYOUT=Object.freeze({half:39,centralHalf:16.7,gap:0,palcosPerSide:3,radioPerSide:4,tvPerSide:1,deckHalf:40.2});
export function pacificoRooms(layout=PACIFICO_BOX_LAYOUT){
 const rooms=[];
 for(const side of [-1,1]){
  const add=(a,b,count,kindAt)=>{
   for(let i=0;i<count;i++){
    const l=a+(b-a)*i/count,r=a+(b-a)*(i+1)/count;
    rooms.push({kind:kindAt(i),side,a:side===1?l:-r,b:side===1?r:-l,u:side*(l+r)/2,w:r-l});
   }
  };
  add(0,layout.centralHalf,layout.palcosPerSide,()=> 'palco');
  // Symmetric illustrative allocation: TV cabins are nearest the centre.
  add(layout.centralHalf,layout.half,layout.radioPerSide+layout.tvPerSide,i=>i===0?'tv':'radio');
 }
 return rooms.sort((a,b)=>a.a-b.a);
}
// One continuous interior and façade across the centre line. Thin standard
// window mullions are not partitions; no central doorway or opaque wall.
export function pacificoHospitality(layout=PACIFICO_BOX_LAYOUT){
 const a=-layout.centralHalf,b=layout.centralHalf,w=b-a,n=layout.palcosPerSide*4;
 const panes=Array.from({length:n},(_,i)=>{
  const l=a+i*w/n,r=a+(i+1)*w/n;
  return {a:l,b:r,u:(l+r)/2,w:r-l};
 });
 return {a,b,w,panes,mullions:[a,...panes.map(p=>p.b)],sideWalls:[a,b]};
}
