// Reference: frontal night photograph supplied December 2026.
// Relative widths estimated from the visible glazing. 8 radio / 2 TV
// positions documented by the Ministry of Sport at inauguration (2015).
// The exact number and partition of private boxes is not documented.
export const PACIFICO_BOX_LAYOUT=Object.freeze({half:39,centralHalf:16.7,gap:1.25,palcosPerSide:3,radioPerSide:4,tvPerSide:1,deckHalf:40.2});
export function pacificoRooms(layout=PACIFICO_BOX_LAYOUT){
 const rooms=[];
 for(const side of [-1,1]){
  const add=(a,b,count,kindAt)=>{
   for(let i=0;i<count;i++){
    const l=a+(b-a)*i/count,r=a+(b-a)*(i+1)/count;
    rooms.push({kind:kindAt(i),side,a:side===1?l:-r,b:side===1?r:-l,u:side*(l+r)/2,w:r-l});
   }
  };
  add(layout.gap,layout.centralHalf,layout.palcosPerSide,()=> 'palco');
  // Symmetric illustrative allocation: TV cabins are nearest the centre.
  add(layout.centralHalf,layout.half,layout.radioPerSide+layout.tvPerSide,i=>i===0?'tv':'radio');
 }
 return rooms.sort((a,b)=>a.a-b.a);
}
