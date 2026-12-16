// Preserve every instance and its world transform. Spatial grouping permits
// Three.js frustum culling on each batch, not an entire city-spanning mesh.
export function spatialBatches(items,center,cell=75){
 if(!Number.isFinite(cell)||cell<=0)throw new Error('Invalid cell size');
 const map=new Map();
 for(let i=0;i<items.length;i++){
  const item=items[i],[x,z]=center(item);
  if(!Number.isFinite(x)||!Number.isFinite(z))throw new Error('Invalid instance center');
  const key=Math.floor(x/cell)+':'+Math.floor(z/cell);
  if(!map.has(key))map.set(key,[]);
  map.get(key).push({item,index:i});
 }
 return [...map.values()];
}
// A cached detailed batch can be evicted once it is far and has been idle.
// A hidden match may discard all detailed buffers immediately.
export function evictDetail(lod,elapsed,active=true,limit=12000){
 return !active||(lod===0&&elapsed>=limit);
}
