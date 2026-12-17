// Sculptural reconstruction of the Pacifico–Sur entrance, based on supplied reference views.
// Positions are approximate model coordinates, not surveyed. The portrait is derived from the
// existing AI illustration, not a photograph of the original mural.
export const foxMonumentSpec=Object.freeze({length:4,height:2.5,pose:'seated-raised-forepaw',base:'natural-trunk',fence:'ornamental-dark-metal'});
export function addHeritage(T,scene,renderer,{put,beam,concrete,steel,rust,roof,mat,rng}){
 const plaster=mat(0xe4e0d5,.94),paving=mat(0xb4afa4,.94),edge=mat(0x9c9384,.93),stoneMat=mat(0xffffff,.93,.16),dark=mat(0x4a463e,.9);
 const group=new T.Group();group.name='Acceso Pacífico · patrimonio';scene.add(group);
 function mesh(g,m,x,y,z,s=[1,1,1]){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(...s);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 // Raised plaza in the corner below the gallery, with three broad steps and a central ramp.
 const deck=.72,base=.40,nosingRed=mat(0xba4931,.89);
 // Broad lower staircase seen in 99366, plus the landing before the upper flight.
 put(paving,-68.7,.20,-52.95,19,.40,1.40,0,false);
 for(let i=0;i<3;i++){
  const y=base*(3-i)/3,z=-53.88-i*.52;
  put(concrete,-68.7,y/2,z,19,y,.52);put(nosingRed,-68.7,y+.009,z-.235,18.98,.018,.065,0,false);
 }
 put(paving,-68.7,.56,-45.4,19,.32,11.7,0,false);
 for(let i=0;i<3;i++){let z=-51.45-i*.49,h=.32-i*.105;for(const [x,w] of [[-74.3,7.8],[-63.0,7.8]]){put(concrete,x,base+h/2,z,w,h,.50);put(nosingRed,x,base+h+.006,z-.22,w,.018,.065,0,false);}}
 const rampGeo=new T.BufferGeometry();rampGeo.setAttribute('position',new T.Float32BufferAttribute([-70.05,deck,-51.2,-67.25,deck,-51.2,-70.05,.40,-53.65,-67.25,.40,-53.65],3));rampGeo.setIndex([0,1,2,1,3,2]);rampGeo.computeVertexNormals();
 const ramp=mesh(rampGeo,new T.MeshStandardMaterial({color:0x89877e,roughness:.96,side:T.DoubleSide}),0,0,0);ramp.castShadow=false;
 // Paving expansion joints: not a shiny tiled floor.
 for(let x=-77;x<-59;x+=3.15)put(edge,x,deck+.004,-45.4,.015,.008,11.4,0,false);
 for(let z=-50.8;z<-39.7;z+=2.8)put(edge,-68.7,deck+.004,z,18.7,.008,.014,0,false);
 // Triangular plaster panel under the stepped end of Galeria Sur. It leaves the arcade open behind it.
 const wallZ=-38.735;
 const wall=new T.Shape();wall.moveTo(0,0);wall.lineTo(16.4,0);wall.lineTo(16.4,8.6);wall.lineTo(0,.35);wall.closePath();
 const panel=mesh(new T.ShapeGeometry(wall),plaster,-58.45,.35,wallZ);panel.rotation.y=Math.PI;panel.material.side=T.DoubleSide;
 // Exposed concrete jamb and construction joints visible alongside mural.
 put(concrete,-75.25,4.9,-38.78,.82,9.8,.46);
 for(let y=1.3;y<9.5;y+=1.5)put(edge,-75.25,y,-39.018,.77,.022,.022,0,false);
 // Lateral guard is provided by the gallery's unified metal rail.
 // Canvas plaque remains readable when the portrait image is not available.
 const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');
 const grad=ctx.createLinearGradient(0,0,512,256);grad.addColorStop(0,'#cf9a59');grad.addColorStop(.55,'#ad7541');grad.addColorStop(1,'#d6a466');ctx.fillStyle=grad;ctx.fillRect(0,0,512,256);ctx.strokeStyle='#765131';ctx.lineWidth=5;ctx.strokeRect(9,9,494,238);ctx.textAlign='center';ctx.fillStyle='#48301d';ctx.font='bold 29px Georgia';ctx.fillText('Estadio Municipal',256,79);ctx.fillText('de Calama',256,116);ctx.font='bold 33px Georgia';ctx.fillText('ZORROS DEL DESIERTO',256,168,470);ctx.font='19px Georgia';ctx.fillText('CALAMA',256,208);for(const x of [21,491])for(const y of [21,235]){ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();}
 const plaqueTex=new T.CanvasTexture(c);plaqueTex.colorSpace=T.SRGBColorSpace;
 const plaque=mesh(new T.PlaneGeometry(2.35,1.17),new T.MeshStandardMaterial({map:plaqueTex,roughness:.7,metalness:.18}),-64.9,2.95,wallZ-.035);plaque.rotation.y=Math.PI;plaque.castShadow=false;
 // Crop only the visible portrait from the already uploaded 1440×1080 AI reconstruction.
 // Coordinates below are expressed in the inspected 900×675 preview; omit the foreground rock.
 const portraitCanvas=document.createElement('canvas');portraitCanvas.width=512;portraitCanvas.height=512;const pc=portraitCanvas.getContext('2d');
 const portraitTex=new T.CanvasTexture(portraitCanvas);portraitTex.colorSpace=T.SRGBColorSpace;
 const portrait=mesh(new T.PlaneGeometry(4.65,4.65),new T.MeshStandardMaterial({map:portraitTex,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1}),-70.8,3.15,wallZ-.026);portrait.rotation.y=Math.PI;portrait.castShadow=false;
 const image=new Image();image.onload=()=>{const sx=image.naturalWidth/900,sy=image.naturalHeight/675;pc.clearRect(0,0,512,512);pc.save();pc.scale(512/145,512/145);pc.translate(-190,-270);pc.beginPath();for(const [i,p] of [[0,[218,312]],[1,[219,291]],[2,[233,279]],[3,[257,274]],[4,[280,280]],[5,[293,297]],[6,[296,335]],[7,[302,363]],[8,[309,384]],[9,[331,399]],[10,[331,411]],[11,[306,411]],[12,[283,410]],[13,[259,404]],[14,[234,400]],[15,[212,400]],[16,[196,407]],[17,[191,407]],[18,[215,389]],[19,[229,378]],[20,[218,352]]])i?pc.lineTo(...p):pc.moveTo(...p);pc.closePath();pc.clip();pc.drawImage(image,190*sx,270*sy,145*sx,145*sy,190,270,145,145);pc.restore();portraitTex.needsUpdate=true;};
 image.src='/panos/acceso-pacifico.jpg';
 // Signature lettering, recreated separately rather than baking the whole picture onto the wall.
 const sign=document.createElement('canvas');sign.width=512;sign.height=256;const sc=sign.getContext('2d');sc.strokeStyle='#763e31';sc.fillStyle='#763e31';sc.font='italic 58px cursive';sc.textAlign='center';sc.fillText('Cornejo',256,120);sc.font='italic 40px serif';sc.fillText('(8)',256,196);sc.lineWidth=4;sc.beginPath();sc.moveTo(110,145);sc.lineTo(390,145);sc.stroke();const st=new T.CanvasTexture(sign);st.colorSpace=T.SRGBColorSpace;const sig=mesh(new T.PlaneGeometry(2.8,1.4),new T.MeshStandardMaterial({map:st,transparent:true,depthWrite:false,roughness:1}),-62.7,1.30,wallZ-.03);sig.rotation.y=Math.PI;sig.castShadow=false;
 // Copper ore: asymmetric faceted volume with vertex patina, mineral veining and rough surface.
 const rockGeo=new T.IcosahedronGeometry(1,3),p=rockGeo.attributes.position,colors=[],co=new T.Color();
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=.92+.13*Math.sin(x*8+z*6)*Math.cos(y*9)+.07*Math.sin(z*17+x*12);p.setXYZ(i,x*n,Math.max(-.67,y*n),z*n);const vein=Math.sin(x*23+y*13+Math.sin(z*15)*2),oxide=Math.sin(z*10+y*9);co.set(vein>.87?0xa2876b:oxide>.55?0x697d70:0x626b63).lerp(new T.Color(0x9a9c8a),.17+.13*Math.sin(x*37+y*24));colors.push(co.r,co.g,co.b);}
 rockGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));rockGeo.computeVertexNormals();stoneMat.vertexColors=true;
 mesh(rockGeo,stoneMat,-64.5,deck+.62,-44.9,[1.55,1.04,1.05]);
 put(dark,-64.5,deck+.018,-44.9,3.35,.036,2.65,0,false);
 // Municipal 2024 photographic reference and artist's stated dimensions:
 // a polychrome seated fox with one raised forepaw, on a natural pimiento trunk.
 // Original procedural sculpture; the orientation and enclosure footprint are estimated.
 const pedestalX=-73.1,pedestalZ=-45.2;
 const fox=new T.Group();fox.name='Monumento al zorro · escultura policromada';fox.position.set(pedestalX,deck+.46,pedestalZ);fox.rotation.y=Math.PI;group.add(fox);
 const furCanvas=document.createElement('canvas');furCanvas.width=furCanvas.height=128;const fc=furCanvas.getContext('2d'),fi=fc.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const n=(y*128+x)*4,v=125+24*Math.sin(x*2.5+Math.sin(y*.18)*1.8)+13*Math.sin(x*1.3+y*1.4)+15*Math.sin(y*3.5+x*7.1);fi.data[n]=fi.data[n+1]=fi.data[n+2]=v;fi.data[n+3]=255;}fc.putImageData(fi,0,0);
 const fur=new T.CanvasTexture(furCanvas);fur.wrapS=fur.wrapT=T.RepeatWrapping;fur.repeat.set(2,3);
 function coat(color){return new T.MeshStandardMaterial({color,roughness:.87,bumpMap:fur,bumpScale:.014});}
 const red=coat(0xa35331),ginger=coat(0xb97549),sable=coat(0x735347),cream=coat(0xd1c3aa),pale=coat(0xe2d8c2),soot=coat(0x453b36),inner=coat(0x674735),black=mat(0x282522,.48);
 const sphere=new T.SphereGeometry(1,24,16);
 function oval(x,y,z,s,m=red,rot=0){const o=new T.Mesh(sphere,m);o.position.set(x,y,z);o.scale.set(...s);o.rotation.z=rot;o.castShadow=true;o.receiveShadow=true;fox.add(o);return o}
 function tapered(a,b,r0,r1,m=red){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=new T.Mesh(new T.CylinderGeometry(r1,r0,v.length(),18),m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());o.castShadow=true;o.receiveShadow=true;fox.add(o);return o;}
 // Weight rests on the haunches; chest is upright and light-coloured.
 oval(.40,.62,0,[.75,.62,.44],red,.12);oval(.02,1.02,0,[.48,.77,.38],red,.22);
 oval(-.24,1.18,0,[.32,.58,.34],ginger,.29);oval(-.42,1.14,0,[.15,.48,.27],cream,.23);
 for(const z of [-.32,.32]){oval(.48,.43,z,[.46,.44,.20],ginger,-.32);oval(.15,.12,z,[.34,.11,.16],soot);}
 // Neck, cheek patches, tapered muzzle, alert upright ears.
 oval(-.27,1.50,0,[.29,.39,.30],red,.27);
 oval(-.62,1.85,0,[.39,.30,.29],ginger,.08);
 for(const z of [-.20,.20])oval(-.70,1.76,z,[.28,.145,.13],cream,.15);
 oval(-.99,1.75,0,[.35,.125,.17],ginger,.08);
 oval(-1.04,1.67,0,[.28,.076,.13],pale,.03);oval(-1.29,1.76,0,[.092,.076,.10],black);
 for(const sign of [-1,1]){const z=sign*.18;
  const ear=tapered([-.52,2.00,z],[-.48,2.50,z*1.42],.163,.014,red);ear.scale.z=.80;
  const face=tapered([-.578,2.025,z],[-.516,2.45,z*1.40],.101,.009,inner);face.scale.z=.67;
  oval(-.79,1.91,z*1.34,[.053,.025,.021],black,.18);
 }
 // One foreleg bears weight; the visible opposite forepaw is raised.
 tapered([-.28,1.10,-.21],[-.43,.48,-.21],.12,.083,ginger);
 tapered([-.43,.48,-.21],[-.47,.12,-.21],.083,.057,soot);oval(-.55,.09,-.21,[.18,.071,.095],soot);
 tapered([-.30,1.09,.24],[-.54,.78,.24],.13,.087,ginger);
 tapered([-.54,.78,.24],[-.88,.83,.23],.087,.060,soot);oval(-1.00,.83,.23,[.16,.075,.093],soot,.12);
 // Thick bushy tail following the base, darker on its upper surface.
 oval(1.03,.38,.02,[.55,.27,.27],sable,-.11);
 oval(1.55,.28,.10,[.65,.25,.31],sable,-.06);
 oval(2.10,.25,.07,[.52,.22,.26],sable,.06);
 oval(2.40,.24,-.02,[.30,.16,.18],cream,.14);
 // Irregular weathered natural log and pale mineral fragments.
 const bark=mat(0x75604c,.98),barkDark=mat(0x53483e,.99),endWood=mat(0x9f8872,.97);
 const logGeo=new T.CylinderGeometry(.46,.51,4.55,22,11);logGeo.rotateZ(Math.PI/2);
 const lp=logGeo.attributes.position;for(let k=0;k<lp.count;k++){const x=lp.getX(k),y=lp.getY(k),z=lp.getZ(k),f=1+.095*Math.sin(x*8+y*12)+.075*Math.cos(x*13+z*10);lp.setXYZ(k,x+.065*Math.sin(y*14+z*12),y*f*.64,z*f);}logGeo.computeVertexNormals();
 mesh(logGeo,bark,pedestalX-.25,deck+.29,pedestalZ,[1,1,1]);
 for(let k=0;k<13;k++){const angle=k*Math.PI*2/13;const yy=Math.sin(angle)*.24,zz=Math.cos(angle)*.44;if(yy<-.14)continue;
  const pts=Array.from({length:12},(_,i)=>{const x=-2.12+i*.38;return [pedestalX+x-.25,deck+.29+yy+.022*Math.sin(i*1.3+k),pedestalZ+zz+.045*Math.cos(i*1.5+k)];});
  for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],.013,barkDark);
 }
 const endGeo=new T.CylinderGeometry(.40,.40,.028,22);const end=mesh(endGeo,endWood,pedestalX+1.98,deck+.29,pedestalZ,[1,1,.66]);end.rotation.z=Math.PI/2;
 const mineral=mat(0xbfbab0,.96),pebbleGeo=new T.IcosahedronGeometry(1,1),pebbles=new T.InstancedMesh(pebbleGeo,mineral,54),stone=new T.Object3D();
 for(let k=0;k<54;k++){const a=k*Math.PI*2/54,r=.83+.13*Math.sin(k*4.2);stone.position.set(pedestalX+2.30*Math.cos(a),deck+.07,pedestalZ+r*Math.sin(a));stone.scale.set(.10+.03*Math.sin(k*3),.08,.12);stone.rotation.set(0,k*1.4,0);stone.updateMatrix();pebbles.setMatrixAt(k,stone.matrix);}
 pebbles.computeBoundingSphere();pebbles.castShadow=true;pebbles.receiveShadow=true;group.add(pebbles);
 // Dark copper-toned metal ornamental elliptical enclosure with curved loops.
 const scroll=mat(0x584237,.76,.48),segments=36,rx=2.67,rz=1.25;
 function rim(a,y){return [pedestalX+rx*Math.cos(a),deck+y,pedestalZ+rz*Math.sin(a)];}
 for(let k=0;k<segments;k++){const a=k*2*Math.PI/segments,b=(k+1)*2*Math.PI/segments;
  for(const y of [.08,.65])beam(rim(a,y),rim(b,y),.025,scroll);
  beam(rim(a,.07),rim(a,.73),k%3===0?.038:.019,scroll);
  const mid=(a+b)/2,span=(b-a)*.42;
  for(let t=0;t<10;t++){const v=t*Math.PI*2/10,w=(t+1)*Math.PI*2/10;beam(rim(mid+span*Math.cos(v),.39+.20*Math.sin(v)),rim(mid+span*Math.cos(w),.39+.20*Math.sin(w)),.011,scroll);}
 }
 // The unified gallery corner truss is now built in stadium.js.
 return {mural:true,plaque:true,fox:true,foxReference:foxMonumentSpec,copperRock:true,plaza:true};
}

