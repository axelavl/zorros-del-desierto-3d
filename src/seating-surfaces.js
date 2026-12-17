// Low-cost molded seating, material microstructure and tread contact shadows.
// Reference: OMSI M2010 technical sheet (Calama installation): 420 × 400 mm,
 // 320 mm back, 4 mm nominal shell, four fixings, 45 × 18 mm number insert.
 // Shape is a procedural interpretation, not a manufacturer scan.
export const M2010=Object.freeze({width:.42,depth:.40,height:.32,base:.11,thickness:.004,fixings:4,labelWidth:.045,labelHeight:.018});
export function publicSeatProfile(lod){
 return lod===0?[[-.199,.13,.94],[.085,.167,.98],[.197,.43,.78]]:
 lod===1?[[-.199,.13,.94],[-.065,.15,1],[.085,.167,.98],[.155,.232,.95],[.184,.352,.90],[.197,.43,.78]]:
 [[-.200,.115,.90],[-.198,.135,.97],[-.182,.150,1],[-.14,.155,1],[-.075,.145,.99],[.025,.148,.98],[.085,.167,.97],[.132,.205,.96],[.157,.265,.95],[.177,.337,.94],[.19,.395,.91],[.196,.421,.87],[.197,.43,.80]];
}
// The near shell's number plate lies on its pitch-facing lip. Reuse a single
// padded atlas for real numbered seats; galleries receive no artificial numbers.
export function seatNumberAtlas(T,renderer){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const ctx=canvas.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 22px Arial';
 for(let n=0;n<256;n++){const x=(n%16)*64,y=Math.floor(n/16)*32;
 ctx.fillStyle='#e0ded3';ctx.fillRect(x,y,64,32);ctx.fillStyle='#323331';ctx.fillText(String(n),x+32,y+16);}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const material=new T.MeshStandardMaterial({map,roughness:.77,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 material.onBeforeCompile=shader=>{shader.vertexShader='attribute vec2 seatAtlasOffset;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv=(vMapUv*vec2(.84,.84)+vec2(.08)+seatAtlasOffset)/16.0;\n#endif');};
 material.customProgramCacheKey=()=> 'zdd-m2010-number-v1';
 return material;
}
export function seatingSurfaces(T,renderer){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(128,128);
 let seed=7358;for(let i=0;i<128*128;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=108+(seed>>>24)*.16;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=n;im.data[i*4+3]=255}ctx.putImageData(im,0,0);
 const grain=new T.CanvasTexture(canvas);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,2);grain.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const drainCanvas=document.createElement('canvas');drainCanvas.width=drainCanvas.height=128;
 const dc=drainCanvas.getContext('2d');dc.fillStyle='#ffffff';dc.fillRect(0,0,128,128);const spot=dc.createRadialGradient(64,75,1,64,75,3.8);spot.addColorStop(0,'#666666');spot.addColorStop(.65,'#939393');spot.addColorStop(1,'#ffffff');dc.fillStyle=spot;dc.fillRect(58,69,12,12);
 const drainMap=new T.CanvasTexture(drainCanvas);drainMap.colorSpace=T.SRGBColorSpace;
 const plastic=new T.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:.56,metalness:0,clearcoat:.11,clearcoatRoughness:.39,bumpMap:grain,bumpScale:.0011});
 const nearPlastic=plastic.clone();nearPlastic.map=drainMap;
 const textile=document.createElement('canvas');textile.width=textile.height=128;const tx=textile.getContext('2d'),weave=tx.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,thread=(x%4<2?13:-13)+(y%4<2?10:-10),tone=128+thread*((Math.floor(x/4)+Math.floor(y/4))%2?1:-1);weave.data[i]=weave.data[i+1]=weave.data[i+2]=tone;weave.data[i+3]=255;}
 tx.putImageData(weave,0,0);const weaveMap=new T.CanvasTexture(textile);weaveMap.wrapS=weaveMap.wrapT=T.RepeatWrapping;weaveMap.repeat.set(3,3);weaveMap.anisotropy=grain.anisotropy;
 const fabric=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.91,metalness:0,sheen:.45,sheenColor:0x9a8878,sheenRoughness:.84,bumpMap:weaveMap,bumpScale:.0025});
 // Continuous injection-moulded shell, with a curved transition from pan to back.
 // Local +Z points away from the pitch. The underside is closed with a thin wall.
 function bucket(near,ultra=false){
 const profile=publicSeatProfile(ultra?0:near?2:1);
 const nx=ultra?2:near?10:4,ny=profile.length-1,n=(nx+1)*(ny+1),pos=[],uv=[],idx=[],shading=[];
 for(let layer=0;layer<2;layer++)for(let k=0;k<=ny;k++){
 const [z,y,w]=profile[k],prev=profile[Math.max(0,k-1)],next=profile[Math.min(ny,k+1)],dz=next[0]-prev[0],dy=next[1]-prev[1],length=Math.hypot(dz,dy)||1;
 for(let l=0;l<=nx;l++){const u=l/nx*2-1,edge=Math.pow(Math.abs(u),3),back=Math.max(0,Math.min(1,(y-.17)/.25));
 const xx=u*M2010.width/2*w,yy=y+.024*edge*(1-back)-.014*edge*back,zz=z-.035*edge*back;
 // Local shade in the pan-to-back crease, lighter sun-exposed lip.
 const crease=Math.exp(-((z-.104)**2)/.0048);
 const shade=layer?.72:.99-.20*crease-.06*edge+.045*back;
 shading.push(shade,shade,shade);
 // Slightly raised lateral pan lip and rounded backrest shoulders.
 const thick=M2010.thickness;pos.push(xx,yy-(layer?thick*dz/length:0),zz+(layer?thick*dy/length:0));uv.push(l/nx,k/ny)}
 }
 for(let k=0;k<ny;k++)for(let l=0;l<nx;l++){const a=k*(nx+1)+l,b=a+1,c=a+nx+1,e=c+1;idx.push(a,c,b,b,c,e,a+n,b+n,c+n,b+n,e+n,c+n);}
 const boundary=[];for(let l=0;l<=nx;l++)boundary.push(l);for(let k=1;k<=ny;k++)boundary.push(k*(nx+1)+nx);for(let l=nx-1;l>=0;l--)boundary.push(ny*(nx+1)+l);for(let k=ny-1;k>0;k--)boundary.push(k*(nx+1));
 for(let k=0;k<boundary.length;k++){const a=boundary[k],b=boundary[(k+1)%boundary.length];idx.push(a,b,a+n,b,b+n,a+n)}
 const g=new T.BufferGeometry();g.setAttribute('color',new T.Float32BufferAttribute(shading,3));g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
 }
 const near=bucket(true),far=bucket(false),ultra=bucket(false,true);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const x=shadowCanvas.getContext('2d');
 const g=x.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(37,30,22,.46)');g.addColorStop(.42,'rgba(37,30,22,.27)');g.addColorStop(.78,'rgba(37,30,22,.09)');g.addColorStop(1,'rgba(37,30,22,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
 const shadowTexture=new T.CanvasTexture(shadowCanvas);shadowTexture.colorSpace=T.SRGBColorSpace;
 const shadowMaterial=new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,alphaTest:.018,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false});
 const shadowGeometry=new T.PlaneGeometry(.53,.63);shadowGeometry.rotateX(-Math.PI/2);
 return {plastic,nearPlastic,fabric,near:[near],far:[far],ultra:[ultra],shadowGeometry,shadowMaterial};
}

