// Photo-inspired framed field-side gallery doors. The aperture stays open;
// no solid panel, no additional seat-side handrails, no collision geometry.
export function galleryGateFrames(g,{S,beam,world,steel,mat}){
 const frame=mat(0xc3a538,.87,.15),foot=mat(0x858b89,.79,.25);
 let gates=0;
 for(const side of [-2,2])for(const u of g.aisles){
  const v=g.front-.4,base=1.14,top=base+1.84,half=.57;
  const L=(a,b,w,m=frame)=>beam(world(side,...a),world(side,...b),w,m);
  // Narrow frame follows the existing opening and reaches the platform.
  for(const x of [u-half,u+half]){
   L([x,base,v],[x,top,v],.052);
   S(side,x,base+.045,v,.12,.09,.12,foot,false);
  }
  L([u-half,top,v],[u+half,top,v],.054);
  gates++;
 }
 return gates;
}
