// Stable numbered-seat identity. The camera represents a visitor, not the
// synthetic spectator occupying that place. No other instance is removed.
export function numberedSeatId(tab,sector,row,n){return [tab,sector,row,n].join(':');}
export function seatEye(x,y,z,vip=false){
 return [x,y+(vip?1.12:1.02),z-Math.sign(z)*.06];
}
// Frame the midpoint of the visible angular span of both goal centres,
// not the geometric midpoint of the field. The eye stays at the selected seat.
export function seatTarget(eye){
 const [x,y,z]=eye;
 const left=Math.atan2(-52.5-x,-Math.abs(z)),right=Math.atan2(52.5-x,-Math.abs(z));
 const a=left+Math.atan2(Math.sin(right-left),Math.cos(right-left))/2;
 const depth=Math.abs(z),targetX=x+Math.sin(a)*depth/Math.max(.01,-Math.cos(a));
 return [Math.max(-52.5,Math.min(52.5,targetX)),.4,0];
}
export function seatFov(aspect){
 const a=Math.max(.20,Number.isFinite(aspect)?aspect:1);
 return Math.max(50,Math.min(82,2*Math.atan(Math.tan(36*Math.PI/180)/a)*180/Math.PI));
}
// Swap the selected instance with the last visible instance and reduce count.
// Keep its original matrix and color; no zero-scale transform or shader mask.
// Only one exclusion per mesh is active, and restoration is idempotent.
export function suppressInstance(mesh,index,T){
 const count=mesh.count;
 if(!Number.isInteger(index)||index<0||index>=count)throw Error('Invalid instance index');
 const original=new T.Matrix4(),last=new T.Matrix4();
 mesh.getMatrixAt(index,original);
 const originalColor=mesh.instanceColor?new T.Color():null,lastColor=originalColor?new T.Color():null;
 if(originalColor)mesh.getColorAt(index,originalColor);
 if(index!==count-1){
  mesh.getMatrixAt(count-1,last);mesh.setMatrixAt(index,last);
  if(originalColor){mesh.getColorAt(count-1,lastColor);mesh.setColorAt(index,lastColor);}
 }
 mesh.count=count-1;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 // Existing bounding sphere remains conservative while one item is hidden.
 let restored=false;
 return ()=>{
  if(restored)return;restored=true;
  mesh.setMatrixAt(index,original);if(originalColor)mesh.setColorAt(index,originalColor);
  mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  mesh.computeBoundingSphere();
 };
}

