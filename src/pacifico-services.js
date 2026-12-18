// Room volumes inferred from the existing orange frontage, not a site plan.
// The four vomitories and the VIP core remain clear.
// Place the complete jamb in an unobstructed bay, including clearance
// from the concrete columns, portal returns and room partitions.
export function serviceOpening(a,b,piers){
 const gaps=[];
 let left=a+.19;
 for(const x of [...piers].sort((a,b)=>a-b)){
  if(x+.36<=left||x-.36>=b-.19)continue;
  if(x-.36>left)gaps.push([left,x-.36]);
  left=x+.36;
 }
 if(left<b-.19)gaps.push([left,b-.19]);
 const [l,h]=gaps.sort(([a,b],[c,d])=>(d-c)-(b-a))[0];
 return {u:(l+h)/2,width:Math.min(1.03,h-l-.10)};
}
export function pacificoServiceLayout(q){
 const rooms=[];
 for(const [l,h] of q.solid){
  const cuts=[l,...[-11,11].filter(x=>x>l&&x<h),h];
  for(let j=1;j<cuts.length;j++){
   const a=cuts[j-1],b=cuts[j],central=Math.abs((a+b)/2)<11;
   if(central){rooms.push({a,b,front:55.63,back:55.27,base:q.floor,height:2.66,kind:'technical'});continue;}
   const n=Math.max(1,Math.ceil((b-a)/5.25));
   for(let i=0;i<n;i++){
    const r0=a+(b-a)*i/n,r1=a+(b-a)*(i+1)/n,idx=rooms.filter(r=>r.kind!=='technical').length;
    const kind=idx%3===1?'counter':'wc';
    rooms.push({a:r0,b:r1,front:54.39,back:50.72,base:q.floor,height:2.66,kind,
     opening:kind==='wc'?serviceOpening(r0,r1,q.piers):null});
   }
  }
 }
 return rooms;
}
// Furnishings share the architectural box batches. Doors remain closed in
// bathrooms; a concession window can reveal the counter and shelving.
export function serviceFixtureMaterials(mat,steel,corridorLamp){
 return {tile:mat(0xcdcdc3,.94),tileBand:mat(0xb66c49,.9),ceramic:mat(0xdeE0d7,.73),partition:mat(0xb0b2ad,.89),
  worktop:mat(0x9c9c91,.77),dark:mat(0x535954,.87),metal:steel,fridge:mat(0x78858a,.65,.08),light:corridorLamp};
}
export function furnishServiceRoom(C,room,m){
 const {a,b,front,back,base,height,kind}=room,w=b-a,d=front-back,u=(a+b)/2;
 if(kind==='technical'||w<2||d<1.3)return 0;
 let pieces=0;
 function B(...args){C(...args);pieces++;}
 // Floor and wall finishes stay within the shell, with no open void at the
 // side or rear. A low light fitting is represented by emissive material.
 B(u,base+.012,(front+back)/2,w-.34,.024,d-.27,m.tile,false);
 B(u,base+.24,back+.10,w-.31,.40,.026,m.tile,false);
 B(u,base+.53,back+.115,w-.31,.08,.028,m.tileBand,false);
 B(u,base+height-.12,(front+back)/2,.88,.035,.14,m.light,false);
 if(kind==='wc'){
  // Two enclosed toilets for a broad bay, one in narrower rooms.
  const n=w>=3.6?2:1,cub=Math.min(1.15,(w-.42)/n),stallDepth=Math.min(1.20,d*.53),v=back+.15+stallDepth/2;
  for(let k=0;k<n;k++){
   const x=a+.24+cub*(k+.5);
   B(x,base+.25,back+.38,.42,.48,.56,m.ceramic);
   B(x,base+.51,back+.48,.45,.09,.55,m.ceramic);
   B(x,base+.80,back+.22,.40,.50,.20,m.ceramic);
   // WC seat / opening and divider. Partition rests above a little toe gap.
   B(x,base+.56,back+.52,.27,.015,.29,m.dark,false);
   B(x+cub/2,base+1.05,v,.065,1.88,stallDepth,m.partition);
   B(x,base+1.05,back+stallDepth+.14,cub-.09,1.88,.065,m.partition);
   B(x+cub*.28,base+1.0,back+stallDepth+.18,.075,.04,.045,m.metal,false);
  }
  // Compact basin and mirror on the other side of the room.
  const sx=b-.62,sv=back+.53;
  B(sx,base+.43,sv,.68,.84,.47,m.partition);
  B(sx,base+.87,sv,.76,.10,.52,m.ceramic);
  B(sx,base+.929,sv,.39,.015,.25,m.dark,false);
  B(sx,base+1.04,sv-.15,.047,.20,.045,m.metal,false);
  B(sx,base+1.53,back+.11,.69,.85,.026,m.fridge,false);
 }else{
  // Food concession: closed base cabinet, visible serving top, rear shelves
  // and cooler. Keep their bulk inside the room rather than on the walkway.
  const length=w-.55;
  B(u,base+.49,front-.42,length,.96,.51,m.partition);
  B(u,base+1.015,front-.38,length+.06,.08,.63,m.worktop);
  B(u,base+.44,back+.35,length,.86,.48,m.dark);
  for(const y of [base+1.10,base+1.48,base+1.85])B(u,y,back+.31,length,.065,.43,m.worktop);
  if(d>2.1&&w>3.3){
   const x=b-.67;B(x,base+.87,back+.67,.76,1.68,.75,m.fridge);
   B(x,base+1.04,back+1.055,.57,1.14,.027,m.dark,false);
   B(x+.27,base+.98,back+1.095,.04,.27,.05,m.metal,false);
  }
 }
 return pieces;
}
