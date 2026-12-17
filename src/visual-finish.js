// Presentation settings, not surveyed lighting measurements.
export function visualLight(mode){
 if(mode==='night')return {hemi:.28,sun:0,exposure:1.02,env:.075,contact:.75};
 if(mode==='evening')return {hemi:.61,sun:1.55,exposure:1.07,env:.22,contact:.92};
 return {hemi:.72,sun:3.55,exposure:1.00,env:.39,contact:1};
}
// A shallow gradient on the upper part of an existing concrete riser.
// The strip never spans a cut opening: its width comes from splitDeck.
export function riserContact(side,u,w,y,v){
 if(y<1.48||w<=.18)return null;
 return {side,u,w:w-.025,y:y-.102,v:v-.456,h:.184,
 angle:side===1?Math.PI:side===-1?0:side===2?-Math.PI/2:Math.PI/2};
}
export function glassGroupKey(item,span=12){
 return Math.floor(item[0]/span)+':'+Math.round(item[1]/1.5)+':'+Math.round(item[2]/1.5);
}

