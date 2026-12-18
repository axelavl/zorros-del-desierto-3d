// Sculpted profiles in local metres. The seated pose and painted markings
// follow Calama's 2024 municipal report, p. 129. Contours are interpretive.
const clamp=x=>Math.max(0,Math.min(1,x));
const wave=(x,y,z)=>Math.sin(x+Math.sin(z*1.3))*Math.cos(y+Math.sin(x*.83))*Math.sin(z+Math.cos(y*.7));
// 101007.jpg, looking in from the plaza. The horizontal sections follow
// the two visible edges. Depth and absolute scale are visual estimates.
export const oreSite={x:-64.5,z:-44.9,yaw:-3*Math.PI/4,width:3.68,depth:2.45,bed:.036};
const profile=[
 // height, left edge, right edge, depth radius, depth offset
 [0,-.65,.66,.52,.02],[.045,-.87,.88,.64,.03],[.12,-1.06,1.04,.73,.05],
 [.24,-1.10,1.20,.80,.05],[.35,-1.14,1.00,.82,.02],[.48,-1.19,.67,.76,0],
 [.55,-1.16,.32,.71,-.01],[.69,-1.12,.05,.66,-.045],[.81,-1.09,-.16,.56,-.09],
 [.9,-1.02,-.27,.46,-.11],[.975,-.87,-.52,.22,-.08],[1,-.75,-.75,0,-.08]
];
export function oreGeometry(T){
 const g=new T.BufferGeometry(),pos=[],uv=[],colors=[],indices=[],N=112,H=68;
 const grey=new T.Color(0x4a5358),jade=new T.Color(0x305754),light=new T.Color(0x818583),coal=new T.Color(0x22292e);
 const signed=x=>Math.sign(x)*Math.pow(Math.abs(x),.78);
 for(let j=0;j<=H;j++){
  const t=j/H,i=profile.findIndex(a=>a[0]>=t),a=profile[Math.max(0,i-1)],b=profile[i];
  const [,l,r,d,z0]=a.map((v,k)=>v+(b[k]-v)*(i?(t-a[0])/(b[0]-a[0]):0));
  for(let k=0;k<=N;k++){
   const angle=k*2*Math.PI/N,x=(l+r)/2+(r-l)*.5*signed(Math.cos(angle)),z=z0+d*signed(Math.sin(angle));
   const n=f=>wave(1.7+x*f,4+2*t*f,2+z*f);
   const seam=Math.abs(t-.345-.065*x-.032*n(4)-.013*n(12));
   const split=clamp(1-seam*55),chip=.061*n(5)+.046*n(12)+.029*n(27)+.017*n(58);
   const relief=(chip-.043*split)*clamp((1-t)*18);
   const y=2.01*t+(.058*n(5)+.026*n(16)+.016*n(39))*clamp(18*t)*clamp(18*(1-t));
   pos.push(.94*(x+relief*Math.cos(angle)),y-.56,z+relief*Math.sin(angle));
   uv.push(k/N,t);
   const c=grey.clone().lerp(jade,clamp(.23+1.15*n(3)+.38*n(10)))
    .lerp(light,clamp(.12+.72*n(9)+.42*n(37))).lerp(coal,clamp(.66*split+.48*n(17)));
   c.multiplyScalar((.96+.29*n(32)+.19*n(81))*(.49+.51*clamp(y*2.6)));
   colors.push(c.r,c.g,c.b);
   if(k&&j){
    const v=j*(N+1)+k,q=v-N-1;
    indices.push(q-1,v-1,q);
    if(j<H)indices.push(q,v-1,v);
   }
  }
 }
 for(let k=1;k<N-1;k++)indices.push(0,k,k+1);
 for(const [name,values,size] of [['color',colors,3],['position',pos,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(values,size));
 g.setIndex(indices);g.computeVertexNormals();
 const normal=g.attributes.normal;
 for(let j=0;j<H;j++){
  const v=j*(N+1),n=new T.Vector3().fromBufferAttribute(normal,v).add(new T.Vector3().fromBufferAttribute(normal,v+N)).normalize();
  for(const i of [v,v+N])normal.setXYZ(i,n.x,n.y,n.z);
 }
 for(let k=0;k<=N;k++)normal.setXYZ(H*(N+1)+k,0,1,0);
 return g;
}

export function addOreCollision(index,deck){
 const {x,z,yaw,bed}=oreSite;
 for(const [a,b,h,d] of [[-.98,1.03,.86,1.45],[-1.10,.33,1.34,1.17],[-1,-.20,1.88,.82]]){
  const offset=(a+b)/2;
  index.addBox(x+offset*Math.cos(yaw),deck+bed+h/2,z-offset*Math.sin(yaw),b-a,h,d,yaw);
 }
}

export function foxGeometry(T){
 const pos=[],colors=[],uv=[],ix=[];
 const rust=new T.Color(0xac6239),ash=new T.Color(0x605853),bib=new T.Color(0xe1d5b9),umber=new T.Color(0x382f2d),ochre=new T.Color(0xca8951);
 // Each cross-section is [x,y,z,first radius,second radius]. The long
 // axis runs vertically on limbs and horizontally on the snout and brush.
 function loft(axis,rows,paint,N=32){
  const start=pos.length/3,steps=(rows.length-1)*4;
  for(let k=0;k<=steps;k++){
   const t=k/steps,a=Math.min(rows.length-2,Math.floor(k/4)),f=k/4-a;
   const [x,y,z,r,s]=rows[a].map((A,j)=>{
    const B=rows[a+1][j],m=(B-rows[Math.max(0,a-1)][j])*.5,n=(rows[Math.min(rows.length-1,a+2)][j]-A)*.5;
    return (1-f)*A+f*B+f*(1-f)*((1-f)*(m+A-B)+f*(B-A-n));
   });
   for(let j=0;j<=N;j++){
    const theta=j*2*Math.PI/N,c=Math.cos(theta),d=Math.sin(theta),grain=Math.sin(theta*21+4*t+Math.sin(12*t))*.014;
    const R=Math.max(.001,r)*(1+grain),S=Math.max(.001,s)*(1+grain);
    const X=x+(axis==='y'?R*c:0),Y=y+(axis==='x'?R*c:0),Z=z+S*d;
    const col=paint(t,c,d,X,Y,Z).clone().multiplyScalar(.95+grain*4+.10*wave(X*30,Y*18,Z*38));
    pos.push(X,Y,Z);colors.push(col.r,col.g,col.b);uv.push(j/N,t);
    if(k&&j){
     const i=start+k*(N+1)+j,b=i-N-1;
     if(axis==='x')ix.push(b-1,b,i,b-1,i,i-1);else ix.push(b-1,i,b,b-1,i-1,i);
    }
   }
  }
 }
 loft('y',[[.42,.03,0,.03,.03],[.47,.13,0,.59,.33],[.48,.48,0,.69,.42],[.29,.88,0,.61,.39],[.02,1.23,0,.46,.34],[-.23,1.55,0,.36,.30],[-.36,1.8,0,.22,.23],[-.45,1.93,0,.02,.03]],
  (t,c,d,x,y)=>rust.clone().lerp(ash,clamp(1.1*c+.18)).lerp(bib,clamp((-c-.61)*4)*clamp((y-.43)*2)));
 loft('x',[[-1.31,1.71,0,.018,.045],[-1.2,1.71,0,.084,.098],[-.99,1.73,0,.123,.14],[-.80,1.80,0,.20,.212],[-.59,1.84,0,.292,.30],[-.35,1.83,0,.256,.255],[-.20,1.79,0,.02,.01]],
  (t,c,d,x,y)=>ochre.clone().lerp(rust,clamp(c)).lerp(bib,clamp((1.74-y+.09*Math.sin(t*4-1))*19)).lerp(umber,clamp((.18-t)*4)));
 for(const sign of [-1,1]){
  const side=rows=>rows.map(([x,y,z,r,s])=>[x,y,z*sign,r,s]);
  loft('y',side([[-.49,1.94,.174,.125,.13],[-.46,2.08,.20,.126,.142],[-.43,2.27,.25,.088,.096],[-.39,2.49,.31,.004,.005]]),
   (t,c,d)=>rust.clone().lerp(umber,clamp((t-.66)*3+.2)).lerp(ash,clamp((-c-.35)*3)).lerp(bib,clamp((-c-.85)*5)*(1-t)));
  loft('y',side([[.44,.04,.29,.09,.07],[.51,.2,.32,.37,.19],[.54,.53,.30,.42,.20],[.44,.78,.28,.32,.16],[.32,.96,.22,.03,.03]]),
   (t,c)=>rust.clone().lerp(ash,clamp(.95*t+.36*c)));
  const leg=sign<0?[[-.51,.12,.2,.076,.07],[-.48,.41,.21,.069,.064],[-.39,.78,.219,.101,.092],[-.26,1.15,.20,.13,.136],[-.17,1.39,.17,.05,.06]]:
   [[-.59,.72,.25,.06,.066],[-.52,.80,.25,.127,.092],[-.405,.98,.23,.122,.103],[-.26,1.19,.2,.131,.121],[-.17,1.36,.18,.05,.05]];
  loft('y',side(leg),(t,c,d,x,y)=>ochre.clone().lerp(umber,clamp((.62-y)*4)),20);
  if(sign>0)loft('x',side([[-1,.82,.25,.036,.06],[-.82,.83,.25,.08,.07],[-.59,.80,.25,.09,.09],[-.47,.81,.25,.047,.065]]),t=>umber.clone().lerp(ochre,t*t),20);
  for(const [x,y,z] of [[.10,.13,.35],sign>0?[-.98,.82,.25]:[-.58,.14,.2]]){
   loft('x',side([[x-.14,y,z,.02,.04],[x-.055,y,z,.078,.102],[x+.09,y,z,.087,.09],[x+.23,y+.05,z,.034,.06]]),()=>umber,18);
  }
 }
 loft('x',[[.75,.54,0,.08,.10],[1.1,.39,.02,.218,.25],[1.54,.29,.095,.28,.30],[2,.32,.09,.24,.27],[2.4,.34,0,.16,.16],[2.66,.43,-.07,.006,.005]],
  (t,c)=>rust.clone().lerp(ash,clamp(.36+.62*c+t*.42)).lerp(umber,clamp((t-.75)*4)).lerp(bib,clamp((t-.93)*13)));
 const g=new T.BufferGeometry();
 for(const [key,array,size] of [['position',pos,3],['color',colors,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(array,size));
 g.setIndex(ix);g.computeVertexNormals();return g;
}
