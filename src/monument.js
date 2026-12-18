// Sculpted profiles in local metres. The seated pose and painted markings
// follow Calama's 2024 municipal report, p. 129. Contours are interpretive.
const clamp=x=>Math.max(0,Math.min(1,x));
const wave=(x,y,z)=>Math.sin(x+Math.sin(z*1.3))*Math.cos(y+Math.sin(x*.83))*Math.sin(z+Math.cos(y*.7));
export function oreGeometry(T){
 const g=new T.IcosahedronGeometry(1,27),p=g.attributes.position,colors=[];
 const matrix=new T.Color(0x765244),oxide=new T.Color(0xa46338),green=new T.Color(0x45655b),light=new T.Color(0xc7ad88),coal=new T.Color(0x322f2b);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const n=f=>wave(1.7+x*f,4+y*f,2+z*f);
  const seam=y+.26*x+.14*z+.13*n(4)+.05*n(10)+.017*n(22);
  const line=Math.abs(Math.sin(14*seam)),chip=n(18)*.026+n(41)*.014;
  const r=(1+.18*n(2.7)+.09*n(6)+chip-.032*clamp(1-line*7))/Math.pow(x**4+y**4+z**4,.25);
  const X=x*r,Y=Math.max(-.56,Math.min(y*r,.69-.64*x-.12*z+chip+.07*n(5),.94+.48*z,.88+.34*x+chip)),Z=z*r;
  p.setXYZ(i,X*(.93-.26*Y)-.20*Y,Y,Z*(.87-.30*Y));
  const c=matrix.clone().lerp(oxide,clamp(.37+n(6))).lerp(green,clamp(n(3)*1.1+.04+.18*n(12)-line*.36))
   .lerp(light,clamp(.65-4*Math.abs(line-.26))).lerp(coal,clamp(.92-line*6));
  c.multiplyScalar((.94+.24*n(13)+.21*n(37))*(.54+.46*clamp((Y+.56)*2.6)));
  colors.push(c.r,c.g,c.b);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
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
