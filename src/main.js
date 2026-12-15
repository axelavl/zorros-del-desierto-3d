const canvas=document.getElementById('scene');
const report=document.getElementById('report'),state=document.getElementById('state'),toggle=document.getElementById('toggle');
const info={webgl2:false,three:'pendiente',render:'pendiente',gpu:'no disponible',resolucion:'pendiente',fps:'midiendo'};
const show=()=>{report.textContent=JSON.stringify(info,null,2)};
document.getElementById('copy').onclick=async()=>{try{await navigator.clipboard.writeText(report.textContent);document.getElementById('copy').textContent='Copiado'}catch{state.textContent='Selecciona el texto del diagnóstico para copiarlo'}};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();state.textContent='Se perdió el contexto WebGL';info.render='contexto perdido';show()});
async function start(){
try{
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true});
 info.webgl2=!!gl;show();if(!gl)throw Error('WebGL 2 no disponible en este navegador');
 const ext=gl.getExtension('WEBGL_debug_renderer_info');
 info.gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
 info.maxTexture=gl.getParameter(gl.MAX_TEXTURE_SIZE);show();
 const T=await import('three');info.three='r'+T.REVISION;
 const r=new T.WebGLRenderer({canvas,context:gl,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;
 const scene=new T.Scene();scene.background=new T.Color(0xa8c5d9);
 const camera=new T.PerspectiveCamera(43,1,.1,100);camera.position.set(5,3.7,7);camera.lookAt(0,.65,0);
 const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0x507e3d,roughness:.95}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const cube=new T.Mesh(new T.BoxGeometry(1.7,1.7,1.7),new T.MeshStandardMaterial({color:0xf17c2b,roughness:.4,metalness:.08}));cube.position.y=1.2;cube.castShadow=true;cube.receiveShadow=true;scene.add(cube,new T.HemisphereLight(0xf2f7ff,0x76664f,1.6));
 const sun=new T.DirectionalLight(0xffecd0,3);sun.position.set(4,7,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
 const resize=()=>{const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();info.resolucion=canvas.width+' × '+canvas.height;show();r.render(scene,camera)};
 new ResizeObserver(resize).observe(canvas);resize();r.render(scene,camera);info.render='OK';state.textContent='WebGL 2 + Three.js activos';show();toggle.disabled=false;
 let running=true,frames=0,t0=performance.now();
 toggle.onclick=()=>{running=!running;toggle.textContent=running?'Pausar movimiento':'Reanudar movimiento';info.fps=running?'midiendo':'pausado';frames=0;t0=performance.now();show()};
 r.setAnimationLoop(t=>{if(!running||document.hidden||gl.isContextLost())return;cube.rotation.y=t*.00075;cube.rotation.x=Math.sin(t*.0005)*.18;r.render(scene,camera);frames++;if(t-t0>=1500){info.fps=Math.round(frames*1000/(t-t0));frames=0;t0=t;show()}});
}catch(e){info.render='Error: '+e.message;state.textContent='No se pudo iniciar el motor';show()}}
start();