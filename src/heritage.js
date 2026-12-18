import {foxGeometry,oreGeometry,oreSite} from './monument.js';
// Sculptural reconstruction of the Pacifico–Sur entrance, based on supplied reference views.
// Positions are approximate model coordinates, not surveyed. The portrait is derived from the
// existing AI illustration, not a photograph of the original mural.
export const foxMonumentSpec=Object.freeze({length:4,height:2.5,pose:'walking-raised-forepaw',base:'natural-trunk',fence:'rectangular-scrollwork'});
export function addHeritage(T,scene,renderer,{put,beam,concrete,steel,rust,roof,mat,rng}){
 const plaster=mat(0xe4e0d5,.94),paving=mat(0xb4afa4,.94),edge=mat(0x9c9384,.93),stoneMat=mat(0xffffff,.93,.16);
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
 const rockGeo=oreGeometry(T);
 const grain=document.createElement('canvas');grain.width=grain.height=256;
 const gc=grain.getContext('2d'),map=gc.createImageData(256,256);
 for(let i=0;i<65536;i++){
  const x=i%256,y=i>>8,v=75+95*rng(i+131)+36*Math.sin(.16*x+.28*y+Math.sin(x*.09)*3);
  map.data.set([v,v,v,255],4*i);
 }
 gc.putImageData(map,0,0);
 const grit=new T.CanvasTexture(grain);grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.repeat.set(5,3);
 Object.assign(stoneMat,{vertexColors:true,bumpMap:grit,bumpScale:.035,metalness:.045});
 const {x:oreX,z:oreZ,yaw,width,depth,bed}=oreSite;
 const rock=mesh(rockGeo,stoneMat,oreX,deck+bed+.56,oreZ);
 rock.rotation.y=yaw;
 // A thin turf inset, with a baked contact shadow and short grass fibres.
 const lawn=document.createElement('canvas');lawn.width=512;lawn.height=340;
 const brush=lawn.getContext('2d');
 brush.fillStyle='#314523';brush.fillRect(0,0,512,340);
 const shades=['#425627','#577039','#6d7835','#263d21','#304c22'];
 for(let i=0;i<49000;i++){
  const x=512*rng(4*i),y=340*rng(4*i+1);
  brush.fillStyle=shades[i%5];brush.fillRect(x,y,1+1.2*rng(4*i+2),2+3*rng(4*i+3));
 }
 brush.save();brush.scale(1.38,1);
 const shadow=brush.createRadialGradient(185,170,71,185,170,135);
 shadow.addColorStop(0,'rgba(8,12,8,.85)');shadow.addColorStop(1,'rgba(8,12,8,0)');
 brush.fillStyle=shadow;brush.fillRect(0,0,380,340);brush.restore();
 const turf=new T.CanvasTexture(lawn);turf.colorSpace=T.SRGBColorSpace;
 const patch=new T.MeshStandardMaterial({map:turf,bumpMap:turf,bumpScale:.012,roughness:1});
 patch.userData.walkable=true;paving.userData.walkable=true;
 put(patch,oreX,deck+bed/2,oreZ,width,bed,depth,yaw,false);
 // Municipal 2024 photographic reference and artist's stated dimensions:
 // a polychrome standing fox with one raised forepaw, on a natural pimiento trunk.
 // Original procedural sculpture; the orientation and enclosure footprint are estimated.
 const pedestalX=-73.1,pedestalZ=-45.2;
 const fox=new T.Group();fox.name='Monumento al zorro · escultura policromada';fox.position.set(pedestalX,deck+.57,pedestalZ);fox.rotation.y=Math.PI;group.add(fox);
 const furCanvas=document.createElement('canvas');furCanvas.width=furCanvas.height=128;const fc=furCanvas.getContext('2d'),fi=fc.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){const n=(y*128+x)*4,v=125+24*Math.sin(x*2.5+Math.sin(y*.18)*1.8)+13*Math.sin(x*1.3+y*1.4)+15*Math.sin(y*3.5+x*7.1);fi.data[n]=fi.data[n+1]=fi.data[n+2]=v;fi.data[n+3]=255;}fc.putImageData(fi,0,0);
 const fur=new T.CanvasTexture(furCanvas);fur.wrapS=fur.wrapT=T.RepeatWrapping;fur.repeat.set(2,3);
 const coat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,bumpMap:fur,bumpScale:.023,roughness:.70});
 const casting=new T.Mesh(foxGeometry(T),coat);casting.castShadow=casting.receiveShadow=true;fox.add(casting);
 const sphere=new T.SphereGeometry(1,16,10),black=mat(0x1c1715,.39),iris=mat(0x644029,.37),glint=mat(0xe9dfc6,.26);
 function detail(x,y,z,s,m,rot=0){
  const o=new T.Mesh(sphere,m);o.position.set(x,y,z);o.scale.set(...s);o.rotation.z=rot;fox.add(o);return o;
 }
 detail(-1.651,1.799,0,[.043,.039,.057],black);
 for(const sign of [-1,1]){
  const eye=(x,y,z,scale,m)=>{const o=detail(x,y,z*sign,scale,m);o.rotation.y=-sign*.68;};
  eye(-1.349,2.006,.136,[.023,.036,.058],black);
  eye(-1.365,2.006,.149,[.011,.027,.029],iris);
  eye(-1.374,2.006,.154,[.007,.021,.016],black);
  eye(-1.379,2.018,.152,[.004,.005,.005],glint);
  const lip=new T.CatmullRomCurve3([[-1.65,1.765,.044],[-1.57,1.754,.072],[-1.445,1.792,.087],[-1.355,1.82,.125]].map(([x,y,z])=>new T.Vector3(x,y,sign*z)));
  fox.add(new T.Mesh(new T.TubeGeometry(lip,12,.005,5,false),black));
 }
 // Bark ridges run along the pimiento log. Flatten the crown under the feet.
 const bark=mat(0xffffff,.96),wood=mat(0x52362a,.98);
 const logGeo=new T.CylinderGeometry(.48,.445,3.86,80,45);logGeo.rotateZ(Math.PI/2);
 const lp=logGeo.attributes.position,tones=[];
 for(let i=0;i<lp.count;i++){
  const x=lp.getX(i),y=lp.getY(i),z=lp.getZ(i),a=Math.atan2(y,z);
  const fold=Math.sin(a*21+1.6*Math.sin(3*x+a))+Math.cos(33*a+3*x)*.52;
  const scale=1+.084*fold+.068*Math.sin(x*5+a*3)+.047*Math.sin(x*19+z*39);
  const end=Math.abs(x)>1.92;
  lp.setXYZ(i,x+(end?.045*Math.sin(18*z+4*y):0),Math.min(.30,y*scale*.81),z*scale);
  const col=new T.Color(end?0x5b4030:0x40312c).multiplyScalar(1+.31*fold+.22*Math.cos(x*17+z*29));
  tones.push(col.r,col.g,col.b);
 }
 logGeo.setAttribute('color',new T.Float32BufferAttribute(tones,3));logGeo.computeVertexNormals();
 bark.vertexColors=true;bark.bumpMap=grit;bark.bumpScale=.064;
 mesh(logGeo,bark,pedestalX-.14,deck+.29,pedestalZ);
 const knots=new T.SphereGeometry(1,12,7);
 for(const [x,z] of [[-1.52,.29],[.14,-.32],[1.23,.33]])mesh(knots,wood,pedestalX+x,deck+.30,pedestalZ+z,[.18,.162,.19]);
 const stones=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat(0xffffff,.95),44),o=new T.Object3D();
 for(let k=0;k<stones.count;k++){
  const a=k*2*Math.PI/stones.count;
  const edge=v=>Math.sign(v)*Math.pow(Math.abs(v),.48);
  o.position.set(pedestalX-.14+2.02*edge(Math.cos(a)),deck+.10,pedestalZ+(.56+.13*rng(97+k))*edge(Math.sin(a)));
  o.scale.set(.14+.16*rng(k+7),.09+.09*rng(k+33),.12+.11*rng(k+53));
  o.rotation.set(.32*Math.cos(k),k*1.4,.34*Math.sin(k));o.updateMatrix();stones.setMatrixAt(k,o.matrix);
  stones.setColorAt(k,new T.Color(0x978470).lerp(new T.Color(0xe0ceb0),rng(301+k)));
 }
 stones.computeBoundingSphere();stones.castShadow=stones.receiveShadow=true;group.add(stones);
 // Rectangular iron enclosure. Open end panels with paired scrolls, denser sides.
 const iron=mat(0x332c2c,.65,.56),cx=pedestalX-.31;
 for(const end of [false,true])for(const sign of [-1,1]){
  const half=end?1.16:2.45,count=end?2:6,span=2*half/count;
  const pt=(u,y)=>end?[cx+sign*2.45,deck+y,pedestalZ+u]:[cx+u,deck+y,pedestalZ+sign*1.16];
  for(const y of [.1,.96])beam(pt(-half,y),pt(half,y),.046,iron);
  if(!end){
   beam(pt(half,.01),pt(half,.98),.045,iron);
   put(iron,...pt(half,.018),.135,.036,.135);
  }
  for(let i=0;i<count;i++){
   const x=-half+i*span;
   if(!end||i>0){
    beam(pt(x,.01),pt(x,.98),.045,iron);
    put(iron,...pt(x,.018),.135,.036,.135);
   }
   if(!end)for(const f of [.20,.80])beam(pt(x+span*f,.11),pt(x+span*f,.95),.021,iron);
   for(const dir of [-1,1]){
    const mid=x+span/2,stem=mid-dir*span*.14;
    beam(pt(mid,.53),pt(stem,.53),.016,iron);
    for(const dy of [-1,1]){
     let prev=pt(stem,.53);
     for(let j=1;j<=12;j++){
      const t=j/12,a=t*1.64*Math.PI,r=1-.60*t;
      const next=pt(stem+dir*span*.115*r*Math.sin(a),.53+dy*(end?.102:.155)*(1-r*Math.cos(a)));
      beam(prev,next,.013,iron);prev=next;
     }
    }
   }
  }
 }
 // The unified gallery corner truss is now built in stadium.js.
 return {deck,mural:true,plaque:true,fox:true,foxReference:foxMonumentSpec,copperRock:true,plaza:true};
}

