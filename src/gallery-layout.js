// Dimensions calibrated visually against the supplied frontal and corner photographs.
// Independent from the numbered seating plan. All lengths are model-space metres.
export const galleryLayout={length:77,front:58,rows:21,depth:.86,rise:.49,aisles:[-26,-9,9,26],halfAisle:.95,halfPortal:1.82,portalFirst:6,portalLast:10,rearScreenBaseOffset:-.34,rearScreenHeight:3.59,frontRailHeight:1.58,score:{u:1.0,v:75.70,y:13.10,w:6.65,h:3.90}};
export function galleryPortal(r){return r>=galleryLayout.portalFirst&&r<=galleryLayout.portalLast}
export function galleryClear(u,r){return galleryLayout.aisles.some(a=>Math.abs(a-u)<(galleryPortal(r)?galleryLayout.halfPortal+1.02:galleryLayout.halfAisle)+.23)}
export function galleryStairSpans(u,r){const h=galleryLayout.halfPortal;return galleryPortal(r)?[[u-h-.95,u-h],[u+h,u+h+.95]]:[[u-.95,u+.95]]}
export function galleryRails(u,r){const h=galleryLayout.halfPortal;return galleryPortal(r)?[u-h-.035,u+h+.035]:[]}

