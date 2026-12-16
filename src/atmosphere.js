
export function surfaceTexture(T,renderer,type){
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),im=x.createImageData(512,512);
 let seed=83157;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<512;y++)for(let j=0;j<512;j++){const i=(y*512+j)*4;let n=r(),v=r(),wave=Math.sin(j*.032+Math.sin(y*.021)*2)+Math.cos(y*.043+j*.018),rgb;
 if(type==='grass'){const q=18*n+7*v+5*wave;rgb=[58+q,99+q*1.15,30+q*.75]}
 else if(type==='roof'){const q=16*n+7*wave+13*Math.cos(j*Math.PI/8);rgb=[174+q,166+q,155+q]}
 else{const q=24*n+8*wave-5*v;rgb=[173+q,169+q,160+q]}
 im.data[i]=rgb[0];im.data[i+1]=rgb[1];im.data[i+2]=rgb[2];im.data[i+3]=255}
 x.putImageData(im,0,0);
 if(type==='grass'){x.lineWidth=.8;for(let k=0;k<14000;k++){let a=r()*512,b=r()*512;x.strokeStyle=r()<.5?'rgba(211,224,139,.19)':'rgba(21,48,15,.25)';x.beginPath();x.moveTo(a,b);x.lineTo(a+(r()-.5)*2,b-1-r()*5);x.stroke()}}
 if(type==='concrete'){for(let k=0;k<2200;k++){let a=r()*512,b=r()*512;x.fillStyle='rgba(43,39,34,'+(.04+r()*.14)+')';x.fillRect(a,b,.5+r()*2,.5+r()*2)}}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
}
export function addLandscape(T,scene){
 // Stylized desert horizon, generated here rather than using unlicensed photos.
 for(let layer=0;layer<2;layer++){const radius=layer?390:275,vertices=[],indices=[],colors=[];const color=new T.Color();
 for(let i=0;i<=180;i++){let a=i*Math.PI/90,h=9+layer*10+8*Math.sin(a*5+layer)+5*Math.cos(a*13+1)+2*Math.sin(a*37);let x=Math.cos(a)*radius,z=Math.sin(a)*radius;
 vertices.push(x,-1,z,x,h,z);for(let j=0;j<2;j++){color.set(layer?0x9e9a92:0xb5a18b).multiplyScalar((j?.96:1.04)+.045*Math.sin(a*17));colors.push(color.r,color.g,color.b)}if(i<180){let n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();scene.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})))}
}
export function addAtmosphere({T,scene,renderer,mapped,gallery,world,rng,screen}){
 const group=new T.Group();scene.add(group);
 const fans=mapped.concat(gallery).filter((s,i)=>rng(i+414)<.72);
 const skin=[0x815037,0xa86d4d,0xc18c65,0xd4a27c,0x704531],shirts=[0xf46c24,0xe15c18,0xd65c20,0x292b2c,0xe0dcd3,0xe8a22b,0x9e3f1a],pants=[0x30353a,0x4c5961,0x292b2d,0x615c56];
 const d=new T.Object3D(), col=new T.Color(), up=new T.Vector3(0,1,0);
 function batch(geometry,n){let m=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),n);m.receiveShadow=true;m.castShadow=false;group.add(m);return m}
 function place(mesh,i,p,scale,color,rotation=0){d.position.set(...p);d.rotation.set(0,rotation,0);d.scale.set(...scale);d.updateMatrix();mesh.setMatrixAt(i,d.matrix);mesh.setColorAt(i,col.set(color))}
 const sphere=new T.SphereGeometry(1,8,6),body=new T.CylinderGeometry(.78,1,1,8,1),n=fans.length;
 const heads=batch(sphere,n),torsos=batch(body,n),hair=batch(sphere,n),legs=batch(sphere,n*2),arms=batch(sphere,n*2);
 fans.forEach((s,i)=>{const size=.90+.18*rng(i+44),h=.80*size,rot=Math.abs(s.side)===2?Math.PI/2:0,skinColor=skin[Math.floor(rng(i+11)*skin.length)],shirt=shirts[Math.floor(rng(i+20)*shirts.length)],pant=pants[Math.floor(rng(i+99)*pants.length)],u=s.u+(rng(i+900)-.5)*.06;
 const P=(du,yy,dv)=>world(s.side,u+du,s.y+yy,s.v+dv);
 place(heads,i,P(0,h+.28,.04),[.105*size,.13*size,.104*size],skinColor,rot);
 place(hair,i,P(0,h+.34,.05),[.108*size,.075*size,.107*size],rng(i+72)<.22?0x5b4133:0x252322,rot);
 place(torsos,i,P(0,h-.09,.055),[.19*size,.43*size,.115*size],shirt,rot);
 for(let j=0;j<2;j++){let sign=j?1:-1;place(legs,i*2+j,P(sign*.096,.29,-.14),[.091,.105,.235],pant,rot);place(arms,i*2+j,P(sign*.20,h-.12,-.025),[.055,.19,.063],skinColor,rot)}
 });
 const banners=[];
 function banner(side,u,w,words,colors){
 const c=document.createElement('canvas');c.width=1536;c.height=256;const x=c.getContext('2d');x.fillStyle=colors[0];x.fillRect(0,0,c.width,c.height);x.fillStyle=colors[1];x.fillRect(0,0,c.width,22);x.fillRect(0,234,c.width,22);x.fillStyle=colors[2];x.textAlign='center';x.textBaseline='middle';x.font='900 124px Arial';x.fillText(words,768,128,1435);
 for(let j=0;j<48;j++){let a=j*32,g=x.createLinearGradient(a,0,a+32,0);g.addColorStop(0,'rgba(0,0,0,.15)');g.addColorStop(.42,'rgba(255,255,255,.09)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a,0,32,256)}
 x.strokeStyle='rgba(255,255,255,.40)';x.setLineDash([8,6]);x.strokeRect(13,12,1510,232);x.setLineDash([]);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const g=new T.PlaneGeometry(w,1.02,Math.ceil(w*2),5),p=g.attributes.position;for(let i=0;i<p.count;i++){let a=p.getX(i),b=p.getY(i);p.setZ(i,.045*Math.sin(a*4.3)+.02*Math.sin(a*9.1+b*6));p.setY(i,b+.025*Math.cos(a*2.4))}g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({map:tex,roughness:1,side:T.DoubleSide}));const v=Math.abs(side)===2?56.57:37.57;mesh.position.set(...world(side,u,1.65,v));mesh.rotation.y=side===1?Math.PI:side===-1?0:side===2?-Math.PI/2:Math.PI/2;group.add(mesh);banners.push(mesh)
 }
 banner(-2,-20,21,'VAMOS ZORROS',['#161616','#ef771b','#f88b26']);banner(-2,13,30,'TE ALENTARÉ HASTA LA MUERTE',['#e56b13','#161616','#fff4dd']);banner(2,0,28,'ARRIBA COBRELOA',['#171717','#f2a723','#f8b32a']);banner(1,-29,22,'CALAMA ES NARANJA',['#e96c20','#181818','#181818']);banner(1,24,25,'ORGULLO DEL DESIERTO',['#151515','#e87822','#f5e8d1']);banner(-1,31,20,'VAMOS LOÍNOS',['#e7771d','#161616','#161616']);
 // Articulated synthetic player meshes. No external portraits or assets.
 const playerGroup=new T.Group();group.add(playerGroup);const players=[];
 const jointGeometry=new T.SphereGeometry(1,12,8), limbGeometry=new T.CylinderGeometry(1,1,1,9);
 const skinMat=new T.MeshStandardMaterial({color:0xb7845c,roughness:.86}),shoeMat=new T.MeshStandardMaterial({color:0x202226,roughness:.65}),hairMat=new T.MeshStandardMaterial({color:0x292220,roughness:.95});
 const kit=[0xf16b20,0xe8e6dd,0x30353a].map(c=>new T.MeshStandardMaterial({color:c,roughness:.88})),shorts=[0x26282a,0xd6d9db,0x272b2e].map(c=>new T.MeshStandardMaterial({color:c,roughness:.9}));
 function obj(g,m,p,scale,root){let o=new T.Mesh(g,m);o.position.set(...p);o.scale.set(...scale);root.add(o);return o}
 function limb(root,m,a,b,r){let A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);let o=obj(limbGeometry,m,A.clone().add(B).multiplyScalar(.5).toArray(),[r,v.length(),r],root);o.quaternion.setFromUnitVectors(up,v.normalize());return o}
 function human(team,i,x,z){const root=new T.Group();playerGroup.add(root);root.position.set(x,.17,z);root.rotation.y=rng(i+250)*Math.PI*2;
 obj(jointGeometry,kit[team],[0,1.31,0],[.185,.275,.105],root);obj(jointGeometry,shorts[team],[0,.99,0],[.145,.13,.10],root);obj(jointGeometry,skinMat,[0,1.67,0],[.093,.12,.09],root);obj(jointGeometry,hairMat,[0,1.72,-.01],[.095,.075,.092],root);
 for(const sign of [-1,1]){limb(root,kit[team],[sign*.13,1.48,0],[sign*.22,1.30,.01],.066);limb(root,skinMat,[sign*.22,1.30,.01],[sign*.26,1.12,.08],.042);limb(root,shorts[team],[sign*.075,.99,0],[sign*.10,.72,.015],.074);limb(root,skinMat,[sign*.10,.72,.015],[sign*.115,.46,.025],.043);limb(root,kit[team],[sign*.115,.46,.025],[sign*.12,.14,0],.048);obj(jointGeometry,shoeMat,[sign*.12,.09,.07],[.061,.059,.13],root)}
 const sh=new T.Mesh(new T.CircleGeometry(.29,16),new T.MeshBasicMaterial({color:0x172014,transparent:true,opacity:.22,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.012;root.add(sh);players.push({root,x,z,phase:rng(i+5)*6.28});}
 for(let team=0;team<2;team++){let sign=team===0?-1:1;human(team,team*11,sign*49,0);for(let i=1;i<=10;i++)human(team,team*11+i,sign*(5+Math.floor((i-1)/4)*13)+(rng(i+team*100)-.5)*7,((i-1)%4-1.5)*14+(rng(i+75)-.5)*4)}
 for(let i=0;i<3;i++)human(2,22+i,i===0?0:i===1?-18:18,i===0?5:i===1?-35:35);
 const ball=new T.Mesh(new T.SphereGeometry(.11,16,10),new T.MeshStandardMaterial({color:0xf0eee4,roughness:.6}));ball.position.set(-1,.28,2);group.add(ball);
 const scoreboard=document.createElement('canvas');scoreboard.width=1024;scoreboard.height=512;const q=scoreboard.getContext('2d');q.fillStyle='#10191b';q.fillRect(0,0,1024,512);q.fillStyle='#e77527';q.font='bold 50px Arial';q.textAlign='center';q.fillText('ZORROS DEL DESIERTO',512,66);q.fillStyle='#ededdf';q.font='bold 80px Arial';q.fillText('COB            VIS',512,179);q.font='bold 162px Arial';q.fillText('2 – 1',512,348);q.font='52px Arial';q.fillText('68′   ·   2° TIEMPO',512,445);q.fillStyle='rgba(0,0,0,.15)';for(let y=0;y<512;y+=4)q.fillRect(0,y,1024,1);const led=new T.CanvasTexture(scoreboard);led.colorSpace=T.SRGBColorSpace;const empty=screen.material.map;
 const match={active:true,count:n,setActive(v){this.active=v;group.visible=v;screen.material.map=v?led:empty;screen.material.needsUpdate=true},update(t,camera){if(!this.active)return;for(const p of players){const a=t*.00045+p.phase;p.root.position.x=p.x+.45*Math.sin(a);p.root.position.z=p.z+.30*Math.cos(a)}}};match.setActive(true);return match;
}
