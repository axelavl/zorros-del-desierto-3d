// Goal frame dimensions are measured at the inner edges, in model metres.
// Net strands use metric UVs with mipmapped coverage, not screen-width lines.
export const goalDimensions={line:52.5,base:.16,openingWidth:7.32,openingHeight:2.44,radius:.059,depth:2.35,upperDepth:1.78,spacing:.15,thread:.00235};
const G=goalDimensions,W=G.openingWidth/2+G.radius,B=G.base,H=B+G.openingHeight+G.radius,D=G.depth,TOP=G.upperDepth;
export function insideGoalEnvelope(x,z,margin=0){
 return Math.abs(x)>=G.line-margin&&Math.abs(x)<=G.line+D+margin&&Math.abs(z)<=W+margin;
}
// A single seamless cell. One texel represents a 2.35 mm thread at .15 m
// pitch. Mipmaps average the transparent holes on distant/oblique cameras.
export function netTextureData(size=64){
 const pixels=new Uint8Array(size*size*4),strand=Math.max(1,Math.round(size*G.thread/G.spacing));
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const knot=(x===strand||x===size-1)&&(y===strand||y===size-1);
  const k=(y*size+x)*4,v=x<strand||y<strand?255:knot?128:0;
  pixels[k]=pixels[k+1]=pixels[k+2]=v;pixels[k+3]=255;
 }
 return pixels;
}
export function goalNetGeometry(sign,cols=16,rows=8){
 const position=[],uv=[],indices=[];
 const P=(d,y,z)=>[sign*(G.line+d),y,z];
 const depthAt=y=>D-(D-TOP)*(y-B)/(H-B);
 const back=(y,z)=>P(depthAt(y)+.045*Math.sin(Math.PI*(z+W)/(2*W))*Math.sin(Math.PI*(y-B)/(H-B)),y,z);
 function patch(n,m,point){
  const offset=position.length/3;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const [p,u,v]=point(i/n,j/m);position.push(...p);uv.push(u/G.spacing,v/G.spacing);
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   const a=offset+j*(n+1)+i;indices.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);
  }
 }
 // Back mesh with shallow fabric bow; trapezoidal sides and the roof share
 // the same metric weave. There is deliberately no mesh across the goal mouth.
 patch(cols,rows,(u,v)=>{const y=B+(H-B)*v,z=-W+2*W*u;return [back(y,z),2*W*u,(H-B)*v];});
 for(const z of [-W,W])patch(2,rows,(u,v)=>{const y=B+(H-B)*v,d=depthAt(y)*u;return [P(d,y,z),d,y-B];});
 patch(cols,2,(u,v)=>[P(TOP*v,H-.045*Math.sin(Math.PI*u)*Math.sin(Math.PI*v),-W+2*W*u),2*W*u,TOP*v]);
 return {position,uv,indices};
}
export function addPitchDetails(T,scene){
 const tube=new T.CylinderGeometry(G.radius,G.radius,1,12,1);
 const frame=new T.MeshStandardMaterial({color:0xedece4,roughness:.77,metalness:.035});
 const anchor=new T.MeshStandardMaterial({color:0x9da19c,roughness:.9,metalness:.1});
 const tex=new T.DataTexture(netTextureData(),64,64,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 const netMaterial=new T.MeshStandardMaterial({color:0xe6e3d9,alphaMap:tex,transparent:true,opacity:.85,depthWrite:false,roughness:1,metalness:0,side:T.DoubleSide,forceSinglePass:true});
 const up=new T.Vector3(0,1,0);
 function pole(a,b,r=1,material=frame){
  const A=new T.Vector3(...a),C=new T.Vector3(...b),delta=C.clone().sub(A),m=new T.Mesh(tube,material);
  m.position.copy(A.add(C).multiplyScalar(.5));m.quaternion.setFromUnitVectors(up,delta.clone().normalize());
  m.scale.set(r,delta.length(),r);m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 for(const s of [-1,1]){
  const P=(d,y,z)=>[s*(G.line+d),y,z];
  pole(P(0,B,-W),P(0,H,-W));pole(P(0,B,W),P(0,H,W));pole(P(0,H,-W),P(0,H,W));
  for(const z of [-W,W]){
   pole(P(D,B,z),P(TOP,H,z),.36,anchor);
   pole(P(0,H,z),P(TOP,H,z),.27,anchor);
   pole(P(0,B+.024,z),P(D,B+.024,z),.25,anchor);
  }
  const {position,uv,indices}=goalNetGeometry(s);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const net=new T.Mesh(geo,netMaterial);net.name='goal-net-'+s;net.renderOrder=2;net.castShadow=false;net.receiveShadow=false;scene.add(net);
 }
 return {goalFrames:2,netSpacing:G.spacing,thread:G.thread,netMethod:'metric-mipmapped-coverage',opening:[G.openingWidth,G.openingHeight]};
}
