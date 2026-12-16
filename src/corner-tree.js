// Principal Sur–Andes tree: asymmetric multi-trunk silhouette with alpha-cut foliage,
// preserving the source coordinates. Leaf texture and branch mesh are procedural.
export function addCornerTree(T,scene,rng,[x,z,h]){
 const g=new T.Group();g.name='Árbol principal Sur–Andes';g.position.set(x,.23,z);scene.add(g);
 const bark=new T.MeshStandardMaterial({color:0x66513b,roughness:1});const up=new T.Vector3(0,1,0);
 function branch(a,b,r0,r1){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),m=new T.Mesh(new T.CylinderGeometry(r1,r0,v.length(),10),bark);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(up,v.normalize());m.castShadow=true;m.receiveShadow=true;g.add(m);}
 const roots=[[.2,1.2,.05],[-.22,1.5,.14],[.10,1.2,-.19]],tips=[];
 for(let j=0;j<3;j++){const a=j*2.4+.5,k=[Math.cos(a)*.86,3.9+j*.33,Math.sin(a)*.77];branch([0,0,0],roots[j],.30,.22);branch(roots[j],k,.22,.12);
 for(let i=0;i<6;i++){const b=i*2.399+j*1.3,r=1.1+1.6*rng(j*91+i+700),tip=[k[0]+Math.cos(b)*r,5.4+2*rng(j*91+i+900),k[2]+Math.sin(b)*r];branch(k,tip,.09,.024);tips.push(tip);for(let n=0;n<3;n++){const theta=b+n*2.3,t=[tip[0]+Math.cos(theta)*.78,tip[1]+.9+rng(i*31+n+j*78),tip[2]+Math.sin(theta)*.76];branch(tip,t,.027,.009);tips.push(t);}}
 }
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
 for(let i=0;i<1250;i++){const a=rng(i+5000)*Math.PI*2,r=Math.sqrt(rng(i+8000)),cx=128+119*r*Math.cos(a),cy=128+116*r*Math.sin(a),l=3+8*rng(i+11000);if(r>.82&&rng(i+14000)>.56)continue;ctx.save();ctx.translate(cx,cy);ctx.rotate(rng(i+17000)*Math.PI);ctx.fillStyle=['#465b34','#657044','#7e8951','#4a5635','#9a9d65','#34472b'][i%6];ctx.beginPath();ctx.ellipse(0,0,l,l*.25,0,0,Math.PI*2);ctx.fill();ctx.restore();}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const material=new T.MeshStandardMaterial({map,alphaTest:.45,side:T.DoubleSide,roughness:1});
 const count=tips.length*9*3,mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),material,count),dummy=new T.Object3D(),color=new T.Color();let n=0;
 for(let i=0;i<tips.length;i++){const t=tips[i];for(let j=0;j<9;j++){const angle=j*2.399+i,r=.25+.8*rng(i*91+j+19000),xx=t[0]+Math.cos(angle)*r,zz=t[2]+Math.sin(angle)*r,yy=t[1]+(rng(i*93+j+21000)-.45)*1.45;const w=1.25+.85*rng(i*95+j+24000);
 for(let k=0;k<3;k++){dummy.position.set(xx,yy,zz);dummy.rotation.set(k===2?1.1:0,angle+k*1.05,k===2?.25:0);dummy.scale.set(w,w*1.13,1);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);mesh.setColorAt(n,color.setScalar(.82+.18*rng(n+27000)));n++;}}}
 mesh.count=n;mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.castShadow=true;g.add(mesh);g.scale.y=h/9.4;
}
