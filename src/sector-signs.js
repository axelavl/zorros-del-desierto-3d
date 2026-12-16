// Optional virtual orientation labels based on numbered seats, not a survey of physical signs.
export function sectorLabels(plan){
 const labels=[];
 for(const [key,side] of [['andes',1],['pacifico',-1]]){
  for(const sector of plan[key]){
   const row=sector.rows[0];if(!row?.length)continue;
   const u=((Math.min(...row)+Math.max(...row))/2-114.5)*.48;
   labels.push({side,u,sector:sector.section,text:(side===1?'ANDES':'PACÍFICO')+' · '+sector.section});
  }
 }
 return labels;
}
export function addSectorSigns(T,scene,renderer,plan,world){
 const labels=sectorLabels(plan),group=new T.Group();scene.add(group);
 const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');
 const cols=4,w=256,h=128;
 labels.forEach((p,i)=>{
  const x=i%cols*w,y=Math.floor(i/cols)*h;
  ctx.fillStyle='#263735';ctx.fillRect(x+3,y+3,w-6,h-6);
  ctx.strokeStyle='#e1e6dd';ctx.lineWidth=3;ctx.strokeRect(x+7,y+7,w-14,h-14);
  ctx.fillStyle='#f0f0e7';ctx.font='bold 27px Arial';ctx.textAlign='center';ctx.fillText(p.text,x+w/2,y+72,w-20);
 });
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const mat=new T.MeshBasicMaterial({map:tex,side:T.FrontSide,toneMapped:false});
 for(let i=0;i<labels.length;i++){
  const p=labels[i],g=new T.PlaneGeometry(1.38,.28),uv=g.attributes.uv,x=i%cols*w,y=Math.floor(i/cols)*h;
  for(let j=0;j<uv.count;j++)uv.setXY(j,(x+uv.getX(j)*w)/1024,1-(y+(1-uv.getY(j))*h)/512);
  const m=new T.Mesh(g,mat);m.position.set(...world(p.side,p.u,.82,38.68));m.rotation.y=p.side===1?Math.PI:0;group.add(m);
 }
 group.visible=false;
 return {count:labels.length,setVisible(v){group.visible=v}};
}
