// Physical-pixel budgets prevent excessive GPU load on high-DPR displays.
export const profiles={low:{ratio:1,pixels:900000,shadow:0},auto:{ratio:2,pixels:2400000,shadow:2048},high:{ratio:3,pixels:5000000,shadow:4096}};
export function renderRatio(mode,w,h,dpr,gpuMax,requested=Infinity){
 const p=profiles[mode]||profiles.auto;
 return Math.max(.35,Math.min(p.ratio,dpr,requested,Math.sqrt(p.pixels/Math.max(1,w*h)),gpuMax/Math.max(1,w,h)));
}
export function shadowResolution(mode,max){
 const desired=(profiles[mode]||profiles.auto).shadow;
 return desired?Math.min(desired,max>=4096?4096:max>=2048?2048:1024):0;
}
