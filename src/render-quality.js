import {photoFrameBudget} from './photo-pipeline.js';
// Physical-pixel budgets for high-DPR displays; no device-specific FPS claims.
export const profiles={low:{ratio:1,pixels:900000,shadow:0},auto:{ratio:2,pixels:2400000,shadow:2048},high:{ratio:2.5,pixels:photoFrameBudget(false),shadow:4096}};
export function qualityProfile(mode,mobile=false,eco=false){
 if(eco)return profiles.low;
 if(mode==='high'&&mobile)return {ratio:2,pixels:photoFrameBudget(true),shadow:2048};
 if(mode==='auto'&&mobile)return {ratio:1.5,pixels:1350000,shadow:1024};
 return profiles[mode]||profiles.auto;
}
export function renderRatio(mode,w,h,dpr,gpuMax,requested=Infinity,mobile=false,eco=false){
 const p=qualityProfile(mode,mobile,eco);
 return Math.min(gpuMax/Math.max(1,w,h),Math.max(.35,Math.min(p.ratio,dpr,requested,Math.sqrt(p.pixels/Math.max(1,w*h)))));
}
export function shadowResolution(mode,max,mobile=false,eco=false){
 const desired=qualityProfile(mode,mobile,eco).shadow;
 return desired?Math.min(desired,max>=4096?4096:max>=2048?2048:max>=1024?1024:Math.max(0,max)):0;
}
// Preserve frame cadence on 60/90/120 Hz screens instead of rounding each interval.
export function frameDeadline(t,next,interval){
 if(!Number.isFinite(next)||t-next>interval*3)return {draw:true,next:t+interval};
 if(t+1<next)return {draw:false,next};
 return {draw:true,next:next+interval};
}

