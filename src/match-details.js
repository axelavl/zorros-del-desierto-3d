import {advertising,paintAdvertising,loadCrest,drawCrest} from './club-branding.js';
import { andesFrontCenters } from './andes-layout.js';
import {isStanding} from './match-ambience.js';
import {selectGalleryFlags} from './south-support.js';
// Sponsor names from the reference images, independently typeset; positions illustrative.
export function addMatchDetails(T,scene,group,renderer,fans,world,rng){
 const boards=new T.Group();group.add(boards);
 const labels=advertising;
 const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=2048;const ctx=atlas.getContext('2d');
 paintAdvertising(ctx);
 const tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 loadCrest().then(crest=>{if(crest){paintAdvertising(ctx,crest);tex.needsUpdate=true;}});
 const positions=[],uv=[],indices=[];
 const dummy=new T.Object3D(),frame=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x777b75,roughness:.88}),100);
 let count=0;
 for(const side of [-1,1,-2,2]){
 const end=Math.abs(side)===2,len=end?77:112,v=end?55.8:36.25,aisles=end?[-.337,-.12,.12,.337].map(x=>x*len):side===1?[17.5,56.5,95.5,134.5,173.5,212.5].map(n=>(n-114.5)*.48):[16.5,56,95,134.5,173.5,212].map(n=>(n-114.5)*.48);
 for(let u=-len/2+2.8;u<len/2-2.5;u+=5.6){
 if((end?[-26,-9,9,26]:side===1?andesFrontCenters.map(a=>a-2.45):[-42,-24,24,42]).some(a=>Math.abs(u-(a+1.4))<4.5)||aisles.some(a=>Math.abs(u-a)<3.4)||side===-1&&Math.abs(u)<22)continue;
 const w=5.35,h=.72,angle=side===1?Math.PI:side===-1?0:side===2?-Math.PI/2:Math.PI/2;
 const [x,y,z]=world(side,u,.52,v),co=Math.cos(angle),si=Math.sin(angle),id=(count*3+Math.abs(Math.round(u)))%labels.length;
 dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.set(w+.04,h+.04,.075);dummy.updateMatrix();frame.setMatrixAt(count,dummy.matrix);
 const base=positions.length/3;
 for(const [dx,dy] of [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]])positions.push(x+dx*co+.041*si,y+dy,z-dx*si+.041*co);
 const bottom=1-(id*80+78)/atlas.height,top=1-(id*80+2)/atlas.height;uv.push(.003,bottom,.997,bottom,.997,top,.003,top);indices.push(base,base+1,base+2,base,base+2,base+3);count++;
 }
 }
 frame.count=count;frame.computeBoundingSphere();frame.receiveShadow=true;boards.add(frame);
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
 const signs=new T.Mesh(geometry,new T.MeshStandardMaterial({map:tex,roughness:.85,metalness:0}));signs.receiveShadow=true;boards.add(signs);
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
 return {boards:count,flags:flags.length,southFlags:flags.filter(f=>f.s.side===-2).length,setQuality(q,mobile=false){interval=q==='low'?180:mobile?95:45;},update(t){
 if(t-last<interval)return;last=t;
 for(const f of flags){
  const a=t*.001;f.pivot.rotation.y=f.angle+.40*Math.sin(a*2.1+f.phase)+.18*Math.sin(a*.78+f.phase*2.);
  const p=f.mesh.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=x/f.w;p.setZ(i,r*((f.large?.28:.13)*Math.sin(x*5.6-a*6+f.phase)+.065*Math.sin(y*9+x*11-a*8)));}p.needsUpdate=true;f.mesh.geometry.computeVertexNormals();
 }
 }};
}
