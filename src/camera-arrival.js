// Render a single camera per frame. The logical camera keeps the exact destination
// so collision checks, links, seat coordinates and captures never sample a flight.
const ease=t=>t*t*(3-2*t);
const clamp=t=>Math.min(1,Math.max(0,t));
export function arrivalFrame(elapsed,aerial){
 const t=clamp(elapsed/(aerial?1050:640)),cut=aerial?.46:.32;
 const incoming=t>=cut;
 const mix=ease(clamp(incoming?(t-cut)/(1-cut):t/cut));
 const cover=ease(clamp(1-Math.abs(t-cut)/.17));
 return {incoming,mix,cover,done:t>=1};
}
export function createArrival({camera,canvas,mask,reduce,enabled}){
 const previous=camera.clone(),frame=camera.clone(),goal=camera.clone();
 const stage=canvas.closest('.stage');
 let current=null;
 function stop(){
  if(!current)return;
  current=null;mask.style.opacity='0';stage.classList.remove('arriving');
 }
 function begin(anchor){
  stop();
  if(!enabled()||reduce.matches||document.hidden)return;
  previous.copy(camera);
  // Only travel in the open space well above the roof. Enter enclosed
  // locations through a masked cut instead of crossing walls and spectators.
  const aerial=!!anchor&&previous.position.y>65;
  if(aerial){
   goal.copy(previous);
   goal.position.lerp({x:anchor[0],y:anchor[1],z:anchor[2]},.35);
   goal.lookAt(...anchor);
  }
  current={aerial,start:null};
  stage.classList.add('arriving');
 }
 function sample(now){
  if(!current)return camera;
  current.start??=now;
  const f=arrivalFrame(now-current.start,current.aerial);
  if(f.done||reduce.matches){stop();return camera;}
  mask.style.opacity=String(f.cover);
  frame.copy(f.incoming?camera:previous);
  if(f.incoming)frame.fov+=Math.min(7,(160-frame.fov)*.3)*(1-f.mix);
  else if(current.aerial){
   frame.position.lerp(goal.position,f.mix);
   frame.quaternion.slerp(goal.quaternion,f.mix);
   frame.fov*=1-.18*f.mix;
  }else frame.fov*=1-.055*f.mix;
  frame.updateProjectionMatrix();frame.updateMatrixWorld();
  return frame;
 }
 for(const ev of ['pointerdown','wheel','keydown'])stage.addEventListener(ev,stop,{capture:true,passive:true});
 document.addEventListener('visibilitychange',stop);
 return {begin,sample,stop};
}
