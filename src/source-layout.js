import {numberedSeatId,seatEye} from './seat-view.js';
// Geometry rules transcribed from Zorros_del_Desierto_3D_v211_compatible.html.
export const rowDepth=.86,rowRise=.49,firstY=1,front=39;
export const seatX=n=>(n-114.5)*.48;
export const vipX=n=>(n-29)*.49;
export const aisleCenters={andes:[17.5,56.5,95.5,134.5,173.5,212.5].map(seatX),pacifico:[16.5,56,95,134.5,173.5,212].map(seatX)};
export function seatAnchor(tab,sector,row,n,plan){
 const section=plan[tab]?.find(s=>s.section===sector);if(!section?.rows[row]?.includes(n))return null;
 const r=tab==='vip'?16-row:row,x=tab==='vip'?vipX(n):seatX(n),y=firstY+r*rowRise,z=(tab==='andes'?1:-1)*(front+r*rowDepth);
 return {x,y,z,r,id:numberedSeatId(tab,sector,row,n),eye:seatEye(x,y,z,tab==='vip'),label:String.fromCharCode(65+row+section.first)};
}
export function stairColumns(occupied,aisles){
 const present=new Set(occupied);
 return Array.from({length:228},(_,i)=>i+1).filter(n=>!present.has(n)&&aisles.some(a=>Math.abs(seatX(n)-a)<.76)).map(seatX);
}
