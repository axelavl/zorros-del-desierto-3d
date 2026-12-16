// World-space material weathering, independent of object size / box UV scale.
// Optional grain passes are controlled by a shared quality uniform.
export function weatherMaterial(material,kind,detail={value:1},roofBounce={value:0}){
 material.onBeforeCompile=shader=>{
 shader.uniforms.uZddDetail=detail;
 if(kind==='roof')shader.uniforms.uRoofBounce=roofBounce;
 shader.vertexShader='varying vec3 vZddWorld;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 vec4 zddPosition=vec4(transformed,1.0);
 #ifdef USE_INSTANCING
 zddPosition=instanceMatrix*zddPosition;
 #endif
 vZddWorld=(modelMatrix*zddPosition).xyz;`);
 shader.fragmentShader=`varying vec3 vZddWorld;
 uniform float uZddDetail;
 float zddHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float zddNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(zddHash(i),zddHash(i+vec2(1.,0.)),f.x),mix(zddHash(i+vec2(0.,1.)),zddHash(i+vec2(1.,1.)),f.x),f.y);}
 // Fade procedural grain as its projected frequency exceeds pixel density.
 float zddGrain(vec2 q,float f){vec2 p=q*f;float footprint=max(length(dFdx(p)),length(dFdy(p)));return mix(zddNoise(p),.5,smoothstep(.32,1.0,footprint));}
 `+shader.fragmentShader;
 const effects={
 grass:`
 vec2 p=vZddWorld.xz;
 float broad=zddNoise(p*.31);
 diffuseColor.rgb*=mix(vec3(.89,.94,.87),vec3(1.09,1.06,1.00),broad);
 if(uZddDetail>.5){
  float fine=zddGrain(p,9.),micro=zddGrain(p,43.);
  // Stretched blade pattern in world metres, filtered at grazing angles.
  float blade=zddGrain(vec2(p.x*.28,p.y),56.);
  diffuseColor.rgb*=(.95+.10*fine)*(.97+.06*micro)*(.965+.07*blade);
  float dry=smoothstep(.58,.91,broad*.65+zddNoise(p*1.23)*.35);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.10,1.02,.83),dry*.21);
 }
 // Subtle irregular wear at high-traffic areas, no invented concentric rings.
 vec2 goalDistance=vec2((abs(p.x)-49.)/6.,p.y/8.);
 float goal=exp(-dot(goalDistance,goalDistance));
 float middle=exp(-dot(p,p)/66.);
 float wear=(goal*.60+middle*.25)*smoothstep(.30,.86,zddNoise(p*.48));
 float insidePitch=(1.-smoothstep(51.5,53.,abs(p.x)))*(1.-smoothstep(33.,34.5,abs(p.y)));
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.08,.97,.79),wear*.22*insidePitch);
 `,
 chalk:`
 vec2 q=vZddWorld.xz;
 float chalk=zddGrain(q,48.);
 diffuseColor.rgb*=.94+.06*chalk;
 `,
 concrete:`
 vec3 p=vZddWorld;
 vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))+vec3(0.,.000001,0.)));
 // Project onto the actual dominant face rather than the same oblique UV on every box.
 vec2 q=n.y>max(n.x,n.z)?p.xz:(n.x>n.z?p.zy:p.xy);
 float broad=zddNoise(q*.8);
 float castTone=zddNoise(q*.25);
 diffuseColor.rgb*=(.94+.12*broad)*(.96+.08*castTone);
 if(uZddDetail>.5){
  float grain=zddGrain(q,23.);
  float streak=smoothstep(.68,.95,zddNoise(vec2(q.x*2.8,q.y*.24)));
  float form=zddNoise(vec2(q.x*.6,q.y*.13));
  diffuseColor.rgb*=(.96+.08*grain)*(1.-.07*streak*(1.-n.y))*(.97+.06*form);
  // Retain real modeled joints, do not draw equally spaced fake seams on every face.
  float nearGrade=1.-smoothstep(.15,1.35,p.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.91,.88,.83),nearGrade*(1.-n.y)*(.20+.40*form));
 }
 `,
 steel:`
 vec3 p=vZddWorld;
 float dust=zddNoise(vec2(p.x+p.z*.63,p.y)*1.4);
 diffuseColor.rgb*=.93+.12*dust;
 if(uZddDetail>.5){float brushed=zddGrain(vec2(p.x+p.z,p.y*.039),18.);diffuseColor.rgb*=.98+.04*brushed;}
 `,
 rust:`
 vec3 p=vZddWorld;
 float patina=zddNoise(vec2(p.x+p.z*.71,p.y+p.z*.19)*1.1);
 diffuseColor.rgb*=mix(vec3(.87,.87,.84),vec3(1.09,1.05,1.01),patina);
 if(uZddDetail>.5){float fleck=zddGrain(vec2(p.x+p.z*.67,p.y+p.z*.33),17.);diffuseColor.rgb*=.95+.10*fleck;}
 `
 };
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(effects[kind==='roof'?'rust':kind]||effects.concrete));
 if(kind==='roof'){
 shader.fragmentShader='uniform float uRoofBounce;\n'+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 // Approximate warm reflected light on the underside, not a new light source.
 if(!gl_FrontFacing){
  float zddRear=smoothstep(48.,57.,abs(vZddWorld.z));
  float zddEdge=1.-smoothstep(48.,55.,abs(vZddWorld.x));
  float zddModule=.62+.38*cos(vZddWorld.x*.785398)*cos(vZddWorld.x*.785398);
  totalEmissiveRadiance+=vec3(1.,.67,.40)*uRoofBounce*zddRear*zddEdge*zddModule;
 }`);
 }
 };
 material.customProgramCacheKey=()=> 'zdd-weather-r65-'+kind;
 material.needsUpdate=true;
}
