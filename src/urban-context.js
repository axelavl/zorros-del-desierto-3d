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
 for(const p of skylineLots){
  const {x,z,w,d,floors,c}=p,h=2.85*floors;
  buildings.push({x,y:h/2,z,w,h,d,c});
  roofs.push({x,y:h+.14,z,w:w+.28,h:.28,d:d+.28,c:0xa4a49b});
  roofs.push({x:x+w*.18,y:h+1.05,z,w:3.1,h:1.8,d:3.6,c});
  // Slightly recessed facade bays read as vertical structural divisions,
  // with varied upper services and shade ledges rather than uniform glass blocks.
  for(const sign of [-1,1])for(const u of [-w*.32,w*.32]){
   roofs.push({x:x+u,y:h/2,z:z+sign*(d/2+.035),w:.36,h:h-.18,d:.09,c:0xb8b3a6});
  }
  roofs.push({x:x-w*.25,y:h+.52,z:z+d*.29,w:1.6,h:.72,d:1.4,c:0xa7a398});
  for(let r=0;r<floors;r++){
   const y=1.65+2.85*r;
   for(const sign of [-1,1]){
    for(let u=-w/2+1.3;u<w/2-.7;u+=2.65)windows.push({x:x+u,y,z:z+sign*(d/2+.025),w:1.42,h:1.18,d:.045,c:0x677678});
    for(let v=-d/2+1.3;v<d/2-.7;v+=2.65)windows.push({x:x+sign*(w/2+.025),y,z:z+v,w:.045,h:1.18,d:1.42,c:0x677678});
    if(r>0){
     roofs.push({x,y:y-.80,z:z+sign*(d/2+.11),w:w-.35,h:.16,d:.23,c:0xb9b8af});
     if((r+floors)%3!==0)roofs.push({x:x+sign*w*.17,y:y-.67,z:z+sign*(d/2+.32),w:w*.29,h:.24,d:.63,c:0xc7c5b9});
    }
   }
  }
 }
 return {buildings,windows,roofs};
}

