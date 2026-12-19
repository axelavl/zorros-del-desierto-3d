// Illustrative skyline from the aerial reference, not a georeferenced survey.
// Keep the existing street alignment and low-rise buildings unchanged.
export const skylineLots=[
 {x:169,z:-104,w:16,d:14,floors:9,c:0xd2d0c5},
 {x:193,z:-124,w:15,d:16,floors:12,c:0xe1ddd0},
 {x:211,z:-72,w:17,d:13,floors:8,c:0xbabcb8},
 {x:-174,z:112,w:23,d:14,floors:7,c:0xc6b39d},
 {x:-202,z:57,w:19,d:13,floors:6,c:0xd5c9b8}
];
export function reservedUrbanLot(x,z,w,d){
 return skylineLots.some(p=>Math.abs(p.x-x)<(p.w+w)/2+3&&Math.abs(p.z-z)<(p.d+d)/2+3);
}
export function skylineGeometry(){
 const buildings=[],windows=[],roofs=[];
 const accents=[0xb39573,0x967566,0x887c6d,0xb37e54,0xa57150];
 for(const p of skylineLots){
  const {x,z,w,d,floors,c}=p,h=2.85*floors;
  const accent=accents[buildings.length%accents.length];
  buildings.push({x,y:h/2,z,w,h,d,c});
  const pier=(length,v)=>2.625-length/2+2.65*Math.round((v+length/2-2.625)/2.65);
  // Weathered side returns, service core and a recessed shadow under the parapet.
  for(const sign of [-1,1]){
   roofs.push({x:x+sign*(w/2+.065),y:h*.5,z:z+pier(d,-d*.12),w:.14,h,d:1.03,c:accent});
   roofs.push({x,y:h-.17,z:z+sign*(d/2+.09),w:w+.14,h:.24,d:.19,c:0x807567});
   roofs.push({x:x+pier(w,-sign*w*.17),y:h*.5,z:z+sign*(d/2+.08),w:.76,h,d:.18,c:accent});
  }
  roofs.push({x,y:h+.14,z,w:w+.28,h:.28,d:d+.28,c:0xa4a49b});
  roofs.push({x:x+w*.18,y:h+1.05,z,w:3.1,h:1.8,d:3.6,c});
  // Slightly recessed facade bays read as vertical structural divisions,
  // with varied upper services and shade ledges rather than uniform glass blocks.
  for(const sign of [-1,1])for(const u of [-w*.32,w*.32]){
   roofs.push({x:x+pier(w,u),y:h/2,z:z+sign*(d/2+.035),w:.36,h:h-.18,d:.09,c:0xb8b3a6});
  }
  roofs.push({x:x-w*.25,y:h+.52,z:z+d*.29,w:1.6,h:.72,d:1.4,c:0xa7a398});
  for(let r=0;r<floors;r++){
   const y=1.65+2.85*r;
   for(const sign of [-1,1]){
    for(let u=-w/2+1.3;u<w/2-.7;u+=2.65)windows.push({x:x+u,y,z:z+sign*(d/2+.025),w:1.42,h:1.18,d:.045,c:0x677678});
    for(let v=-d/2+1.3;v<d/2-.7;v+=2.65)windows.push({x:x+sign*(w/2+.025),y,z:z+v,w:.045,h:1.18,d:1.42,c:0x677678});
    if(r>0){
     roofs.push({x,y:y-.80,z:z+sign*(d/2+.11),w:w-.35,h:.16,d:.23,c:0xb9b8af});
     const bx=x+sign*w*.17,bz=z+sign*(d/2+.55),span=w*.29;
     roofs.push({x:bx,y:y-.76,z:bz,w:span,h:.17,d:1.11,c:0xd4cbb9});
     roofs.push({x:bx,y:y-.37,z:bz+sign*.49,w:span,h:.57,d:.086,c:accent});
     roofs.push({x:bx,y:y+.19,z:bz+sign*.49,w:span,h:.057,d:.086,c:0x484744});
     for(const edge of [-1,1])roofs.push({x:bx+edge*(span/2-.05),y:y-.22,z:bz,w:.1,h:1,d:1.04,c:0xaea89d});
    }
   }
  }
 }
 return {buildings,windows,roofs};
}

