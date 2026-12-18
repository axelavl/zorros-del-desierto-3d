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

// One unobstructed longitudinal aisle. Local depth increases away from the field.
export function furnishHospitality(hospitality,rooms,cy,cv,S,m){
 const floor=cy-.88;
 const B=(x,y,z,w,h,d,mat)=>S(-1,x,floor+y,cv+z,w,h,d,mat,false);
 const W=hospitality.w;
 B(0,.008,-.16,W-.14,.016,3.60,m.tile);
 for(let x=-16.2;x<16.6;x+=.90)B(x,.018,-.16,.009,.004,3.60,m.joint);
 for(const z of [-1.06,-.16,.74])B(0,.018,z,W-.14,.004,.009,m.joint);
 B(0,.075,1.61,W-.15,.12,.04,m.trim);
 B(0,1.82,-1.93,W-.15,.18,.08,m.wood);
 for(const {u,w,kind} of rooms){
  if(kind!=='palco')continue;
  // Recessed overhead strips and window-side dark columns.
  for(const s of [-1,1])B(u+s*w*.25,1.925,.02,.075,.028,1.31,m.lamp);
  B(u,1.0,-.88,.24,1.96,.30,m.trim);
  B(u,.99,1.535,.33,1.94,.19,m.wall);
  // Two pairs of side chairs flank compact cafe tables beside the glazing.
  for(const s of [-1,1]){
   const x=u+s*1.40;
   B(x,.742,-1.16,.83,.056,.73,m.table);
   B(x,.38,-1.16,.065,.72,.065,m.metal);
   B(x,.046,-1.16,.47,.05,.42,m.metal);
   for(const dir of [-1,1]){
    const a=x+dir*.66;
    B(a,.46,-1.16,.44,.085,.46,m.amber);
    B(a+dir*.20,.674,-1.16,.072,.48,.46,m.amber);
    for(const dx of [-.16,.16])for(const dz of [-.17,.17])B(a+dx,.225,-1.16+dz,.027,.42,.027,m.metal);
   }
  }
  // Low charcoal sofa, rounded ochre armchairs and shared side table.
  B(u,.27,1.18,1.68,.35,.71,m.sofa);
  for(const dx of [-.405,.405])B(u+dx,.66,1.45,.80,.54,.16,m.sofa);
  for(const s of [-1,1]){
   const x=u+1.74*s;
   B(x,.19,1.10,.65,.34,.63,m.trim);
   B(x,.39,1.10,.81,.19,.72,m.amber);
   B(x,.64,1.41,.82,.57,.18,m.amber);
   for(const d of [-1,1])B(x+d*.35,.51,1.08,.15,.40,.65,m.amber);
   B(u+s*1.085,.46,1.13,.40,.035,.39,m.table);
   B(u+s*1.085,.23,1.13,.052,.42,.052,m.metal);
  }
 }
}
