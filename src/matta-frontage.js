// Galería Sur exterior, interpreted from Street View captures 99407–99409
// and drone video 99383.mp4. Coordinates are estimates in the existing model.
export function rearSupports(passages){
 const limit=38.1,points=[-limit,limit];
 for(const p of passages){points.push(p.l-.42,p.h+.42);}
 const sorted=points.sort((a,b)=>a-b);
 const all=[];
 for(let i=0;i<sorted.length;i++){
  const a=sorted[i];all.push(a);
  const b=sorted[i+1];if(b===undefined)continue;
  const n=Math.ceil((b-a)/7.0);
  for(let j=1;j<n;j++){const u=a+(b-a)*j/n;if(!passages.some(p=>u>p.l-.40&&u<p.h+.40))all.push(u);}
 }
 return all;
}
// Both rear elevations have the same visible precast column/raker rhythm.
export function addGalleryRearStructure(side,passages,{S,beam,world,mat,concrete,corridorLamp}){
 const grey=mat(0xa3a39d,.95),red=mat(0xc52e2a,.82),fixture=mat(0x858783,.8);
 const L=(u,y,v,U,Y,V,w,m=concrete)=>beam(world(side,u,y,v),world(side,U,Y,V),w,m);
 const supports=rearSupports(passages);
 for(const u of supports){
  L(u,.70,58.4,u,10.45,75.65,.52);
  L(u,.06,73.55,u,7.95,73.55,.55);
  L(u,7.95,73.55,u,10.45,75.65,.55);
  L(u,.06,65.3,u,4.46,65.3,.42);
  S(side,u,.19,73.55,.74,.38,.74,grey);
  S(side,u,2.30,73.91,.19,.29,.13,fixture,false);
  S(side,u,2.27,74.00,.13,.15,.055,corridorLamp,false);
 }
 for(const [v,y] of [[70.6,6.65],[73.55,7.75]])L(-38.1,y,v,38.1,y,v,.43);
 // Paired fire-safety fixtures on the visible sides of the entry columns.
 for(const p of passages)for(const u of [p.l-.58,p.h+.58]){
  S(side,u,.42,73.98,.24,.66,.24,red);S(side,u,.80,73.98,.14,.10,.15,fixture);
 }
 return supports;
}
export function addMattaFrontage({S,put,beam,world,mat,concrete,rust,steel,corridorLamp,passages}){
 const side=-2,grey=mat(0xa3a39d,.95),light=mat(0xd6d7d0,.79,.16),orange=mat(0xc56038,.88),dark=mat(0x424b49,.92),white=mat(0xe5e4dd,.91),paving=mat(0x99968e,.97),joint=mat(0x77766e,.97);
 const L=(u,y,v,U,Y,V,w,m=concrete)=>beam(world(side,u,y,v),world(side,U,Y,V),w,m);
 const supports=addGalleryRearStructure(side,passages,{S,beam,world,mat,concrete,corridorLamp});
 // Infill orange service fronts set back under the seating, only outside passage footprints.
 const spans=[];let cursor=-38.05;
 for(const p of [...passages].sort((a,b)=>a.l-b.l)){
  if(p.l-.48>cursor)spans.push([cursor,p.l-.48]);cursor=p.h+.48;
 }
 if(cursor<38.05)spans.push([cursor,38.05]);
 // Gallery panel lower edge and hardware are shared with Norte in gallery-panels.js.
 // Broad continuous concrete apron, stopping at Matta's existing curb.
 const xmin=-92.08,xmax=-76.38,zmin=-38.15,zmax=25.0;
 put(paving,(xmin+xmax)/2,.015,(zmin+zmax)/2,xmax-xmin,.16,zmax-zmin,0,false);
 for(let z=zmin+3;z<zmax;z+=3.2)put(joint,(xmin+xmax)/2,.099,z,xmax-xmin-.04,.006,.016,0,false);
 for(let x=xmin+3.5;x<xmax;x+=3.5)put(joint,x,.099,(zmin+zmax)/2,.016,.006,zmax-zmin-.04,0,false);
 // Pale vertical-bar fence, with diagonals on gate leaves, as seen from Matta.
 const fenceV=85.8,base=.14,top=2.12,booth=[-34,-18];
 function panel(a,b){
  const span=b-a;if(span<.05)return;
  const bays=Math.ceil(span/2.5);
  for(let i=0;i<bays;i++){
   const l=a+span*i/bays,h=a+span*(i+1)/bays;
   for(const y of [.28,1.94])L(l,y,fenceV,h,y,fenceV,.043,light);
   L(l,base,fenceV,l,top,fenceV,.072,light);
   const n=Math.ceil((h-l)/.145);
   for(let j=1;j<n;j++){const u=l+(h-l)*j/n;L(u,base+.07,fenceV,u,top+.06,fenceV,.027,light);}
   if(i%3===0)L(l,.29,fenceV,h,1.91,fenceV,.034,light);
  }
  L(b,base,fenceV,b,top,fenceV,.072,light);
 }
 panel(-38.1,booth[0]);panel(booth[1],25);
 // White service/ticket module; openings are dark inset details, not invented text.
 const bu=(booth[0]+booth[1])/2,bw=booth[1]-booth[0];
 S(side,bu,1.22,85.75,bw,2.42,1.85,white);
 S(side,bu,2.46,85.75,bw+.12,.12,1.97,white);
 for(let i=0;i<6;i++){
  const u=booth[0]+(i+.5)*bw/6;
  S(side,u,1.25,86.695,1.72,2.12,.055,white,false);
  S(side,u,1.32,86.731,.32,.17,.016,dark,false);
 for(const x of [u-.86,u+.86])S(side,x,1.25,86.730,.026,2.12,.019,grey,false);
 S(side,u,1.205,86.76,.45,.043,.12,grey,false);
 }
 // Simple street posts with orange-painted lower sections, outside the fence.
 for(const u of [-12,12]){
  L(u,.10,91.4,u,5.7,91.4,.13,steel);
  L(u,.10,91.4,u,1.48,91.4,.145,orange);
  L(u,5.7,91.4,u,6.05,89.8,.07,steel);
  S(side,u,6.00,89.75,.26,.12,.58,corridorLamp,false);
 }
 // Low lights on the exposed rear pillars.
 for(const u of supports.filter((_,i)=>i%2===0))S(side,u,2.75,73.91,.20,.24,.11,corridorLamp,false);
 return {supports:supports.length,serviceBays:spans.length,ticketWindows:6};
}


