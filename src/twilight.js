// Visual interpretation of the supplied sunset and night photos.
// Equirectangular u = atan2(z,x)/(2*pi)+.5; the Pacífico stand is on -Z.
const warm=[[0,[30,36,72]],[.18,[65,48,104]],[.30,[85,54,104]],[.40,[172,78,122]],[.465,[231,104,107]],[.50,[255,166,94]],[.55,[132,85,83]],[.72,[82,68,72]],[1,[53,50,58]]];
const cool=[[0,[31,49,89]],[.18,[61,79,126]],[.30,[105,119,158]],[.40,[154,156,184]],[.465,[190,174,184]],[.50,[213,190,177]],[.55,[134,123,114]],[.72,[88,82,79]],[1,[53,50,58]]];
const night=[[0,[4,7,14]],[.30,[7,12,22]],[.45,[13,21,31]],[.50,[22,29,37]],[.56,[20,23,28]],[1,[12,15,20]]];
const clamp=x=>Math.max(0,Math.min(1,x));
export function sunsetWeight(u,y){
 const facing=-Math.sin((u-.5)*Math.PI*2);
 const t=clamp((facing+.2)/1.2),vertical=clamp((y-.02)/.20);
 return t*t*(3-2*t)*(.25+.75*vertical);
}
function sample(stops,y){
 y=clamp(y);let i=1;while(i<stops.length-1&&y>stops[i][0])i++;
 const [a,x]=stops[i-1],[b,z]=stops[i],t=(y-a)/(b-a);return x.map((c,j)=>c+(z[j]-c)*t);
}
export function skyColor(mode,u,y){
 if(mode==='night')return sample(night,y).map(Math.round);
 const a=sample(cool,y),b=sample(warm,y),w=sunsetWeight(u,y);
 return a.map((c,j)=>Math.round(c+(b[j]-c)*w));
}
export function paintTwilight(ctx,width,height,mode){
 const im=ctx.createImageData(width,height);
 for(let j=0;j<height;j++){
  const y=j/(height-1),a=mode==='night'?sample(night,y):sample(cool,y),b=mode==='night'?a:sample(warm,y);
  for(let i=0;i<width;i++){
   const u=i/(width-1),w=mode==='night'?0:sunsetWeight(u,y);
   // Broad, softly varying cloud bands; periodic in azimuth so no seam.
   const wave=Math.sin(u*Math.PI*4+y*22)*Math.cos(y*38)+.45*Math.cos(u*Math.PI*8-y*57);
   const envelope=mode==='night'?0:Math.exp(-(((y-.34)*8)**2))*w;
   const k=(j*width+i)*4;
   for(let c=0;c<3;c++)im.data[k+c]=Math.round(a[c]+(b[c]-a[c])*w+wave*4*envelope);
   im.data[k+3]=255;
  }
 }
 ctx.putImageData(im,0,0);
}
export function floodlightProfile(mode){
 return mode==='night'?{intensity:9400,angle:.70,penumbra:.72,haloOpacity:.73,haloSize:4.8}:{intensity:4500,angle:.70,penumbra:.72,haloOpacity:.40,haloSize:3.0};
}
export function floodlightTarget(side,u){return [u*1.08,.12,-Math.sign(side)*18];}


// Relative irradiance estimator for regression of distribution, not measured lux.
// Includes distance, cone falloff and ground incidence; ignores roof occlusion.
export function pitchLightEstimate(banks,points,profile,target=floodlightTarget){
 const values=points.map(([x,z])=>banks.reduce((sum,b)=>{
  const [tx,ty,tz]=target(b.side,b.u),dx=x-b.u,dy=.16-b.y,dz=z-b.z,d=Math.hypot(dx,dy,dz);
  const ax=tx-b.u,ay=ty-b.y,az=tz-b.z,len=Math.hypot(ax,ay,az);
  const cos=(dx*ax+dy*ay+dz*az)/(d*len);
  const t=clamp((cos-Math.cos(profile.angle))/(Math.cos(profile.angle*(1-profile.penumbra))-Math.cos(profile.angle)));
  return sum+profile.intensity*t*t*(3-2*t)*(-dy/d)/(d*d);
 },0));
 return {min:Math.min(...values),max:Math.max(...values),mean:values.reduce((a,b)=>a+b,0)/values.length,uniformity:Math.min(...values)/Math.max(...values)};
}
export function haloFacing(side,position,eye){
 const dx=eye[0]-position[0],dy=eye[1]-position[1],dz=eye[2]-position[2],d=Math.hypot(dx,dy,dz)||1;
 const t=clamp((-Math.sign(side)*dz/d-.015)/.52);
 return t*t*(3-2*t);
}
