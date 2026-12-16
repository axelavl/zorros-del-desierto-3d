// Rounded goal frames and fine, tensioned netting, in model metres.
export function addPitchDetails(T,scene){
 const tube=new T.CylinderGeometry(.059,.059,1,12,1);
 const frame=new T.MeshStandardMaterial({color:0xf3f3e9,roughness:.45,metalness:.12});
 const netMaterial=new T.LineBasicMaterial({color:0xe4e5db,transparent:true,opacity:.76,depthWrite:false});
 const up=new T.Vector3(0,1,0),W=3.66,B=.18,H=2.62,D=2.35,TOP=1.78;
 function pole(a,b,r=1){
  const A=new T.Vector3(...a),C=new T.Vector3(...b),delta=C.clone().sub(A),m=new T.Mesh(tube,frame);
  m.position.copy(A.add(C).multiplyScalar(.5));m.quaternion.setFromUnitVectors(up,delta.clone().normalize());
  m.scale.set(r,delta.length(),r);m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 for(const s of [-1,1]){
  const P=(d,y,z)=>[s*(52.5+d),y,z];
  pole(P(0,B,-W),P(0,H,-W));pole(P(0,B,W),P(0,H,W));pole(P(0,H,-W),P(0,H,W));
  for(const z of [-W,W]){pole(P(D,B,z),P(D,H+.06,z),.42);pole(P(0,H,z),P(TOP,H,z),.32);}
  const vertices=[],line=(a,b)=>vertices.push(...a,...b);
  const depthAt=y=>D-(D-TOP)*(y-B)/(H-B);
  const back=(y,z)=>P(depthAt(y)+.06*Math.sin(Math.PI*(z+W)/(2*W))*Math.sin(Math.PI*(y-B)/(H-B)),y,z);
  const rows=17,cols=49,steps=14;
  for(let j=0;j<=cols;j++){const z=-W+2*W*j/cols;for(let k=0;k<rows;k++)line(back(B+(H-B)*k/rows,z),back(B+(H-B)*(k+1)/rows,z));}
  for(let k=0;k<=rows;k++){const y=B+(H-B)*k/rows;for(let j=0;j<cols;j++)line(back(y,-W+2*W*j/cols),back(y,-W+2*W*(j+1)/cols));}
  for(const z of [-W,W]){
   for(let k=0;k<=rows;k++){const y=B+(H-B)*k/rows;line(P(0,y,z),P(depthAt(y),y,z));}
   for(let j=0;j<=steps;j++){const t=j/steps;line(P(D*t,B,z),P(TOP*t,H,z));}
  }
  for(let j=0;j<=cols;j++){const z=-W+2*W*j/cols;line(P(0,H,z),P(TOP,H,z));}
  for(let j=0;j<=steps;j++){const x=TOP*j/steps;line(P(x,H,-W),P(x,H,W));}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  const net=new T.LineSegments(geo,netMaterial);net.renderOrder=2;scene.add(net);
 }
 return {goalFrames:2,netSpacing:.15};
}
