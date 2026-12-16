// Low-cost molded seating, material microstructure and tread contact shadows.
// Shapes are procedural approximations, not manufacturer scans.
export function seatingSurfaces(T,renderer){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(128,128);
 let seed=7358;for(let i=0;i<128*128;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=108+(seed>>>24)*.16;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=n;im.data[i*4+3]=255}ctx.putImageData(im,0,0);
 const grain=new T.CanvasTexture(canvas);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,2);grain.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const plastic=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.48,metalness:0,clearcoat:.18,clearcoatRoughness:.50,bumpMap:grain,bumpScale:.0018});
 const fabric=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0,bumpMap:grain,bumpScale:.004});
 // The shell is a closed, beveled curved panel. Z is the thickness axis.
 function shell(w,h,depth,isBack){
 const x=w/2-.02,y=h/2-.02,r=.04,shape=new T.Shape();
 shape.moveTo(-x+r,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,-y+r);
 shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y);
 shape.quadraticCurveTo(0,y+.012,-x+r,y);shape.quadraticCurveTo(-x,y,-x,y-r);
 shape.lineTo(-x,-y+r);shape.quadraticCurveTo(-x,-y,-x+r,-y);
 const g=new T.ExtrudeGeometry(shape,{depth:depth-.022,bevelEnabled:true,bevelThickness:.011,bevelSize:.011,bevelSegments:2,curveSegments:5,steps:1});
 g.translate(0,0,-(depth-.022)/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const u=p.getX(i)/(w*.5),v=p.getY(i)/(h*.5);p.setZ(i,p.getZ(i)+(isBack?.038:.022)*u*u-(isBack?.010:.015)*Math.cos(v*Math.PI/2))}
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
 }
 const base=shell(.415,.40,.069,false);base.rotateX(-Math.PI/2);
 const back=shell(.415,.38,.049,true);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const x=shadowCanvas.getContext('2d');
 const g=x.createRadialGradient(32,32,3,32,32,31);g.addColorStop(0,'rgba(37,30,22,.46)');g.addColorStop(.42,'rgba(37,30,22,.27)');g.addColorStop(.78,'rgba(37,30,22,.09)');g.addColorStop(1,'rgba(37,30,22,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
 const shadowTexture=new T.CanvasTexture(shadowCanvas);shadowTexture.colorSpace=T.SRGBColorSpace;
 const shadowMaterial=new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,alphaTest:.018,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,toneMapped:false});
 const shadowGeometry=new T.PlaneGeometry(.53,.63);shadowGeometry.rotateX(-Math.PI/2);
 return {plastic,fabric,near:[base,back],shadowGeometry,shadowMaterial};
}
