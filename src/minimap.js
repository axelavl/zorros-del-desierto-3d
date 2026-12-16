// Schematic model-space plan, not a geographic map.
export function mapPoint(x,z){return [83+z,108-x];}
export function mapPose(position,direction,lastAngle=0){
 const [x,y]=mapPoint(position[0],position[2]);
 return {x:Math.max(7,Math.min(213,x)),y:Math.max(7,Math.min(209,y)),angle:Math.hypot(direction[0],direction[2])>.001?Math.atan2(direction[2],direction[0])*180/Math.PI:lastAngle,off:x<7||x>213||y<7||y>209};
}
export function setupMinimap({T,camera,panel,toggle,marker,readout,onSelect}){
 const dir=new T.Vector3();let last=-Infinity,angle=0;
 toggle.onclick=()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));toggle.querySelector('span').textContent=panel.hidden?'Mapa':'Cerrar';last=-Infinity;};
 for(const el of panel.querySelectorAll('[data-map-view]')){
  const select=()=>onSelect(el.dataset.mapView);el.addEventListener('click',select);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select();}});
 }
 return {update(t){if(panel.hidden||t-last<100)return;last=t;camera.getWorldDirection(dir);
 const p=mapPose(camera.position.toArray(),dir.toArray(),angle);angle=p.angle;
 marker.setAttribute('transform','translate('+p.x.toFixed(2)+' '+p.y.toFixed(2)+') rotate('+p.angle.toFixed(1)+')');marker.classList.toggle('off-map',p.off);
 readout.textContent=(p.off?'Fuera del plano · ':'Altura ')+camera.position.y.toFixed(1)+' m';
 }};
}
