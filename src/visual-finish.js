import {periods} from './solar-light.js';
// Presentation settings, not surveyed lighting measurements.
export function visualLight(mode){
 const p=periods[mode]||periods.day;
 return {hemi:p.hemi,sun:p.power,exposure:p.exposure,env:p.env,contact:p.base==='night'?.75:p.base==='evening'?.92:1};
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

