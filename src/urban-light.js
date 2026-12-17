// Reuse the existing instanced window batches. Each pane keeps its lighting
// and blind height when the viewer moves, including in evening mode.
export function finishWindows(material){
 const level={value:0};
 material.onBeforeCompile=shader=>{
  shader.uniforms.uInterior=level;
  shader.vertexShader='varying vec4 vPane;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 key=vec3(0.);
   #ifdef USE_INSTANCING
    key=instanceMatrix[3].xyz;
   #endif
   vPane=vec4(uv,fract(sin(dot(key,vec3(1.32,7.01,3.1)))*6743.43),fract(sin(dot(key,vec3(7.71,2.3,5.8)))*2568.71));`);
  shader.fragmentShader='varying vec4 vPane; uniform float uInterior;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 edge=min(vPane.xy,1.-vPane.xy);
   float opening=smoothstep(.018,.062,min(edge.x,edge.y));
   float blind=smoothstep(.96-.68*vPane.w,1.-.68*vPane.w,vPane.y);
   float divider=1.-smoothstep(.008,.026,abs(vPane.x-.5));
   float glass=opening*(1.-divider);
   float shade=1.-.44*smoothstep(.76,1.,vPane.y);
   vec3 reflection=mix(vec3(.40,.39,.35),vec3(1.1,1.24,1.37),smoothstep(.23,.69,vPane.y));
   vec3 pane=mix(reflection,vec3(1.31,1.19,.96),blind)*(.72+.48*vPane.z);
   diffuseColor.rgb*=mix(vec3(.53),pane,glass)*shade;`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    vec3 bulb=mix(vec3(1.,.58,.28),vec3(.88,.86,.72),vPane.w);
    totalEmissiveRadiance+=uInterior*step(.68,vPane.z)*glass*(1.-.72*blind)*bulb;`);
 };
 material.customProgramCacheKey=()=> 'zdd-window-99';
 return (night,dusk)=>{level.value=night?.52:dusk?.24:0;};
}
