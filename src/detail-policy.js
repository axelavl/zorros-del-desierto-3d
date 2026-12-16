// Three geometric detail levels: 0 distant, 1 intermediate, 2 close.
export function seatDetail(quality,distance,current=0,mobile=false){
 const near=quality==='low'?0:quality==='high'?36:mobile?15:23;
 const mid=quality==='high'?Infinity:quality==='low'?12:mobile?28:42;
 if(near>0&&distance<near+(current===2?4:0))return 2;
 if(distance<mid+(current===1?4:0))return 1;
 return 0;
}
export function crowdDetail(quality,distance,current=0,mobile=false){
 const near=quality==='low'?0:quality==='high'?24:mobile?9:14;
 const mid=quality==='low'?8:quality==='high'?65:mobile?26:45;
 if(near>0&&distance<near+(current===2?3:0))return 2;
 if(distance<mid+(current===1?4:0))return 1;
 return 0;
}
// Retain seated/standing distinction and the two principal cheering poses.
export function crowdPose(k){return k<10?0:k%3===0?2:1;}
export function shellTriangleCount(nx,ny){return 4*nx*ny+4*(nx+ny);}
