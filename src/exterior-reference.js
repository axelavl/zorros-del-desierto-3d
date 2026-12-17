// Feature-level reconstruction from the photographed parking lot (Wikimedia,
// 2016). Exact side, count and numbering were not established. This small
// provisional sample is reserved along the clear outer edge of the North apron.
export const parkingReference={side:2,inner:86.05,outer:91.05,centers:[-21.0,-18.45,-15.9,-13.35],width:2.55,hedgeX:91.40,confidence:'approximate-location'};
export function parkingFootprints(spec=parkingReference){
 return spec.centers.map((z,i)=>({x:(spec.inner+spec.outer)/2,z,w:spec.outer-spec.inner,d:spec.width,number:i+1}));
}
export function addReferenceParking(T,scene,{put,mat}){
 const p=parkingReference,spots=parkingFootprints(),paint=mat(0xe4e0d4,.96),concreteEdge=mat(0x9d9a8a,.98),soil=mat(0x6a6650,.99),hedge=mat(0x576442,.96);
 const z0=spots[0].z-p.width/2,z1=spots.at(-1).z+p.width/2,mid=(z0+z1)/2;
 // Off-white worn demarcations lie flat over the existing concrete apron.
 for(let i=0;i<=spots.length;i++)put(paint,(p.inner+p.outer)/2,.076,z0+i*p.width,p.outer-p.inner,.010,.085,0,false);
 put(paint,p.outer-.025,.076,mid,.075,.010,z1-z0,0,false);
 // Narrow trimmed hedge in a low kerbed strip, entirely behind the slots.
 put(concreteEdge,p.hedgeX,.105,mid,.49,.19,z1-z0+.28,0,false);
 put(soil,p.hedgeX,.204,mid,.40,.024,z1-z0+.13,0,false);
 if(T&&scene){
  const stems=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:1}),72),o=new T.Object3D(),color=new T.Color();
  for(let i=0;i<72;i++){const t=(i%36+.5)/36,layer=Math.floor(i/36),n=Math.sin(i*37.71);
   o.position.set(p.hedgeX+.075*Math.sin(i*2.3),.34+layer*.17+n*.025,z0+t*(z1-z0));o.scale.set(.24,.20,.24);o.rotation.set(n, i*.7,0);o.updateMatrix();stems.setMatrixAt(i,o.matrix);stems.setColorAt(i,color.set(0x405536).lerp(new T.Color(0x728057),.5+.35*n));
  }stems.computeBoundingSphere();stems.receiveShadow=true;stems.castShadow=true;scene.add(stems);
  const c=document.createElement('canvas');c.width=256;c.height=64;const ctx=c.getContext('2d');ctx.font='bold 42px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#e3dfd2';
  for(let i=0;i<4;i++)ctx.fillText(String(i+1),32+i*64,33);
  const atlas=new T.CanvasTexture(c);atlas.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshStandardMaterial({map:atlas,transparent:true,alphaTest:.12,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  for(const a of spots){const g=new T.PlaneGeometry(.48,.48),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,(uv.getX(i)+a.number-1)/4);const mesh=new T.Mesh(g,m);mesh.rotation.set(-Math.PI/2,0,Math.PI/2);mesh.position.set(p.outer-.58,.085,a.z);mesh.receiveShadow=true;scene.add(mesh);}
 }
 return {spaces:spots.length,location:p.confidence,demarcated:true,trimmedHedge:true};
}
