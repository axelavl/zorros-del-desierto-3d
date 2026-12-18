// One reusable batch of short, tapered blades. Integer world cells keep each
// root stationary as the camera moves. Paint coordinates match the line meshes.
export function playableGrass(x,z){
 const a=Math.abs(x),b=Math.abs(z),gap=.088;
 if(a<=gap||a>=52.5-gap||b>=34-gap)return false;
 if(Math.abs(Math.hypot(a,b)-9.15)<gap)return false;
 if(a<31.9)return true;
 if((Math.abs(a-36)<gap&&b<20.25)||(a>36-gap&&Math.abs(b-20.16)<gap))return false;
 if((Math.abs(a-47)<gap&&b<9.25)||(a>47-gap&&Math.abs(b-9.16)<gap))return false;
 if(Math.abs(a-41.5)<.14&&b<.14)return false;
 if(a<36&&Math.abs(Math.hypot(a-41.5,b)-9.15)<gap)return false;
 return Math.abs(Math.hypot(a-52.5,b-34)-1)>gap;
}
export function closeTurf(T,scene){
 let enabled=false,mobile=false,mesh,prev='',positions,colors;
 const fade={value:4};
 function init(){
  const g=new T.BufferGeometry();
  positions=new T.BufferAttribute(new Float32Array((mobile?49*320:81*600)*9),3);
  colors=new T.BufferAttribute(new Float32Array(positions.array.length),3);
  for(const a of [positions,colors])a.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',positions);g.setAttribute('color',colors);
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  // Smooth disappearance ahead of tile replacement. Normals point upward
  // like the grass bed, keeping grazing highlights off the field.
  mat.onBeforeCompile=s=>{
   s.uniforms.zddRange=fade;
   s.vertexShader='uniform float zddRange;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   transformed.y=mix(.158,position.y,1.-smoothstep(zddRange*.52,zddRange,length(cameraPosition-position))); `)
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);');
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
    normal*=faceDirection;`);
  };
  mesh=new T.Mesh(g,mat);mesh.name='Pasto de primer plano';mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh);
 }
 function update({x,y,z}){
  const r=mobile?3:4;
  if(!enabled||y>r+.16||y<.16||Math.abs(x)>52.5+r||Math.abs(z)>34+r){if(mesh)mesh.visible=false;return;}
  if(!mesh)init();mesh.visible=true;
  const X=Math.floor(x),Z=Math.floor(z),key=[X,Z,r].join('/');
  if(prev===key)return;prev=key;fade.value=r;
  let n=0;
  for(let i=X-r;i<=X+r;i++)for(let j=Z-r;j<=Z+r;j++){
   let seed=Math.imul(i+117,73856093)^Math.imul(j+83,19349663);
   const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   for(let k=0;k<(mobile?320:600);k++){
    const a=i+rand(),b=j+rand(),angle=rand()*6.283,h=.016+.014*rand(),tone=.63+.55*rand();
    if(!playableGrass(a,b))continue;
    const width=.0023+.0021*rand(),dry=rand()**6;
    const dx=width*Math.cos(angle),dz=width*Math.sin(angle);
    const sign=Math.floor((a+52.5)*13/105)%2?1:-1;
    positions.setXYZ(n,a-dx,.159,b-dz);positions.setXYZ(n+1,a+dx,.159,b+dz);
    positions.setXYZ(n+2,a+dz*2+.002*Math.sin(a*3+b),.16+h,b-dx*2+sign*h*.31);
    const c=tone*(1+sign*.085);
    colors.setXYZ(n,.055*c,.115*c,.021*c);colors.setXYZ(n+1,.075*c,.145*c,.031*c);
    colors.setXYZ(n+2,(.21+.088*dry)*c,.36*c,(.079+.034*dry)*c);n+=3;
   }
  }
  mesh.geometry.setDrawRange(0,n);positions.needsUpdate=colors.needsUpdate=true;
 }
 return {update,configure(q,m){enabled=q==='high';const changed=mobile!==m;mobile=m;if((!enabled||changed)&&mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh=positions=colors=null;prev='';}},get count(){return mesh?.visible?mesh.geometry.drawRange.count/3:0}};
}
