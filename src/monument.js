// Sculpted profiles in local metres. The two photographs of the installed work
// supersede the previous seated interpretation. Contours are interpretive.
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
 const rust=new T.Color(0x954f43),ash=new T.Color(0x62555a),bib=new T.Color(0xc8bfb1),umber=new T.Color(0x30282b);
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
 // Front and profile photographs 101011/101012. One continuous envelope
 // from the bridge of the nose over the withers to the root of the tail.
 loft('x',[
  [-1.65,1.78,0,.03,.043],[-1.57,1.79,0,.082,.093],[-1.44,1.86,0,.119,.123],
  [-1.35,1.926,0,.167,.163],[-1.26,1.986,0,.226,.243],[-1.14,1.992,0,.271,.305],
  [-1.02,1.974,0,.278,.306],[-.91,1.883,0,.306,.28],[-.78,1.73,0,.384,.282],
  [-.62,1.55,0,.465,.333],[-.44,1.427,0,.477,.36],[-.19,1.357,0,.433,.364],
  [.13,1.308,0,.405,.335],[.4,1.313,0,.354,.293],[.61,1.302,0,.309,.288],
  [.82,1.24,0,.31,.315],[1.02,1.185,0,.294,.286],[1.19,1.128,0,.186,.192],[1.25,1.10,0,.01,.01]
 ],(t,c,d,x,y,z)=>{
  const grain=.04*wave(x*34,y*29,z*33);
  const face=clamp((-x-.82)*10),band=clamp(1-Math.abs(x+.655-.38*(y-1.51))*11);
  const mask=clamp(1.3-Math.hypot((x+1.30)*5.3,(y-1.984)*8,(Math.abs(z)-.135)*9));
  const cheek=clamp((1.867+.084*Math.abs(d)+grain-y)*19)*face;
  const throat=clamp((-c-.32+grain)*2.6)*clamp((-.26-x)*5);
  return rust.clone().lerp(ash,clamp(.16+.34*c+grain+.41*band))
   .lerp(bib,Math.max(cheek,throat,.63*clamp((-c-.85)*7)))
   .lerp(umber,.93*mask).lerp(ash,.45*band);
 },48);
 for(const sign of [-1,1]){
  const side=rows=>rows.map(([x,y,z,r,s])=>[x,y,z*sign,r,s]);
  // Short, broad ears with a dark recessed front and a pale outer rim.
  loft('y',side([[-1.08,2.12,.138,.125,.124],[-1.09,2.225,.158,.113,.122],
   [-1.112,2.37,.197,.079,.089],[-1.148,2.475,.224,.042,.047],[-1.16,2.497,.23,.006,.008]]),
   (t,c,d)=>ash.clone().lerp(rust,clamp(-c)).lerp(umber,clamp((-c-.52)*5)*clamp((.86-t)*6))
    .lerp(bib,.41*clamp(1-Math.abs(c+.45)*6)));
  const limb=(t,c,d,x,y)=>umber.clone().lerp(ash,clamp((y-.20)*2.5)).lerp(rust,clamp((y-.48)*2.2)*(.87-.15*c));
  // The near hind hock angles forward below the knee. The other leg trails.
  const rear=sign>0?[
   [.95,.05,.227,.055,.055],[1.002,.23,.23,.059,.057],[1.04,.39,.237,.083,.074],
   [.90,.60,.248,.112,.092],[.72,.822,.245,.163,.114],[.745,1.04,.211,.322,.174],
   [.837,1.25,.18,.259,.162],[.84,1.49,.13,.045,.044]
  ]:[
   [1.447,.05,.218,.056,.05],[1.51,.32,.218,.064,.056],[1.44,.51,.21,.084,.07],
   [1.13,.72,.218,.133,.10],[.91,.915,.198,.205,.146],[.835,1.15,.172,.269,.165],[.81,1.41,.13,.06,.05]
  ];
  loft('y',side(rear),limb,24);
  if(sign>0){
   // Advancing foreleg bends down at the wrist, suspended above the log.
   loft('y',side([[-1.236,.46,.048,.03,.046],[-1.245,.553,.057,.059,.067],
    [-1.216,.676,.078,.078,.072],[-1.026,.773,.135,.158,.074],
    [-.811,.906,.202,.165,.096],[-.635,1.066,.21,.167,.122],
    [-.525,1.25,.177,.184,.128],[-.50,1.47,.173,.092,.087]]),limb,28);
  }else{
   loft('y',side([[-.31,.048,.22,.05,.048],[-.302,.19,.22,.06,.056],[-.36,.465,.23,.075,.061],
    [-.435,.78,.235,.089,.076],[-.525,1.05,.236,.131,.108],[-.53,1.28,.203,.157,.135],[-.50,1.48,.152,.08,.084]]),limb,24);
  }
  for(const ankle of [sign>0?.95:1.447,...(sign<0?[-.31]:[])]){
   loft('x',side([[ankle-.159,.04,.22,.018,.038],[ankle-.104,.055,.22,.057,.084],
    [ankle-.035,.064,.22,.063,.081],[ankle+.05,.071,.22,.047,.059],[ankle+.062,.062,.22,.008,.01]]),()=>umber,20);
  }
 }
 loft('x',[[.93,1.21,0,.17,.137],[1.19,1.148,0,.278,.198],[1.47,1.037,.01,.287,.231],
  [1.78,.907,.046,.26,.222],[2.064,.822,.078,.196,.174],[2.265,.798,.098,.119,.10],[2.347,.79,.11,.006,.008]],
  (t,c)=>rust.clone().lerp(ash,clamp(.41+.52*c)).lerp(umber,.46*clamp(c+.30)).lerp(bib,clamp((t-.79)*5)));
 const g=new T.BufferGeometry();
 for(const [key,array,size] of [['position',pos,3],['color',colors,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(array,size));
 g.setIndex(ix);g.computeVertexNormals();return g;
}
