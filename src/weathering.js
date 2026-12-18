// World-space material weathering, independent of object size / box UV scale.
// Optional grain passes are controlled by a shared quality uniform.
export function weatherMaterial(material,kind,detail={value:1},roofBounce={value:0},turfLowLight={value:0}){
 material.onBeforeCompile=shader=>{
 shader.uniforms.uZddDetail=detail;
 if(kind==='roof')shader.uniforms.uRoofBounce=roofBounce;
 if(kind==='grass')shader.uniforms.uTurfLowLight=turfLowLight;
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
 float zddNoise(vec2 p){p=mat2(.8,.6,-.6,.8)*p;vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(zddHash(i),zddHash(i+vec2(1.,0.)),f.x),mix(zddHash(i+vec2(0.,1.)),zddHash(i+vec2(1.,1.)),f.x),f.y);}
 // Fade procedural grain as its projected frequency exceeds pixel density.
 // Metric UVs prevent the same concrete texture from stretching across pillars,
 // treads and long walls. Use the same projection for all PBR channels.
 vec2 zddTextureUV(){
  vec3 p=vZddWorld;
  vec3 n=abs(cross(dFdx(p),dFdy(p)));
  return (n.y>max(n.x,n.z)?p.xz:(n.x>n.z?p.zy:p.xy))*.57;
 }
 vec2 zddRoofUV(){return zddTextureUV()*vec2(.62,.94)/.57;}
 float zddGrain(vec2 q,float f){vec2 p=q*f;float footprint=max(length(dFdx(p)),length(dFdy(p)));return mix(zddNoise(p),.5,smoothstep(.32,1.0,footprint));}
 `+shader.fragmentShader;
 const effects={
 grass:`
 vec2 p=vZddWorld.xz;
 float broad=zddNoise(p*.24),zddPatch=zddNoise(p*.91);
 float fieldMottle=zddNoise(p*.48+vec2(27.1,8.4));
 diffuseColor.rgb*=mix(vec3(.91,.94,.86),vec3(1.05,1.06,1.01),broad*.63+zddPatch*.25+fieldMottle*.12);
 // Curved passes around the centre spot, fading into the lengthwise cut.
 float zddRad=length(p);
 float zddArc=cos((zddRad-9.15)*.94);
 float zddCurl=(1.-smoothstep(11.,19.,zddRad))*smoothstep(1.,4.,zddRad);
 float zddAngle=dot(normalize(vec3(cameraPosition.x-p.x,1.,cameraPosition.z-p.y)),vec3(.65,0.,.55));
 diffuseColor.rgb*=1.+zddCurl*zddArc*(.085+.032*zddAngle);
 // Soft uneven growth, veering from green to warm straw rather than sharp dirt marks.
 float sparse=smoothstep(.66,.88,fieldMottle*.73+zddPatch*.27);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.12,.97,.72),sparse*.17);
 if(uZddDetail>.5){
  float fine=zddGrain(p,9.),micro=zddGrain(p,43.);
  // Stretched blade pattern in world metres, filtered at grazing angles.
  float blade=zddGrain(vec2(p.x*.28,p.y),56.);
  float thatch=zddGrain(vec2(p.x*.85,p.y*1.15),4.6);
  diffuseColor.rgb*=(.89+.22*fine)*(.94+.12*micro)*(.94+.12*blade)*(.96+.08*thatch);
  float dry=smoothstep(.58,.91,broad*.65+zddNoise(p*1.23)*.35);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.10,1.02,.83),dry*.21);
 }
 // Subtle irregular wear at high-traffic areas, no invented concentric rings.
 vec2 goalDistance=vec2((abs(p.x)-49.)/6.,p.y/8.);
 float goal=exp(-dot(goalDistance,goalDistance));
 float middle=exp(-dot(p,p)/66.);
 vec2 zddTouchline=vec2((abs(p.y)-33.2)/1.6,p.x/20.);
 float sideline=exp(-dot(zddTouchline,zddTouchline));
 float wear=(goal*.60+middle*.25+sideline*.22)*smoothstep(.30,.86,fieldMottle);
 float insidePitch=(1.-smoothstep(51.5,53.,abs(p.x)))*(1.-smoothstep(33.,34.5,abs(p.y)));
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.08,.97,.79),wear*.30*insidePitch);
 `,
 chalk:`
 vec2 q=vZddWorld.xz;
 float chalk=zddGrain(q,48.);
 diffuseColor.rgb*=.94+.06*chalk;
 `,
 paint:`
 vec2 q=zddTextureUV()/.57;
 diffuseColor.rgb*=.964+.064*zddNoise(q*2.2);
 if(uZddDetail>.5){
  float abrasion=smoothstep(.7,.94,zddGrain(q,57.));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.43,.38),.32*abrasion);
 }
 `,
 concrete:`
 vec3 p=vZddWorld;
 vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))+vec3(0.,.000001,0.)));
 // Project onto the actual dominant face rather than the same oblique UV on every box.
 vec2 q=n.y>max(n.x,n.z)?p.xz:(n.x>n.z?p.zy:p.xy);
 float broad=zddNoise(q*.8);
 float castTone=zddNoise(q*.25);
 diffuseColor.rgb*=(.978+.044*broad)*(.982+.036*castTone);
 if(uZddDetail>.5){
  float grain=zddGrain(q,23.);
  float streak=smoothstep(.68,.95,zddNoise(vec2(q.x*2.8,q.y*.24)));
  float form=zddNoise(vec2(q.x*.6,q.y*.13));
  float pits=smoothstep(.72,.96,zddGrain(q,41.));
  diffuseColor.rgb*=(.966+.068*grain)*(1.-.074*streak*(1.-n.y))*(.982+.036*form)*(1.-.083*pits);
  // Mineral speckles on horizontal slab tops, with warm dust gathered
  // towards the foot of vertical concrete surfaces.
  float zddMineral=zddGrain(q+vec2(8.,2.),81.);
  float zddDust=smoothstep(.39,.80,form*.55+broad*.45);
  diffuseColor.rgb*=mix(vec3(1.),vec3(1.018,.998,.962),zddDust*(.4+.6*n.y));
  diffuseColor.rgb*=1.+(zddMineral-.5)*.092;
  // Retain real modeled joints, do not draw equally spaced fake seams on every face.
  float nearGrade=1.-smoothstep(.15,1.35,p.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.91,.88,.83),nearGrade*(1.-n.y)*(.28+.52*form));
 }
 `,
 steel:`
 vec3 p=vZddWorld;
 vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))+vec3(0.,.000001,0.)));
 vec2 q=n.y>max(n.x,n.z)?p.xz:(n.x>n.z?p.zy:p.xy);
 float dust=zddNoise(q*1.4);
 diffuseColor.rgb*=.954+.085*dust;
 if(uZddDetail>.5){float brushed=zddGrain(vec2(q.x*1.7,q.y*.12),19.);float mottling=zddGrain(q,5.2);diffuseColor.rgb*=(.96+.08*brushed)*(.98+.04*mottling)*(.95+.10*zddGrain(q,92.));}
 `,
 rust:`
 vec3 p=vZddWorld;
 float patina=zddNoise(vec2(p.x+p.z*.71,p.y+p.z*.19)*1.1);
 diffuseColor.rgb*=mix(vec3(.80,.85,.86),vec3(1.13,1.09,1.04),patina);
 if(uZddDetail>.5){float fleck=zddGrain(vec2(p.x+p.z*.67,p.y+p.z*.33),17.);diffuseColor.rgb*=.95+.10*fleck;}
 `
 };
 effects.asphalt=`
 vec2 q=vZddWorld.xz;
 float wear=zddNoise(q*.21), aggregate=zddNoise(q*1.7);
 diffuseColor.rgb*=(.92+.134*wear)*(.965+.07*aggregate);
 if(uZddDetail>.5){
  float grain=zddGrain(q,37.);
  // Very subtle paved patches and weathered aggregate, not an invented
  // map of potholes or cracks on the actual street.
  float streetPatch=smoothstep(.62,.88,zddNoise(q*.31+vec2(13.,8.)));
  diffuseColor.rgb*=(.91+.18*grain)*(1.-.076*streetPatch)*(.93+.14*zddGrain(q,87.));
 }
 `;
 effects.roof=`
 vec2 q=zddRoofUV();
 float patina=zddNoise(q*.43),dust=zddNoise(q*1.6);
 diffuseColor.rgb*=mix(vec3(.91,.92,.93),vec3(1.06,1.04,1.01),patina)*(.94+.12*dust);
 if(uZddDetail>.5){float ribs=zddGrain(vec2(q.x*.10,q.y),18.);float weather=zddGrain(q,9.);diffuseColor.rgb*=(.94+.10*ribs)*(.96+.08*weather);}
 `;
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(effects[kind]||effects.concrete));
 if(kind==='grass'){
  shader.fragmentShader='uniform float uTurfLowLight;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   // The optional roughness map must never turn the grass into a glossy sheet.
   roughnessFactor=clamp(roughnessFactor*(.99+.04*fieldMottle),.92,1.);`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   // Dry grass blades scatter incoming light instead of creating a continuous
   // dielectric glare across the field at shallow viewing angles.
   float turfFacing=abs(dot(geometryNormal,geometryViewDir));
   float turfSpecular=mix(.23,.045,uTurfLowLight)*mix(.12,1.,smoothstep(.04,.62,turfFacing));
   reflectedLight.directSpecular*=turfSpecular;
   reflectedLight.indirectSpecular*=turfSpecular;
   // Compress extreme diffuse highlights uniformly across RGB, before the
   // global tone mapper. Do not darken players, stands or the floodlights.
   vec3 turfDiffuse=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;
   float turfPeak=max(turfDiffuse.r,max(turfDiffuse.g,turfDiffuse.b));
   float turfKnee=mix(1.7,.66,uTurfLowLight);
   if(turfPeak>turfKnee){
    float turfShoulder=(turfKnee+.19*(1.-exp(-(turfPeak-turfKnee)*2.0)))/turfPeak;
    reflectedLight.directDiffuse*=turfShoulder;
    reflectedLight.indirectDiffuse*=turfShoulder;
   }`);
 }
 if(kind==='concrete'&&detail.bake){
  shader.uniforms.zddShelter=detail.bake.texture;
  shader.uniforms.zddFill=detail.bake.gain;
  shader.fragmentShader='uniform highp sampler3D zddShelter;\nuniform float zddFill;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   vec3 cell=(vZddWorld+vec3(96.,0.,80.))/vec3(192.,28.,160.);
   vec2 baked=texture(zddShelter,clamp(cell,0.,1.)).rg;
   float sheltered=baked.r;
   // Limit sunlight leaking under the stepped bowl on devices without shadows.
   #ifndef USE_SHADOWMAP
    reflectedLight.directDiffuse*=1.-.71*sheltered;
   #endif
   reflectedLight.indirectDiffuse*=1.-.36*sheltered;
   reflectedLight.indirectSpecular*=1.-.66*sheltered;
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.87,.69)*zddFill*baked.g*(.6+.4*sheltered);`);
 }
 if(kind==='concrete'){
  // Macros are scoped to the Three shader chunks, so their varying declarations
  // remain unchanged. The tangent frame must use exactly the same metric UV.
  const project=(chunk,uv)=>{
   const tag='#include <'+chunk+'>';
   shader.fragmentShader=shader.fragmentShader.replace(tag,'#define '+uv+' zddTextureUV()\n'+tag+'\n#undef '+uv);
  };
  project('map_fragment','vMapUv');
  project('roughnessmap_fragment','vRoughnessMapUv');
  project('normal_fragment_begin','vNormalMapUv');
  project('normal_fragment_maps','vNormalMapUv');
  project('bumpmap_pars_fragment','vBumpMapUv');
 }
 if(kind==='steel'){
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor*(.94+.10*dust),.70,1.);`);
 }
 if(kind==='roof'){
 // Preserve perforation alpha UVs exactly. Color and fine bump use the
 // same metric surface coordinates so large sheets don't stretch grain.
 for(const [chunk,uv] of [['map_fragment','vMapUv'],['bumpmap_pars_fragment','vBumpMapUv'],['roughnessmap_fragment','vRoughnessMapUv'],['normal_fragment_begin','vNormalMapUv'],['normal_fragment_maps','vNormalMapUv']]){
  const tag='#include <'+chunk+'>';
  shader.fragmentShader=shader.fragmentShader.replace(tag,'#define '+uv+' zddRoofUV()\n'+tag+'\n#undef '+uv);
 }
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
 material.customProgramCacheKey=()=> 'zdd-weather-r91-'+kind+(kind==='concrete'&&detail.bake?'-baked':'');
 material.needsUpdate=true;
}

