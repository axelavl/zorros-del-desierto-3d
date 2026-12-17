// Real crest artwork: Bdzu, CC BY-SA 4.0, Wikimedia Commons.
// https://commons.wikimedia.org/wiki/File:Escudo_cobreloa.svg
// Kit graphics are original procedural interpretations of the 2026 store photos.
// The match is fictional; no endorsement, player likenesses or historical result.
export const crestPath='/branding/cobreloa.svg';
export const kitModes={home:{name:'Local 2026',shirt:0xf56b16,short:0xef6419,ink:'#fff7e9',base:'#f97816'},away:{name:'Visita 2026',shirt:0xf3f3ee,short:0xf0f1ec,ink:'#f36a16',base:'#ebeeec'}};
export const advertising=[
 ['MINERA EL ABRA','#206699','#fff','heavy'],['GATORADE','#e96d25','#fff','italic'],
 ['SIKER','#faf9f5','#22252a','heavy'],['CHIER','#f3f3ef','#2b4c7a','wide'],
 ['TASSARA RENTAL','#f5f3ed','#30332e','heavy'],['JetSMART','#f7f6f4','#253345','jet'],
 ['NORTH CLOTHES','#f4f1e8','#513d35','serif'],['Pro-Runners','#f4f1e9','#b54545','italic'],
 ['NOBEL DENT','#f7f5ef','#303d52','wide'],['SUNWORK','#232523','#dcf074','italic'],
 ['SERVING','#f2f2ec','#227b96','wide'],['CODELCO','#e76a22','#fff','heavy'],
 ['TIENDACOBRELOA.CL','#b84d22','#fff','heavy'],['COBRELOA · CALAMA','#ef7626','#fff','crest']
];
export const normalizeKit=mode=>mode==='away'?'away':'home';
let crestPromise;
export function loadCrest(){
 if(!crestPromise&&typeof Image!=='undefined')crestPromise=new Promise(resolve=>{
  const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=crestPath;
 });
 return crestPromise||Promise.resolve(null);
}
export function drawCrest(ctx,image,x,y,w,h=w){
 if(!image)return false;
 const r=image.naturalWidth/image.naturalHeight||1,aw=Math.min(w,h*r),ah=aw/r;
 ctx.drawImage(image,x+(w-aw)/2,y+(h-ah)/2,aw,ah);return true;
}
const noise=i=>{const n=Math.sin(i*129.17+23.4)*43758.5453;return n-Math.floor(n);};
function word(ctx,t,x,y,size,ink,max=200,font='900'){
 ctx.fillStyle=ink;ctx.font=font+' '+size+'px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y,max);
}
export function paintKit(ctx,mode,crest){
 mode=normalizeKit(mode);
 const k=kitModes[mode],home=mode==='home',w=1024,h=512;
 ctx.fillStyle=k.base;ctx.fillRect(0,0,w,h);
 // Irregular triangular facets visible on the official 2026 shirts.
 const colors=home?['#f66b15','#ff811a','#ff9a13','#ffb219','#ef5c15','#ff7611','#f97717']:['#f5f5ef','#e7eae8','#dce3e2','#f5f4f1','#d7e0e0','#e2e5e2'];
 let i=1;
 for(let y=-44;y<h;y+=57)for(let x=-44;x<w;x+=61){
  const dx=(noise(i++)-.5)*32,dy=(noise(i++)-.5)*33;
  for(const tri of [[[x,y],[x+61,y],[x+30+dx,y+29+dy]],[[x+61,y],[x+61,y+57],[x+30+dx,y+29+dy]],[[x+61,y+57],[x,y+57],[x+30+dx,y+29+dy]],[[x,y+57],[x,y],[x+30+dx,y+29+dy]]]){
   ctx.beginPath();tri.forEach(([a,b],j)=>j?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fillStyle=colors[Math.floor(noise(i++)*colors.length)];ctx.fill();
  }
 }
 // Darker collar seam and fine sleeve/hem edge. Surface is original artwork.
 ctx.strokeStyle=home?'#e95c12':'#d4d7d3';ctx.lineWidth=11;
 ctx.beginPath();ctx.moveTo(212,15);ctx.lineTo(256,65);ctx.lineTo(300,15);ctx.stroke();
 ctx.fillStyle=home?'#f05b11':'#f36e1f';ctx.fillRect(0,493,1024,8);
 // Chest: front centred at U=.25 (LatheGeometry phiStart=-pi/2).
 const ink=k.ink;
 word(ctx,'SIKER',210,123,22,ink,64);word(ctx,'CODELCO',256,89,17,ink,76);
 drawCrest(ctx,crest,283,93,48,51);
 ctx.strokeStyle=ink;ctx.lineWidth=12;ctx.beginPath();ctx.arc(256,220,50,-.65,Math.PI*1.72);ctx.stroke();
 word(ctx,'EL',251,203,28,ink,63,'italic 900');word(ctx,'ABRA',258,238,32,ink,86,'italic 900');
 word(ctx,'Filial de',256,290,16,ink,88,'italic 700');
 word(ctx,'FREEPORT-McMoRan',256,317,17,ink,180);
 word(ctx,'TASSARA',256,370,27,ink,155);word(ctx,'RENTAL',256,398,25,ink,124);
 word(ctx,'CHIER',190,42,19,ink,58);word(ctx,'CHIER',322,42,19,ink,58);
 // Numeric identifiers continue to be supplied by the separate dorsal atlas.
 word(ctx,'COBRELOA',768,71,21,ink,145);
}
export function makeClubKitTexture(T,mode){
 const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');
 paintKit(ctx,mode,null);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 loadCrest().then(crest=>{if(crest){paintKit(ctx,mode,crest);tex.needsUpdate=true;}});
 return tex;
}
export function paintAdvertising(ctx,crest=null){
 // Each row is one independent sign; no photograph is republished.
 advertising.forEach(([name,bg,fg,style],i)=>{
  const y=i*80;ctx.fillStyle=bg;ctx.fillRect(0,y,1024,80);
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font=(style==='italic'?'italic 900':style==='serif'?'bold':'900')+' 46px '+(style==='serif'?'Georgia':'Arial');
  if(style==='crest'){drawCrest(ctx,crest,48,y+7,65,65);ctx.fillText(name,560,y+40,850);}
  else if(style==='jet'){ctx.textAlign='right';ctx.fillStyle='#cf4b36';ctx.fillText('Jet',504,y+40);ctx.textAlign='left';ctx.fillStyle=fg;ctx.fillText('SMART',508,y+40);}
  else if(name==='GATORADE'){ctx.fillStyle='#fff';ctx.fillText('G',120,y+40);ctx.fillText(name,570,y+40,780);}
  else if(name==='MINERA EL ABRA'){ctx.strokeStyle=fg;ctx.lineWidth=5;ctx.beginPath();ctx.arc(130,y+40,26,.4,Math.PI*1.85);ctx.stroke();ctx.fillText(name,565,y+40,820);}
  else ctx.fillText(name,512,y+40,940);
  ctx.fillStyle='rgba(0,0,0,.075)';ctx.fillRect(0,y+76,1024,4);
 });
}
