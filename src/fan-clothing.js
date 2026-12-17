// Original supporter apparel details, not a replica of an official jersey.
// Applied only to nearby existing torsos; no meshes or new crowd batches.
export function fanClothingStyle(k){
 return ['collar','sleeve','horizontal','jacket','collar','zipper','jacket','panel','horizontal','zipper','jacket','panel','collar','panel','horizontal','zipper'][k%16]||'collar';
}
export function fanClothingTone(k,x,y,z){
 const style=fanClothingStyle(k);
 // Local ellipsoid normalised coordinates. Small shades read as fabric,
 // a vertical closure or contrasting bands, not repeated sponsor graphics.
 if(style==='panel'&&Math.abs(x)>.64)return .72;
 if(style==='horizontal'&&y>-.26&&y<-.04)return .78;
 if(style==='jacket'&&y<.28&&y>-.08)return .86;
 if(style==='zipper'&&z>.15&&Math.abs(x)<.10)return .55;
 if(style==='sleeve'&&Math.abs(x)>.76&&y>.15)return .80;
 if(y>.74&&Math.abs(x)<.36&&Math.abs(z)>.30)return .74;
 return .96+.04*Math.cos(x*3+y*2);
}
