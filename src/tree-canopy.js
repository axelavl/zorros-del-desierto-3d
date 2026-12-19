// Illustrative mature desert tree silhouettes. Locations/heights are the
// existing model coordinates, not species identifications or a tree survey.
export function shadeTree([x,z,h],i,rng){
 const random=k=>rng(i*257+k+72000),branches=[],cards=[];
 const base=[x,-.12,z],fork=[x+(random(0)-.5)*h*.12,h*(.28+.14*random(5)),z+(random(1)-.5)*h*.10];
 branches.push({a:base,b:fork,r:h*(.023+.007*random(2))});
 const spread=.26+.14*random(3),arms=5+(i%3),rotation=random(4)*Math.PI*2;
 for(let j=0;j<arms;j++){
  const angle=rotation+j*2.399,reach=h*spread*(.75+.34*random(8+j));
  const elbow=[fork[0]+Math.cos(angle)*reach*.64,h*(.53+.16*random(j+19)),fork[2]+Math.sin(angle)*reach*.64];
  branches.push({a:fork,b:elbow,r:h*(.008+.005*random(j+29))});
  for(let k=0;k<3;k++){
   const a=angle+(k-1)*.75,rr=reach*(.38+.28*random(j*13+k+55));
   const tip=[elbow[0]+Math.cos(a)*rr,Math.min(h*.91,elbow[1]+h*(.10+.13*random(j*15+k+93))),elbow[2]+Math.sin(a)*rr];
   branches.push({a:elbow,b:tip,r:h*(.003+.002*random(j*19+k+125))});
   // A loose crown over each twig and smaller subcluster below. Keep a
   // branch silhouette and irregular negative space between clusters.
   for(let q=0;q<2;q++){
    const yaw=a+q*1.2,offset=h*(.026+.017*random(j*11+k+q+155)),
      w=h*(.191+.082*random(j*19+k*3+q+190)),dy=q?-.115*h:.049*h;
    cards.push({x:tip[0]+Math.cos(yaw)*offset,y:Math.min(h-w*.34,tip[1]+dy),z:tip[2]+Math.sin(yaw)*offset,
      w,h:w*(.92+.27*random(j*13+k+q+221)),angle:yaw,tone:random(j*17+k+q+247)});
   }
  }
 }
 return {branches,cards};
}
export function canopyFaces(cards){
 return cards.flatMap((c,i)=>[
  {...c,yaw:c.angle,pitch:.25*Math.sin(i),roll:.27*Math.cos(i)},
  {...c,yaw:c.angle+Math.PI/2,pitch:.29*Math.cos(i),roll:-.23*Math.sin(i)},
  {...c,yaw:c.angle+.63,pitch:1.03,roll:.20*Math.cos(i),h:c.h*.78}
 ]);
}
export function createCanopyTexture(T,rng){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
 // Irregular, overlapping clusters of narrow leaves. Transparent gaps
 // remain throughout, with denser interior and a feathered silhouette.
 let n=0;
 const colors=['#364a32','#4a5b39','#627149','#798258','#92966a','#516347'];
 for(let j=0;j<31;j++){
  const a=j*2.399,r=(.12+.74*Math.sqrt(rng(j+80100)))*104,cx=128+Math.cos(a)*r,cy=128+Math.sin(a)*r*.95;
  for(let k=0;k<72;k++){
   const th=rng(n+81000)*Math.PI*2,rad=Math.sqrt(rng(n+83000))*(18+12*rng(j+85000));
   const x=cx+Math.cos(th)*rad,y=cy+Math.sin(th)*rad;
   const dist=Math.hypot((x-128)/122,(y-128)/119);
   if(dist<1.01&&(dist<.82||rng(n+86000)>.27)){
    const l=3.5+8.7*rng(n+87000);
    ctx.save();ctx.translate(x,y);ctx.rotate(th+.5);ctx.fillStyle=colors[Math.min(5,Math.floor((1-y/256)*3+3*rng(n+89700)))];ctx.beginPath();ctx.ellipse(0,0,l,l*.24,0,0,Math.PI*2);ctx.fill();ctx.restore();
   }
   n++;
  }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
}
export function createBarkTexture(T,rng){
 const c=document.createElement('canvas');c.width=128;c.height=256;const ctx=c.getContext('2d');
 ctx.fillStyle='#756453';ctx.fillRect(0,0,128,256);
 for(let i=0;i<430;i++){
  const x=rng(i+91000)*128,y=rng(i+92000)*256,l=13+rng(i+93000)*72;
  ctx.strokeStyle=['#554536','#94816c','#4f4437','#83715a','#a3937a'][i%5];ctx.lineWidth=.7+rng(i+94000)*2.5;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(rng(i+95000)-.5)*5,y+l);ctx.stroke();
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;return map;
}
