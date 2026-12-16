import {scenes} from './scenes.js';
const $=id=>document.getElementById(id),stage=$('stage'),pic=$('picture'),photo=$('photo'),hotspots=$('hotspots'),local=new Map();
const params=new URLSearchParams(location.search);let current=scenes[0],scale=1,x=0,y=0,baseW=0,baseH=0,ready=false,serial=0;
const allowed=new Set(scenes.map(s=>s.id)),nav=$('sectors');
for(const s of scenes){const b=document.createElement('button');b.textContent=s.title;b.dataset.scene=s.id;b.onclick=()=>choose(s.id);nav.append(b)}
function bounds(){const w=stage.clientWidth,h=stage.clientHeight;const fix=(n,size,extent)=>size<=extent?(extent-size)/2:Math.min(0,Math.max(extent-size,n));x=fix(x,baseW*scale,w);y=fix(y,baseH*scale,h);pic.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';}
function fit(){if(!ready)return;const ratio=Math.min(stage.clientWidth/photo.naturalWidth,stage.clientHeight/photo.naturalHeight);baseW=photo.naturalWidth*ratio;baseH=photo.naturalHeight*ratio;pic.style.width=baseW+'px';pic.style.height=baseH+'px';bounds()}
function zoom(next,cx=stage.clientWidth/2,cy=stage.clientHeight/2){if(!ready)return;const old=scale;scale=Math.min(3.5,Math.max(1,next));x=cx-(cx-x)*scale/old;y=cy-(cy-y)*scale/old;bounds()}
function choose(id,replace=true){current=scenes.find(s=>s.id===id)||scenes[0];const t=++serial;ready=false;scale=1;x=y=0;photo.style.visibility='hidden';hotspots.replaceChildren();$('missing').hidden=true;$('title').textContent=current.title;$('description').textContent=current.desc;$('caption').textContent=current.title;const viewMap={'acceso-pacifico':'acceso',sur:'arbol',exterior:'acceso',noche:'andes'};const view=viewMap[current.id]||current.id;$('advanced').href='/3d.html?vista='+encodeURIComponent(view)+(current.id==='noche'?'&hora=noche':'');
for(const b of nav.children){const selected=b.dataset.scene===current.id;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))}
if(replace){const u=new URL(location.href);u.searchParams.set('escena',current.id);history.replaceState(null,'',u)}
const source=local.get(current.id)||'/panos/'+current.id+'.jpg?v=R17';const check=new Image();
check.onload=()=>{if(t!==serial)return;photo.onload=()=>{if(t!==serial)return;ready=true;photo.style.visibility='visible';fit();for(const [dest,label,left,top] of current.links){const b=document.createElement('button');b.className='hotspot';b.textContent=label;b.style.left=left+'%';b.style.top=top+'%';b.onclick=()=>choose(dest);hotspots.append(b)}};photo.alt='Reconstrucción ilustrativa: '+current.title;photo.src=source};
check.onerror=()=>{if(t!==serial)return;$('missing').hidden=false;};
check.src=source;
}
$('plus').onclick=()=>zoom(scale*1.23);$('minus').onclick=()=>zoom(scale/1.23);$('reset').onclick=()=>{scale=1;fit()};
const fingers=new Map();let prevPinch=0;
pic.addEventListener('pointerdown',e=>{if(!ready||e.target.closest('button'))return;pic.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);prevPinch=0});
pic.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;const old=fingers.get(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size===1){x+=e.clientX-old[0];y+=e.clientY-old[1];bounds()}else if(fingers.size===2){const [a,b]=fingers.values(),dist=Math.hypot(a[0]-b[0],a[1]-b[1]),r=stage.getBoundingClientRect();if(prevPinch)zoom(scale*dist/prevPinch,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);prevPinch=dist}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])pic.addEventListener(event,e=>{fingers.delete(e.pointerId);prevPinch=0});
stage.addEventListener('wheel',e=>{if(!ready)return;e.preventDefault();const r=stage.getBoundingClientRect();zoom(scale*(e.deltaY<0?1.12:1/1.12),e.clientX-r.left,e.clientY-r.top)},{passive:false});
$('import').onclick=$('import2').onclick=()=>$('files').click();
$('files').onchange=()=>{for(const f of $('files').files){const id=f.name.replace(/\.[^.]+$/,'');if(!allowed.has(id)||!( /^image\/(jpeg|png|webp)$/.test(f.type)||(!f.type&&/\.(jpg|jpeg|png|webp)$/i.test(f.name))))continue;if(local.has(id))URL.revokeObjectURL(local.get(id));local.set(id,URL.createObjectURL(f))}choose(local.has(current.id)?current.id:local.keys().next().value||current.id)};
new ResizeObserver(fit).observe(stage);choose(params.get('escena')||'general',false);