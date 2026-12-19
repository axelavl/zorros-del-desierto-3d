// Head only, decimated from MakeHuman hm08 (CC0), Data Collection AB,
// Joel Palmius and Jonas Hauquier. https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj
import data from './head.json' with {type:'json'};
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export function portrait(T,k,skin=0xffffff,hair=0x322620){
 const [vertices,indices]=data,parts=[],g=new T.BufferGeometry(),p=[],colors=[];
 const base=new T.Color(skin),dark=new T.Color(hair),width=.097+.004*Math.sin(k*4);
 for(let i=0;i<vertices.length;i+=3){
  const x=vertices[i]/1000,y=vertices[i+1]/1000,z=vertices[i+2]/1000;
  const hairline=7.79+.09*Math.sin(k*3)+.035*Math.sin(11*x+k)-1.26*Math.max(0,1.31-z)-.32*x*x;
  const scalp=y>hairline&&y>6.75&&(Math.abs(x)<.71||y>7.45);
  const lip=Math.abs(x)<.235&&Math.abs(y-6.64)<.061&&z>1.42;
  const beard=k%4===1&&y<6.67+.55*Math.abs(x)&&z>.85;
  const c=scalp?dark.clone().multiplyScalar(.78+.22*Math.cos(x*37+y*28)):base.clone().multiplyScalar(y<6.35?.67:1);
  if(!scalp&&z>.98){
   const socket=Math.exp(-(((Math.abs(x)-.32)/.23)**2+((y-7.29)/.13)**2));
   const cheek=Math.exp(-(((Math.abs(x)-.415)/.25)**2+((y-7.03)/.2)**2));
   const chin=Math.exp(-((y-6.4)**2)/.026);
   c.multiplyScalar(1-.23*socket-.07*chin);
   c.g*=1-.084*cheek;c.b*=1-.069*cheek;
  }
  if(!scalp&&beard)c.lerp(dark,.62);
  if(lip){c.g*=.55;c.b*=.69;c.r*=.84;}
  colors.push(c.r,c.g,c.b);p.push(x*width,(y-7.30)*.10,(z-.56)*.097);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(indices);g.computeVertexNormals();parts.push(g);
 function oval(x,y,z,w,h,d,c){
  const o=new T.SphereGeometry(1,8,5);o.scale(w,h,d);o.translate(x,y,z);
  const a=new Float32Array(o.attributes.position.count*3);
  for(let i=0;i<a.length;i+=3)c.toArray(a,i);
  o.setAttribute('color',new T.BufferAttribute(a,3));parts.push(o);
 }
 for(const s of [-1,1]){
  const x=s*.325*width;
  oval(x,.001,.069,.013,.0055,.012,new T.Color(0xafa294));
  oval(x,.001,.080,.004,.004,.0015,new T.Color(0x36291e));
  oval(x,.019,.088,.017,.0025,.003,dark);
 }
 const result=mergeGeometries(parts,false);parts.forEach(m=>m.dispose());return result;
}
