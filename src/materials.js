// Texture upgrades are optional and loaded from the deployment, not a third-party CDN.
export function loadPBR(T,renderer,targets,onResult){
 const loader=new T.TextureLoader();
 function load(url,srgb,repeat){return loader.loadAsync(url).then(t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());return t})}
 const result=Object.fromEntries(Object.keys(targets).map(k=>[k,false]));
 fetch('/materials/manifest.json').then(r=>r.ok?r.json():{}).then(async manifest=>{
 await Promise.all(Object.entries(targets).map(async ([key,config])=>{
 if(!manifest[key])return;
 const loaded=[];
 try{const maps=await Promise.allSettled(['color','normalgl','roughness'].map((m,i)=>load('/materials/'+key+'-'+m+'.jpg',i===0,config.repeat).then(t=>{loaded.push(t);return t})));
 if(maps.some(m=>m.status!=='fulfilled'))throw Error('Incomplete maps');
 const [color,normal,rough]=maps.map(m=>m.value);
 for(const m of config.materials){
 const repeat=config.materialRepeats?.get(m);const textureFor=t=>{if(!repeat)return t;const clone=t.clone();clone.repeat.set(...repeat);clone.needsUpdate=true;return clone;};
 m.map=textureFor(color);m.normalMap=textureFor(normal);m.normalScale.set(config.normal,config.normal);m.bumpMap=null;m.roughnessMap=textureFor(rough);m.roughness=1;const tint=config.pbrColors?.get(m);if(tint!==undefined)m.color.set(tint);m.needsUpdate=true;
 }
 result[key]=true;
 }catch(e){for(const t of loaded)t.dispose();console.warn('PBR fallback',key,e)}
 }));
 onResult(result);
 }).catch(()=>onResult(result));
}

