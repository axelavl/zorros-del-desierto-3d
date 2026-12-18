export const primaryViews=["general","cancha","andes","pacifico","vip","norte","sur","exterior"];
export const cameraGroups=[
 ['principal','Principales',['general','cancha','equipaciones','andes','pacifico','vip','norte','sur']],
 ['andes','Andes',['frenteAndes','pieAndes','salidaAndes','bordeAndes','butacas','pasilloAndes']],
 ['pacifico','Pacífico / VIP',['frentePacifico','detallePacifico','detalleVIP','palcos','salonPalcos','pasarelaPalcos','pasarelaTecnica','casetaRadio','bancas','bancaLocal','escaleraCancha','pasilloVIP','posteriorPacifico','pasilloPacifico','escaleraPosteriorPacifico','escaleraNortePacifico','ascensoresPacifico','bajoPacifico','tunel']],
 ['galerias','Galerías',['frontalSur','frontalNorte','pieSur','marcador','mosaicoNorte','pasilloNorte','arcadaSur','panelesSur','panelesNorte']],
 ['estructura','Estructuras',['estructuraAndes','estructuraNorte','cubiertaSuperior','cubiertaVIP','cubiertaAndes','unionSur','unionNorte','aerea']],
 ['exterior','Exterior',['plazaPacifico','monumento','zorroFrontal','mineral','acceso','plaza','exterior','fachada','matta','portones','arbol','entornoAereo','parqueAcuatico','paseoBilbao','calleMatta','piscinas','exterioresMatta','serviciosSur','serviciosNorte','serviciosAndes','rejasPacifico','escalerasSur','escalerasNorte','escalerasAndes','muralPuebla','boleteriaNorte']]
];
export function normalizeSearch(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
export function cameraCategory(key){return cameraGroups.find(g=>g[2].includes(key))?.[0]||'otros';}
export function matchesView(key,label,category,query){
 const group=cameraGroups.find(g=>g[0]===cameraCategory(key));
 const hay=normalizeSearch(label+' '+key+' '+(group?.[1]||''));
 return (category==='all'||cameraCategory(key)===category)&&normalizeSearch(query).split(/\s+/).every(q=>hay.includes(q));
}
export function setupViewerControls({stage,fullscreen,filter,search,views,results,picker,onSelect}){
 const buttons=Array.from(views.querySelectorAll('[data-view]'));
 const labels=new Map(buttons.map(b=>[b.dataset.view,b.textContent.trim()]));
 const option=(value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;return o;};
 filter.replaceChildren(option('all','Todos los sectores'),...cameraGroups.map(g=>option(g[0],g[1])));
 picker.replaceChildren(option('','Elegir localidad'),...primaryViews.filter(k=>labels.has(k)).map(k=>option(k,labels.get(k))));
 const update=()=>{let n=0;for(const b of buttons){const show=!primaryViews.includes(b.dataset.view)&&matchesView(b.dataset.view,b.textContent,filter.value,search.value);b.hidden=!show;if(show)n++;}results.textContent=n+' vistas de detalle';};
 filter.onchange=update;search.oninput=update;update();
 picker.onchange=()=>{if(picker.value)onSelect(picker.value);};
 let expanded=false,fallback=false,busy=false;
 function sync(){
  const native=document.fullscreenElement===stage||document.webkitFullscreenElement===stage;
  expanded=!!native||fallback;
  stage.classList.toggle('immersive',expanded);document.body.classList.toggle('viewer-immersive',expanded);
  fullscreen.classList.toggle('is-expanded',expanded);fullscreen.title=expanded?'Salir de pantalla completa':'Pantalla completa';
  fullscreen.setAttribute('aria-label',fullscreen.title);fullscreen.setAttribute('aria-pressed',String(expanded));
 }
 async function leave(){
  fallback=false;
  if(document.fullscreenElement||document.webkitFullscreenElement){try{const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit)await exit.call(document);}catch{}}
  sync();
 }
 fullscreen.onclick=async()=>{
  if(busy)return;busy=true;
  try{if(expanded){await leave();return;}
   const request=stage.requestFullscreen||stage.webkitRequestFullscreen;
   if(request){try{await request.call(stage);}catch{fallback=true;}}
   else fallback=true;
   if(!document.fullscreenElement&&!document.webkitFullscreenElement)fallback=true;
   sync();
  }finally{busy=false;}
 };
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)fallback=false;sync();});
 document.addEventListener('webkitfullscreenchange',()=>{if(!document.webkitFullscreenElement)fallback=false;sync();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&fallback)leave();});
 sync();
 return {setView(key){picker.querySelector('[data-current-detail]')?.remove();if(labels.has(key)&&!primaryViews.includes(key)){const o=option(key,labels.get(key));o.dataset.currentDetail='true';picker.append(o);}picker.value=labels.has(key)?key:'';}};
}


