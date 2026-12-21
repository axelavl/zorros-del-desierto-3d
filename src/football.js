// Project the planes of a truncated icosahedron onto the sphere.
// Each plane is scaled so its dot product is 1 at the cut edge.
export function footballPanels(T){
 const ico=new T.IcosahedronGeometry(1,0),pos=ico.attributes.position;
 const vertices=new Map(),faces=[];
 for(let i=0;i<pos.count;i+=3){
  const tri=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(pos,i+j));
  const [a,b,c]=tri,edge=a.clone().lerp(b,1/3);
  const normal=a.clone().add(b).add(c);
  faces.push(normal.divideScalar(normal.dot(edge)));
  for(const v of tri)vertices.set(v.toArray().join(','),v.clone().divideScalar(a.dot(edge)));
 }
 ico.dispose();
 return [...vertices.values(),...faces];
}

export function createFootball(T,group){
 const planes=footballPanels(T),w=256,h=128,data=new Uint8Array(w*h*4);
 for(let j=0;j<h;j++){
  const lat=Math.PI*((j+.5)/h-.5),y=Math.sin(lat),r=Math.cos(lat);
  for(let i=0;i<w;i++){
   const lon=2*Math.PI*(i+.5)/w,x=r*Math.cos(lon),z=r*Math.sin(lon);
   let best=-Infinity,next=-Infinity,index=0;
   for(let k=0;k<planes.length;k++){
    const n=planes[k],d=x*n.x+y*n.y+z*n.z;
    if(d>best){next=best;best=d;index=k;}
    else if(d>next)next=d;
   }
   const seam=Math.min(1,(best-next)*85),p=4*(j*w+i);
   const base=index<12?35:240;
   data[p]=base*seam;data[p+1]=(base+(index<12?6:-3))*seam;
   data[p+2]=(base+(index<12?13:-12))*seam;data[p+3]=255;
  }
 }
 const map=new T.DataTexture(data,w,h);
 map.wrapS=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
 map.magFilter=T.LinearFilter;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;
 const radius=.11,mesh=new T.Mesh(new T.SphereGeometry(radius,24,16),new T.MeshStandardMaterial({map,roughness:.65}));
 mesh.receiveShadow=true;group.add(mesh);
 const axis=new T.Vector3(),turn=new T.Quaternion();
 let previous;
 return (b,t)=>{
  const dx=b.x-mesh.position.x,dz=b.z-mesh.position.z,d=Math.hypot(dx,dz);
  if(t>previous&&t-previous<250&&d>1e-7){
   axis.set(dz/d,0,-dx/d);
   mesh.quaternion.premultiply(turn.setFromAxisAngle(axis,d/radius)).normalize();
  }
  mesh.position.set(b.x,b.y,b.z);previous=t;
 };
}
