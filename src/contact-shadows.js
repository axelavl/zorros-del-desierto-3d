import {riserContact,visualLight} from './visual-finish.js';
// Soft ambient contact at the back of each existing concrete seating tread.
export function createTreadShadows(T,scene){
 const strips=[],c=document.createElement('canvas');c.width=32;c.height=128;
 const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,128);
 g.addColorStop(0,'rgba(40,35,30,.30)');g.addColorStop(.25,'rgba(40,35,30,.16)');g.addColorStop(1,'rgba(40,35,30,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,32,128);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,alphaTest:.015,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
 function add(side,a,b,y,v){if(b-a>.18)strips.push({side,u:(a+b)/2,w:b-a-.015,y,v});}
 let mesh,riserMesh;
 const vertical=document.createElement('canvas');vertical.width=16;vertical.height=128;const vc=vertical.getContext('2d'),vg=vc.createLinearGradient(0,0,0,128);
 vg.addColorStop(0,'rgba(43,36,29,.25)');vg.addColorStop(.22,'rgba(43,36,29,.16)');vg.addColorStop(.60,'rgba(43,36,29,.055)');vg.addColorStop(1,'rgba(43,36,29,0)');vc.fillStyle=vg;vc.fillRect(0,0,16,128);
 const riserMap=new T.CanvasTexture(vertical);riserMap.colorSpace=T.SRGBColorSpace;
 const riserMaterial=new T.MeshBasicMaterial({map:riserMap,transparent:true,depthWrite:false,alphaTest:.01,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
 function finish(world){
  const geometry=new T.PlaneGeometry(1,1);geometry.rotateX(-Math.PI/2);
  mesh=new T.InstancedMesh(geometry,material,strips.length);
  const dummy=new T.Object3D();
  strips.forEach((s,i)=>{dummy.position.set(...world(s.side,s.u,s.y+.003,s.v+.29));dummy.rotation.set(0,s.side===1?Math.PI:s.side===-1?0:s.side===2?-Math.PI/2:Math.PI/2,0);dummy.scale.set(s.w,1,.27);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
  mesh.computeBoundingSphere();scene.add(mesh);
  const risers=strips.map(s=>riserContact(s.side,s.u,s.w,s.y,s.v)).filter(Boolean);
  riserMesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),riserMaterial,risers.length);
  risers.forEach((s,i)=>{dummy.position.set(...world(s.side,s.u,s.y,s.v));dummy.rotation.set(0,s.angle,0);dummy.scale.set(s.w,s.h,1);dummy.updateMatrix();riserMesh.setMatrixAt(i,dummy.matrix);});
  riserMesh.computeBoundingSphere();scene.add(riserMesh);return strips.length;
 }
 return {add,finish,get risers(){return riserMesh?.count||0;},setMode(mode){material.opacity=visualLight(mode).contact;riserMaterial.opacity=visualLight(mode).contact;},setQuality(q){if(mesh)mesh.visible=true;if(riserMesh)riserMesh.visible=q!=='low';}};
}
