// Local-model seated pelvis underside (.32) mapped to actual cushion top.
export const SEAT_TOP=.15,VIP_TOP=.2525;
export function seatedY(y,vip=false){
 const top=vip?VIP_TOP:SEAT_TOP;
 if(y<=.045)return y;
 if(y<.32)return .045+(y-.045)*(top-.045)/(.32-.045);
 return y-.32+top;
}
export function fanPlacement(seat,standing,jitter=0){
 return {u:seat.u+jitter,y:seat.y+(standing?.004:0),v:seat.v-(standing?.26:.015)};
}
// Integrate the central VIP deck into its existing floor and column grid.
export function vipIntegration(){
 const front=45.05,back=49.25,floor=4.15,bridgeV=39+13*.86-.42,bridgeY=1+13*.49,glassV=bridgeV+2.5;
 const colV=bridgeV+1.8,colTop=bridgeY-.55,deckRow=Math.round((colV-39)/.86),deckBottom=1+deckRow*.49-.32;
 return {front,back,floor,bridgeV,bridgeY,glassV,colV,colTop,deckBottom,
 extension:{front:back,back:glassV+.40,w:20.6},piers:[-13.8,-7.4,7.4,13.8]};
}
