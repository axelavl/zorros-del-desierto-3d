// Illustrative equipment inside the ten documented broadcast cabins.
// Keep the joined hospitality band untouched. Coordinates in stand-local metres.
export function broadcastEquipment(room,cy,cv){
 const boxes=[],beams=[];
 if(room.kind==='palco')return {boxes,beams};
 const {u,w,kind}=room;
 const box=(m,u,y,v,w,h,d)=>boxes.push({m,u,y,v,w,h,d});
 const rod=(m,a,b,r)=>beams.push({m,a,b,r});
 for(const off of [-w*.23,w*.23]){
  const x=u+off;
  box('screen',x,cy+.045,cv-.974,kind==='tv'?.56:.36,.275,.012);
  for(const dx of [-.19,.19])for(const dz of [-.18,.18])box('metal',x+dx,cy-.77,cv+.09+dz,.035,.40,.035);
  if(kind==='radio'){
   rod('metal',[x,cy-.125,cv-.62],[x,cy+.12,cv-.43],.014);
   rod('metal',[x,cy+.12,cv-.43],[x-.12,cy+.23,cv-.49],.014);
   box('dark',x-.15,cy+.23,cv-.49,.16,.065,.065);
  }
 }
 if(kind==='radio'){
  box('dark',u,cy-.075,cv-.77,.64,.12,.33);
  for(let i=0;i<8;i++){
   const x=u-.245+i*.07;
   box('controls',x,cy-.006,cv-.85,.024,.022,.024);
   box('metal',x,cy-.007,cv-.70,.023,.02,.085);
   box('controls',x,cy+.009,cv-.69+Math.sin(i*8)*.027,.035,.025,.026);
   box('indicator',x,cy-.006,cv-.9,.024,.014,.02);
  }
 }else{
  // Independent illustrative camera tripod, facing the pitch (lower v).
  const x=u,y=cy+.43,z=cv+.92;
  for(const [dx,dz] of [[-.34,.23],[.34,.23],[0,-.36]])rod('metal',[x+dx,cy-.93,z+dz],[x,y-.13,z],.021);
  box('dark',x,y,z,.30,.25,.48);
  box('dark',x,y,z-.28,.20,.19,.19);
  box('screen',x,y,z-.385,.14,.14,.02);
  box('dark',x,y+.16,z,.11,.10,.24);
 }
 return {boxes,beams};
}
export function broadcastView(rooms,cy,cv){
 const room=rooms.find(r=>r.kind==='radio'&&r.side===1);
 return {name:'Caseta de radio · vista hacia cancha',p:[room.u,cy+.62,-(cv+1.28)],t:[0,2,5]};
}
