import {periods} from './solar-light.js';
export function parseSeatLink(params,plan){
 const tab=params.get('tribuna'),s=params.get('sector'),r=params.get('fila'),n=params.get('butaca');
 if(!['andes','pacifico','vip'].includes(tab)||![s,r,n].every(v=>typeof v==='string'&&/^\d{1,4}$/.test(v)))return null;
 const sector=Number(s),row=Number(r),seat=Number(n),section=plan[tab]?.find(q=>q.section===sector);
 if(!section?.rows[row]?.includes(seat))return null;
 return {tab,sector,row,seat};
}
export function linkFields(target,settings={}){
 const fields=target?.tab?{tribuna:target.tab,sector:String(target.sector),fila:String(target.row),butaca:String(target.seat)}:{vista:target?.view||'general'};
 if(settings.hour!=='day'&&Object.hasOwn(periods,settings.hour))fields.hora=periods[settings.hour].url;
 if(['low','auto','high'].includes(settings.quality))fields.calidad=settings.quality;
 if(settings.match===false)fields.partido='0';
 return fields;
}
export function viewLink(base,target,settings={}){
 const url=new URL(base);url.search='';url.hash='';
 for(const [k,v] of Object.entries(linkFields(target,settings)))url.searchParams.set(k,v);
 return url.toString();
}
export function setupShare({button,field,feedback,getLink}){
 button.onclick=async()=>{
  const url=getLink();field.value=url;field.hidden=false;
  try{if(!navigator.clipboard?.writeText)throw Error('clipboard unavailable');await navigator.clipboard.writeText(url);feedback.textContent='Enlace copiado';}
  catch{field.focus();field.select();feedback.textContent='Selecciona y copia el enlace';}
 };
 return {reset(){field.hidden=true;field.value='';feedback.textContent='';}};
}

