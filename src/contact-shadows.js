// Soft ambient contact at the back of each existing concrete seating tread.
export function createTreadShadows(T,scene){
 const strips=[],c=document.createElement('canvas');c.width=32;c.height=128;
 const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,128);
 g.addColorStop(0,'rgba(40,35,30,.30)');g.addColorStop(.25,'rgba(40,35,30,.16)');g.addColorStop(1,'rgba(40,35,30,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,32,128);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,alphaTest:.015,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
 function add(side,a,b,y,v){if(b-a>.18)strips.push({side,u:(a+b)/2,w:b-a-.015,y,v});}
 let mesh;
 function finish(world){
  const geometry=new T.PlaneGeometry(1,1);geometry.rotateX(-Math.PI/2);
  mesh=new T.InstancedMesh(geometry,material,strips.length);
  const dummy=new T.Object3D();
  strips.forEach((s,i)=>{dummy.position.set(...world(s.side,s.u,s.y+.003,s.v+.29));dummy.rotation.set(0,s.side===1?Math.PI:s.side===-1?0:s.side===2?-Math.PI/2:Math.PI/2,0);dummy.scale.set(s.w,1,.27);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
  mesh.computeBoundingSphere();scene.add(mesh);return strips.length;
 }
 return {add,finish,setMode(mode){material.opacity=mode==='night'?.75:mode==='evening'?.9:1;},setQuality(q){if(mesh)mesh.visible=q!=='low';}};
}
