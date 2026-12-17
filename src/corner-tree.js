// Principal Sur–Andes tree: asymmetric multi-trunk silhouette with alpha-cut foliage,
// preserving the source coordinates. Leaf texture and branch mesh are procedural.
export function addCornerTree(T,scene,rng,[x,z,h],{canopyMap,barkMap}={}){
 const g=new T.Group();g.name='Árbol principal Sur–Andes';g.position.set(x,.23,z);scene.add(g);
 const bark=new T.MeshStandardMaterial({color:barkMap?0xffffff:0x66513b,map:barkMap||null,bumpMap:barkMap||null,bumpScale:.04,roughness:1});const up=new T.Vector3(0,1,0),branches=[];
 function branch(a,b,r0,r1){branches.push({a,b,r0,r1});}
 const roots=[[.2,1.2,.05],[-.22,1.5,.14],[.10,1.2,-.19]],tips=[];
 for(let j=0;j<3;j++){const a=j*2.4+.5,k=[Math.cos(a)*.86,3.9+j*.33,Math.sin(a)*.77];branch([0,0,0],roots[j],.30,.22);branch(roots[j],k,.22,.12);
 for(let i=0;i<6;i++){const b=i*2.399+j*1.3,r=1.1+1.6*rng(j*91+i+700),tip=[k[0]+Math.cos(b)*r,5.4+2*rng(j*91+i+900),k[2]+Math.sin(b)*r];branch(k,tip,.09,.024);tips.push(tip);for(let n=0;n<3;n++){const theta=b+n*2.3,t=[tip[0]+Math.cos(theta)*.78,tip[1]+.9+rng(i*31+n+j*78),tip[2]+Math.sin(theta)*.76];branch(tip,t,.027,.009);tips.push(t);}}
 }
 // One instanced branch batch instead of dozens of individual
 // cylinder draws. The original asymmetric trunk and branch coordinates stay.
 const dummy=new T.Object3D(),color=new T.Color(),stem=new T.InstancedMesh(new T.CylinderGeometry(.55,1,1,9),bark,branches.length);
 branches.forEach(({a,b,r0},i)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);dummy.position.copy(A.add(B).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(up,v.clone().normalize());dummy.scale.set(r0,v.length(),r0);dummy.updateMatrix();stem.setMatrixAt(i,dummy.matrix);});
 stem.computeBoundingSphere();stem.castShadow=true;stem.receiveShadow=true;g.add(stem);
 const material=new T.MeshStandardMaterial({map:canopyMap,alphaTest:.32,alphaToCoverage:true,side:T.DoubleSide,roughness:1});
 const count=tips.length*6*3,mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),material,count);let n=0;
 for(let i=0;i<tips.length;i++){const t=tips[i];for(let j=0;j<6;j++){const angle=j*2.399+i,r=.25+.8*rng(i*91+j+19000),xx=t[0]+Math.cos(angle)*r,zz=t[2]+Math.sin(angle)*r,yy=t[1]+(rng(i*93+j+21000)-.45)*1.45;const w=1.48+.85*rng(i*95+j+24000);
 for(let k=0;k<3;k++){dummy.position.set(xx,yy,zz);dummy.rotation.set(k===2?1.1:0,angle+k*1.05,k===2?.25:0);dummy.scale.set(w,w*1.13,1);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);mesh.setColorAt(n,color.setScalar(.82+.18*rng(n+27000)));n++;}}}
 mesh.count=n;mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.castShadow=true;g.add(mesh);g.scale.y=h/9.4;return {branches:branches.length,cards:mesh.count,batches:2,height:h};
}

