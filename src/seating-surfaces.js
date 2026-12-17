// Low-cost molded seating, material microstructure and tread contact shadows.
// Shapes are procedural approximations, not manufacturer scans.
export function seatingSurfaces(T,renderer){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(128,128);
 let seed=7358;for(let i=0;i<128*128;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=108+(seed>>>24)*.16;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=n;im.data[i*4+3]=255}ctx.putImageData(im,0,0);
 const grain=new T.CanvasTexture(canvas);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,2);grain.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const plastic=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.47,metalness:0,clearcoat:.18,clearcoatRoughness:.39,bumpMap:grain,bumpScale:.0018});
 const textile=document.createElement('canvas');textile.width=textile.height=128;const tx=textile.getContext('2d'),weave=tx.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const i=(y*128+x)*4,thread=(x%4<2?13:-13)+(y%4<2?10:-10),tone=128+thread*((Math.floor(x/4)+Math.floor(y/4))%2?1:-1);weave.data[i]=weave.data[i+1]=weave.data[i+2]=tone;weave.data[i+3]=255;}
 tx.putImageData(weave,0,0);const weaveMap=new T.CanvasTexture(textile);weaveMap.wrapS=weaveMap.wrapT=T.RepeatWrapping;weaveMap.repeat.set(3,3);weaveMap.anisotropy=grain.anisotropy;
 const fabric=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.91,metalness:0,sheen:.45,sheenColor:0x9a8878,sheenRoughness:.84,bumpMap:weaveMap,bumpScale:.0025});
 // Continuous injection-moulded shell, with a curved transition from pan to back.
 // Local +Z points away from the pitch. The underside is closed with a thin wall.
 function bucket(near,ultra=false){
 const profile=ultra?[[-.25,.13,.94],[.095,.17,.98],[.204,.53,.78]]:near?[[-.258,.112,.90],[-.252,.137,.97],[-.23,.153,1],[-.18,.157,1],[-.09,.143,.99],[.035,.147,.98],[.104,.17,.97],[.145,.22,.96],[.164,.30,.95],[.181,.40,.94],[.194,.49,.91],[.201,.523,.87],[.204,.537,.80]]:[[-.25,.13,.94],[-.07,.15,1],[.095,.17,.98],[.158,.245,.95],[.185,.40,.90],[.204,.53,.78]];
 const nx=ultra?2:near?10:4,ny=profile.length-1,n=(nx+1)*(ny+1),pos=[],uv=[],idx=[];
 for(let layer=0;layer<2;layer++)for(let k=0;k<=ny;k++){
 const [z,y,w]=profile[k],prev=profile[Math.max(0,k-1)],next=profile[Math.min(ny,k+1)],dz=next[0]-prev[0],dy=next[1]-prev[1],length=Math.hypot(dz,dy)||1;
 for(let l=0;l<=nx;l++){const u=l/nx*2-1,edge=Math.pow(Math.abs(u),3),back=Math.max(0,Math.min(1,(y-.17)/.25));
 const xx=u*.216*w,yy=y+.032*edge*(1-back)-.016*edge*back,zz=z-.052*edge*back;
 // Slightly raised lateral pan lip and rounded backrest shoulders.
 const thick=.014;pos.push(xx,yy-(layer?thick*dz/length:0),zz+(layer?thick*dy/length:0));uv.push(l/nx,k/ny)}
 }
 for(let k=0;k<ny;k++)for(let l=0;l<nx;l++){const a=k*(nx+1)+l,b=a+1,c=a+nx+1,e=c+1;idx.push(a,c,b,b,c,e,a+n,b+n,c+n,b+n,e+n,c+n);}
 const boundary=[];for(let l=0;l<=nx;l++)boundary.push(l);for(let k=1;k<=ny;k++)boundary.push(k*(nx+1)+nx);for(let l=nx-1;l>=0;l--)boundary.push(ny*(nx+1)+l);for(let k=ny-1;k>0;k--)boundary.push(k*(nx+1));
 for(let k=0;k<boundary.length;k++){const a=boundary[k],b=boundary[(k+1)%boundary.length];idx.push(a,b,a+n,b,b+n,a+n)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
 }
 const near=bucket(true),far=bucket(false),ultra=bucket(false,true);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const x=shadowCanvas.getContext('2d');
 const g=x.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(37,30,22,.46)');g.addColorStop(.42,'rgba(37,30,22,.27)');g.addColorStop(.78,'rgba(37,30,22,.09)');g.addColorStop(1,'rgba(37,30,22,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
 const shadowTexture=new T.CanvasTexture(shadowCanvas);shadowTexture.colorSpace=T.SRGBColorSpace;
 const shadowMaterial=new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,alphaTest:.018,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false});
 const shadowGeometry=new T.PlaneGeometry(.53,.63);shadowGeometry.rotateX(-Math.PI/2);
 return {plastic,fabric,near:[near],far:[far],ultra:[ultra],shadowGeometry,shadowMaterial};
}

