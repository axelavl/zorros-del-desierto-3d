// Directional, seam-free daylight sky calibrated visually to the desert
// reference photos. Approximate atmosphere, NOT a captured HDR panorama.
const stops=[[0,[33,88,153]],[.18,[51,116,182]],[.33,[91,154,209]],[.45,[161,195,220]],[.50,[204,217,222]],[.55,[183,170,148]],[.78,[155,139,116]],[1,[129,114,97]]];
const sunU=Math.atan2(40,-72)/(2*Math.PI)+.5,sunV=.5-Math.asin(95/Math.hypot(-72,95,40))/Math.PI;
const clamp=v=>Math.max(0,Math.min(1,v));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(t){t=clamp(t);return t*t*(3-2*t);}
export function daylightRGB(u,v,azimuth=sunU,elevation=sunV,warmth=0){
 u=((u%1)+1)%1;v=clamp(v);
 let i=1;while(i<stops.length-1&&v>stops[i][0])i++;
 const [a,c]=stops[i-1],[b,d]=stops[i],t=(v-a)/(b-a);
 const rgb=c.map((x,j)=>mix(x,d[j],t));
 if(v<=.5){
  const phi=(u-azimuth)*2*Math.PI,latitude=(.5-v)*Math.PI,sunLat=(.5-elevation)*Math.PI;
  const facing=Math.sin(latitude)*Math.sin(sunLat)+Math.cos(latitude)*Math.cos(sunLat)*Math.cos(phi);
  const halo=Math.pow(Math.max(0,facing),13)*.14;
  const horizon=(1-smooth((.5-v)/.18))*(.035+.05*Math.cos(phi)**2);
  const wisps=smooth((Math.sin(u*2*Math.PI*3+v*19)+.55*Math.cos(u*2*Math.PI*8-v*67)+.45*Math.sin(u*2*Math.PI*19+v*95)-.57)/1.3);
  const cloud=Math.exp(-(((v-.365)*18)**2))*wisps*.10;
  const air=warmth*Math.exp(-(((v-.47)*7)**2))*(.38+.62*Math.max(0,facing));
  const scatter=clamp(halo+horizon+cloud+air);
  return rgb.map((x,j)=>Math.round(mix(x,[247,241-45*air,230-119*air][j],scatter)));
 }
 return rgb.map(Math.round);
}
export function paintDaylight(ctx,w,h,sun=[-72,95,40]){
 const azimuth=.5+Math.atan2(sun[2],sun[0])/(2*Math.PI),elevation=.5-Math.asin(sun[1]/Math.hypot(...sun))/Math.PI;
 const warmth=clamp((elevation-sunV)*2.9);
 const data=ctx.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const rgb=daylightRGB(x/(w-1),y/(h-1),azimuth,elevation,warmth),i=(y*w+x)*4;
  data.data[i]=rgb[0];data.data[i+1]=rgb[1];data.data[i+2]=rgb[2];data.data[i+3]=255;
 }
 ctx.putImageData(data,0,0);
}
