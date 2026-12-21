import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Separate vertex tones for the sole, upper and stitches. Reuse the geometry
// on all nearby athletes, using instance colour for the upper's tint.
function add(parts,g,T,c){
 const rgb=new T.Color(c),a=new Float32Array(g.attributes.position.count*3);
 for(let i=0;i<a.length;i+=3)rgb.toArray(a,i);
 g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g);
}
function finish(parts){
 const g=mergeGeometries(parts,false);parts.forEach(p=>p.dispose());return g;
}
export function footballBoot(T){
 const parts=[];
 // Cross-sections run from the heel to the toe. The studs define ground zero.
 const sections=[[-.071,.022,.079],[-.05,.044,.103],[-.006,.048,.119],
  [.038,.044,.117],[.085,.048,.091],[.128,.056,.068],[.175,.046,.057],[.198,.02,.047]];
 function shell(sole){
  const p=[],idx=[],uv=[],sides=10;
  for(const [j,[z,w,h]] of sections.entries()){
   for(let i=0;i<sides;i++){
    const a=i*Math.PI*2/sides,u=Math.sin(a);
    const curve=Math.cos(a);
    const t=Math.max(0,curve);
    const y=sole?.018+.008*curve:.025+.006*Math.min(0,curve)+(h-.025)*t;
    p.push(w*u*(sole?1.01:1-.13*t),y+Math.max(0,z-.156)*.26,z);uv.push(i/sides,j/7);
    if(!j)continue;
    const k=(j-1)*sides+i,b=(j-1)*sides+(i+1)%sides;
    idx.push(k,k+sides,b,b,k+sides,b+sides);
   }
  }
  const end=7*sides;
  for(let i=1;i<sides-1;i++)idx.push(0,i,i+1,end,end+i+1,end+i);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  add(parts,g,T,sole?0x4a4e50:0xdddddd);
 }
 shell(false);shell(true);
 for(let i=0;i<4;i++)add(parts,new T.BoxGeometry(.035,.005,.005).rotateY((i%2?1:-1)*.11).translate(0,.115-i*.008,.041+i*.014),T,0x707578);
 for(const z of [-.029,.10,.144])for(const s of [-1,1])add(parts,new T.CylinderGeometry(.009,.006,.014,5).translate(s*.029,.007,z),T,0xaaa69e);
 return finish(parts);
}

export function relaxedHand(T){
 const parts=[];
 function oval(x,y,z,w,h,d,c,angle=0){
  const g=new T.SphereGeometry(1,7,5);g.scale(w,h,d);g.rotateX(angle);g.translate(x,y,z);add(parts,g,T,c);
 }
 // Origin at the wrist. Thumb points forward, fingers curl into the palm.
 oval(0,-.033,0,.026,.063,.039,0xffffff);
 for(let i=0;i<4;i++)oval(0,-.091+Math.abs(1.5-i)*.006,.026-i*.017,.013,.037-.004*Math.abs(i-1),.010,0xece3de,.19);
 oval(0,-.038,.034,.014,.039,.016,0xf8efe9,.39);
 return finish(parts);
}
