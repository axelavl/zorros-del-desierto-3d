// Sculptural reconstruction of the Pacifico–Sur entrance, based on supplied reference views.
// Positions are approximate model coordinates, not surveyed. The portrait is derived from the
// existing AI illustration, not a photograph of the original mural.
export function addHeritage(T,scene,renderer,{put,beam,concrete,steel,rust,roof,mat,rng}){
 const plaster=mat(0xe4e0d5,.94),paving=mat(0xb4afa4,.94),edge=mat(0x9c9384,.93),stoneMat=mat(0xffffff,.93,.16),bronze=mat(0x89634e,.66,.55),patina=mat(0xa58c73,.75,.36),dark=mat(0x4a463e,.9);
 const group=new T.Group();group.name='Acceso Pacífico · patrimonio';scene.add(group);
 function mesh(g,m,x,y,z,s=[1,1,1]){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(...s);o.castShadow=true;o.receiveShadow=true;group.add(o);return o;}
 // Raised plaza in the corner below the gallery, with three broad steps and a central ramp.
 const deck=.72,base=.40;
 put(paving,-68.7,.56,-45.4,19,.32,11.7,0,false);
 for(let i=0;i<3;i++){let z=-51.45-i*.49,h=.32-i*.105;for(const [x,w] of [[-74.3,7.8],[-63.0,7.8]]){put(concrete,x,base+h/2,z,w,h,.50);put(edge,x,base+h+.006,z-.22,w,.018,.05,0,false);}}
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
 for(let r=0;r<20;r++){const x=-(58+r*.86),y=1+r*.49;beam([x,y+.93,-38.55],[x-.86,y+1.42,-38.55],.045,steel);if(r%2===0)beam([x,y+.04,-38.55],[x,y+.95,-38.55],.045,steel);}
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
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=.92+.13*Math.sin(x*8+z*6)*Math.cos(y*9)+.07*Math.sin(z*17+x*12);p.setXYZ(i,x*n,Math.max(-.67,y*n),z*n);const vein=Math.sin(x*23+y*13+Math.sin(z*15)*2),oxide=Math.sin(z*10+y*9);co.set(vein>.83?0xc98752:oxide>.55?0x5d8477:0x785446).lerp(new T.Color(0xbba08b),.17+.13*Math.sin(x*37+y*24));colors.push(co.r,co.g,co.b);}
 rockGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));rockGeo.computeVertexNormals();stoneMat.vertexColors=true;
 mesh(rockGeo,stoneMat,-64.5,deck+.62,-44.9,[1.55,1.04,1.05]);
 put(dark,-64.5,deck+.018,-44.9,3.35,.036,2.65,0,false);
 // Bronze fox statue. Curved tapered limbs and tail, separate ears and snout; all geometry is original.
 const pedestalX=-73.1,pedestalZ=-45.2,plinth=deck+.42;
 put(edge,pedestalX,deck+.18,pedestalZ,3.35,.36,1.65);
 const fox=new T.Group();fox.position.set(pedestalX,plinth,pedestalZ);fox.rotation.y=Math.PI;group.add(fox);
 const sphere=new T.SphereGeometry(1,24,16);
 function oval(x,y,z,s,m=bronze,rot=0){const o=new T.Mesh(sphere,m);o.position.set(x,y,z);o.scale.set(...s);o.rotation.z=rot;o.castShadow=true;o.receiveShadow=true;fox.add(o);return o}
 function tapered(a,b,r0,r1,m=bronze){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=new T.Mesh(new T.CylinderGeometry(r1,r0,v.length(),14),m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());o.castShadow=true;fox.add(o);}
 oval(.06,.77,0,[.72,.265,.235],bronze,-.12);oval(-.55,.83,0,[.29,.27,.24]);oval(.60,.74,0,[.28,.26,.21]);
 oval(-.73,1.03,0,[.22,.36,.18],bronze,-.35);oval(-.91,1.27,0,[.25,.19,.18],patina,.13);oval(-1.11,1.22,0,[.23,.10,.12],patina,.10);oval(-1.30,1.21,0,[.060,.062,.073],dark);
 for(const z of [-.12,.12]){tapered([-.91,1.35,z],[-.96,1.65,z*1.18],.10,.012,bronze);oval(-1.00,1.31,z*1.35,[.029,.025,.015],dark);}
 for(const sign of [-1,1]){const z=sign*.155;for(const [a,b,c] of [[[-.48,.74,z],[-.57,.37,z],[-.68,.04,z]],[[.48,.73,z],[.67,.40,z],[.48,.04,z]]]){tapered(a,b,.103,.061);tapered(b,c,.059,.032);oval(c[0]-.035,.055,z,[.115,.045,.058]);}}
 const tail=[[[.69,.81,0],[.99,.72,.015],.13,.20],[[.99,.72,.015],[1.31,.56,.025],.20,.18],[[1.31,.56,.025],[1.62,.46,.03],.18,.105],[[1.62,.46,.03],[1.82,.45,.04],.105,.018]];for(const [a,b,r0,r1] of tail)tapered(a,b,r0,r1);
 // Low protective rail around the sculpture, not a solid obstruction.
 for(const z of [pedestalZ-1.08,pedestalZ+1.08]){for(const y of [deck+.08,deck+.64])beam([pedestalX-2.1,y,z],[pedestalX+2.1,y,z],.045,rust);for(let x=pedestalX-2.1;x<=pedestalX+2.11;x+=.26)beam([x,deck+.08,z],[x,deck+.64,z],.026,rust);}
 for(const x of [pedestalX-2.1,pedestalX+2.1]){for(const y of [deck+.08,deck+.64])beam([x,y,pedestalZ-1.08],[x,y,pedestalZ+1.08],.045,rust);for(let z=pedestalZ-1.08;z<=pedestalZ+1.09;z+=.27)beam([x,deck+.08,z],[x,deck+.64,z],.026,rust);}
 // Perforated metal screen on the roof continuation above the plaza.
 const screenMat=roof.clone();screenMat.alphaMap=roof.alphaMap.clone();screenMat.alphaMap.repeat.set(7,2);screenMat.alphaMap.needsUpdate=true;
 for(let z=-62;z<-46;z+=2.65){const width=Math.min(2.65,-46-z);const m=mesh(new T.PlaneGeometry(width,4.4),screenMat,-74,13.80,z+width/2);m.rotation.y=Math.PI/2;m.castShadow=false;beam([-74,11.58,z],[-74,16,z+width],.095,rust);}
 for(const z of [-62,-46])beam([-74,11.55,z],[-74,16,z],.18,rust);
 return {mural:true,plaque:true,fox:true,copperRock:true,plaza:true};
}
