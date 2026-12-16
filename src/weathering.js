// World-space weathering survives the optional PBR texture upgrade.
// Procedural visual approximation; no photographs are redistributed.
export function weatherMaterial(material,kind){
 const grass=kind==='grass';
 material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vZddWorld;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
 vec4 zddPosition=vec4(transformed,1.0);
 #ifdef USE_INSTANCING
 zddPosition=instanceMatrix*zddPosition;
 #endif
 vZddWorld=(modelMatrix*zddPosition).xyz;`);
 shader.fragmentShader=`varying vec3 vZddWorld;
 float zddHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float zddNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(zddHash(i),zddHash(i+vec2(1.,0.)),f.x),mix(zddHash(i+vec2(0.,1.)),zddHash(i+vec2(1.,1.)),f.x),f.y);}
 `+shader.fragmentShader;
 const effect=grass?`
 vec2 p=vZddWorld.xz;
 float broad=zddNoise(p*.31)*.65+zddNoise(p*1.23)*.35;
 float fine=zddNoise(p*9.0),micro=zddNoise(p*43.0);
 // World-space fine turf grain maintains scale across strip and apron meshes.
 float dry=smoothstep(.58,.91,broad);
 diffuseColor.rgb*=mix(vec3(.86,.91,.84),vec3(1.11,1.07,.97),broad)*(.96+.08*fine)*(.975+.05*micro);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.10,1.02,.83),dry*.21);
 // Gentle concentric mowing pattern around the centre circle, like 99712.
 float radius=length(p),ring=sin(radius*2.5)*.5+.5;
 diffuseColor.rgb*=1.+.055*(ring-.5)*(1.-smoothstep(11.,15.,radius));
 `:`
 vec3 p=vZddWorld;
 float broad=zddNoise(vec2(p.x+p.z*.69,p.y*.7+p.z*.31)*.8);
 float grain=zddNoise(vec2(p.x+p.z*.63,p.y+p.z*.37)*21.);
 float streak=smoothstep(.66,.94,zddNoise(vec2((p.x+p.z)*2.4,p.y*.24)));
 diffuseColor.rgb*=.88+.18*broad+.08*grain;
 diffuseColor.rgb*=1.-.08*streak;
 float form=zddNoise(vec2((p.x+p.z*.83)*.6,p.y*.13));
 diffuseColor.rgb*=.97+.06*form;
 // Very subtle horizontal formwork banding on exposed vertical concrete.
 float vertical=1.-abs(normalize(cross(dFdx(p),dFdy(p))+vec3(0.,.000001,0.)).y);
 float seam=1.-smoothstep(.008,.032,abs(fract(p.y/1.25)-.5));
 diffuseColor.rgb*=1.-.035*seam*vertical;
 `;
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+effect);
 };
 material.customProgramCacheKey=()=> 'zdd-weather-r38-'+kind;
 material.needsUpdate=true;
}
