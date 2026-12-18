// Keep camera, seating and match state in the viewer. This layer only presents it.
export function mountTour(selectView){
 const $=id=>document.getElementById(id), dialog=document.querySelector('dialog.visitor-panel');
 const nav=$('nav-toggle'),map=$('map-toggle'),orbit=$('orbit'),hour=$('hour');
 const dock=document.querySelector('.tour-dock');
 function close(){
  if(!dialog.open)return;
  dialog.close();
  resetDrawer();
 }
 function show(id){
  $('seat-panel').open=id==='seat-panel';
  $('advanced-mode').open=id==='advanced-mode';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
 }
 $('header-seats').onclick=()=>show('seat-panel');
 $('options').onclick=()=>show('advanced-mode');
 $('dismiss').onclick=close;
 dialog.onclick=e=>{
  if(e.target===dialog){
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
  }
  if(e.target.closest('[data-view],#go,#cinema-toggle,#tour-start'))close();
 };
 function resetDrawer(){
  if(dialog.open)return;
  $('advanced-mode').open=false;
  $('seat-panel').open=false;
  if(/^#(seat-panel|advanced-mode|advanced-views|settings-panel)$/.test(location.hash))
   history.replaceState(history.state,'',location.pathname+location.search);
 }
 dialog.addEventListener('close',resetDrawer);
 $('view-picker').addEventListener('change',close);
 const expanded=b=>b.getAttribute('aria-expanded')==='true';
 let resumeWalk=false;
 $('radar').onclick=()=>map.click();
 function sync(){
  $('radar').hidden=!expanded(nav);
  orbit.setAttribute('aria-pressed',String(!expanded(nav)&&!expanded(map)));
  for(const [button,name] of [[nav,'Recorrer'],[map,'Plano']]){
   button.querySelector('span').textContent=name;
   button.title=expanded(button)?'Cerrar '+name.toLowerCase():name;
   button.setAttribute('aria-label',button.title);
  }
 }
 for(const [button,other] of [[nav,map],[map,nav]])button.addEventListener('click',()=>{
  if(button===map&&expanded(map))resumeWalk=expanded(nav);
  if(expanded(button)&&expanded(other)){
   if(button===nav)resumeWalk=false;
   other.click();
  }
  if(button===map&&!expanded(map)&&resumeWalk){
   resumeWalk=false;
   if(!expanded(nav))nav.click();
  }
  sync();
 });
 orbit.onclick=()=>{resumeWalk=false;if(expanded(map))map.click();if(expanded(nav))nav.click();sync()};
 sync();
 const shortcut=()=>{
  $('crowd').setAttribute('aria-pressed',$('match').getAttribute('aria-pressed'));
  $('sunlight').title='Horario · '+hour.selectedOptions[0].text;
  $('sunlight').setAttribute('aria-label',$('sunlight').title+' · Cambiar');
  $('sunlight').dataset.time=hour.value;
 };
 $('crowd').onclick=()=>$('match').click();
 new MutationObserver(shortcut).observe($('match'),{attributes:true,attributeFilter:['aria-pressed']});
 hour.addEventListener('change',shortcut);
 $('sunlight').onclick=()=>{
  hour.selectedIndex=(hour.selectedIndex+1)%hour.options.length;
  hour.dispatchEvent(new Event('change',{bubbles:true}));
  const info=$('time-info');info.textContent=hour.selectedOptions[0].text;info.hidden=false;
  clearTimeout(timer);timer=setTimeout(()=>info.hidden=true,1500);
 };
 let timer;
 shortcut();
 dock.onclick=e=>{const b=e.target.closest('[data-place]');if(b)selectView(b.dataset.place)};
 $('ground-step').onclick=()=>{
  const mode=$('nav-mode');
  if(document.querySelector('.stage.is-overview'))selectView('exterior');
  mode.value=mode.value==='walk'?'protected':'walk';
  mode.dispatchEvent(new Event('change',{bubbles:true}));
 };
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!dialog.open&&expanded(map))map.click();
 });
 function place(key){
  for(const region of $('mini-map').querySelectorAll('[data-map-view]')){
   region.setAttribute('aria-current',String(region.dataset.mapView===key));
  }
  if(expanded(map))map.click();
  for(const b of dock.children){
   const active=b.dataset.place===key;
   b.setAttribute('aria-pressed',String(active));
   if(active)dock.scrollLeft=b.offsetLeft+(b.offsetWidth-dock.clientWidth)/2;
  }
 }
 return {place,show,ready(){
  shortcut();
  const cover=$('arrival');
  cover.classList.add('depart');setTimeout(()=>cover.remove(),440);
  $('status').dataset.ready='true';
 }};
}
