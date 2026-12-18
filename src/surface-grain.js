// Seamless local albedo. The height pass in surface-relief.js samples these
// pixels with wrapped differences. Photographic maps can replace both later.
export function periodicGrain(size,columns,rows,seed){
 const nodes=new Float32Array(columns*rows);
 for(let i=0;i<nodes.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  nodes[i]=seed/2147483648-1;
 }
 const ease=x=>x*x*(3-2*x);
 return (x,y)=>{
  x=x*columns/size;y=y*rows/size;
  const a=Math.floor(x),b=Math.floor(y),u=ease(x-a),v=ease(y-b);
  const left=a%columns,right=(a+1)%columns,top=(b%rows)*columns,bottom=((b+1)%rows)*columns;
  return (1-v)*((1-u)*nodes[top+left]+u*nodes[top+right])+v*((1-u)*nodes[bottom+left]+u*nodes[bottom+right]);
 };
}
export function materialPixels(type,size=512){
 const grass=type==='grass',metal=type==='roof';
 const fleck=periodicGrain(size,grass?165:93,grass?55:91,861);
 const drift=periodicGrain(size,grass?23:11,grass?10:13,4762);
 const dust=periodicGrain(size,41,37,109);
 const out=new Uint8ClampedArray(size*size*4);
 let seed=91541;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=(y*size+x)*4,f=fleck(x,y),d=drift(x,y),s=dust(x,y),n=rand()-.5;
  let r,g,b;
  if(grass){
   const t=29*n+16*f+5*d+5*s,straw=Math.max(0,d+s-.67)*11;
   r=206+t+straw;g=215+t*.93;b=196+t*.88-straw;
  }else if(metal){
   const ridge=Math.cos(2*Math.PI*x*32/size),t=11*n+2*d+2*f+7*ridge+2*ridge*ridge;
   r=184+t;g=175+t+2*s;b=165+t+3*s;
  }else{
   const pit=rand()<.013?28+rand()*36:0;
   const t=19*n+4*f+2.5*d+3*s-pit;
   r=217+t;g=214+t;b=207+t-d*1.5;
  }
  out[k]=r;out[k+1]=g;out[k+2]=b;out[k+3]=255;
 }
 return out;
}

// Directional weave is encoded separately from surface colour. G carries
// roughness and R carries bump, sharing one texture per upholstery type.
export function seatGrain(fabric,size=128){
 const out=new Uint8ClampedArray(size*size*4);
 let seed=7358;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const i=4*(x+size*y),grain=(seed>>>24)/255-.5;
  const vertical=((x>>2)+(y>>2))%2;
  const thread=fabric?Math.cos((vertical?x:y)*Math.PI*.5):0;
  out[i]=128+grain*(fabric?21:32)+thread*21;
  out[i+1]=fabric?239+grain*14+thread*7:213+grain*38;
  out[i+2]=128;out[i+3]=255;
 }
 return out;
}
