// Isolated reference reconstructions. These are NOT located on the stadium plan.
// Dimensions/layout are estimates except for the published press area (90 m²).
export const roomReferences={
 local:{name:'Camarín local',date:'Mayo de 2025',width:8.8,depth:8.2,height:2.85,source:'https://commons.wikimedia.org/wiki/File:EstadioZorrosdelDesiertoDressRoom.jpg',description:'Casilleros grises abiertos, bancas de madera, barras metálicas, franjas naranjas, tubos fluorescentes y canalizaciones vistas. Dimensiones, cantidad de módulos y posición de la puerta estimadas.',camera:[0,1.65,3.45],target:[0,1.48,-3.15]},
 visita:{name:'Camarín visitante',date:'Detalle mural documentado',width:8.8,depth:8.2,height:2.85,source:'https://commons.wikimedia.org/wiki/File:EstadioZorrosdelDesiertoRivalDressRoomMottos.jpg',description:'La fotografía muestra inscripciones históricas de Cobreloa en el camarín rival. Se interpreta el mural con texto abreviado, casilleros y bancas basados en la referencia del camarín local. Distribución, colores y dimensiones aproximados.',camera:[0,1.65,3.45],target:[0,1.55,-3.15],confidence:'MURAL DOCUMENTADO · RECINTO ESTIMADO'},
 banos:{name:'Baños públicos',date:'Referencia de infraestructura',width:7.2,depth:6.8,height:2.85,source:'https://cobreloa.cl/club/instalaciones/zorros-del-desierto/',sourceLabel:'Consultar documentación del recinto',description:'El club documenta 753 m² de baños públicos en todo el estadio, pero no su distribución interna. Este ejemplo muestra cerámicas, lavamanos, espejos, sanitarios y divisiones; no reproduce un baño medido ni certifica accesibilidad.',camera:[-.65,1.67,2.78],target:[.30,1.30,-1.5],confidence:'MUESTRA ILUSTRATIVA · SIN RELEVAMIENTO'},
 pasillo:{name:'Pasillo de casetas · Alfredo Lewellin Bustos',date:'Detalle de placa documentado',width:3.2,depth:7.8,height:2.75,source:'https://commons.wikimedia.org/wiki/File:EstadioZorrosdelDesiertoCasetasdetrasmisionAlfredoLewellinbustos.jpg',description:'Placa de madera dedicada a Alfredo Lewellin Bustos, muro claro, canalización naranja y extintor según la referencia. El corredor completo, su ancho y la disposición de las puertas son estimaciones; no es un plano de circulación.',camera:[-.85,1.63,2.25],target:[1.58,1.54,-.48],confidence:'PLACA DOCUMENTADA · PASILLO ESTIMADO'},
 prensa:{name:'Sala de prensa · Mario Lira Solas',date:'Referencia histórica',width:10,depth:9,height:3,source:'https://commons.wikimedia.org/wiki/File:EstadioZorrosdelDesiertoSaladePrensa.jpg',description:'Sala de conferencias de 90 m² según el club: mesa frontal naranja, sillas blancas, alfombra naranja y panel de prensa. Proporciones, mobiliario y gráfica del panel aproximados.',camera:[0,1.72,3.75],target:[0,1.42,-3.05]}
};
// Geometry as metre-space descriptors. Batches are grouped by material and
// type, preserving simple static scenes with no stadium/crowd overhead.
export function roomGeometry(id){
 const r=roomReferences[id];if(!r)throw Error('unknown reference room');
 const {width:w,depth:d,height:h}=r,x=w/2,z=d/2,boxes=[],rods=[],labels=[],shadows=[];
 const box=(m,x,y,z,w,h,d,rotation=0,round=false)=>boxes.push({m,x,y,z,w,h,d,rotation,round});
 const shape=(kind,m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d,rotation:0,shape:kind});
 const tileGrid=(step=.45)=>{for(let v=-z+step;v<z;v+=step)box('grout',0,.009,v,w-.025,.003,.010);for(let u=-x+step;u<x;u+=step)box('grout',u,.009,0,.010,.003,d-.025);};
 const fluorescent=(x0,z0)=>{box('fixture',x0,h-.05,z0,.17,.10,1.32);box('luminous',x0,h-.115,z0,.12,.025,1.18);};
 const rod=(m,a,b,r)=>rods.push({m,a,b,r});
 const text=(kind,x,y,z,w,h,rotation=0)=>labels.push({kind,x,y,z,w,h,rotation});
 const shadow=(x,z,w,d)=>shadows.push({x,z,w,d});
 // Walls and ceiling, with the photographed far doorway in the local scene.
 box(id==='prensa'?'carpet':'tiles',0,-.06,0,w+.18,.12,d+.18);
 box('wall',-x-.065,h/2,0,.13,h,d+.26);box('wall',x+.065,h/2,0,.13,h,d+.26);
 box('wall',0,h/2,z+.065,w+.26,h,.13);box('ceiling',0,h+.075,0,w+.26,.15,d+.26);
 if(id==='local'||id==='visita'){
  const visitor=id==='visita',doorX=visitor?3.45:1.48,dw=1.04,dh=2.09;
  for(const [a,b] of [[-x,doorX-dw/2],[doorX+dw/2,x]])box('wall',(a+b)/2,h/2,-z-.065,b-a,h,.13);
  box('wall',doorX,(dh+h)/2,-z-.065,dw,h-dh,.13);
  // The photo permits seeing another doorway but not the adjacent room's plan:
  // a shallow recess terminates the view rather than inventing a corridor.
  box('recess',doorX,dh/2,-z-.54,dw+.12,dh,.10);
  for(const s of [-1,1])box('wall',doorX+s*(dw/2+.025),dh/2,-z-.25,.06,dh,.55);
  box('metal',doorX,dh+.025,-z+.018,dw+.10,.075,.10);
  for(const s of [-1,1])box('metal',doorX+s*(dw/2+.015),dh/2,-z+.018,.06,dh,.10);
  // Orange floor strips parallel to the open grey locker rows and pale
  // ceramic grid through the central circulation.
  for(const s of [-1,1])box('orangeTile',s*(x-.64),.004,0,1.07,.008,d-.06);
  for(let v=-z+.45;v<z;v+=.45)box('grout',0,.010,v,w-.025,.003,.010);
  for(let u=-x+.45;u<x;u+=.45)box('grout',u,.010,0,.010,.003,d-.025);
  for(const s of [-1,1]){
   box('orange',s*(x-.024),.22,0,.045,.44,d);
   box('orange',s*(x-.025),2.30,0,.045,.30,d-.10);
   // Seven open locker bays along each side; seats are continuous wooden benches.
   const n=7,step=.92,run=n*step,cx=s*(x-.31),base=-.2;
   box('gray',s*(x-.045),1.40,base,.08,1.82,run+.07);
   box('gray',cx,2.27,base,.58,.060,run+.08);
   box('gray',cx,1.96,base,.57,.043,run+.04);
   for(let j=0;j<=n;j++){const q=base-run/2+j*step;box('gray',cx,1.39,q,.60,1.78,.035);}
   for(let j=0;j<n;j++){const q=base-run/2+(j+.5)*step;
    rod('steel',[s*(x-.36),1.78,q-step/2+.045],[s*(x-.36),1.78,q+step/2-.045],.014);
    // A smaller coat hook or knob at the back, without inventing name plates.
    rod('steel',[s*(x-.095),1.59,q],[s*(x-.22),1.59,q],.015);
   }
   box('wood',s*(x-.44),.48,base,.86,.079,run+.08,0,true);
   for(let j=0;j<=n;j+=2){const q=base-run/2+j*step;for(const dx of [.15,.65])box('metal',s*(x-dx),.24,q,.050,.44,.055);}
   box('metal',s*(x-.46),.23,base,.07,.045,run);
   shadow(s*(x-.46),base,1.04,run+.18);
   // Exposed conduit and surface-mounted fluorescent fixtures.
   rod('conduit',[s*(x-.14),h-.13,-z+.10],[s*(x-.14),h-.13,z-.10],.016);
   for(let v=-z+.84;v<z;v+=1.65)box('conduit',s*(x-.14),h-.115,v,.045,.045,.08);
  }
  box('orange',-2.05,.23,-z+.018,4.55,.46,.035);
  // Low wall-mounted board, the end wall otherwise left undetailed.
  if(visitor){
   // The reference documents wall inscriptions but not the whole layout.
   // Reproduce their subject in original, deliberately abbreviated lettering.
   text('visitorMural',-.55,1.63,-z+.015,5.80,1.38);
  }else box('gray',-2.35,1.45,-z+.04,1.80,.90,.055);
  for(const x0 of [-2.1,2.1])for(const z0 of [-2.55,0,2.55]){
   box('fixture',x0,h-.050,z0,.17,.10,1.32);
   box('luminous',x0,h-.115,z0,.12,.025,1.18);
  }
 }else if(id==='banos'){
  box('wall',0,h/2,-z-.065,w+.26,h,.13);
  tileGrid(.45);
  // A tiled wet zone with wall joints and a restrained orange horizontal band.
  for(const s of [-1,1]){
   box('ceramic',s*(x-.017),.95,0,.034,1.9,d);
   box('orangeTile',s*(x-.038),1.39,0,.016,.22,d);
   for(let v=-z+.36;v<z;v+=.36)box('wallJoint',s*(x-.041),.94,v,.004,1.88,.009);
  }
  for(let yy=.32;yy<1.91;yy+=.32)for(const s of [-1,1])box('wallJoint',s*(x-.04),yy,0,.004,.009,d);
  box('ceramic',0,.95,-z+.016,w,1.9,.032);
  box('orangeTile',0,1.39,-z+.036,w,.22,.014);
  for(let u=-x+.36;u<x;u+=.36)box('wallJoint',u,.94,-z+.041,.009,1.88,.004);
  const edges=[-3.46,-2.06,-.66,.74,3.46],front=-z+2.0;
  // One partition per divider: no coplanar overlapping panels.
  for(const edge of edges)box('partition',edge,1.14,-z+1,.044,2.04,1.96);
  for(let i=0;i<edges.length-1;i++){
   const a=edges[i],b=edges[i+1],u=(a+b)/2,large=i===3;
   // Ordinary privacy partitions with a shallow bottom gap; the sample
   // includes a wider illustrative compartment, not an accessibility survey.
   const dw=large?1.10:.79,hinge=u-dw/2;
   for(const [l,rr] of [[a,hinge],[u+dw/2,b]])if(rr-l>.04)box('partition',(l+rr)/2,1.14,front,rr-l,2.04,.050);
   // One leaf is ajar so the visitor can see the schematic fixture.
   const angle=i===1?1.15:0,dc=dw/2;
   box('stallDoor',hinge+dc*Math.cos(angle),1.14,front-dc*Math.sin(angle),dw-.024,2.0,.045,angle);
   // Handle and lock follow the actual door leaf (including the ajar one).
   const lock=dw-.13,lockX=hinge+lock*Math.cos(angle)+.036*Math.sin(angle),lockZ=front-lock*Math.sin(angle)+.036*Math.cos(angle);
   box('steel',lockX,1.03,lockZ,.085,.04,.040,angle,true);
   for(const yy of [.52,1.75])box('metal',hinge+.025*Math.cos(angle),yy,front-.025*Math.sin(angle),.045,.10,.055,angle);
   box('black',lockX,1.12,lockZ,.026,.035,.018,angle);
   for(const xx of [a+.04,b-.04])box('metal',xx,.09,front,.055,.18,.055);
   const uz=-z+.65,ux=large?u-.55:u;
   box('ceramic',ux,.34,uz-.28,.36,.66,.19,0,true); // cistern/tank
   shape('oval','ceramic',ux,.22,uz+.17,.40,.42,.63);
   shape('ring','ceramic',ux,.42,uz+.19,.425,.10,.65);
   shape('oval','water',ux,.415,uz+.19,.245,.014,.40);
   box('steel',ux,.62,uz-.37,.08,.06,.014,0,true);
   if(large){rod('steel',[b-.25,.73,-z+.49],[b-.25,.73,-z+1.23],.023);rod('steel',[ux-.42,.73,-z+.42],[ux+.25,.73,-z+.42],.023);}
   shadow(ux,uz+.12,.65,.86);
  }
  // Ceramic washbasins and mirrors along the side; no fictional brand.
  const sinkX=x-.45;
  box('counter',sinkX,.86,.85,.78,.11,2.72,0,true);
  for(const v of [-.02,.86,1.74]){
   shape('oval','ceramic',sinkX-.05,.87,v,.56,.20,.64);
   shape('ring','ceramic',sinkX-.05,.98,v,.55,.07,.62);
   shape('oval','water',sinkX-.05,.961,v,.34,.015,.39);
   rod('steel',[x-.15,.94,v],[x-.15,1.13,v],.021);
   rod('steel',[x-.15,1.13,v],[x-.31,1.13,v],.021);
   rod('steel',[sinkX,.81,v],[sinkX,.48,v],.025);
   box('mirror',x-.052,1.62,v,.026,.76,.68);
   for(const yy of [1.23,2.01])box('metal',x-.082,yy,v,.026,.029,.71);
   for(const zz of [v-.35,v+.35])box('metal',x-.082,1.62,zz,.026,.76,.029);
   shadow(sinkX,v,.75,.80);
  }
  for(const zz of [.42,1.30])box('wall',x-.065,1.62,zz,.038,.78,.18);
  box('fixture',x-.10,1.24,2.64,.20,.31,.32,0,true);
  box('fixture',x-.14,1.15,-.66,.26,.29,.19,0,true);
  box('black',x-.285,1.04,-.66,.025,.025,.105);
  box('metal',x-.40,.31,2.66,.48,.57,.43,0,true);
  box('black',x-.40,.601,2.66,.32,.015,.30,0,true);
  box('skirt',-x+.016,.06,0,.032,.12,d);
  box('metal',-.10,.012,.45,.19,.012,.19);
  for(let k=0;k<7;k++)box('black',-.175+k*.025,.019,.45,.009,.005,.16);
  for(const x0 of [-1.85,1.85])for(const z0 of [-1.65,1.6])fluorescent(x0,z0);
  text('wc',-x+.045,1.95,2.45,.53,.35,Math.PI/2);
 }else if(id==='pasillo'){
  box('wall',0,h/2,-z-.065,w+.26,h,.13);tileGrid(.45);
  for(const s of [-1,1])box('skirt',s*(x-.02),.065,0,.04,.13,d);
  // Visible elements from the close-up: plaque, orange service conduit and
  // a red wall-mounted fire extinguisher. The surrounding passage is estimated.
  const face=x-.023,plaqueZ=-.52;
  box('wood',face,1.52,plaqueZ,.040,.65,.84,0,true);
  text('transmissionPlaque',face-.028,1.52,plaqueZ,.81,.62,-Math.PI/2);
  rod('orange',[face-.026,2.37,-z+.14],[face-.026,2.37,z-.14],.014);
  rod('orange',[face-.026,2.37,plaqueZ+.55],[face-.026,1.86,plaqueZ+.55],.014);
  for(let v=-z+.35;v<z-.20;v+=.56)box('conduit',face-.027,2.37,v,.048,.035,.030);
  const extZ=plaqueZ+.57;
  rod('extinguisher',[face-.13,1.10,extZ],[face-.13,1.61,extZ],.105);
  shape('oval','extinguisher',face-.13,1.62,extZ,.21,.12,.21);
  rod('black',[face-.13,1.67,extZ],[face-.13,1.78,extZ],.025);
  rod('black',[face-.13,1.76,extZ],[face-.13,1.73,extZ+.12],.019);
  rod('black',[face-.13,1.73,extZ+.12],[face-.18,1.18,extZ+.15],.013);
  box('ceramic',face-.24,1.39,extZ,.009,.16,.15);
  // Generic closed service doors in the model only: no real route indicated.
  for(const v of [-2.6,1.95]){
   box('gray',-x+.025,1.06,v,.05,2.12,.91);
   for(const q of [-.46,.46])box('metal',-x+.065,1.08,v+q,.06,2.15,.052);
   box('metal',-x+.065,2.17,v,.06,.055,.96);
   box('steel',-x+.08,1.05,v+.33,.067,.04,.15);
   box('metal',-x+.086,2.015,v,.075,.055,.28,0,true);
   rod('metal',[-x+.13,2.015,v+.10],[-x+.20,2.09,v+.27],.012);
   box('metal',-x+.071,.018,v,.14,.026,.87);
  }
  for(const z0 of [-2.65,0,2.65])fluorescent(0,z0);
  shadow(face-.15,extZ,.35,.40);
 }else{
  box('wall',0,h/2,-z-.065,w+.26,h,.13);
  // Orange textile flooring, neutral walls, lower charcoal skirting.
  for(const s of [-1,1])box('skirt',s*(x-.012),.065,0,.026,.13,d);
  for(const s of [-1,1])box('skirt',0,.065,s*(z-.012),w,.13,.026);
  const tz=-z+1.14;
  box('orange',0,.45,tz,5.20,.9,.74,0,true);box('orangeDark',0,.925,tz,5.35,.065,.86,0,true);
  text('pressTable',0,.49,tz+.379,4.82,.54);
  box('backdrop',0,1.60,-z+.075,5.25,1.86,.08);
  text('pressBackdrop',0,1.60,-z+.128,5.20,1.81);
  // Discrete microphones and goosenecks on the speaker table.
  for(const u of [-1.46,0,1.46]){box('black',u,.975,tz+.17,.18,.04,.15,0,true);rod('metal',[u,.99,tz+.17],[u,1.20,tz+.01],.012);rod('black',[u,1.20,tz+.01],[u,1.25,tz-.12],.028);}
  for(const u of [-1.65,0,1.65]){box('gray',u,.64,tz-.51,.40,.075,.40,0,true);box('gray',u,1.01,tz-.72,.41,.48,.08,0,true);}
  // Flexible white audience chairs, aisle in the centre and clear wall margin.
  for(let row=0;row<4;row++)for(const u of [-2.62,-1.88,-1.14,1.14,1.88,2.62]){
   const zz=-.91+row*.99;
   box('chair',u,.47,zz,.47,.065,.48,0,true);
   box('chair',u,.83,zz+.205,.45,.44,.065,0,true);
   for(const sx of [-1,1])for(const sz of [-1,1])rod('metal',[u+sx*.18,.04,zz+sz*.17],[u+sx*.17,.44,zz+sz*.15],.015);
   for(const sx of [-1,1])rod('metal',[u+sx*.18,.40,zz+.16],[u+sx*.18,.91,zz+.20],.015);
   shadow(u,zz,.55,.55);
  }
  text('pressPlaque',x-.020,1.57,2.40,.74,.44,-Math.PI/2);
  // Photograph indicates bright, neutral overhead lighting.
  for(const u of [-2.6,0,2.6])for(const q of [-2.5,0,2.5]){box('fixture',u,h-.035,q,.61,.07,.61);box('luminous',u,h-.08,q,.51,.02,.51);}
 }
 return {reference:r,boxes,rods,labels,shadows};
}
