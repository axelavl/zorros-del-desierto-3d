// Photographic crop from user reference 99870; perspective and shade corrected.
export const pueblaWall={x0:-76.1,x1:-62,z:38.67,h0:10.65,h1:3.3};
export function addPueblaMural(T,scene,{put,beam,mat,steel,concrete,corridorLamp,panelMaterial,rust}){
 const w=pueblaWall,paint=mat(0xe9e6de,.96),soil=mat(0x6e7353,.96);
 const shape=new T.Shape();shape.moveTo(w.x0,.10);shape.lineTo(w.x1,.10);shape.lineTo(w.x1,w.h1);shape.lineTo(w.x0,w.h0);shape.closePath();
 const wall=new T.Mesh(new T.ShapeGeometry(shape),paint);wall.material.side=T.DoubleSide;wall.position.z=w.z;wall.receiveShadow=true;wall.castShadow=true;scene.add(wall);
 // Lateral copper screen above the wall follows the slope of the gallery.
 const height=3.56,n=4,dx=(w.x1-w.x0)/n;
 const baseAt=x=>w.h0+(w.h1-w.h0)*(x-w.x0)/(w.x1-w.x0);
 for(let i=0;i<n;i++){
  const a=w.x0+i*dx,b=a+dx,ya=baseAt(a),yb=baseAt(b),z=w.z+.035;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([a,ya,z,b,yb,z,b,yb+height,z,a,ya+height,z],3));
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,dx/3.85,0,dx/3.85,1,0,1],2));
  g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
  const panel=new T.Mesh(g,panelMaterial);panel.receiveShadow=true;scene.add(panel);
  for(const f of [0,.32,.65,1])beam([a,ya+f*height,z],[b,yb+f*height,z],.075,rust);
  beam([a,ya,z],[a,ya+height,z],.11,rust);
  beam([a,ya,z],[b,yb+height,z],.055,rust);
 }
 beam([w.x1,w.h1,w.z+.035],[w.x1,w.h1+height,w.z+.035],.11,rust);
 const tex=new T.TextureLoader().load('/heritage/puebla-mural.webp');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const graphic=new T.Mesh(new T.PlaneGeometry(7.8,6.15),new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.022,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1}));
 graphic.position.set(-71.75,3.95,w.z+.025);graphic.receiveShadow=true;scene.add(graphic);
 put(concrete,w.x0-.22,5.325,w.z,.58,10.65,.58);
 put(steel,w.x0-.10,3.8,w.z+.35,.24,.20,.12,0,false);
 put(corridorLamp,w.x0-.10,3.79,w.z+.43,.19,.135,.06,0,false);
 beam([w.x0-.25,4.04,w.z+.33],[w.x0-.10,3.92,w.z+.39],.025,steel);
 put(concrete,(w.x0+w.x1)/2,.12,w.z+.38,w.x1-w.x0,.24,.94);
 put(soil,(w.x0+w.x1)/2,.255,w.z+.43,w.x1-w.x0-.35,.03,.65,0,false);
 return {source:'99870',portrait:true,signature:true,corner:'Sur–Andes'};
}
