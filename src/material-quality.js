import {glassGroupKey} from './visual-finish.js';
// Visual presets, not measured material properties. A shared shader uniform
// skips the optional fine-noise passes without reallocating geometry.
export function materialProfile(quality,eco=false,mode='day'){
 const reduced=quality==='low'||eco;
 const night=mode==='night',evening=mode==='evening';
 return {detail:reduced?0:1,glassOpacity:night?.13:evening?.17:.19,
 glassReflection:night?.68:evening?1.03:1.16,
 glassClearcoat:reduced?0:.55,glassRoughness:reduced?.24:.115,
 name:reduced?'Ligero':quality==='high'?'Fotorrealista':'Realista'};
}
export function glassFresnel(material){
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // Increase reflection visibility at grazing angles, retain a clear frontal view.
   #ifndef FLAT_SHADED
    float zddFacing=abs(dot(normalize(vNormal),normalize(vViewPosition)));
    diffuseColor.a=clamp(diffuseColor.a+.25*pow(1.-clamp(zddFacing,0.,1.),3.),0.,.65);
   #endif`);
 };
 material.customProgramCacheKey=()=> 'zdd-suite-glass-r47';
 material.needsUpdate=true;
}
// Small batches provide separate transparency-sort centers instead of one
// instanced object spanning the full 103 m balcony.
export function glassBatches(items,span=12){
 const groups=new Map();
 for(const item of items){
  const key=glassGroupKey(item,span);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(item);
 }
 return [...groups.values()];
}

