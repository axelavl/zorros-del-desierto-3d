// Isolated reference reconstructions. These are NOT located on the stadium plan.
// Dimensions/layout are estimates except for the published press area (90 m²).
export const roomReferences={
 local:{name:'Camarín local',date:'Mayo de 2025',width:8.8,depth:8.2,height:2.85,source:'https://commons.wikimedia.org/wiki/File:EstadioZorrosdelDesiertoDressRoom.jpg',description:'Casilleros grises abiertos, bancas de madera, barras metálicas, franjas naranjas, tubos fluorescentes y canalizaciones vistas. Dimensiones, cantidad de módulos y posición de la puerta estimadas.',camera:[0,1.65,3.45],target:[0,1.48,-3.15]},
 prensa:{name:'Sala de prensa · Mario Lira Solas',date:'Referencia histórica',width:10,depth:9,height:3,source:'https://commons.wikimedia.org/wiki/File:EstadioZorrosdelDesiertoSaladePrensa.jpg',description:'Sala de conferencias de 90 m² según el club: mesa frontal naranja, sillas blancas, alfombra naranja y panel de prensa. Proporciones, mobiliario y gráfica del panel aproximados.',camera:[0,1.72,3.75],target:[0,1.42,-3.05]}
};
// Geometry as metre-space descriptors. Batches are grouped by material and
// type, preserving simple static scenes with no stadium/crowd overhead.
export function roomGeometry(id){
 const r=roomReferences[id];if(!r)throw Error('unknown reference room');
 const {width:w,depth:d,height:h}=r,x=w/2,z=d/2,boxes=[],rods=[],labels=[],shadows=[];
 const box=(m,x,y,z,w,h,d,rotation=0,round=false)=>boxes.push({m,x,y,z,w,h,d,rotation,round});
 const rod=(m,a,b,r)=>rods.push({m,a,b,r});
 const text=(kind,x,y,z,w,h,rotation=0)=>labels.push({kind,x,y,z,w,h,rotation});
 const shadow=(x,z,w,d)=>shadows.push({x,z,w,d});
 // Walls and ceiling, with the photographed far doorway in the local scene.
 box(id==='local'?'tiles':'carpet',0,-.06,0,w+.18,.12,d+.18);
 box('wall',-x-.065,h/2,0,.13,h,d+.26);box('wall',x+.065,h/2,0,.13,h,d+.26);
 box('wall',0,h/2,z+.065,w+.26,h,.13);box('ceiling',0,h+.075,0,w+.26,.15,d+.26);
 if(id==='local'){
  const doorX=1.48,dw=1.04,dh=2.09;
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
  box('gray',-2.35,1.45,-z+.04,1.80,.90,.055);
  for(const x0 of [-2.1,2.1])for(const z0 of [-2.55,0,2.55]){
   box('fixture',x0,h-.050,z0,.17,.10,1.32);
   box('luminous',x0,h-.115,z0,.12,.025,1.18);
  }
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
