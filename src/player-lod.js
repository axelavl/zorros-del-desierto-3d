// A distant footballer occupies few pixels; preserve the silhouette and kit,
// but avoid facial/boot microgeometry. Hysteresis prevents visible toggling.
export function playerDetail(distance,quality='auto',mobile=false,previous=false){
 const radius=quality==='low'?8:quality==='high'?38:mobile?17:27;
 return !Number.isFinite(distance)||distance<=radius+(previous?3:-1);
}
