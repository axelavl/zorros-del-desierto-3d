import {cityBackdrop,addBackdrop,urbanGround} from './calama-blocks.js';
import {finishWindows} from './urban-light.js';
import {buildRelief,applyRelief} from './surface-relief.js';
// Context inspired by Calama: approximate vegetation and urban volumes,
// not a geographically surveyed reconstruction.
import {neighborhoodTrees,neighborhoodGeometry,precinctReserved} from './neighborhood.js';
import { addCornerTree } from './corner-tree.js';
import {addPacificoTrees,pacificoTrees} from './pacifico-landscape.js';
import {skylineGeometry,reservedUrbanLot,skylineLots} from './urban-context.js';
import {addAquaticPark} from './aquatic-park.js';
import {spatialBatches} from './spatial-batches.js';
import {shadeTree,canopyFaces,createCanopyTexture,createBarkTexture} from './tree-canopy.js';
import {weatherMaterial} from './weathering.js';
import {roads,segments,nearJunction,overlapsRoad,roadPolygons,sidewalkPolygons,surfacePolygonGeometry,pointOnRoad,exteriorLights} from './street-layout.js';
export function addSurroundings(T,scene,rng,sand){
 const dummy=new T.Object3D(),up=new T.Vector3(0,1,0),color=new T.Color();
 // Explicit trees from v2.11 (including planter, Matta/Bilbao, recreation area).
 const trees=[[-63,44,10.5],[-80,67,10.8],[-78,73,9.6],[-80,30,9.2],[-82,23,8],[-86.3,-50.6,6.1],[-85.7,-47.8,5.5],[-63.8,-64.3,7.5],[-90.5,74,5.4],[-90.5,24,5],[-51,124,5.6],[-34,128,5.5],[-15,136,6],[3,136,4.8],[20,136,5.3],[50,126,6],[-58,95,7],[-74,92,6],[63,98,6],[140,57,5],[128,107,5]];
 // Replace the uniform procedural ring with clusters from the aerial material.
 for(const tree of neighborhoodTrees)if(!overlapsRoad(tree[0],tree[1],0,0,.08)&&trees.every(t=>Math.hypot(t[0]-tree[0],t[1]-tree[1])>3.5))trees.push(tree);
 const crowns=[],branches=[];
 const canopyMap=createCanopyTexture(T,rng),barkMap=createBarkTexture(T,rng);
 const historicTree=addCornerTree(T,scene,rng,trees[0],{canopyMap,barkMap});
 const pacificoVegetation=addPacificoTrees(T,scene,rng);
 for(let i=1;i<trees.length;i++){const q=shadeTree(trees[i],i,rng);branches.push(...q.branches);crowns.push(...canopyFaces(q.cards));}
 const urbanStats={instances:0,batches:0,trees:0,buildings:0,windows:0,roofs:0};
 function instanced(items,geometry,material,center,write,cast=false,receive=true,cell=75){
  const batches=spatialBatches(items,center,cell),meshes=[];
  for(const batch of batches){
   const mesh=new T.InstancedMesh(geometry,material,batch.length);
   batch.forEach(({item,index},i)=>write(mesh,item,i,index));
   mesh.castShadow=cast;mesh.receiveShadow=receive;mesh.computeBoundingSphere();scene.add(mesh);meshes.push(mesh);
  }
  urbanStats.instances+=items.length;urbanStats.batches+=meshes.length;
  return {material,meshes};
 }
 const foliageMaterial=new T.MeshStandardMaterial({map:canopyMap,color:0xffffff,alphaTest:.32,alphaToCoverage:true,side:T.DoubleSide,roughness:1});
 const leaf=instanced(crowns,new T.PlaneGeometry(1,1),foliageMaterial,v=>[v.x,v.z],(mesh,v,i)=>{
  dummy.position.set(v.x,v.y,v.z);dummy.rotation.set(v.pitch,v.yaw,v.roll);dummy.scale.set(v.w,v.h,1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);const intensity=.70+.38*v.tone;
  color.setRGB(intensity*(.86+.26*v.tone),intensity,intensity*(.83+.16*v.tone));mesh.setColorAt(i,color);
 },true,true);
 const trunk=instanced(branches,new T.CylinderGeometry(.58,1,1,7),new T.MeshStandardMaterial({map:barkMap,bumpMap:barkMap,bumpScale:.023,roughness:1}),v=>[(v.a[0]+v.b[0])/2,(v.a[2]+v.b[2])/2],(mesh,v,i)=>{
  const a=new T.Vector3(...v.a),b=new T.Vector3(...v.b),dir=b.clone().sub(a);dummy.position.copy(a.add(b).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(up,dir.clone().normalize());dummy.scale.set(v.r,dir.length(),v.r);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
 },true,true);
 urbanStats.trees=leaf.meshes.length+trunk.meshes.length+pacificoVegetation.batches+historicTree.batches;
 urbanStats.batches+=pacificoVegetation.batches+historicTree.batches;urbanStats.instances+=pacificoVegetation.branches+pacificoVegetation.foliageCards+2*pacificoTrees.length+historicTree.branches+historicTree.cards;
 const buildings=[],windows=[],roofs=[],roadMarks=[],curbs=[];
 // Existing source road alignments, approximate in model space. Public references confirm Av. Matta / Bilbao and adjoining municipal aquatic park; no Street View verification.
 const slabBox=new T.BoxGeometry(1,1,1),slabMaterials=new Map();
 function makeSlabMaterial(c){const m=new T.MeshStandardMaterial({color:c,roughness:.92});slabMaterials.set(c,m);return m;}
 function slab(x,y,z,w,h,d,c,angle=0){const mesh=new T.Mesh(slabBox,slabMaterials.get(c)||makeSlabMaterial(c));mesh.scale.set(w,h,d);mesh.position.set(x,y,z);mesh.rotation.y=angle;mesh.receiveShadow=true;scene.add(mesh);}
 // Continuous joined meshes rather than overlapping rotated road boxes.
 const asphalt=new T.MeshStandardMaterial({color:0x656662,roughness:.96,side:T.DoubleSide});
 const sidewalk=new T.MeshStandardMaterial({color:0xb4b0a5,roughness:.96,side:T.DoubleSide});
 // Fine asphalt grain and colour variation at metre scale, no external texture.
 const grain=document.createElement('canvas');grain.width=grain.height=128;
 const gc=grain.getContext('2d');gc.fillStyle='#a9a8a3';gc.fillRect(0,0,128,128);
 for(let i=0;i<4600;i++){const gray=130+Math.floor(rng(i+10030)*80);gc.fillStyle='rgb('+gray+','+gray+','+(gray-3)+')';gc.fillRect(rng(i+20400)*128,rng(i+30800)*128,1+rng(i+40900)*2,1+rng(i+50900));}
 const asphaltGrain=new T.CanvasTexture(grain);asphaltGrain.colorSpace=T.SRGBColorSpace;asphaltGrain.wrapS=asphaltGrain.wrapT=T.RepeatWrapping;asphaltGrain.repeat.set(3,3);asphalt.map=asphaltGrain;asphalt.color.set(0x93928e);
 applyRelief(asphalt,buildRelief(T,asphaltGrain,'asphalt'));
 const sidewalkJoints=[],roadDetail={value:1},pavements=roadPolygons(),walks=sidewalkPolygons();
 weatherMaterial(asphalt,'asphalt',roadDetail);weatherMaterial(sidewalk,'concrete',roadDetail);
 function ribbon(polys,y,material){
  const {vertices,indices}=surfacePolygonGeometry(polys),positions=[],uvs=[];
  for(let i=0;i<vertices.length;i+=2){positions.push(vertices[i],y,vertices[i+1]);uvs.push(vertices[i]/7,vertices[i+1]/7);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,material);mesh.receiveShadow=true;scene.add(mesh);
 }
 ribbon(pavements,.016,asphalt);ribbon(walks,.095,sidewalk);
 for(const {points,half} of roads){
  for(const {x,z,len,ux,uz} of segments(points)){
   const angle=-Math.atan2(uz,ux);
   for(let t=5;t<len-5;t+=7){const mx=x+ux*t,mz=z+uz*t;if(!nearJunction(mx,mz))roadMarks.push({x:mx,y:.028,z:mz,w:2.8,h:.012,d:.12,c:0xdad8ca,angle});}
   for(const sign of [-1,1])for(let t=0;t<len;t+=2.5){
    const w=Math.min(2.5,len-t),mid=t+w/2,cx=x+ux*mid-sign*uz*(half+.16),cz=z+uz*mid+sign*ux*(half+.16);
    if(!nearJunction(cx,cz)&&[-1,1].every(s=>!pointOnRoad(cx+s*ux*w/2,cz+s*uz*w/2,pavements))){curbs.push({x:cx,y:.065,z:cz,w,h:.13,d:.22,c:0xb9b2a5,angle});sidewalkJoints.push({x:x+ux*mid-sign*uz*(half+1.27),y:.101,z:z+uz*mid+sign*ux*(half+1.27),w:.015,h:.006,d:1.9,c:0x8d8a80,angle});}
   }
  }
 }
 // Sidewalk polygons are clipped at junctions rather than covering them
 // with raised asphalt boxes; keep carriageways at a single level.
 // Sparse exterior street furniture. Emissive heads are instanced, without extra dynamic lights.
 const poles=[],heads=[];
 const lights=exteriorLights();
 for(const {x,z,dx,dz} of lights){
  poles.push({x,y:2.8,z,w:.13,h:5.6,d:.13,c:0x91948e},{x,y:.64,z,w:.15,h:1.28,d:.15,c:0xc56539});
  const angle=-Math.atan2(dz,dx);poles.push({x:x+dx*.66,y:5.55,z:z+dz*.66,w:1.35,h:.075,d:.075,c:0x91948e,angle});
  heads.push({x:x+dx*1.3,y:5.48,z:z+dz*1.3,w:.46,h:.10,d:.23,c:0xe6ded0,angle});
 }
 const aquaticPark=addAquaticPark(T,scene);
 const shadePoles=new T.InstancedMesh(new T.CylinderGeometry(.055,.055,2.55,8),new T.MeshStandardMaterial({color:0x847a66}),10),shadeCaps=new T.InstancedMesh(new T.ConeGeometry(1.75,.5,8),new T.MeshStandardMaterial({color:0xa28b65,roughness:1}),10);
 for(let i=0;i<10;i++){const x=-42+i*8.2,z=84.5;slab(x,.06,z,3.3,.12,2.4,0xb8ae95);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.position.set(x,1.38,z);dummy.updateMatrix();shadePoles.setMatrixAt(i,dummy.matrix);dummy.position.set(x,2.75,z);dummy.updateMatrix();shadeCaps.setMatrixAt(i,dummy.matrix);}
 shadePoles.computeBoundingSphere();shadeCaps.computeBoundingSphere();scene.add(shadePoles,shadeCaps);

 const local=neighborhoodGeometry(rng);
 buildings.push(...local.buildings);roofs.push(...local.roofs);windows.push(...local.windows);
 // Low-rise urban blocks beyond the stadium perimeter, separated by clear road corridors.
 for(let ix=-7;ix<=7;ix++)for(let iz=-6;iz<=6;iz++){
 const x=ix*30,z=iz*30;if(Math.abs(x)<102&&Math.abs(z)<145||x>-160&&x<-105&&z>0&&z<96||z<-78&&z>-155&&x>-90&&x<110)continue;if(ix%4===0||iz%4===0)continue;
 const id=(ix+7)*20+iz+6;if(rng(id+1600)<.2)continue;
 const w=9+rng(id+800)*10,depth=8+rng(id+900)*11,h=2.8+rng(id+700)*4.5,xx=x+(rng(id+1300)-.5)*5,zz=z+(rng(id+1400)-.5)*5;
 if(reservedUrbanLot(xx,zz,w,depth)||overlapsRoad(xx,zz,w,depth)||precinctReserved(xx,zz,w,depth)||local.lots.some(p=>Math.abs(p.x-xx)<(p.w+w)/2+3&&Math.abs(p.z-zz)<(p.d+depth)/2+3))continue;
 buildings.push({x:xx,y:h/2-.1,z:zz,w,h,d:depth,c:[0xc7c3b8,0xb5b3ac,0xe0d7c4,0xa9a69d][id%4]});roofs.push({x:xx,y:h-.01,z:zz,w:w+.25,h:.14,d:depth+.25,c:0xa4a29a});
 for(let k=0;k<Math.floor(w/2.1);k++){const wx=xx-w/2+1.1+k*2.1;for(let level=1.6;level<h-.45;level+=2.5)for(const sign of [-1,1])windows.push({x:wx,y:level,z:zz+sign*(depth/2+.012),w:1.03,h:.76,d:.035,c:0x5d6d70});}
 }
 const skyline=skylineGeometry();buildings.push(...skyline.buildings);windows.push(...skyline.windows);roofs.push(...skyline.roofs);
 const backdrop=cityBackdrop(rng,buildings,trees);
 addBackdrop(T,scene,backdrop,rng);
 const ground=urbanGround(T,backdrop,buildings,trees,rng);
 ground.apply(sand,true);
 urbanStats.backgroundBuildings=backdrop.blocks.length;
 urbanStats.instances+=backdrop.blocks.length;urbanStats.batches++;
 const sharedUrbanBox=new T.BoxGeometry(1,1,1);
 function boxes(items,rough,partition=false){
  const material=new T.MeshStandardMaterial({color:0xffffff,roughness:rough});
  return instanced(items,sharedUrbanBox,material,b=>partition?[b.x,b.z]:[0,0],(mesh,b,i)=>{
   dummy.position.set(b.x,b.y,b.z);dummy.rotation.set(b.pitch||0,b.angle||0,0);dummy.scale.set(b.w,b.h,b.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.set(b.c));
  });
 }
 const buildingMeshes=boxes(buildings,.94,true),roofMeshes=boxes(roofs,.9,true),win=boxes(windows,.43,true);
 const setWindowLight=finishWindows(win.material);
 weatherMaterial(buildingMeshes.material,'concrete',roadDetail);
 weatherMaterial(roofMeshes.material,'steel',roadDetail);
 urbanStats.buildings=buildingMeshes.meshes.length;urbanStats.roofs=roofMeshes.meshes.length;urbanStats.windows=win.meshes.length;
 const lots=boxes(local.surfaces,.99,true);
 ground.apply(lots.material);
 boxes(local.yards,.97,true);boxes(local.walls,.91,true);boxes(roadMarks,.96);boxes(curbs,.95);boxes(sidewalkJoints,.97);boxes(poles,.85);const streetHeads=boxes(heads,.65);
 function setNight(night,dusk,sun){ground.refresh(night?null:sun);streetHeads.material.emissive.set(0xffdfaa);streetHeads.material.emissiveIntensity=night?2.3:dusk?.65:0;setWindowLight(night,dusk);}
 return {surfaceTargets:()=>({asphalt,sidewalk}),urbanStats,localLots:local.lots.length,openGround:local.surfaces.length,trees:trees.length+pacificoVegetation.trees,treeDetails:{historical:historicTree,backgroundCards:crowns.length,backgroundBranches:branches.length,backgroundTriangles:crowns.length*2},pacificoVegetation,aquaticPark,streetLights:lights.length,sidewalkJoints:sidewalkJoints.length,skylineTowers:skylineLots.length,buildings:buildings.length,roadMarkings:roadMarks.length,curbs:curbs.length,streetSurfaces:{roadPolygons:pavements.length,sidewalkPolygons:walks.length,raisedJunctions:0},setQuality(q){roadDetail.value=q==='low'?0:1;},setNight};
}


