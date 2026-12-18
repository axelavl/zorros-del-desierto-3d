// One metre voxels, two bytes each. Red stores overhead shelter. Green stores
// indirect fixture fill. A soft approximation, not measured illuminance.
export const fieldSize=[192,28,160];
export function bakeLight(boxes,lamps){
 const [w,h,d]=fieldSize,buffer=new Uint8Array(2*w*h*d);
 const index=(x,y,z)=>2*(x+w*(y+h*z));
 const shelter=new Int8Array(w*d);shelter.fill(-1);
 for(const [x,y,z,a,b,c,r=0] of boxes){
  if(y<2||b>1.5||a*c<1.4||y>=h)continue;
  const cs=Math.cos(r),sn=Math.sin(r),u=(Math.abs(cs)*a+Math.abs(sn)*c)/2,v=(Math.abs(sn)*a+Math.abs(cs)*c)/2;
  for(let i=Math.max(0,Math.floor(x+w/2-u));i<Math.min(w,x+w/2+u);i++)
   for(let j=Math.max(0,Math.floor(z+d/2-v));j<Math.min(d,z+d/2+v);j++){
    const dx=i+.5-w/2-x,dz=j+.5-d/2-z;
    if(Math.abs(cs*dx-sn*dz)>a/2+.08||Math.abs(sn*dx+cs*dz)>c/2+.08)continue;
    shelter[i+j*w]=Math.max(shelter[i+j*w],Math.floor(y-b*.5));
   }
 }
 for(let j=1;j<d-1;j++)for(let i=1;i<w-1;i++){
  const m=i+j*w;
  const neighbors=[m,m,m,m,m+1,m-1,m-w,m+w,m-w-1,m-w+1,m+w-1,m+w+1];
  for(let k=0;k<h;k++){
   let sum=0;
   for(const n of neighbors)sum+=Math.min(1,Math.max(0,(shelter[n]-k)*.65));
   if(!sum)break;
   buffer[index(i,k,j)]=Math.round(255*sum/12);
  }
 }
 for(const [x,y,z] of lamps){
  if(y<1)continue;
  for(let i=Math.max(0,Math.floor(x+w/2-6));i<Math.min(w,x+w/2+6);i++)
   for(let j=Math.max(0,Math.floor(z+d/2-6));j<Math.min(d,z+d/2+6);j++)
    for(let k=Math.max(0,Math.floor(y-7));k<Math.min(h,y+1);k++){
     const r2=(i+.5-x-w/2)**2+(j+.5-z-d/2)**2+(.72*(k+.5-y))**2;
     if(r2>=36)continue;
     const n=index(i,k,j)+1;
     buffer[n]=Math.min(255,buffer[n]+Math.round(244*(1-r2/36)**2));
    }
 }
 return buffer;
}
export function lightVolume(T,boxes,lamps){
 const map=new T.Data3DTexture(bakeLight(boxes,lamps),...fieldSize);
 map.format=T.RGFormat;map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
 return {texture:{value:map},gain:{value:0}};
}
