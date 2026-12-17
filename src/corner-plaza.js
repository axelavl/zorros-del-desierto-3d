// Corner terraces within the existing virtual stadium footprint. The
// northeastern terrace is adjusted to the modeled diagonal street: the
// dimensions are a geometric correction, not a survey of its gate.
export const cornerFenceOpening=Object.freeze({a:[78.25,-59.4],b:[84,-47.9]});
export function cornerPlazas(){
 return [[-1,1],[1,1],[1,-1]].map(([sx,sz])=>{
  const diagonal=sx===1&&sz===-1,deckY=.40,base=-.02,edge=78,run=.53,steps=4;
  const center=diagonal?52.7:55,width=diagonal?8.4:9.2,deckCenter=diagonal?50.3:51,deckDepth=diagonal?17.8:19;
  return {sx,sz,deckY,base,edge,run,steps,center,width,deckCenter,deckDepth,outer:edge+steps*run};
 });
}
export function cornerPlazaGeometry(q){
 const {sx,sz,deckY,base,edge,run,steps,center,width,deckCenter,deckDepth,outer}=q,boxes=[],rails=[];
 const box=(kind,x,y,z,w,h,d)=>boxes.push({kind,x,y,z,w,h,d});
 box('deck',sx*69,(deckY+base)/2,sz*deckCenter,18,deckY-base,deckDepth);
 for(let j=0;j<steps;j++){
  // From the street toward the deck. All treads are grounded and the
  // highest tread meets the deck at exactly its top elevation.
  const y=base+(deckY-base)*(j+1)/steps,x=sx*(outer-(j+.5)*run);
  box('step',x,(base+y)/2,sz*center,run,y-base,width);
  box('nosing',x+sx*(run/2-.035),y+.004,sz*center,.052,.008,width-.04);
 }
 for(let z=deckCenter-deckDepth/2+2.6;z<deckCenter+deckDepth/2-.3;z+=2.8)
  box('joint',sx*69,deckY+.004,sz*z,17.8,.008,.014);
 for(const z of [center-width/2-.10,center+width/2+.10]){
  const P=(j,y)=>[sx*(outer-j*run),y,sz*z];
  rails.push({a:P(0,base+.95),b:P(steps,deckY+.95),r:.06});
  for(const j of [0,2,4]){
   const y=base+(deckY-base)*j/steps;
   rails.push({a:P(j,y),b:P(j,y+.95),r:.045});
  }
 }
 return {boxes,rails};
}
export function addCornerPlazas({put,beam,concrete,steel,rust,concreteJoint}){
 const all=cornerPlazas();
 for(const q of all){
  const g=cornerPlazaGeometry(q);
  for(const {kind,x,y,z,w,h,d} of g.boxes)put(kind==='nosing'?rust:kind==='joint'?concreteJoint:concrete,x,y,z,w,h,d,0,kind==='step');
  for(const r of g.rails)beam(r.a,r.b,r.r,steel);
 }
 return all.length;
}
// Segment/axis-aligned footprint intersection used to guard the model
// from fence rails or plinths crossing a terrace stair.
export function crossesFootprint(a,b,{x,z,w,d},pad=0){
 let lo=0,hi=1;
 for(const [i,c,r] of [[0,x,w/2+pad],[1,z,d/2+pad]]){
  const delta=b[i]-a[i];if(Math.abs(delta)<1e-9){if(a[i]<c-r||a[i]>c+r)return false;continue;}
  const t0=(c-r-a[i])/delta,t1=(c+r-a[i])/delta;
  lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));if(lo>hi)return false;
 }
 return true;
}
