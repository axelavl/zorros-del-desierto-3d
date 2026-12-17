// Visual reconstruction from supplied images 99333, 99334, 99358, 99369
// and the exterior footage in 99383. Dimensions and perforations are estimates.
export function galleryScreenLayout(g){
 const deck=1+(g.rows-1)*g.rise,base=deck+g.rearScreenBaseOffset,top=base+g.rearScreenHeight;
 const count=20,edge=g.length/2,width=g.length/count,v=g.front+g.rows*g.depth+.09;
 const rails=[0,.31,.65,1].map(t=>base+(top-base)*t);
 const bays=Array.from({length:count},(_,i)=>({a:-edge+i*width,b:-edge+(i+1)*width,diagonal:i%2===0?1:-1,cross:i%4===2}));
 return {deck,base,top,v,edge,width,count,rails,bays};
}
// Vertical pressed ribs with narrow punched slots, denser near the lower edge.
// Return true only for genuine apertures; the slots are not opaque stripes.
export function panelSample(u,v){
 const col=u*32,phase=col-Math.floor(col);
 const row=v*29+(Math.floor(col)%2)*.5,along=row-Math.floor(row);
 const dense=v<.27;
 const open=phase>(dense?.36:.22)&&phase<(dense?.64:.78)&&along>.10&&along<.90;
 const ridge=Math.exp(-Math.pow((phase-.08)*20,2));
 return {open,ridge,dense};
}
export function createGalleryPanelMaterial(T,anisotropy=1){
 const w=1024,h=512,alpha=new Uint8Array(w*h*4),tone=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const s=panelSample((x+.5)/w,(y+.5)/h),i=(y*w+x)*4;
  const a=s.open?0:255;
  alpha[i]=alpha[i+1]=alpha[i+2]=a;alpha[i+3]=255;
  const weather=.965+.025*Math.sin(x*.023+y*.016)+.010*Math.sin(x*.17-y*.07);
  const c=Math.round(Math.min(255,(217+30*s.ridge)*(s.dense?.91:1)*weather));
  tone[i]=c;tone[i+1]=Math.round(c*.97);tone[i+2]=Math.round(c*.95);tone[i+3]=255;
 }
 function tex(data,color=false){
  const t=new T.DataTexture(data,w,h,T.RGBAFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=anisotropy;
  if(color)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;
 }
 // A single two-sided sheet, no duplicated transparent box faces. Filtered
 // alpha preserves a view through the screen even at a distant camera.
 return new T.MeshStandardMaterial({color:0x9a8173,map:tex(tone,true),alphaMap:tex(alpha),transparent:true,opacity:.97,alphaTest:.055,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,roughness:.85,metalness:.19});
}
export function addGalleryPanels(T,scene,g,{S,beam,world,concrete,frame,bracing,material}){
 const q=galleryScreenLayout(g),geometry=T?new T.PlaneGeometry(q.width-.027,q.top-q.base-.045):null;
 let sheets=0,diagonals=0;
 for(const side of [-2,2]){
  // A shallow concrete edge anchors the panel along the uppermost slab.
  const rear=g.front+g.rows*g.depth-.43;
  S(side,0,q.deck-.13,(rear+q.v+.09)/2,g.length,.26,q.v+.09-rear,concrete);
  const L=(u,y,U,Y,r,m=frame)=>beam(world(side,u,y,q.v-.085),world(side,U,Y,q.v-.085),r,m);
  for(const y of q.rails)L(-q.edge,y,q.edge,y,.085);
  for(const [i,bay] of q.bays.entries()){
   const {a,b,diagonal,cross}=bay;
   if(T&&scene){
    const mesh=new T.Mesh(geometry,material);
    mesh.position.set(...world(side,(a+b)/2,(q.base+q.top)/2,q.v));
    mesh.rotation.y=side===2?Math.PI/2:-Math.PI/2;
    mesh.receiveShadow=true;scene.add(mesh);
   }
   // Structural profiles on the stadium side. The thin sheet remains visible
   // between vertical posts and three horizontal openings.
   L(a,q.base,a,q.top,.13);
   const mid=(a+b)/2;
   L(mid,q.base+.045,mid,q.top-.045,.039,bracing);
   if(diagonal>0)L(a,q.base+.065,b,q.top-.065,.065,bracing);
   else L(a,q.top-.065,b,q.base+.065,.065,bracing);
   diagonals++;
   if(cross){L(a,q.top-.065,b,q.base+.065,.065,bracing);diagonals++;}
   sheets++;
  }
  L(q.edge,q.base,q.edge,q.top,.13);
 }
 return {sheets,diagonals,perStand:q.count,rails:q.rails.length,base:q.base,top:q.top};
}
export const galleryPanelViews={
 panelesSur:{name:'Sur · paneles superiores y marcador',p:[-70,13.0,-11.5],t:[-76.15,12.25,-4]},
 panelesNorte:{name:'Norte · paneles superiores',p:[70,13.0,11.5],t:[76.15,12.25,4]}
};
