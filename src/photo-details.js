// Geometry inferred from the supplied photographs. No photos are embedded.
// 99389: numbers on the exposed upper VIP riser, using the actual plan.
export function vipNumbers(T,scene,renderer,plan){
 const numbers=plan.vip.flatMap(section=>section.rows[0]||[]).sort((a,b)=>a-b);
 const c=document.createElement('canvas');c.width=2048;c.height=64;const x=c.getContext('2d');
 const first=1,last=57,w=(last-first+1)*.49;
 x.fillStyle='#383a38';x.font='bold 22px Arial';x.textAlign='center';x.textBaseline='middle';
 for(const n of numbers)x.fillText(String(n),(n-first+.5)*c.width/(last-first+1),32);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
 const mesh=new T.Mesh(new T.PlaneGeometry(w,.18),new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.2,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1}));
 // Faces the pitch, in front of the concrete riser at the highest numbered VIP row.
 mesh.position.set(((first+last)/2-29)*.49,1+16*.49-.16,-(39+16*.86-.515));mesh.receiveShadow=true;scene.add(mesh);
 return numbers.length;
}
export function pairedMasts(side,andes){
 return side===1?{centers:andes.centers,offset:andes.offset,height:andes.height,tiers:andes.tiers,spacing:1.05}:{centers:[-40.5,-13.5,13.5,40.5],offset:1.48,height:8.1,tiers:5,spacing:.81};
}
