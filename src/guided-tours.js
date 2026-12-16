// Guided camera stops, not a continuous pedestrian route or an official guide.
export const tours=[
 {id:'general',title:'Conoce el estadio',stops:[
 ['general','Vista general','Observa las cuatro tribunas alrededor de la cancha y las cubiertas de las localidades principales.'],
 ['cancha','Nivel cancha','Desde el césped se aprecian las dimensiones relativas del campo, los accesos y la altura de las graderías.'],
 ['frenteAndes','Tribuna Andes','El mosaico CALAMA se integra a los asientos de esta tribuna. El modelo conserva las posiciones numeradas.'],
 ['frentePacifico','Pacífico y VIP','Se distinguen la tribuna principal, el sector VIP, los palcos y las casetas de transmisión.'],
 ['frontalNorte','Galería Norte','La distribución de asientos y escaleras se combina con el mosaico IMC.'],
 ['frontalSur','Galería Sur','Observa las graderías, sus salidas y el marcador ubicado en la parte superior.'],
 ['bancas','Bancas y túnel','Desde el nivel de juego se reconocen los sectores destinados a los equipos y el acceso al túnel.'],
 ['aerea','Cubiertas desde el aire','La perspectiva elevada permite comparar los techos, la planta del estadio y las uniones entre tribunas.']
 ]},
 {id:'arquitectura',title:'Arquitectura y detalles',stops:[
 ['butacas','Butacas de Andes','Detalle de la carcasa, los respaldos y los anclajes representados en el modelo.'],
 ['salidaAndes','Salida de Andes','Las aberturas de circulación incorporan escaleras y protecciones metálicas en sus bordes.'],
 ['pasilloAndes','Circulación inferior','La vista muestra el espacio bajo los peldaños y la continuidad de los accesos abiertos.'],
 ['estructuraAndes','Estructura de hormigón','Los pilares y vigas inclinadas sostienen visualmente las graderías posteriores; su modulación es aproximada.'],
 ['cubiertaSuperior','Retícula metálica','Se aprecian los perfiles y arriostramientos de la cubierta cobriza.'],
 ['pasarelaTecnica','Pasarela técnica','En Pacífico, la pasarela reúne barandas, ventanales y espacios técnicos representados de forma aproximada.'],
 ['tunel','Túnel de jugadores','La cámara interior permite inspeccionar el acceso desde los espacios inferiores hacia la cancha.']
 ]},
 {id:'exterior',title:'Exteriores y entorno urbano',stops:[
 ['plaza','Plaza y escalinatas','Recorre visualmente la explanada y sus cambios de nivel junto a Pacífico.'],
 ['portones','Accesos exteriores','Los portones, umbrales y cierres perimetrales delimitan el acceso al recinto.'],
 ['matta','Fachada Matta','La piel metálica cobriza y el hormigón visible forman parte de la envolvente exterior.'],
 ['arcadaSur','Bajo Galería Sur','Observa los soportes, vanos abiertos y cerramientos del bajo graderío.'],
 ['paseoBilbao','Entorno Bilbao','El modelo representa calles, veredas, arbolado y circulaciones de manera esquemática.'],
 ['parqueAcuatico','Parque acuático','El recinto contiguo incluye una piscina principal, piscina infantil y áreas de descanso aproximadas.'],
 ['entornoAereo','Vista urbana','La última parada reúne el estadio, su entorno y las vías principales representadas.']
 ]}
];
export const STOP_MS=12000;
export function newTour(id){
 const tour=tours.find(t=>t.id===id);
 return tour?{id,index:0,playing:false,elapsed:0}:null;
}
export function tourStep(state,action,value=0){
 if(!state)return null;
 const n=tours.find(t=>t.id===state.id)?.stops.length||0;
 if(!n)return null;
 if(action==='stop')return null;
 if(action==='pause')return {...state,playing:false};
 if(action==='play')return {...state,playing:true,elapsed:state.elapsed>=STOP_MS?0:state.elapsed};
 if(action==='next'||action==='prev')return {...state,index:Math.max(0,Math.min(n-1,state.index+(action==='next'?1:-1))),elapsed:0};
 if(action==='tick'&&state.playing){
  const elapsed=state.elapsed+Math.max(0,Math.min(250,Number(value)||0));
  if(elapsed<STOP_MS)return {...state,elapsed};
  if(state.index===n-1)return {...state,playing:false,elapsed:STOP_MS};
  return {...state,index:state.index+1,elapsed:0};
 }
 return state;
}
export function setupTours({select,start,panel,title,description,position,progress,prev,next,play,stop,onView,onStart}){
 let state=null,last=-Infinity;
 for(const t of tours){const o=document.createElement('option');o.value=t.id;o.textContent=t.title+' · '+t.stops.length+' paradas';select.append(o);}
 function draw(){
  panel.hidden=!state;
  if(!state)return;
  const tour=tours.find(t=>t.id===state.id),step=tour.stops[state.index];
  title.textContent=step[1];description.textContent=step[2];
  position.textContent=tour.title+' · '+(state.index+1)+'/'+tour.stops.length;
  progress.max=STOP_MS;progress.value=state.elapsed;
  prev.disabled=state.index===0;next.disabled=state.index===tour.stops.length-1;
  play.textContent=state.playing?'Pausar':'Reproducir';play.setAttribute('aria-pressed',String(state.playing));
 }
 function apply(action,value){
  const before=state;state=tourStep(state,action,value);
  if(state&&before&&state.index!==before.index)onView(tours.find(t=>t.id===state.id).stops[state.index][0]);
  draw();
 }
 start.onclick=()=>{state=newTour(select.value);last=-Infinity;if(!state)return;onView(tours.find(t=>t.id===state.id).stops[0][0]);draw();onStart();};
 prev.onclick=()=>apply('prev');next.onclick=()=>apply('next');
 play.onclick=()=>{last=-Infinity;apply(state?.playing?'pause':'play');};stop.onclick=()=>apply('stop');
 document.addEventListener('visibilitychange',()=>{last=-Infinity;if(document.hidden&&state?.playing)apply('pause');});
 return {
  pause(){if(state?.playing)apply('pause');},
  stop(){if(state)apply('stop');},
  update(t){if(!state?.playing){last=-Infinity;return;}if(!Number.isFinite(last)){last=t;return;}if(t-last<100)return;const dt=t-last;last=t;apply('tick',dt);},
  get active(){return !!state}
 };
}
