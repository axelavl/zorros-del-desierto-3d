// Lighting inspired by the supplied night photos: four pairs per long stand.
// No third-party photographic assets; the glare is a generated optical approximation.
export function createStadiumLights(T,scene){
 const group=new T.Group();group.visible=false;scene.add(group);
 const c=document.createElement('canvas');c.width=c.height=128;
 const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.07,'rgba(244,249,255,.95)');g.addColorStop(.17,'rgba(213,232,255,.34)');g.addColorStop(.40,'rgba(163,194,244,.075)');g.addColorStop(1,'rgba(143,181,240,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const glowMat=new T.SpriteMaterial({map,color:0xffffff,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,toneMapped:false});
 const emitters=[],lights=[];
 function pair(side,u,y,v){
  // One broad beam per pair, not one costly light per individual lamp.
  const sign=Math.sign(side),light=new T.SpotLight(0xeaf1ff,6900,175,.84,.74,2);
  light.position.set(u,y-.45,sign*(v-.9));light.target.position.set(u*.62,0,-sign*8);
  light.castShadow=false;group.add(light,light.target);lights.push(light);
 }
 function glow(p){const sprite=new T.Sprite(glowMat);sprite.position.set(...p);sprite.scale.set(5.1,5.1,1);group.add(sprite);emitters.push(sprite)}
 function setActive(active){group.visible=active}
 return {pair,glow,setActive,lights,emitters};
}
