import { andesFrontCenters } from './andes-layout.js';
import {isStanding} from './match-ambience.js';
// Original, fictional match-day graphics. No third-party photographs or sponsor logos.
export function addMatchDetails(T,scene,group,renderer,fans,world,rng){
 const boards=new T.Group();group.add(boards);
 const labels=[['CALAMA','#e7e7e2','#29353a'],['DEPORTE LOCAL','#213b51','#f3f0e6'],['VAMOS ZORROS','#c95723','#fff3e3'],['NORTE GRANDE','#eeeae1','#29363b'],['EL LOA','#264f65','#fff'],['CALAMA DEPORTES','#d4a02b','#262521']];
 const atlas=document.createElement('canvas');atlas.width=1024;atlas.height=512;const ctx=atlas.getContext('2d');
 labels.forEach(([word,bg,fg],i)=>{const y=i*80;ctx.fillStyle=bg;ctx.fillRect(0,y,1024,80);ctx.fillStyle=fg;ctx.font='bold 47px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(word,512,y+40,960);ctx.fillStyle='rgba(0,0,0,.08)';ctx.fillRect(0,y+76,1024,4)});
 const tex=new T.CanvasTexture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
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
 const bottom=1-(id*80+78)/512,top=1-(id*80+2)/512;uv.push(.003,bottom,.997,bottom,.997,top,.003,top);indices.push(base,base+1,base+2,base,base+2,base+3);count++;
 }
 }
 frame.count=count;frame.computeBoundingSphere();frame.receiveShadow=true;boards.add(frame);
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(indices);geometry.computeVertexNormals();
 const signs=new T.Mesh(geometry,new T.MeshStandardMaterial({map:tex,roughness:.85,metalness:0}));signs.receiveShadow=true;boards.add(signs);
 // Small fabric flags mounted among the standing supporters, not in access aisles.
 const flags=[],flagTextures=[];
 for(let j=0;j<3;j++){const c=document.createElement('canvas');c.width=256;c.height=160;const x=c.getContext('2d');x.fillStyle=j===1?'#202020':'#e86d23';x.fillRect(0,0,256,160);x.fillStyle=j===1?'#ed7824':'#222222';if(j===2){for(let i=0;i<4;i++)x.fillRect(0,i*44,256,20)}else{x.fillRect(0,0,256,22);x.fillRect(0,138,256,22);x.font='bold 42px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(j===0?'ZORROS':'LOÍNOS',128,80,236)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;flagTextures.push(t)}
 const poleMaterial=new T.MeshStandardMaterial({color:0x85847b,roughness:.75});
 const flagMaterials=flagTextures.map(map=>new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:1}));
 const selected=[];
 // Allocate independently by gallery so one end cannot consume every flag.
 for(const side of [-2,2]){
  const candidates=fans.map((s,i)=>({s,i})).filter(({s,i})=>s.side===side&&isStanding(s,i,rng));
  const limit=side===-2?9:4;let accepted=0;
  for(const {s,i} of candidates){if(accepted>=limit)break;if(rng(i+672)<.032&&!selected.some(q=>q.side===s.side&&Math.hypot(q.u-s.u,q.v-s.v)<4.5)){selected.push(s);accepted++;}}
 }
 for(let i=0;i<selected.length;i++){const s=selected[i],w=.86+rng(i+820)*.42,h=w*.62;
 const pivot=new T.Group();pivot.position.set(...world(s.side,s.u+.16,s.y+.1,s.v-.27));pivot.rotation.y=s.side===-2?Math.PI/2:-Math.PI/2;group.add(pivot);
 const pole=new T.Mesh(new T.CylinderGeometry(.014,.014,2.1,6),poleMaterial);pole.position.y=1.05;pivot.add(pole);
 const geom=new T.PlaneGeometry(w,h,12,7);geom.translate(w/2,h/2,0);
 const mesh=new T.Mesh(geom,flagMaterials[i%3]);mesh.position.y=1.4;pivot.add(mesh);
 flags.push({mesh,w,h,phase:i*1.77});
 }
 let last=-Infinity,interval=45;
 return {boards:count,flags:flags.length,setQuality(q,mobile=false){interval=q==='low'?180:mobile?95:45;},update(t){
 if(t-last<interval)return;last=t;
 for(const f of flags){const p=f.mesh.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),a=x/f.w;p.setZ(i,a*(.12*Math.sin(x*7-t*.005+f.phase)+.045*Math.sin(y*9+x*13-t*.007)));}p.needsUpdate=true;f.mesh.geometry.computeVertexNormals();}
 }};
}
