// Existing pitch coordinates: turf boxes top at 0.16 m.
export const TURF_TOP=.16,PAINT_TOP=.164,PAINT_DEPTH=.012;
export const PAINT_CENTER=PAINT_TOP-PAINT_DEPTH/2;
export const STRIPE_COLORS=[0x729448,0x81a052];
export function marking(x1,z1,x2,z2,w=.13){
 return {x:(x1+x2)/2,y:PAINT_CENTER,z:(z1+z2)/2,length:Math.hypot(x2-x1,z2-z1),depth:PAINT_DEPTH,width:w,rot:-Math.atan2(z2-z1,x2-x1)};
}
// A soft footprint entirely on the .86 m seating tread. No shadow
// extends over the front edge of a step or through an access opening.
export function fanFootprint(seat,standing){
 return {u:seat.u,y:seat.y+.006,v:seat.v-(standing?.255:.27),w:standing?.30:.34,d:standing?.27:.24};
}


// Dry grass should not behave like a polished hard surface at field level.
export function turfLowLight(mode){return mode==='night'?1:mode==='evening'?.72:0;}
