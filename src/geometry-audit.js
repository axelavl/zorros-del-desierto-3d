// Exact deduplication only within the same material/shadow group.
export function primitiveKey(values){return values.map(v=>Object.is(v,-0)?0:v).join(',');}
export function boxKey(values){return primitiveKey(values);}
export function beamKey(a,b,width){const A=primitiveKey(a),B=primitiveKey(b);return (A<B?A+'|'+B:B+'|'+A)+'|'+width;}
export function validBox(v){return v.length===7&&v.every(Number.isFinite)&&v[3]>0&&v[4]>0&&v[5]>0;}
export function validBeam(a,b,r){return a.length===3&&b.length===3&&[...a,...b,r].every(Number.isFinite)&&r>0&&Math.hypot(...a.map((v,i)=>v-b[i]))>1e-8;}
export function deduplicate(items,key,valid){
 const seen=new Set(),kept=[];let duplicates=0,invalid=0;
 for(const item of items){if(!valid(item)){invalid++;continue;}const id=key(item);if(seen.has(id)){duplicates++;continue;}seen.add(id);kept.push(item);}
 return {items:kept,duplicates,invalid};
}
export function auditGroups(groups,beams){
 const result={boxesBefore:0,boxesAfter:0,beamsBefore:0,beamsAfter:0,duplicates:0,invalid:0};
 for(const g of groups.values()){
  result.boxesBefore+=g.a.length;
  const r=deduplicate(g.a,boxKey,validBox);g.a=r.items;
  result.boxesAfter+=g.a.length;result.duplicates+=r.duplicates;result.invalid+=r.invalid;
 }
 for(const g of beams.values()){
  result.beamsBefore+=g.items.length;
  const r=deduplicate(g.items,v=>beamKey(v.a,v.b,v.r),v=>validBeam(v.a,v.b,v.r));g.items=r.items;
  result.beamsAfter+=g.items.length;result.duplicates+=r.duplicates;result.invalid+=r.invalid;
 }
 return result;
}
