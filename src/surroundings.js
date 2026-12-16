// Context inspired by Calama: approximate vegetation and urban volumes,
// not a geographically surveyed reconstruction.
export function addSurroundings(T,scene,rng){
 const dummy=new T.Object3D(),up=new T.Vector3(0,1,0),color=new T.Color();
 const trees=[[-63,44,10.5],[-65,65,8],[-71,65,6],[-63,71,7],[-81,-58,6],[67,-66,6],[75,-73,5],[-94,18,5],[-96,-8,6],[92,23,6],[94,-14,5]];
 for(let i=0;i<25;i++){const sign=i%2?1:-1;trees.push([sign*(94+rng(i+201)*24),-100+rng(i+303)*200,3.2+rng(i+404)*3.6]);}
 const crowns=[],branches=[];
 for(let i=0;i<trees.length;i++){const [x,z,h]=trees[i];branches.push({a:[x,-.12,z],b:[x+.12,h*.69,z],r:h*.025});
 for(let j=0;j<5;j++){const t=j*2.399+i,reach=h*(.16+.10*rng(i*31+j)),cx=x+Math.cos(t)*reach,cz=z+Math.sin(t)*reach,cy=h*(.63+.19*rng(j+i*17));branches.push({a:[x,h*.34,z],b:[cx,cy,cz],r:h*.011});}
 for(let j=0;j<29;j++){const t=j*2.399+i,rr=Math.sqrt(rng(i*99+j+9))*h*.36,cy=h*(.55+.36*rng(i*77+j));crowns.push({x:x+Math.cos(t)*rr,y:cy,z:z+Math.sin(t)*rr,r:h*(.12+.07*rng(i*55+j)),tone:rng(i*37+j)});}
 }
 const leaf=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:1}),crowns.length);
 crowns.forEach((v,i)=>{dummy.position.set(v.x,v.y,v.z);dummy.rotation.set(i*.8,i*1.6,i*.4);dummy.scale.set(v.r,v.r*(.86+v.tone*.38),v.r*.85);dummy.updateMatrix();leaf.setMatrixAt(i,dummy.matrix);color.set(0x50613a).lerp(new T.Color(0x87905c),v.tone);leaf.setColorAt(i,color);});
 leaf.castShadow=true;leaf.receiveShadow=true;scene.add(leaf);
 const trunk=new T.InstancedMesh(new T.CylinderGeometry(.64,1,1,7),new T.MeshStandardMaterial({color:0x74604b,roughness:1}),branches.length);
 branches.forEach((v,i)=>{const a=new T.Vector3(...v.a),b=new T.Vector3(...v.b),dir=b.clone().sub(a);dummy.position.copy(a.add(b).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(up,dir.clone().normalize());dummy.scale.set(v.r,dir.length(),v.r);dummy.updateMatrix();trunk.setMatrixAt(i,dummy.matrix)});trunk.castShadow=true;scene.add(trunk);
 const buildings=[],windows=[],roofs=[];
 // Low-rise urban blocks beyond the stadium perimeter, separated by clear road corridors.
 for(let ix=-7;ix<=7;ix++)for(let iz=-6;iz<=6;iz++){
 const x=ix*30,z=iz*30;if(Math.abs(x)<102&&Math.abs(z)<112)continue;if(ix%4===0||iz%4===0)continue;
 const id=(ix+7)*20+iz+6;if(rng(id+1600)<.2)continue;
 const w=9+rng(id+800)*10,depth=8+rng(id+900)*11,h=2.8+rng(id+700)*4.5,xx=x+(rng(id+1300)-.5)*5,zz=z+(rng(id+1400)-.5)*5;
 buildings.push({x:xx,y:h/2-.1,z:zz,w,h,d:depth,c:[0xc7c3b8,0xb5b3ac,0xe0d7c4,0xa9a69d][id%4]});roofs.push({x:xx,y:h-.01,z:zz,w:w+.25,h:.14,d:depth+.25,c:0xa4a29a});
 for(let k=0;k<Math.floor(w/2.1);k++){const wx=xx-w/2+1.1+k*2.1;for(let level=1.6;level<h-.45;level+=2.5)for(const sign of [-1,1])windows.push({x:wx,y:level,z:zz+sign*(depth/2+.012),w:1.03,h:.76,d:.035,c:0x5d6d70});}
 }
 function boxes(items,rough){const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:rough}),items.length);items.forEach((b,i)=>{dummy.position.set(b.x,b.y,b.z);dummy.rotation.set(0,0,0);dummy.scale.set(b.w,b.h,b.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.set(b.c))});scene.add(mesh)}
 boxes(buildings,.94);boxes(roofs,.9);boxes(windows,.43);
 return {trees:trees.length,buildings:buildings.length};
}
