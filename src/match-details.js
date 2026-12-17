import {advertising,advertisingAtlas,advertisingTile,paintAdvertising,loadCrest,drawCrest} from './club-branding.js';
import {advertisingLayout} from './advertising-layout.js';
import {isStanding} from './match-ambience.js';
import {selectGalleryFlags} from './south-support.js';
// Sponsor names from the reference images, independently typeset; positions illustrative.
export function addMatchDetails(T,scene,group,renderer,fans,world,rng,fieldAccesses=[]){
 const boards=new T.Group();scene.add(boards);
 const labels=advertising,layout=advertisingLayout(fieldAccesses);
 const atlas=document.createElement('canvas');atlas.width=advertisingAtlas.width;atlas.height=advertisingAtlas.height;const ctx=atlas.getContext('2d');
 paintAdvertising(ctx);
 const tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 loadCrest().then(crest=>{if(crest){paintAdvertising(ctx,crest);tex.needsUpdate=true;}});
 const positions=[],uv=[],indices=[],parts=[],dummy=new T.Object3D(),up=new T.Vector3(0,1,0);
 function part(p,scale,yaw,color,q){
  parts.push({p,scale,yaw,color,q});
 }
 function rod(A,B,w,color){
  const a=new T.Vector3(...A),b=new T.Vector3(...B),d=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(up,d.clone().normalize());
  part(a.add(b).multiplyScalar(.5).toArray(),[w,d.length(),w],0,color,q);
 }
 // Every panel is an individual thin cabinet, with rolled edges, steel
 // rear uprights, diagonal ground braces and feet. Shared instanced batch.
 for(const [count,{side,u,v,w,h,base}] of layout.entries()){
  const angle=side===1?Math.PI:side===-1?0:side===2?-Math.PI/2:Math.PI/2;
  const [x,y,z]=world(side,u,base+h/2,v),co=Math.cos(angle),si=Math.sin(angle);
  const P=(dx,dy,dz)=>[x+dx*co+dz*si,y+dy,z-dx*si+dz*co];
  const light=count%3===0?0x8f9693:0x747e7c;
  part(P(0,0,0),[w,h,.078],angle,light);
  for(const dy of [-h/2+.022,h/2-.022])part(P(0,dy,-.015),[w,.042,.115],angle,0x979e99);
  for(const dx of [-w/2+.024,w/2-.024])part(P(dx,0,-.015),[.045,h-.055,.115],angle,0xa4aaa6);
  for(const dx of [-w*.36,w*.36]){
   part(P(dx,0,-.065),[.055,h-.08,.065],angle,0x888e89);
   rod(P(dx,h*.32,-.055),P(dx,-h/2+.018,-.42),.037,0x878d87);
   part(P(dx,-h/2-.015,-.25),[.13,.04,.45],angle,0x535b56);
  }
  const id=(count*5+Math.abs(Math.round(u))+Math.abs(side)*2)%labels.length,tile=advertisingTile(id),b=positions.length/3;
  const fw=w-.056,fh=h-.046;
  for(const [dx,dy] of [[-fw/2,-fh/2],[fw/2,-fh/2],[fw/2,fh/2],[-fw/2,fh/2]])positions.push(...P(dx,dy,.041));
  const l=(tile.x+3)/atlas.width,r=(tile.x+tile.w-3)/atlas.width,t=1-(tile.y+3)/atlas.height,bot=1-(tile.y+tile.h-3)/atlas.height;
  uv.push(l,bot,r,bot,r,t,l,t);indices.push(b,b+1,b+2,b,b+2,b+3);
 }
 const frame=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:.12}),parts.length),color=new T.Color();
 parts.forEach(({p,scale,yaw,color:c,q},i)=>{dummy.position.set(...p);q?dummy.quaternion.copy(q):dummy.rotation.set(0,yaw,0);dummy.scale.set(...scale);dummy.updateMatrix();frame.setMatrixAt(i,dummy.matrix);frame.setColorAt(i,color.set(c));});
 frame.computeBoundingSphere();frame.receiveShadow=true;boards.add(frame);
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
 const signs=new T.Mesh(geometry,new T.MeshStandardMaterial({map:tex,roughness:.89,metalness:0}));signs.receiveShadow=true;boards.add(signs);
 const count=layout.length;
 // Large animated flags concentrate behind the South goal; smaller groups
 // on either side and throughout the height of the existing gallery.
 const flags=[],flagTextures=[];
 for(let j=0;j<5;j++){
  const c=document.createElement('canvas');c.width=384;c.height=240;const x=c.getContext('2d');
  x.fillStyle=j===1?'#252021':'#e96820';x.fillRect(0,0,384,240);
  if(j===1){x.fillStyle='#ed7527';x.fillRect(0,74,384,88);}
  if(j===2){x.fillStyle='#211e1d';for(let i=0;i<4;i++)x.fillRect(0,i*65,384,30);}
  if(j===3){x.fillStyle='#201d1c';x.beginPath();x.moveTo(0,0);x.lineTo(110,0);x.lineTo(384,180);x.lineTo(384,240);x.closePath();x.fill();}
  if(j!==4){x.fillStyle=j===1?'#eae2d1':'#272222';x.fillRect(0,0,384,12);x.fillRect(0,228,384,12);}
  if(j===1){x.font='900 52px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText('LOÍNOS',192,120,360);}
  x.strokeStyle='#ffffff38';x.strokeRect(5,5,374,230);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;flagTextures.push(t);
  if(j===0)loadCrest().then(crest=>{if(crest){drawCrest(x,crest,112,40,160,160);t.needsUpdate=true;}});
 }
 const poleMaterial=new T.MeshStandardMaterial({color:0x77786f,roughness:.76});
 const flagMaterials=flagTextures.map(map=>new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:1}));
 const selected=selectGalleryFlags(fans,isStanding,rng);
 const poleMesh=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),poleMaterial,selected.length);
 group.add(poleMesh);
 selected.forEach(({s,i},j)=>{
  const large=s.side===-2,w=large?1.28+rng(i+820)*1.17:.85+rng(i+820)*.50,h=w*(.60+.10*rng(i+825)),pole=large?2.30+rng(i+840)*.7:2.1;
  const pivot=new T.Group();pivot.position.set(...world(s.side,s.u+.13,s.y+.08,s.v-.27));
  const angle=s.side===-2?Math.PI/2:-Math.PI/2;
  pivot.rotation.y=angle+(rng(i+830)-.5)*.8;group.add(pivot);
  dummy.position.copy(pivot.position);dummy.position.y+=pole/2;dummy.rotation.set(0,0,0);dummy.scale.set(.014,pole,.014);dummy.updateMatrix();poleMesh.setMatrixAt(j,dummy.matrix);
  const geom=new T.PlaneGeometry(w,h,12,7);geom.translate(w/2,h/2,0);
  const mesh=new T.Mesh(geom,flagMaterials[j%5]);mesh.position.y=pole-h+.045;pivot.add(mesh);
  flags.push({s,mesh,pivot,angle,w,h,phase:i*.37,large});
 });
 poleMesh.computeBoundingSphere();
 let last=-Infinity,interval=45;
 return {boards:count,boardParts:parts.length,flags:flags.length,southFlags:flags.filter(f=>f.s.side===-2).length,setQuality(q,mobile=false){interval=q==='low'?180:mobile?95:45;},update(t){
 if(t-last<interval)return;last=t;
 for(const f of flags){
  const a=t*.001;f.pivot.rotation.y=f.angle+.40*Math.sin(a*2.1+f.phase)+.18*Math.sin(a*.78+f.phase*2.);
  const p=f.mesh.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=x/f.w;p.setZ(i,r*((f.large?.28:.13)*Math.sin(x*5.6-a*6+f.phase)+.065*Math.sin(y*9+x*11-a*8)));}p.needsUpdate=true;f.mesh.geometry.computeVertexNormals();
 }
 }};
}
