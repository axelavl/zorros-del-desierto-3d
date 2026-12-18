// Artistic solar positions in stadium space. These are not ephemerides.
// X points to Norte, positive Z towards Andes.
export const periods={
 morning:{url:'manana',base:'day',sun:[42,45,108],color:0xffdbb2,sky:0xd8e9ff,ground:0xb79572,fog:0xdacfc0,density:.00155,hemi:.83,power:2.65,env:.41,exposure:1.04},
 day:{url:'dia',base:'day',sun:[-72,95,40],color:0xfff3e7,sky:0xe1f0ff,ground:0xb19174,fog:0xc4d7df,density:.00118,hemi:.79,power:3.02,env:.42,exposure:1.01},
 afternoon:{url:'media-tarde',base:'day',sun:[-55,60,-92],color:0xffdfba,sky:0xdceaff,ground:0xc29974,fog:0xd1c2b4,density:.00134,hemi:.76,power:2.8,env:.40,exposure:1.02},
 evening:{url:'tarde',base:'evening',sun:[-34,12,-110],color:0xffb57d,sky:0xd2dcff,ground:0xb48572,fog:0xa99ba7,density:.00145,hemi:.66,power:1.38,env:.26,exposure:1.02},
 night:{url:'noche',base:'night',sun:[0,90,1],color:0xffffff,sky:0xc4dcff,ground:0x968679,fog:0x0b1019,density:.00085,hemi:.31,power:0,env:.085,exposure:1.01},
 quiet:{url:'sin-partido',base:'night',sun:[0,90,1],color:0xffffff,sky:0xabbfea,ground:0x84786d,fog:0x0b1019,density:.001,hemi:.23,power:0,env:.07,exposure:1.06}
};
export function periodFromUrl(value){
 return Object.keys(periods).find(k=>periods[k].url===value)||'day';
}
// Orthographic shadow camera in light space. Include all four corners of the
// bowl and the floodlight gantries, even at low solar elevation.
export function sunFrustum([x,y,z]){
 const d=Math.hypot(x,y,z),r=Math.hypot(x,z);
 const horizontal=(83*Math.abs(z)+68*Math.abs(x))/r;
 const vertical=(83*Math.abs(x)+68*Math.abs(z))*y/(d*r);
 const depth=(83*Math.abs(x)+68*Math.abs(z)+38*y)/d;
 return {left:-horizontal-3,right:horizontal+3,top:vertical+38*r/d+3,bottom:-vertical-6,near:1,far:190+depth+6};
}
// Linear half-float reflection map. Use the exact painted panorama as the
// diffuse base and restore a narrow, unclipped solar lobe for glossy surfaces.
export function radianceMap(T,sky,period){
 const w=256,h=128,c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');ctx.drawImage(sky.image,0,0,w,h);
 const rgb=ctx.getImageData(0,0,w,h).data,data=new Uint16Array(w*h*4);
 const [x,y,z]=period.sun,len=Math.hypot(x,y,z),tint=new T.Color(period.color).toArray();
 const lut=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
 for(let j=0;j<h;j++){
  const a=(.5-(j+.5)/h)*Math.PI,cos=Math.cos(a),sin=Math.sin(a);
  for(let i=0;i<w;i++){
   const phi=((i+.5)/w-.5)*Math.PI*2;
   const dot=(cos*(x*Math.cos(phi)+z*Math.sin(phi))+y*sin)/len;
   const light=period.power*Math.exp(720*(dot-1))*9;
   const src=4*(j*w+i),dest=4*((h-1-j)*w+i);
   for(let k=0;k<3;k++)data[dest+k]=T.DataUtils.toHalfFloat(lut[rgb[src+k]]+light*tint[k]);
   data[dest+3]=0x3c00;
  }
 }
 const texture=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
 texture.colorSpace=T.LinearSRGBColorSpace;texture.mapping=T.EquirectangularReflectionMapping;
 texture.minFilter=texture.magFilter=T.LinearFilter;texture.needsUpdate=true;return texture;
}
