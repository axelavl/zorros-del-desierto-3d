// Context inspired by Calama: approximate vegetation and urban volumes,
// not a geographically surveyed reconstruction.
import { addCornerTree } from './corner-tree.js';
import {skylineGeometry,reservedUrbanLot,skylineLots} from './urban-context.js';
export function addSurroundings(T,scene,rng){
 const dummy=new T.Object3D(),up=new T.Vector3(0,1,0),color=new T.Color();
 // Explicit trees from v2.11 (including planter, Matta/Bilbao, recreation area).
 const trees=[[-63,44,10.5],[-80,67,10.8],[-78,73,9.6],[-80,30,9.2],[-82,23,8],[-90.5,74,5.4],[-90.5,24,5],[-51,124,5.6],[-34,125,5.5],[-15,125,6],[3,126,4.8],[20,126,5.3],[50,126,6],[-58,95,7],[-74,92,6],[63,98,6],[140,57,5],[128,107,5]];
 // The original perimeter trees are procedural; retain 24 in the same coordinate bands.
 for(let i=0;i<24;i++){const sign=rng(i+201)>.5?1:-1;const x=-83+rng(i+303)*166,z=sign*(67+rng(i+404)*7);if(sign<0&&z<-70)continue;trees.push([x,z,3.3+rng(i+505)*2.4]);}
 const crowns=[],branches=[];
 addCornerTree(T,scene,rng,trees[0]);
 for(let i=1;i<trees.length;i++){const [x,z,h]=trees[i];branches.push({a:[x,-.12,z],b:[x+.12,h*.69,z],r:h*.025});
 for(let j=0;j<5;j++){const t=j*2.399+i,reach=h*(.16+.10*rng(i*31+j)),cx=x+Math.cos(t)*reach,cz=z+Math.sin(t)*reach,cy=h*(.63+.19*rng(j+i*17));branches.push({a:[x,h*.34,z],b:[cx,cy,cz],r:h*.011});}
 for(let j=0;j<29;j++){const t=j*2.399+i,rr=Math.sqrt(rng(i*99+j+9))*h*.36,cy=h*(.55+.36*rng(i*77+j));crowns.push({x:x+Math.cos(t)*rr,y:cy,z:z+Math.sin(t)*rr,r:h*(.12+.07*rng(i*55+j)),tone:rng(i*37+j)});}
 }
 const leaf=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:1}),crowns.length);
 crowns.forEach((v,i)=>{dummy.position.set(v.x,v.y,v.z);dummy.rotation.set(i*.8,i*1.6,i*.4);dummy.scale.set(v.r,v.r*(.86+v.tone*.38),v.r*.85);dummy.updateMatrix();leaf.setMatrixAt(i,dummy.matrix);color.set(0x50613a).lerp(new T.Color(0x87905c),v.tone);leaf.setColorAt(i,color);});
 leaf.castShadow=true;leaf.receiveShadow=true;scene.add(leaf);
 const trunk=new T.InstancedMesh(new T.CylinderGeometry(.64,1,1,7),new T.MeshStandardMaterial({color:0x74604b,roughness:1}),branches.length);
 branches.forEach((v,i)=>{const a=new T.Vector3(...v.a),b=new T.Vector3(...v.b),dir=b.clone().sub(a);dummy.position.copy(a.add(b).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(up,dir.clone().normalize());dummy.scale.set(v.r,dir.length(),v.r);dummy.updateMatrix();trunk.setMatrixAt(i,dummy.matrix)});trunk.castShadow=true;scene.add(trunk);
 const buildings=[],windows=[],roofs=[],roadMarks=[],curbs=[];
 // Existing source road alignments, approximate in model space. Public references confirm Av. Matta / Bilbao and adjoining municipal aquatic park; no Street View verification.
 function slab(x,y,z,w,h,d,c,angle=0){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.92}));mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.receiveShadow=true;scene.add(mesh);}
 const junctions=[[-98,-78],[-98,-123],[-98,145],[130,145]];
 function nearJunction(x,z){return junctions.some(([a,b])=>Math.hypot(x-a,z-b)<8.2)}
 function street(points,half){for(let i=0;i<points.length-1;i++){const [x,z]=points[i],[X,Z]=points[i+1],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx);slab((x+X)/2,-.095,(z+Z)/2,len,.12,2*(half+2.3),0xc3b9a7,angle);slab((x+X)/2,-.015,(z+Z)/2,len+.03,.06,2*half,0x656662,angle);
 const ux=dx/len,uz=dz/len;
 for(let t=5;t<len-5;t+=7){const mx=x+ux*t,mz=z+uz*t;if(!nearJunction(mx,mz))roadMarks.push({x:mx,y:.025,z:mz,w:2.8,h:.012,d:.12,c:0xdad8ca,angle});}
 for(const sign of [-1,1])for(let t=0;t<len;t+=2.5){const w=Math.min(2.5,len-t),mid=t+w/2,cx=x+ux*mid-sign*uz*(half+.16),cz=z+uz*mid+sign*ux*(half+.16);if(!nearJunction(cx,cz))curbs.push({x:cx,y:.065,z:cz,w,h:.13,d:.22,c:0xb9b2a5,angle});}}}
 street([[-175,-78],[-80,-78],[15,-78],[62,-78],[79,-72],[92,-56],[105,-31],[114,0],[120,37],[125,90],[130,145]],5.8);
 street([[-98,-123],[-98,-78],[-98,0],[-98,94],[-98,145]],5.8);
 street([[-220,145],[-98,145],[35,145],[130,145],[220,145]],5.4);
 street([[-220,-123],[-98,-123]],5.5);street([[-210,94],[-104,94]],4.5);
 slab(0,-.03,102,108,.25,38,0xc9c1a9);
 function oval(x,z,rx,rz,y,c){const m=new T.Mesh(new T.CircleGeometry(1,64),new T.MeshStandardMaterial({color:c,roughness:.55}));m.rotation.x=-Math.PI/2;m.scale.set(rx,rz,1);m.position.set(x,y,z);scene.add(m)}
 oval(-5,105,38,16,.14,0xe0d8c0);oval(-5,105,35,13,.16,0x20b1bb);oval(-5,105,32.8,11.6,.17,0x25bcc5);oval(37,109,10,8,.15,0xdcd6c1);oval(37,109,8.5,6.5,.16,0x39c2cb);
 for(let i=0;i<10;i++){const x=-42+i*8.2,z=84.5;slab(x,.06,z,3.3,.12,2.4,0xb8ae95);const pole=new T.Mesh(new T.CylinderGeometry(.055,.055,2.55,8),new T.MeshStandardMaterial({color:0x847a66}));pole.position.set(x,1.38,z);scene.add(pole);const shade=new T.Mesh(new T.ConeGeometry(1.75,.5,8),new T.MeshStandardMaterial({color:0xa28b65,roughness:1}));shade.position.set(x,2.75,z);scene.add(shade);}

 // Low-rise urban blocks beyond the stadium perimeter, separated by clear road corridors.
 for(let ix=-7;ix<=7;ix++)for(let iz=-6;iz<=6;iz++){
 const x=ix*30,z=iz*30;if(Math.abs(x)<102&&Math.abs(z)<145||x>-160&&x<-105&&z>0&&z<96||z<-78&&z>-155&&x>-90&&x<110)continue;if(ix%4===0||iz%4===0)continue;
 const id=(ix+7)*20+iz+6;if(rng(id+1600)<.2)continue;
 const w=9+rng(id+800)*10,depth=8+rng(id+900)*11,h=2.8+rng(id+700)*4.5,xx=x+(rng(id+1300)-.5)*5,zz=z+(rng(id+1400)-.5)*5;
 if(reservedUrbanLot(xx,zz,w,depth))continue;
 buildings.push({x:xx,y:h/2-.1,z:zz,w,h,d:depth,c:[0xc7c3b8,0xb5b3ac,0xe0d7c4,0xa9a69d][id%4]});roofs.push({x:xx,y:h-.01,z:zz,w:w+.25,h:.14,d:depth+.25,c:0xa4a29a});
 for(let k=0;k<Math.floor(w/2.1);k++){const wx=xx-w/2+1.1+k*2.1;for(let level=1.6;level<h-.45;level+=2.5)for(const sign of [-1,1])windows.push({x:wx,y:level,z:zz+sign*(depth/2+.012),w:1.03,h:.76,d:.035,c:0x5d6d70});}
 }
 const skyline=skylineGeometry();buildings.push(...skyline.buildings);windows.push(...skyline.windows);roofs.push(...skyline.roofs);
 function boxes(items,rough){const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:rough}),items.length);items.forEach((b,i)=>{dummy.position.set(b.x,b.y,b.z);dummy.rotation.set(0,b.angle||0,0);dummy.scale.set(b.w,b.h,b.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.set(b.c))});mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);return mesh}
 boxes(buildings,.94);boxes(roofs,.9);const win=boxes(windows,.43);boxes(roadMarks,.96);boxes(curbs,.95);
 function setNight(night,dusk){win.material.emissive.set(night?0x33291c:dusk?0x1c1914:0x000000);win.material.emissiveIntensity=night?.35:dusk?.15:0;}
 return {trees:trees.length,skylineTowers:skylineLots.length,buildings:buildings.length,roadMarkings:roadMarks.length,curbs:curbs.length,setNight};
}
