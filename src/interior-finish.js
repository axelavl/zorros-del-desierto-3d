// Illustrative local lighting on the existing suite geometry, not photometric measurements.
// Only the suite materials use this shader. No additional dynamic light sources.
export function interiorLighting(mode){
 return mode==='night'?{strength:.28,roof:.15,fixture:3.2}:mode==='evening'?{strength:.105,roof:.065,fixture:1.25}:{strength:0,roof:0,fixture:.035};
}
export function suiteDeskSupports(u,cy,cv){
 const floor=cy-.88,lower=cy-.52-.065/2,upper=cy-.18-.09/2;
 const legs=[];
 for(const dx of [-1.72,0,1.72]){
  for(const dv of [-.22,.22])legs.push({u:u+dx,y:(floor+lower)/2,v:cv+.68+dv,w:.045,h:lower-floor,d:.045});
  legs.push({u:u+dx,y:(lower+.065+upper)/2,v:cv+.86,w:.042,h:upper-lower-.065,d:.042});
 }
 return legs;
}
export function suiteLightFinish(material,kind,uniform,cv,cy){
 material.onBeforeCompile=shader=>{
  shader.uniforms.uInteriorStrength=uniform;
  shader.vertexShader='varying vec3 vInteriorWorld;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
   vec4 ip=vec4(transformed,1.0);
   #ifdef USE_INSTANCING
   ip=instanceMatrix*ip;
   #endif
   vInteriorWorld=(modelMatrix*ip).xyz;`);
  shader.fragmentShader='varying vec3 vInteriorWorld;\nuniform float uInteriorStrength;\n'+shader.fragmentShader;
  const offset=kind==='ceiling'?.55:kind==='back'?1.0:.75;
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   // Soft reflected warm pool repeated at the center of each existing 5.15 m module.
   float localX=mod(vInteriorWorld.x+49.0+2.575,5.15)-2.575;
   float depth=abs(vInteriorWorld.z+${(cv+.30).toFixed(4)});
   float vertical=abs(vInteriorWorld.y-${(cy+1.04).toFixed(4)});
   float bounce=1.0/(1.0+localX*localX*.75+depth*depth*.40+vertical*vertical*.28);
   totalEmissiveRadiance+=vec3(1.0,.72,.43)*uInteriorStrength*${offset.toFixed(2)}*bounce;`);
 };
 material.customProgramCacheKey=()=> 'zdd-interior-r59-'+kind;
 material.needsUpdate=true;
}
