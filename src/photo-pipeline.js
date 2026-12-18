// Optional, depth-aware photographic finish. Unlike an overlay, occlusion
// derives from the currently visible 3D geometry and moves with the camera.
// The main scene renders once; a full-screen pass adds short-range ambient
// contact, then displays linear HDR through the same Three.js tone mapper.
export function photoPolicy(quality,eco=false,mobile=false){
 return {enabled:quality==='high'&&!eco,strength:.54,radius:.80,samples:mobile?2:4};
}
export function photoFrameBudget(mobile){return mobile?1800000:3000000;}
export function createPhotoPipeline(T,renderer){
 const gl=renderer.getContext(),size=new T.Vector2();
 const supported=!!renderer.capabilities.isWebGL2&&!!renderer.extensions.get('EXT_color_buffer_float');
 let target=null,failed=false,policy=photoPolicy('auto'),mode='day',active=false,status=supported?'directo':'sin HDR compatible';
 const uniforms={tColor:{value:null},tDepth:{value:null},invProjection:{value:new T.Matrix4()},resolution:{value:new T.Vector2(1,1)},projectionScale:{value:new T.Vector2(1,1)},radius:{value:.75},strength:{value:.48}};
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,toneMapped:true,
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 uniform sampler2D tColor,tDepth;
 uniform mat4 invProjection;
 uniform vec2 resolution,projectionScale;
 uniform float radius,strength;
 varying vec2 vUv;
 vec3 positionAt(vec2 uv,float depth){
  vec4 p=invProjection*vec4(uv*2.-1.,depth*2.-1.,1.);
  return p.xyz/p.w;
 }
 float contribution(vec2 uv,vec3 p,vec3 normal,float reach){
  if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return 0.;
  float depth=texture2D(tDepth,uv).r;
  if(depth>=.999999)return 0.;
  vec3 delta=positionAt(uv,depth)-p;
  float len=length(delta);
  // Reject remote silhouettes and nearly coplanar pixels; do not create
  // a dark outline along distant buildings, fences or the sky.
  if(len<.018||len>reach)return 0.;
  float angle=max(0.,dot(normal,delta/len)-.085);
  return angle*(1.-smoothstep(reach*.25,reach,len));
 }
 void main(){
  vec4 src=texture2D(tColor,vUv);
  float d=texture2D(tDepth,vUv).r,occlusion=0.;
  if(d<.999999){
   vec3 p=positionAt(vUv,d),dx=dFdx(p),dy=dFdy(p);
   float reach=radius*(1.+.35*clamp(-p.z/90.,0.,1.));
   vec3 n=cross(dx,dy);
   float area=length(n);
   // Invalid normals at a large depth discontinuity are left unmodified.
   if(area>1e-10&&length(dx)<reach&&length(dy)<reach){
    n=normalize(n);if(dot(n,-p)<0.)n=-n;
    vec2 delta=clamp(projectionScale*reach/(2.*max(1.,-p.z)),1.5/resolution,22./resolution);
    // Reuse the eight taps at two distances to catch both the narrow
    // seat/floor contact and the broader recess underneath a stair.
    occlusion+=contribution(vUv+delta*vec2(.28,0.),p,n,reach);
    occlusion+=contribution(vUv+delta*vec2(-.28,0.),p,n,reach);
    occlusion+=contribution(vUv+delta*vec2(0.,.28),p,n,reach);
    occlusion+=contribution(vUv+delta*vec2(0.,-.28),p,n,reach);
    occlusion+=contribution(vUv+delta*vec2(.54,.54),p,n,reach);
    occlusion+=contribution(vUv+delta*vec2(-.54,.54),p,n,reach);
    occlusion+=contribution(vUv+delta*vec2(.54,-.54),p,n,reach);
    occlusion+=contribution(vUv+delta*vec2(-.54,-.54),p,n,reach);
    occlusion=clamp(occlusion*.38,0.,.78);
   }
  }
  // A restrained, achromatic contact term; no arbitrary vignette, bloom
  // or saturation boost, and no extra grass specular or fake lens blur.
  vec3 shaded=src.rgb*(1.-strength*occlusion);
  // Gentle highlight rolloff for sunlit walls and stadium lamps. Preserve
  // RGB ratios and leave sky, midtones and shadows unchanged.
  float peak=max(shaded.r,max(shaded.g,shaded.b));
  if(d<.999999&&peak>1.6)shaded*=(1.6+2.6*(1.-exp(-(peak-1.6)/2.6)))/peak;
  gl_FragColor=vec4(shaded,src.a);
  if(d<.999999){
   #include <tonemapping_fragment>
  }
  #include <colorspace_fragment>
 }`});
 const quadGeo=new T.BufferGeometry();
 quadGeo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 quadGeo.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));
 const quad=new T.Mesh(quadGeo,material);quad.frustumCulled=false;
 const post=new T.Scene();post.add(quad);const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 function release(){if(target){target.dispose();target=null;}uniforms.tColor.value=uniforms.tDepth.value=null;active=false;}
 function configure(quality,eco,mobile){const next=photoPolicy(quality,eco,mobile);if(next.samples!==policy.samples||!next.enabled)release();policy=next;status=policy.enabled?(supported&&!failed?'preparando HDR':'sin HDR compatible'):'directo';}
 function allocate(){
  renderer.getDrawingBufferSize(size);const w=Math.max(1,Math.floor(size.x)),h=Math.max(1,Math.floor(size.y));
  if(target&&w===target.width&&h===target.height)return;
  release();
  let samples=0;
  try{const rgba=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)||[]),depth=Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES)||[]);samples=Math.max(0,...rgba.filter(n=>n<=policy.samples&&depth.includes(n)));}catch{}
  const depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
  depthTexture.format=T.DepthFormat;depthTexture.minFilter=depthTexture.magFilter=T.NearestFilter;
  target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthTexture,depthBuffer:true,stencilBuffer:false,samples,resolveDepthBuffer:true});
  target.texture.colorSpace=T.LinearSRGBColorSpace;
  uniforms.tColor.value=target.texture;uniforms.tDepth.value=depthTexture;uniforms.resolution.value.set(w,h);
  // Explicitly verify the attachment before drawing. Some GPUs expose
  // float buffers but cannot multisample them. Try non-MSAA before fallback.
  renderer.setRenderTarget(target);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){
   renderer.setRenderTarget(null);target.dispose();target.samples=0;renderer.setRenderTarget(target);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer HDR incompleto');
  }
  renderer.setRenderTarget(null);
 }
 function render(scene,camera){
  if(!policy.enabled||!supported||failed){active=false;renderer.render(scene,camera);return;}
  const auto=renderer.info.autoReset;
  try{
   allocate();
   renderer.info.autoReset=false;renderer.info.reset();
   uniforms.invProjection.value.copy(camera.projectionMatrixInverse);
   uniforms.projectionScale.value.set(camera.projectionMatrix.elements[0],camera.projectionMatrix.elements[5]);
   uniforms.radius.value=policy.radius;uniforms.strength.value=policy.strength*(mode==='night'?.70:mode==='evening'?.85:1);
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   renderer.setRenderTarget(null);renderer.render(post,ortho);
   active=true;status='HDR + oclusión ambiental';
  }catch(error){
   renderer.setRenderTarget(null);release();failed=true;status='respaldo directo';console.warn('ZDD acabado fotográfico no disponible',error);
   renderer.info.reset();renderer.render(scene,camera);
  }finally{renderer.info.autoReset=auto;}
 }
 return {configure,render,setHour(h){mode=h;},dispose(){release();quadGeo.dispose();material.dispose();},get stats(){return {enabled:policy.enabled,active,supported: supported&&!failed,status,width:target?.width||0,height:target?.height||0,samples:target?.samples||0,passes:active?2:1};}};
}
