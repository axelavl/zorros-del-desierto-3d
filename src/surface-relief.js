// Reusable linear-space normal and roughness maps for the local texture
// fallback. Keep the albedo (and photographic PBR upgrade) independent.
// Central differences wrap at the tile boundary, so metric repetitions
// do not create a shared raised edge at every seam.
export const reliefSpecs=Object.freeze({
 grass:{gradient:1.05,min:.955,max:.995,scale:.44},
 concrete:{gradient:1.45,min:.84,max:.97,scale:.70},
 roof:{gradient:.92,min:.78,max:.94,scale:.58},
 asphalt:{gradient:1.25,min:.89,max:.99,scale:.64}
});
export function reliefPixels(rgba,w,h,kind){
 const p=reliefSpecs[kind]||reliefSpecs.concrete,normal=new Uint8ClampedArray(w*h*4),rough=new Uint8ClampedArray(w*h*4);
 const lum=new Float32Array(w*h);
 for(let i=0;i<lum.length;i++)lum[i]=(rgba[i*4]*.2126+rgba[i*4+1]*.7152+rgba[i*4+2]*.0722)/255;
 const sample=(x,y)=>lum[((y+h)%h)*w+(x+w)%w];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,l=sample(x,y),dx=(sample(x+1,y)-sample(x-1,y))*p.gradient,dy=(sample(x,y+1)-sample(x,y-1))*p.gradient;
  const mag=Math.hypot(dx,dy,1);
  normal[i]=127.5*(1-dx/mag);normal[i+1]=127.5*(1+dy/mag);normal[i+2]=127.5*(1+1/mag);normal[i+3]=255;
  const r=255*(p.min+(p.max-p.min)*Math.max(0,Math.min(1,1-l*.72+.45*Math.abs(dx+dy))));
  rough[i]=rough[i+1]=rough[i+2]=r;rough[i+3]=255;
 }
 return {normal,rough};
}
export function buildRelief(T,source,kind){
 const img=source.image,w=img.width,h=img.height,ctx=img.getContext('2d');
 if(!ctx)return null;
 const data=reliefPixels(ctx.getImageData(0,0,w,h).data,w,h,kind);
 function tex(pixels){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d'),im=c.createImageData(w,h);im.data.set(pixels);c.putImageData(im,0,0);
  const t=new T.CanvasTexture(canvas);
  t.colorSpace=T.NoColorSpace;t.wrapS=source.wrapS;t.wrapT=source.wrapT;t.repeat.copy(source.repeat);t.anisotropy=Math.min(source.anisotropy,8);return t;
 }
 return {color:source,normal:tex(data.normal),rough:tex(data.rough),scale:reliefSpecs[kind].scale};
}
export function applyRelief(material,set,repeat=null,scale=set?.scale){
 if(!set)return;
 const map=tex=>{if(!repeat)return tex;const t=tex.clone();t.repeat.set(...repeat);t.needsUpdate=true;return t;};
 material.map=map(set.color);material.normalMap=map(set.normal);material.roughnessMap=map(set.rough);
 material.normalScale.set(scale,scale);material.bumpMap=null;material.roughness=1;material.needsUpdate=true;
}
