import {floodlightProfile,floodlightTarget,haloFacing} from './twilight.js';
// Lighting inspired by the supplied night photos: four pairs per long stand.
// No third-party photographic assets; the glare is a generated optical approximation.
export function createStadiumLights(T,scene){
 const group=new T.Group();group.visible=false;scene.add(group);
 const c=document.createElement('canvas');c.width=c.height=128;
 const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.07,'rgba(244,249,255,.95)');g.addColorStop(.17,'rgba(224,237,255,.38)');g.addColorStop(.40,'rgba(163,194,244,.10)');g.addColorStop(1,'rgba(143,181,240,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const glowMat=new T.SpriteMaterial({map,color:0xffffff,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,depthTest:true,toneMapped:false});
 const emitters=[],lights=[];let mode='night',quality='auto';
 function pair(side,u,y,v){
  // One broad beam per pair, not one costly light per individual lamp.
  const sign=Math.sign(side),light=new T.SpotLight(0xeef3ff,9500,165,.78,.68,2);
  light.position.set(u,y-.45,sign*(v-.9));light.target.position.set(...floodlightTarget(side,u));
  light.castShadow=false;group.add(light,light.target);lights.push(light);
 }
 function glow(p){const sprite=new T.Sprite(glowMat.clone());sprite.position.set(...p);sprite.scale.set(3.3,3.3,1);group.add(sprite);emitters.push(sprite)}
 function refresh(){
  const night=mode==='night',p=floodlightProfile(mode);glowMat.opacity=p.haloOpacity;
 for(const sprite of emitters){sprite.scale.set(p.haloSize*.84,p.haloSize*1.15,1);sprite.material.opacity=p.haloOpacity;}
 for(const light of lights){light.intensity=p.intensity;light.angle=p.angle;light.penumbra=p.penumbra;light.castShadow=false;}
  // Two representative banks supply cached architectural shadow maps at HD.
  // Avoid rendering eight independent shadow maps on a phone.
  if(group.visible&&quality==='high'&&night)for(const light of [lights[1],lights[5]])if(light){
   light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.bias=-.00015;light.shadow.normalBias=.045;light.shadow.camera.near=2;light.shadow.camera.far=115;light.shadow.needsUpdate=true;
  }
 }
 function setActive(active,m='night'){group.visible=active;mode=m;refresh();}
 function setQuality(q){quality=q;refresh();}
 function updateView(camera){
  if(!group.visible)return;
  const eye=camera.position.toArray(),p=floodlightProfile(mode);
  for(const sprite of emitters){const a=sprite.position.toArray();sprite.material.opacity=p.haloOpacity*haloFacing(Math.sign(a[2]),a,eye);}
 }
 return {pair,glow,setActive,setQuality,updateView,lights,emitters};
}

