import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {galleryLayout as G,galleryClear} from '../src/gallery-layout.js';
import {buildGalleryMosaic} from '../src/gallery-mosaic.js';
import {andesRow} from '../src/andes-layout.js';
import {pacificAccess} from '../src/pacifico-layout.js';
import {openPassages,splitDeck} from '../src/open-passages.js';
import {skylineLots,skylineGeometry,reservedUrbanLot} from '../src/urban-context.js';
const plan=JSON.parse(readFileSync(new URL('../src/seat-plan.json',import.meta.url),'utf8'));
test('6685 numbered seats preserved',()=>assert.equal(Object.values(plan).flat().reduce((n,s)=>n+s.rows.flat().length,0),6685));
test('gallery mosaics stay in seat columns',()=>{
 for(const side of [2,-2]){
  const m=buildGalleryMosaic(G,galleryClear,side);
  assert.equal(m.panels.map(p=>p.word).join(''),side===2?'IMC':'ZDELD');
  for(const key of m.pixels){const [r,j]=key.split(':').map(Number);assert.equal(galleryClear(m.columns[j],r),false);}
 }
});
test('passages retain positive width and headroom',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),p=pacificAccess(plan.pacifico),all=openPassages(rows,p,G);
 for(const list of Object.values(all))for(const v of list){
  assert.ok(v.h>v.l&&1+(v.last+1)*.49-.40-v.floor>2);
  assert.ok(splitDeck(v.l,v.h,v.last+1,list).every(k=>k.bridge));
 }
});
test('skyline volumes finite and parcels reserved',()=>{
 const g=skylineGeometry();assert.equal(g.buildings.length,skylineLots.length);
 for(const a of [...g.buildings,...g.roofs,...g.windows])assert.ok([a.x,a.y,a.z,a.w,a.h,a.d].every(Number.isFinite)&&a.w>0&&a.h>0&&a.d>0);
 for(const p of skylineLots)assert.ok(reservedUrbanLot(p.x,p.z,p.w,p.d));
});

import {sectorLabels} from '../src/sector-signs.js';
test('virtual sector signs follow numbered first rows',()=>{const labels=sectorLabels(plan);assert.equal(labels.length,14);for(const a of labels){assert.ok(Number.isFinite(a.u)&&Math.abs(a.u)<55);assert.ok(a.sector>=1&&a.sector<=7);}});

import {portalCrown,addPortalCrowns} from '../src/access-rails.js';
import {rearSupports,addMattaFrontage} from '../src/matta-frontage.js';
test('every recessed exit has a crown guard on the upper deck edge',()=>{
 const a=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),p=pacificAccess(plan.pacifico),all=openPassages(a,p,G);
 const counts=addPortalCrowns(all,{S:()=>{},beam:()=>{},world:(side,u,y,v)=>[u,y,v],steel:{},fenceMesh:{}});
 assert.equal(Object.values(counts).reduce((x,y)=>x+y,0),18);
 for(const list of Object.values(all))for(const p of list){const c=portalCrown(p);assert.ok(c.l<p.l&&c.h>p.h&&c.y>p.floor+2&&c.v>p.front+(p.last+1)*.86-.43);}
 for(const u of rearSupports(all[-2]))assert.ok(!all[-2].some(p=>u>p.l-.39&&u<p.h+.39));
});

import {arcadeSpecs,openRearDeck,arcadeSupports,addRearArcade} from '../src/rear-arcade.js';
test('rear arcade supports avoid exit footprints and preserve front deck',()=>{
 const a=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),p=pacificAccess(plan.pacifico),all=openPassages(a,p,G);
 for(const side of [-1,1,2]){
  const spec=arcadeSpecs[side],us=arcadeSupports(side,all[side]);
  assert.ok(us.length>5);
  assert.equal(openRearDeck(side,spec.first-1),false);
  assert.equal(openRearDeck(side,spec.first),true);
  for(const u of us)assert.ok(!all[side].some(p=>u>p.l-.429&&u<p.h+.429));
 }
 assert.equal(openRearDeck(-1,12),false);assert.equal(openRearDeck(-1,13),true);
});

import {roofGrid} from '../src/roof-grid.js';
test('roof grid has two continuous depth bays per module',()=>{const g=roofGrid(-56.5,56.5,44.06,60.16,22);assert.equal(g.bays.length,44);assert.equal(g.boundaries.length,23);assert.equal(g.boundaries[0],-56.5);assert.equal(g.boundaries.at(-1),56.5);for(const b of g.bays)assert.ok(b.a<b.b&&b.v<b.w);for(let i=0;i<22;i++)assert.equal(g.bays[2*i].w,g.bays[2*i+1].v);});

import {poolOutlines,polygonArea} from '../src/aquatic-park.js';
test('aquatic park pools stay within park footprint',()=>{for(const p of Object.values(poolOutlines)){assert.ok(polygonArea(p)>100);for(const [x,z] of p)assert.ok(x>=-55&&x<=45&&z>=83&&z<=137);}assert.ok(Math.max(...poolOutlines.main.map(p=>p[1]))<Math.min(...poolOutlines.children.map(p=>p[1])));});

import {roads,streetRibbon,ribbonEdges,overlapsRoad,exteriorLights} from '../src/street-layout.js';
test('street ribbons are continuous and finite at curves',()=>{for(const r of roads){const g=streetRibbon(r.points,-r.half,r.half);assert.equal(g.vertices.length,r.points.length*4);assert.equal(g.indices.length,(r.points.length-1)*6);assert.ok(g.vertices.every(Number.isFinite));for(const v of g.indices)assert.ok(v>=0&&v<g.vertices.length/2);}assert.ok(overlapsRoad(-98,0));assert.equal(overlapsRoad(0,0),false);assert.ok(exteriorLights().length>0);});

import {createCollisionIndex,boxDistance} from '../src/camera-collision.js';
test('camera collision stops at wall, slides and passes an open doorway',()=>{
 const c=createCollisionIndex();c.addBox(0,1.5,0,.15,3,4);
 const hit=c.resolve([-2,1.5,0],[2,1.5,0]);assert.ok(hit.blocked&&hit.position[0]<0);
 const slide=c.resolve([-1,1.5,-1],[1,1.5,1]);assert.ok(slide.blocked&&slide.position[2]>.8);
 const door=createCollisionIndex();door.addBox(0,1.5,-2,.15,3,2);door.addBox(0,1.5,2,.15,3,2);
 assert.equal(door.resolve([-2,1.5,0],[2,1.5,0]).blocked,false);
 assert.equal(c.resolve([0,1.5,0],[-2,1.5,0]).blocked,false);
});
test('camera collision detects rotated boxes and slim railing beams',()=>{
 const c=createCollisionIndex();c.addBox(0,1.5,0,.1,3,3,Math.PI/4);
 assert.ok(c.resolve([-2,1.5,0],[2,1.5,0]).blocked);
 const b=createCollisionIndex();b.addBeam([-2,1,0],[2,1,0],.04);
 assert.ok(b.resolve([0,1,-2],[0,1,2]).blocked);
 assert.equal(b.resolve([0,2,-2],[0,2,2]).blocked,false);
});

import {createWalkSurfaces,startWalking,walkStep,EYE} from '../src/walking.js';
test('walk follows half steps in both directions, rejects ledges and airborne start',()=>{
 const f=createWalkSurfaces();f.addBox(0,0,0,2,.2,2);f.addBox(1.5,.125,0,1,.45,2);f.addBox(2.5,.25,0,1,.7,2);f.addBox(3.5,1.3,0,1,1,2);
 let p=startWalking([0,.1+EYE,0],f);assert.ok(p);
 p=walkStep(p,[2.5,0,0],.05,f);assert.ok(Math.abs(p.foot[1]-.6)<1e-6&&!p.blocked);
 p=walkStep(p,[1,0,0],.05,f);assert.ok(p.blocked&&p.foot[0]<3.01);
 p=walkStep(p,[-2.3,0,0],.05,f);assert.ok(Math.abs(p.foot[1]-.1)<1e-6);
 assert.equal(startWalking([0,40,0],f),null);
});
test('walking body cannot pass solid wall, can cross ordinary half-step',()=>{
 const f=createWalkSurfaces(),c=createCollisionIndex();f.addBox(0,0,0,10,.2,4);f.addBox(1.5,.125,0,1,.45,4);c.addBox(1.5,.125,0,1,.45,4);c.addBox(3,1.5,0,.15,3,4);
 let p=startWalking([0,.1+EYE,0],f);p=walkStep(p,[1.5,0,0],.05,f,c.canWalk);assert.ok(!p.blocked&&Math.abs(p.foot[1]-.35)<1e-6);
 p=walkStep(p,[2,0,0],.05,f,c.canWalk);assert.ok(p.blocked&&p.foot[0]<3);
});

import {materialProfile,glassFresnel,glassBatches} from '../src/material-quality.js';
import {weatherMaterial} from '../src/weathering.js';
test('material presets reduce expensive detail and preserve clear glazing',()=>{
 const low=materialProfile('low'),eco=materialProfile('high',true),high=materialProfile('high');
 assert.equal(low.detail,0);assert.equal(eco.glassClearcoat,0);assert.equal(high.detail,1);
 assert.ok(materialProfile('high',false,'night').glassOpacity<high.glassOpacity);
 const a=[[-12,0],[-1,0],[0,0],[4,0],[25,0]],b=glassBatches(a);assert.equal(b.flat().length,a.length);
});
test('weather shader variants share detail uniform and retain shader includes',()=>{
 const detail={value:1};
 for(const kind of ['grass','concrete','steel','rust']){
 const m={};weatherMaterial(m,kind,detail);
 const sh={uniforms:{},vertexShader:'#include <worldpos_vertex>',fragmentShader:'#include <color_fragment>'};
 m.onBeforeCompile(sh);assert.equal(sh.uniforms.uZddDetail,detail);
 assert.ok(sh.fragmentShader.includes('uZddDetail>.5')&&sh.vertexShader.includes('instanceMatrix'));
 }
 const m={};glassFresnel(m);const sh={fragmentShader:'#include <color_fragment>'};m.onBeforeCompile(sh);assert.ok(sh.fragmentShader.includes('diffuseColor.a=clamp'));
});

import {athleteMotion,ballMotion} from '../src/match-motion.js';
test('illustrative passes remain continuous and within pitch',()=>{
 const players=Array.from({length:25},(_,i)=>({i,x:(i%5-2)*12,z:(i%4-1.5)*12,phase:i*.32,team:i<11?0:i<22?1:2,keeper:i===0||i===11}));
 for(let t=0;t<100000;t+=137){const b=ballMotion(players,t);assert.ok([b.x,b.y,b.z].every(Number.isFinite)&&Math.abs(b.x)<52.5&&Math.abs(b.z)<34&&b.y>=.28&&b.y<=.61);}
 for(let t=3300;t<100000;t+=3300){const a=ballMotion(players,t-.001),b=ballMotion(players,t);assert.ok(Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)<.001);}
 assert.ok(athleteMotion(players[2],1000).stride>athleteMotion(players[0],1000).stride);
});

import {cameraGroups,cameraCategory,matchesView} from '../src/viewer-controls.js';
import {qualityProfile,renderRatio,shadowResolution,frameDeadline} from '../src/render-quality.js';
test('camera groups cover each viewer button once',()=>{
 const h=readFileSync(new URL('../3d.html',import.meta.url),'utf8'),keys=[...h.matchAll(/data-view="([^"]+)"/g)].map(m=>m[1]);
 const grouped=cameraGroups.flatMap(g=>g[2]);assert.equal(new Set(grouped).size,grouped.length);assert.deepEqual([...grouped].sort(),keys.sort());
 assert.equal(cameraCategory('tunel'),'pacifico');assert.ok(matchesView('tunel','Interior túnel','pacifico','tunel'));assert.equal(matchesView('tunel','Interior túnel','exterior','tunel'),false);
});
test('mobile and eco budgets and frame pacing',()=>{
 assert.ok(qualityProfile('auto',true).pixels<qualityProfile('auto').pixels);
 assert.equal(shadowResolution('auto',4096,true),1024);
 assert.equal(shadowResolution('high',4096,false,true),0);
 assert.ok(renderRatio('auto',390,750,3,4096,Infinity,true)<=1.5);
 for(const hz of [60,75,90,120]){let next=-Infinity,n=0;for(let i=0;i<hz*10;i++){const f=frameDeadline(i*1000/hz,next,1000/30);next=f.next;n+=Number(f.draw);}assert.ok(Math.abs(n-300)<=1);}
});

import {mapPoint,mapPose} from '../src/minimap.js';
import {parseSeatLink,viewLink,linkFields} from '../src/view-links.js';
test('minimap aligns with model sides and tracks heading',()=>{
 assert.deepEqual(mapPoint(0,0),[83,108]);assert.ok(mapPoint(70,0)[1]<108);assert.ok(mapPoint(0,50)[0]>83);
 assert.equal(mapPose([0,2,0],[1,0,0]).angle,0);assert.equal(mapPose([0,2,0],[0,0,1]).angle,90);assert.equal(mapPose([300,2,0],[0,1,0],45).angle,45);assert.ok(mapPose([300,2,0],[1,0,0]).off);
});
test('all numbered seats round trip through valid share links',()=>{
 let count=0;for(const [tab,sections] of Object.entries(plan))for(const s of sections)s.rows.forEach((row,r)=>row.forEach(seat=>{
 const target={tab,sector:s.section,row:r,seat};const url=new URL(viewLink('https://example.test/?old=1',target));assert.deepEqual(parseSeatLink(url.searchParams,plan),target);count++;
 }));assert.equal(count,6685);assert.equal(parseSeatLink(new URLSearchParams('tribuna=andes&sector=999&fila=0&butaca=1'),plan),null);
 assert.equal(new URL(viewLink('https://example.test/',{view:'matta'},{match:false,hour:'evening'})).searchParams.get('hora'),'tarde');
});

import {tours,newTour,tourStep,STOP_MS} from '../src/guided-tours.js';
test('guided tour stops refer to existing cameras and progress safely',()=>{
 const h=readFileSync(new URL('../3d.html',import.meta.url),'utf8'),keys=new Set([...h.matchAll(/data-view="([^"]+)"/g)].map(m=>m[1]));
 assert.equal(tours.length,3);assert.equal(tours.reduce((n,t)=>n+t.stops.length,0),22);
 for(const t of tours){for(const s of t.stops)assert.ok(keys.has(s[0])&&s[1]&&s[2]);
 let q=newTour(t.id);assert.equal(q.playing,false);assert.equal(tourStep(q,'prev').index,0);
 q=tourStep(q,'play');for(let i=0;i<STOP_MS/250;i++)q=tourStep(q,'tick',250);
 assert.equal(q.index,1);q=tourStep(q,'pause');assert.deepEqual(tourStep(q,'tick',250),q);
 for(let i=0;i<t.stops.length;i++)q=tourStep(q,'next');assert.equal(q.index,t.stops.length-1);
 q=tourStep(q,'play');for(let i=0;i<STOP_MS/250;i++)q=tourStep(q,'tick',250);
 assert.equal(q.playing,false);assert.equal(q.elapsed,STOP_MS);assert.equal(tourStep(q,'stop'),null);
 }
 assert.equal(newTour('invalid'),null);
});

import {fadeFrame,panoramaOffset,FADE_MS,PAN_MS} from '../src/cinema.js';
test('cinema fade covers camera cut and panorama remains bounded',()=>{
 assert.deepEqual(fadeFrame(0),{opacity:0,switchView:false,done:false});
 assert.deepEqual(fadeFrame(FADE_MS/2),{opacity:1,switchView:true,done:false});
 assert.deepEqual(fadeFrame(FADE_MS),{opacity:0,switchView:true,done:true});
 assert.equal(panoramaOffset(0),0);assert.ok(Math.abs(panoramaOffset(PAN_MS/2)-.12)<1e-8);assert.ok(Math.abs(panoramaOffset(PAN_MS))<1e-8);
 for(let t=0;t<=FADE_MS;t++){const f=fadeFrame(t);assert.ok(f.opacity>=0&&f.opacity<=1);}
});

import {auditGroups,validBeam} from '../src/geometry-audit.js';
test('exact duplicates only are removed; invalid geometry is counted',()=>{
 const a=[0,1,2,3,4,5,0],b=[0,1,2,3,4,5,.001];
 const groups=new Map([['a',{a:[a,a.slice(),b,[0,0,0,0,1,1,0]]}],['b',{a:[a.slice()]}]]);
 const beam={a:[0,0,0],b:[1,2,3],r:.05};
 const beams=new Map([['steel',{items:[beam,{a:beam.b,b:beam.a,r:.05},{...beam,r:.06}]}]]);
 const r=auditGroups(groups,beams);assert.equal(r.duplicates,2);assert.equal(r.invalid,1);assert.equal(r.boxesAfter,3);assert.equal(r.beamsAfter,2);
 assert.equal(groups.get('a').a[1],b);assert.equal(validBeam([0,0,0],[0,0,0],1),false);
});

import {seatDetail,crowdDetail,crowdPose,shellTriangleCount} from '../src/detail-policy.js';
test('distance LOD retains close detail and bounds distant crowd groups',()=>{
 assert.equal(seatDetail('high',5),2);assert.equal(seatDetail('high',100),1);
 assert.equal(seatDetail('low',5),1);assert.equal(seatDetail('low',40),0);
 assert.equal(seatDetail('auto',20,0,true),1);assert.equal(seatDetail('auto',20),2);
 assert.equal(crowdDetail('high',5),2);assert.equal(crowdDetail('low',20),0);
 assert.equal(crowdDetail('auto',10,2,true),2);assert.equal(crowdDetail('auto',60,0,true),0);
 assert.equal(new Set(Array.from({length:16},(_,k)=>crowdPose(k))).size,3);
 assert.equal(shellTriangleCount(2,2),32);assert.equal(shellTriangleCount(4,5),116);
});

import {spatialBatches,evictDetail} from '../src/spatial-batches.js';
test('spatial batches preserve every original instance and index across negative coordinates',()=>{
 const items=[{x:-76,z:0},{x:-75,z:0},{x:-1,z:0},{x:0,z:0},{x:74,z:0},{x:75,z:0},{x:0,z:75}];
 const batches=spatialBatches(items,p=>[p.x,p.z]);
 assert.equal(batches.length,5);assert.deepEqual(batches.flat().sort((a,b)=>a.index-b.index).map(p=>p.item),items);
 assert.equal(new Set(batches.flat().map(p=>p.index)).size,items.length);
 assert.equal(evictDetail(0,11999),false);assert.equal(evictDetail(0,12000),true);
 assert.equal(evictDetail(1,20000),false);assert.equal(evictDetail(2,0,false),true);
});

import {seatedY,fanPlacement,vipIntegration,SEAT_TOP,VIP_TOP} from '../src/seat-contact.js';
test('spectator feet and pelvis align with standard and VIP seating',()=>{
 for(const vip of [false,true]){
  assert.equal(seatedY(0,vip),0);assert.equal(seatedY(.32,vip),vip?VIP_TOP:SEAT_TOP);
  assert.ok(seatedY(.99,vip)>seatedY(.43,vip));
 }
 const s={u:3,y:7.37,v:50};assert.equal(fanPlacement(s,false).y,s.y);assert.ok(fanPlacement(s,true).v<s.v);
 const g=vipIntegration();assert.equal(g.extension.front,g.back);assert.ok(g.extension.back>g.glassV);assert.ok(g.deckBottom>g.colTop);assert.equal(g.piers.length,4);
});

import {visualLight,riserContact,glassGroupKey} from '../src/visual-finish.js';
test('visual finish profiles and riser shadows preserve openings and face orientation',()=>{
 assert.ok(visualLight('day').hemi<1);assert.equal(visualLight('night').sun,0);
 assert.equal(riserContact(1,0,1,1,39),null);assert.equal(riserContact(1,0,.1,2,40),null);
 for(const side of [-2,-1,1,2]){const p=riserContact(side,2,1.2,2.47,41.58);assert.ok(p.w<1.2&&p.y+p.h/2<2.47&&p.v<41.58-.43);assert.ok(Number.isFinite(p.angle));}
 assert.ok(glassGroupKey([0,5,50])!==glassGroupKey([0,12,50]));
 assert.ok(glassGroupKey([0,5,50])!==glassGroupKey([0,5,55]));
});

import {TURF_TOP,PAINT_TOP,PAINT_CENTER,PAINT_DEPTH,STRIPE_COLORS,marking,fanFootprint} from '../src/pitch-finish.js';
test('pitch markings contact turf and crowd footprints stay within treads',()=>{
 assert.ok(PAINT_TOP-TURF_TOP<.005&&PAINT_CENTER-PAINT_DEPTH/2<TURF_TOP);
 const p=marking(-52.5,-34,52.5,-34);assert.equal(p.length,105);assert.equal(p.z,-34);assert.equal(p.y,PAINT_CENTER);
 assert.equal(STRIPE_COLORS.length,2);
 for(const standing of [true,false]){const s={u:4,y:5,v:50};const f=fanFootprint(s,standing);
 assert.ok(f.v-f.d/2>=s.v-.43&&f.v+f.d/2<=s.v+.43&&f.y>s.y&&f.w<.48);}
});

import {interiorLighting,suiteDeskSupports,suiteLightFinish} from '../src/interior-finish.js';
test('suite supports connect floor and worktop and local lighting is bounded',()=>{
 const cy=10.76,cv=55.92,legs=suiteDeskSupports(0,cy,cv);
 assert.equal(legs.length,9);
 for(const p of legs){assert.ok(p.h>0&&p.w>0&&p.d>0&&p.y-p.h/2>=cy-.88-1e-8&&p.y+p.h/2<=cy-.18);}
 assert.equal(interiorLighting('day').strength,0);
 assert.ok(interiorLighting('night').roof>interiorLighting('evening').roof);
 const m={},u={value:.2};suiteLightFinish(m,'ceiling',u,cv,cy);
 const shader={uniforms:{},vertexShader:'#include <worldpos_vertex>',fragmentShader:'#include <emissivemap_fragment>'};m.onBeforeCompile(shader);
 assert.equal(shader.uniforms.uInteriorStrength,u);assert.ok(shader.fragmentShader.includes('totalEmissiveRadiance')&&shader.vertexShader.includes('instanceMatrix'));
});

import {BENCH_FLOOR,BENCH_PITS,insideBenchPit,excavatedRects,fieldStairLayout} from '../src/field-access.js';
test('bench recesses are open and stairs reach grandstand level',()=>{
 for(const [w,h] of [[850,850],[180,145],[120,81],[113,72.4]]){
 const boxes=excavatedRects(w,h);let cut=0;for(const p of BENCH_PITS)cut+=Math.max(0,Math.min(w/2,p.x1)-Math.max(-w/2,p.x0))*Math.max(0,Math.min(h/2,p.z1)-Math.max(-h/2,p.z0));
 assert.ok(Math.abs(boxes.reduce((n,r)=>n+(r[1]-r[0])*(r[3]-r[2]),0)-(w*h-cut))<1e-6);
 for(const p of BENCH_PITS)for(const r of boxes)assert.ok(Math.min(r[1],p.x1)<=Math.max(r[0],p.x0)||Math.min(r[3],p.z1)<=Math.max(r[2],p.z0));
 }
 assert.ok(BENCH_FLOOR<0&&insideBenchPit(-16,-37)&&!insideBenchPit(0,-37));
 const p=fieldStairLayout();assert.equal(p.steps.length,7);assert.ok(Math.abs(p.steps.at(-1).y-p.top)<1e-9&&p.rise<.20&&p.length>1);
 const f=createWalkSurfaces((x,z)=>!insideBenchPit(x,z));f.addBox(-16,BENCH_FLOOR-.1,-37,10,.2,2);assert.ok(Math.abs(f.near(-16,-37,BENCH_FLOOR)-BENCH_FLOOR)<1e-9);
});

import {primaryViews} from '../src/viewer-controls.js';
import {joystickAxes} from '../src/navigation.js';
test('eight primary views and radial joystick without drift',()=>{
 assert.equal(primaryViews.length,8);assert.equal(new Set(primaryViews).size,8);
 assert.ok(primaryViews.every(k=>cameraGroups.some(g=>g[2].includes(k))));
 assert.deepEqual(joystickAxes(0,0,30),[0,0]);assert.deepEqual(joystickAxes(2,0,30),[0,0]);
 assert.equal(joystickAxes(0,-30,30)[0],1);assert.equal(joystickAxes(30,0,30)[1],1);
 assert.ok(Math.abs(Math.hypot(...joystickAxes(100,-100,30))-1)<1e-9);
 assert.ok(joystickAxes(0,-15,30)[0]>0&&joystickAxes(0,-15,30)[0]<1);
});

import {legacyViewerPath} from '../src/entry-route.js';
test('landing preserves old camera and numbered-seat links',()=>{
 assert.equal(legacyViewerPath('',''),null);
 assert.equal(legacyViewerPath('?utm_source=share',''),null);
 assert.equal(legacyViewerPath('?vista=andes&hora=noche','#seat-panel'),'/3d.html?vista=andes&hora=noche#seat-panel');
 assert.equal(legacyViewerPath('?tribuna=vip&sector=1&fila=0&butaca=2'),'/3d.html?tribuna=vip&sector=1&fila=0&butaca=2');
 assert.equal(legacyViewerPath('','#seat-panel'),'/3d.html#seat-panel');
});

import {skyColor,sunsetWeight,paintTwilight,floodlightProfile,floodlightTarget} from '../src/twilight.js';
test('directional twilight faces Pacifico and floodlights stay aimed at the pitch',()=>{
 assert.ok(sunsetWeight(.25,.45)>.95&&sunsetWeight(.75,.45)===0);
 assert.deepEqual(skyColor('evening',0,.4),skyColor('evening',1,.4));
 const warm=skyColor('evening',.25,.40),cool=skyColor('evening',.75,.40);
 assert.ok(warm[0]>warm[2]&&cool[0]<cool[2]);assert.ok(skyColor('night',.25,.49).every(c=>c<40));
 assert.ok(floodlightProfile('night').intensity>floodlightProfile('evening').intensity);
 assert.ok(floodlightProfile('night').angle<.78);
 for(const side of [-1,1])for(const u of [-45,-15,15,45]){const [x,y,z]=floodlightTarget(side,u);assert.ok(Math.abs(x)<52.5&&Math.abs(z)<34&&y<.2);}
 let data;paintTwilight({createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(im){data=im.data}},32,16,'evening');
 for(let j=0;j<16;j++){assert.equal(data[(j*32)*4+3],255);assert.deepEqual([...data.slice(j*128,j*128+4)],[...data.slice(j*128+124,j*128+128)]);}
});

import {FIELD_GATE_HALF,FIELD_FENCE_OFFSET,FIELD_LANDING_BACK,fieldGateLayout,benchSection,addFieldStair} from '../src/field-access.js';
test('front gates align with retaining walls and low gates have no fixed lintel',()=>{
 const p=fieldStairLayout();
 for(const side of [-2,-1,1,2]){
  const v=Math.abs(side)===2?57.6:38.65,wallFront=v+.05,boxes=[],beams=[];
  const gate=fieldGateLayout(side),a=addFieldStair(side,-p.landing,v-FIELD_FENCE_OFFSET,{S:(...a)=>boxes.push(a),beam:(...a)=>beams.push(a),world:(side,u,y,v)=>[u,y,v],steel:'steel',yellow:'yellow',gateFrame:'gate',gateMesh:'mesh',temporary:'temp'});
  assert.equal(a.center,0);assert.ok(Math.abs(a.gateV-v)<1e-8);
  assert.ok(a.landingBack>=wallFront&&gate.leafHalf<FIELD_GATE_HALF);
  const headers=beams.filter(([a,b,w,m])=>m==='gate'&&Math.abs(a[2]-v)<1e-8&&Math.abs(b[2]-v)<1e-8&&Math.abs(a[0]-b[0])>1&&Math.abs(a[1]-b[1])<1e-8);
  assert.equal(headers.length,Math.abs(side)===2?1:0);
  assert.ok(boxes.every(a=>a.slice(1,7).every(Number.isFinite)&&a.slice(4,7).every(x=>x>0)));
 }
 const b=benchSection();assert.ok(b.canopyFront>b.front+b.accessDepth&&b.canopyBack>b.back);
 assert.ok(b.canopyUnderside-b.floor>1.5);
});

import {numberedSeatId,seatEye,seatFov,seatTarget,suppressInstance} from '../src/seat-view.js';
import {seatAnchor} from '../src/source-layout.js';
test('all numbered seats have distinct identity and physically referenced eye position',()=>{
 const ids=new Set();
 for(const [tab,sections] of Object.entries(plan))for(const section of sections)for(let row=0;row<section.rows.length;row++)for(const n of section.rows[row]){
  const a=seatAnchor(tab,section.section,row,n,plan);
  assert.ok(a&&!ids.has(a.id));ids.add(a.id);
  assert.equal(a.id,numberedSeatId(tab,section.section,row,n));
  assert.ok(Math.abs(a.eye[1]-a.y-(tab==='vip'?1.12:1.02))<1e-9);
  assert.ok(Math.abs(a.eye[2])<Math.abs(a.z)&&a.eye[0]===a.x);
 }
 assert.equal(ids.size,6685);assert.ok(seatFov(.5)>seatFov(1.8));assert.ok(seatFov(.2)<=82);assert.ok(seatFov(3)>=50);
});
test('instance exclusion swaps one spectator and restores every matrix and color',()=>{
 class Value{constructor(){this.value=0;}}
 for(const index of [0,1,2]){
  const m={count:3,matrices:[11,22,33],colors:[1,2,3],instanceMatrix:{},instanceColor:{},
   getMatrixAt(i,x){x.value=this.matrices[i]},setMatrixAt(i,x){this.matrices[i]=x.value},
   getColorAt(i,x){x.value=this.colors[i]},setColorAt(i,x){this.colors[i]=x.value},computeBoundingSphere(){}};
  const restore=suppressInstance(m,index,{Matrix4:Value,Color:Value});
  assert.equal(m.count,2);assert.deepEqual(m.matrices.slice(0,2).sort((a,b)=>a-b),[11,22,33].filter((_,i)=>i!==index));
  restore();restore();assert.equal(m.count,3);assert.deepEqual(m.matrices,[11,22,33]);assert.deepEqual(m.colors,[1,2,3]);
 }
});

import {occupancy,standingChance,isStanding,bannerSlot,ambienceLayout} from '../src/match-ambience.js';
test('match ambience stays in supported spaces and banners clear gates',()=>{
 const gates=[{side:-1,center:-28},{side:-2,center:-9},{side:1,center:36}];
 const rng=i=>{const f=Math.sin(i*127.1+17.13)*43758.5453;return f-Math.floor(f)};
 const people=ambienceLayout(55.92,10.76,gates,rng);
 assert.ok(people.some(p=>p.role==='suite')&&people.some(p=>p.role==='security'));
 assert.ok(people.length<=86);
 for(const p of people){
  if(p.role==='suite'){assert.ok(Math.abs(p.y-(10.76-.88+.02))<1e-9&&p.v>55.92-1.98&&p.v<55.92+.37);}
  else{assert.ok(p.v>(Math.abs(p.side)===2?52.5:34));assert.ok(p.v<(Math.abs(p.side)===2?55.8:36));assert.ok(!gates.some(a=>a.side===p.side&&p.u>a.center-4&&p.u<a.center+1.6));}
 }
 for(const side of [-2,-1,1,2])for(let u=-30;u<=30;u+=3){
  const s={side,u,v:45};assert.ok(occupancy(s)>=.18&&occupancy(s)<=(side===-2?1:.97));assert.ok(standingChance(s)>=0&&standingChance(s)<=(side===-2?.995:.84));
  const b=bannerSlot(side,u,13,gates);if(b){for(const a of gates.filter(a=>a.side===side)){const l=a.center-(side===-2?4:.85),r=a.center+(side===-2?1.55:.85);assert.ok(b.u+b.w/2<=l+1e-8||b.u-b.w/2>=r-1e-8);}}
 }
 assert.equal(isStanding({side:-1,vip:true,u:0,v:50},1,()=>0),false);
});

test('R67 keeps night lighting below the previous overbright profile',()=>{
 assert.ok(floodlightProfile('night').intensity<10000);
 assert.ok(floodlightProfile('night').intensity>floodlightProfile('evening').intensity);
 assert.ok(floodlightProfile('night').haloSize>floodlightProfile('evening').haloSize);
 assert.ok(visualLight('night').exposure<=1.05);
});

import {auditWalkRoute} from '../src/walking.js';
import {observedViewerVersion,deploymentIssues} from '../scripts/live-status.mjs';
test('walk up and back down each field stair orientation without disabling collision',()=>{
 const world=(side,u,y,v)=>Math.abs(side)===2?[Math.sign(side)*v,y,u]:[u,y,Math.sign(side)*v];
 for(const side of [-2,-1,1,2]){
  const surfaces=createWalkSurfaces(()=>false),c=createCollisionIndex();
  const S=(side,u,y,v,w,h,d,m)=>{
   const p=world(side,u,y,v),W=Math.abs(side)===2?d:w,D=Math.abs(side)===2?w:d;
   if(m==='concrete'||m==='steel'&&h<=.12&&Math.min(w,d)>=.24)surfaces.addBox(...p,W,h,D);
   if(y+h/2>=.35)c.addBox(...p,W,h,D);
  };
  const beam=(a,b,r)=>{if(r>=.014&&Math.hypot(...a.map((v,i)=>v-b[i]))>=.2)c.addBeam(a,b,r);};
  S(side,-1,-.02,-.1,8,.2,3,'concrete');S(side,0,.57,1.15,8,1.14,.30,'concrete');S(side,0,.84,1.57,8,.32,.86,'concrete');
  addFieldStair(side,-2.45,0,{S,beam,world,steel:'steel',yellow:'yellow',gateFrame:'gate',gateMesh:'mesh',temporary:'temp'});
  const goals=[[0,0],[0,1.15],[0,0],[-2.82,0]].map(([u,v])=>world(side,u,0,v));
  const audit=auditWalkRoute(world(side,-2.82,1.70,0),goals,surfaces,c.canWalk);
  assert.equal(audit.passed,true,JSON.stringify({side,...audit}));assert.equal(audit.reached,4);assert.ok(audit.maxY>=1.13);
 }
});
test('sunken bench descent and return stay clear of canopy lip',()=>{
 const b=benchSection(),surfaces=createWalkSurfaces(()=>false),c=createCollisionIndex();
 const S=(x,y,v,w,h,d)=>{surfaces.addBox(x,y,-v,w,h,d);if(y+h/2>=.35)c.addBox(x,y,-v,w,h,d);};
 S(0,-.02,35.4,3,.2,1.2);S(0,b.floor-.09,(b.front+b.back)/2,3,.18,b.back-b.front);
 S(0,b.canopyUnderside+.08,(b.canopyFront+b.canopyBack)/2,3,.16,b.canopyBack-b.canopyFront);
 S(0,.97,b.canopyFront+.012,3,.16,.065);
 for(let i=0;i<4;i++){const t=.08-(i+1)*.175;S(0,(b.floor+t)/2,b.front+.14+i*.28,.96,Math.max(.012,t-b.floor+.005),.28);}
 const result=auditWalkRoute([0,1.70,-35.7],[[0,0,-37.16],[0,0,-35.7]],surfaces,c.canWalk);
 assert.ok(result.passed,JSON.stringify(result));assert.ok(result.minY<=b.floor+.02);assert.ok(result.maxY>=.079);
});
test('deployment diagnostics identify legacy HTML without marking it as current',()=>{
 assert.equal(observedViewerVersion('Versión 4.0.51 · R68'),'4.0.51');
 assert.equal(observedViewerVersion('CALAMA · BETA 4.0.43 · R60'),'4.0.43');
 assert.equal(deploymentIssues('4.0.51',null,'Versión 4.0.50').observed,'4.0.50');
 assert.ok(deploymentIssues('4.0.51',null,'Versión 4.0.51').issues.length>0);
 assert.deepEqual(deploymentIssues('4.0.51',{version:'4.0.51',seats:6685},'Versión 4.0.51').issues,[]);
});


import {pacificoEndStair,pacificoRearLayout,addPacificoRear,pacificoRearViews} from '../src/pacifico-rear.js';
test('Pacifico posterior: continuous raised aisle and preserved four openings',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),p=pacificAccess(plan.pacifico),passages=openPassages(rows,p,G)[-1],q=pacificoRearLayout(passages);
 assert.equal(q.portals.length,4);assert.ok(q.piers.length>=15);
 assert.ok(q.inner<passages[0].front+passages[0].rows*.86-.43+.75);
 assert.ok(q.outer-q.inner>=5);assert.ok(q.rise<=.16);
 assert.ok(Math.abs(q.floor-q.n*q.rise-q.base)<1e-9);
 for(const p of passages){
  assert.ok(q.piers.every(u=>u<=p.l-.55||u>=p.h+.55));
  assert.ok(q.solid.every(([a,b])=>b<=p.l-.12||a>=p.h+.12));
 }
 const boxes=[],bars=[],m={},world=(side,u,y,v)=>[u,y,-v];
 const result=addPacificoRear(null,null,passages,{S:(side,u,y,v,w,h,d)=>boxes.push({u,y,v,w,h,d}),beam:(a,b,w)=>bars.push({a,b,w}),world,mat:()=>m,concrete:m,steel:m,rust:m,windscreen:m,fenceMesh:m,corridorLamp:m});
 assert.equal(result.portalFlights,0);assert.equal(result.lifts,2);assert.equal(result.passageCount,4);assert.equal(result.endFlights,2);
 assert.ok(result.meshPanels>40&&result.clearWidth>3&&result.headroom>3);
 for(const {u,y,v,w,h,d} of boxes)assert.ok([u,y,v,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0);
 for(const {a,b,w} of bars)assert.ok([...a,...b,w].every(Number.isFinite)&&w>0&&Math.hypot(...a.map((x,i)=>x-b[i]))>.001);
 assert.equal(Object.keys(pacificoRearViews).length,6);
 for(const name of Object.keys(pacificoRearViews))assert.equal(cameraCategory(name),'pacifico');
});
test('Pacifico: two walkable side flights, continuous outer guards and open lower arcade',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r));
 const passages=openPassages(rows,pacificAccess(plan.pacifico),G)[-1],q=pacificoRearLayout(passages);
 const surfaces=createWalkSurfaces(()=>false),c=createCollisionIndex(),boxes=[];
 const world=(side,u,y,v)=>[u,y,-v];
 const S=(side,x,y,v,w,h,d,m)=>{
  boxes.push({x,y,v,w,h,d,m});
  if(m==='concrete'&&Math.min(w,d)>=.18)surfaces.addBox(x,y,-v,w,h,d);
  if(y+h/2>=.35&&h>=.035)c.addBox(x,y,-v,w,h,d);
 };
 const beam=(a,b,w)=>c.addBeam(a,b,w);
 S(-1,0,-.12,56,150,.20,30,'concrete');
 addPacificoRear(null,null,passages,{S,beam,world,mat:()=>0,concrete:'concrete',steel:'steel',rust:'rust',windscreen:'copper',fenceMesh:'mesh',corridorLamp:'light'});
 for(const {u} of q.portals){
  assert.ok(boxes.some(b=>b.m==='mesh'&&b.v>59&&Math.abs(b.x-u)<b.w/2));
  assert.ok(!boxes.some(b=>b.v>q.outer&&Math.abs(b.x-u)<b.w/2&&b.y<q.floor));
  const walk=auditWalkRoute([u,q.floor+EYE,-57.25],[[u,0,-53.92]],surfaces,c.canWalk);
  assert.ok(walk.passed,JSON.stringify(walk));
 }
 for(const dir of [-1,1]){
  const flight=pacificoEndStair(q,dir);
  assert.equal(flight.lower,3);
  assert.ok(Math.abs(flight.level+flight.upper*flight.rise-q.floor)<1e-6);
  assert.ok(Math.abs(flight.level-flight.lower*flight.rise-flight.foot)<1e-6);
  assert.ok(flight.baseWidth>flight.width&&flight.landing>=1.5&&flight.rise<=.16);
  if(dir===1)S(-1,69,.19,50.3,18,.42,17.8,'concrete');
  const start=[dir*65,flight.foot+EYE,-57.25],goal=[dir*51,0,-57.25];
  let last=flight.foot;
  for(let x=65;x>54.8;x-=.025){
   const y=surfaces.heights(x*dir,-57.25).find(h=>h<=q.floor+.01);
   assert.ok(y>=last-1e-6&&y-last<.161);
   last=y;
  }
  const walk=auditWalkRoute(start,[goal,start],surfaces,c.canWalk);
  assert.ok(walk.passed&&Math.abs(walk.maxY-q.floor)<.01,JSON.stringify(walk));
  for(const height of [q.base,q.floor]){
   const route=auditWalkRoute([dir*51,height+EYE,-57.25],[38,25,12,0].map(x=>[x*dir,0,-57.25]),surfaces,c.canWalk);
   assert.ok(route.passed,JSON.stringify(route));
  }
 }
});

import {exteriorBoundary,exteriorGateBreaks,exteriorServiceBays,addExteriorDetails,exteriorDetailViews} from '../src/exterior-details.js';
test('Exterior: service fronts leave existing passage mouths clear and boundary avoids road lanes',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r));
 const passages=openPassages(rows,pacificAccess(plan.pacifico),G),bays=exteriorServiceBays(passages);
 for(const side of [-2,-1,1,2]){
  const bs=bays.filter(b=>b.side===side);
  assert.ok(bs.some(b=>b.kind==='wc')&&bs.some(b=>b.kind==='counter'));
  for(const b of bs){
   assert.ok(b.b-b.a>=2.35&&b.depth>0);
   assert.ok(passages[side].every(p=>b.b<=p.l-.45||b.a>=p.h+.45));
  }
 }
 for(const [a,b] of exteriorBoundary)for(let j=0;j<=20;j++){
  const x=a[0]+(b[0]-a[0])*j/20,z=a[1]+(b[1]-a[1])*j/20;
  assert.equal(overlapsRoad(x,z),false);
 }
 assert.equal(exteriorGateBreaks.length,2); // Pacífico now has its dedicated three-portal entry.
 const check=(x,y,z,w,h,d)=>assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
 const m={},world=(side,u,y,v)=>Math.abs(side)===2?[Math.sign(side)*v,y,u]:[u,y,Math.sign(side)*v];
 const built=addExteriorDetails(null,null,passages,{S:(side,u,y,v,w,h,d)=>check(u,y,v,w,h,d),put:(m,x,y,z,w,h,d)=>check(x,y,z,w,h,d),beam:(a,b,w)=>assert.ok(w>0&&Math.hypot(...a.map((x,i)=>x-b[i]))>0),world,mat:()=>m,concrete:m,steel:m,corridorLamp:m});
 assert.ok(built.fencePanels>100&&built.restroomFronts>0&&built.commercialFronts>0);
 assert.equal(built.serviceBays,bays.length);
 assert.equal(built.northTicketWindows,6);
 for(const k of Object.keys(exteriorDetailViews))assert.equal(cameraCategory(k),'exterior');
});

import {galleryAccessFlight,addOpenPassages} from '../src/open-passages.js';
import {neighborhoodGeometry,precinctReserved,openGround} from '../src/neighborhood.js';
test('Gallery flights rise directly to the field landing with a flat facade approach',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r));
 const all=openPassages(rows,pacificAccess(plan.pacifico),G),boxes=[];
 const concrete={},mesh={};
 addOpenPassages(all,{fenceMesh:mesh,S:(side,u,y,v,w,h,d,m)=>boxes.push({side,u,y,v,w,h,d,m}),beam:()=>{},world:(side,u,y,v)=>[u,y,v],mat:()=>({}),concrete,steel:{}});
 for(const side of [-2,2])for(const p of all[side]){
  const f=galleryAccessFlight(p);
  const mouth=p.front+p.first*.86-.43,u=(p.l+p.h)/2;
  const guards=boxes.filter(b=>b.side===side&&b.m===mesh&&Math.abs(b.u-u)<2);
  assert.equal(guards.length,2);
  assert.ok(guards.every(b=>Math.abs(b.u-u)-b.w/2>=.95&&Math.abs(b.v-mouth)<.05));
  assert.ok(Math.abs(f.inner+f.run-mouth-1.55)<1e-6);
  assert.equal(f.levels,1);assert.ok(f.length>6&&f.rise<=.175&&f.outer<f.entry&&Math.abs(f.entry-f.back-.18)<1e-6);
  const treads=boxes.filter(b=>b.side===side&&b.m===concrete&&Math.abs(b.u-(p.l+p.h)/2)<.01&&Math.abs(b.d-f.run)<.001);
  assert.equal(treads.length,f.steps);
  assert.ok(treads.every(b=>b.v+b.d/2<=f.outer+.001));
  assert.ok(Math.abs(treads[0].y+treads[0].h/2-f.top)<.001);
  assert.ok(Math.abs(treads.at(-1).y+treads.at(-1).h/2-(f.base+f.rise))<.001);
 }
});
test('Neighborhood housing avoids arterial roads and preserves visible desert parcels',()=>{
 const g=neighborhoodGeometry(i=>((Math.sin(i*13.7)*21231)%1+1)%1);
 assert.ok(g.lots.length>=45);
 for(const p of g.lots){assert.equal(overlapsRoad(p.x,p.z,p.w,p.d),false);assert.ok(openGround.every(q=>Math.abs(p.x-q.x)>=(p.w+q.w)/2||Math.abs(p.z-q.z)>=(p.d+q.d)/2));}
 assert.ok(precinctReserved(-140,0,9,10)&&precinctReserved(0,-100,9,10));
 for(const b of Object.values(g).filter(Array.isArray).flat().filter(b=>b.h!==undefined))assert.ok([b.x,b.y,b.z,b.w,b.h,b.d].every(Number.isFinite)&&Math.min(b.w,b.h,b.d)>0);
});
test('Both galleries can be walked from apron up the single flight and back',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),all=openPassages(rows,pacificAccess(plan.pacifico),G);
 for(const side of [-2,2]){
  const surface=createWalkSurfaces(()=>false),collision=createCollisionIndex();
  const world=(s,u,y,v)=>[Math.sign(s)*v,y,u];
  const S=(s,u,y,v,w,h,d,m)=>{
   if(s!==side)return;
   const [x,Y,z]=world(s,u,y,v);
   if(m==='concrete'&&Math.min(w,d)>=.18)surface.addBox(x,Y,z,d,h,w);
   if(y+h/2>=.35&&h>=.035)collision.addBox(x,Y,z,d,h,w);
  };
  S(side,0,.06,79,80,.12,9,'concrete');
  addOpenPassages({[-1]:[],1:[],[-side]:[],[side]:all[side]},{S,beam:(a,b,w)=>collision.addBeam(a,b,w),world,concrete:'concrete',steel:'steel',mat:()=>0});
  for(const p of all[side]){
   const f=galleryAccessFlight(p),u=(p.l+p.h)/2,start=world(side,u,EYE+f.base,f.entry+.6),goal=world(side,u,0,f.inner-.7);
   const result=auditWalkRoute(start,[goal,start],surface,collision.canWalk);
   assert.ok(result.passed&&Math.abs(result.maxY-f.top)<.01,JSON.stringify(result));
  }
 }
});

test('Andes: all six rear access flights ascend directly within the stand, with clear apron',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),all=openPassages(rows,pacificAccess(plan.pacifico),G);
 const surface=createWalkSurfaces(()=>false),collision=createCollisionIndex(),boxes=[];
 const world=(s,u,y,v)=>[u,y,v];
 const S=(s,u,y,v,w,h,d,m)=>{
  if(s!==1)return;
  boxes.push({u,y,v,w,h,d,m});
  if(m==='concrete'&&Math.min(w,d)>=.18)surface.addBox(u,y,v,w,h,d);
  if(y+h/2>=.35&&h>=.035)collision.addBox(u,y,v,w,h,d);
 };
 const beam=(a,b,w)=>collision.addBeam(a,b,w);
 const deps={S,beam,world,mat:()=>0,concrete:'concrete',steel:'steel'};
 const only={[-1]:[],1:all[1],[-2]:[],2:[]};
 addOpenPassages(only,deps);
 addRearArcade(only,{...deps,beam:()=>{}}); // structural piers outside the tracks
 addExteriorDetails(null,null,all,{...deps,mat:()=>0,corridorLamp:0,put:()=>{},beam:()=>{}});
 assert.equal(all[1].length,6);
 for(const p of all[1]){
  const f=galleryAccessFlight(p),u=(p.l+p.h)/2;
  assert.equal(f.levels,1);assert.equal(f.steps,11);assert.ok(f.length<3.2&&f.outer<f.back+.3);
  assert.ok(!boxes.some(b=>b.m==='concrete'&&Math.abs(b.u-u)<.001&&b.v>f.outer+.001&&b.y+b.h/2>.15));
  const start=[u,EYE+.065,61],goal=[u,0,f.inner-.7];
  const result=auditWalkRoute(start,[goal,start],surface,collision.canWalk);
  assert.ok(result.passed&&Math.abs(result.maxY-p.floor)<.01,JSON.stringify(result));
 }
 assert.equal(cameraCategory('escalerasAndes'),'exterior');
});

import {galleryScreenLayout,panelSample,addGalleryPanels,createGalleryPanelMaterial,galleryPanelViews} from '../src/gallery-panels.js';
import {cornerBays} from '../src/canopy-details.js';
import * as Three from 'three';
test('Gallery screens use continuous framed perforated panels with a lower edge anchored to the deck',()=>{
 const g=galleryScreenLayout(G);
 assert.equal(g.count,20);assert.equal(g.bays[0].a,-G.length/2);assert.equal(g.bays.at(-1).b,G.length/2);
 assert.ok(g.base<g.deck&&g.deck-g.base<.5&&g.top-g.deck>2.9&&g.top-g.deck<3.5);
 for(let i=0;i<g.bays.length-1;i++)assert.ok(Math.abs(g.bays[i].b-g.bays[i+1].a)<1e-9);
 for(const side of [-2,2]){
  const a=cornerBays(side,G)[0];
  assert.ok(Math.abs(a.a[0]-Math.sign(side)*g.v)<.001);
  assert.ok(Math.abs(a.a[1]-g.top)<.001&&Math.abs(a.d[1]-g.base)<.001);
 }
 assert.ok(G.score.y-G.score.h/2>g.base&&G.score.y+G.score.h/2-g.top<1.3);
 let openUpper=0,openLower=0;
 for(let y=0;y<100;y++)for(let x=0;x<100;x++){
  const u=(x+.5)/100,v=(y+.5)/100;
  if(panelSample(u,.25+.7*v).open)openUpper++;
  if(panelSample(u,.18*v).open)openLower++;
 }
 assert.ok(openUpper>3500&&openUpper<5500&&openLower>1500&&openLower<openUpper);
 const meshMaterial=createGalleryPanelMaterial(Three,2);
 assert.ok(meshMaterial.transparent&&!meshMaterial.depthWrite&&meshMaterial.alphaMap.generateMipmaps);
 assert.equal(meshMaterial.alphaMap.image.data[3],255);
 const scene=new Three.Scene(),beams=[];
 const built=addGalleryPanels(Three,scene,G,{S:()=>{},beam:(a,b,w)=>{assert.ok(Math.hypot(...a.map((x,i)=>x-b[i]))>0&&w>0);beams.push(w);},world:(s,u,y,v)=>[Math.sign(s)*v,y,u],concrete:0,frame:0,bracing:0,material:meshMaterial});
 assert.equal(scene.children.length,40);assert.equal(built.sheets,40);assert.equal(built.rails,4);
 assert.ok(scene.children.every(m=>m.material===meshMaterial&&m.geometry.type==='PlaneGeometry'));
 for(const k of Object.keys(galleryPanelViews))assert.equal(cameraCategory(k),'galerias');
 meshMaterial.alphaMap.dispose();meshMaterial.map.dispose();meshMaterial.dispose();
});

import {crestPath,kitModes,normalizeKit,paintKit,paintAdvertising,advertising} from '../src/club-branding.js';
test('Cobreloa 2026 kits and real-reference advertising can be painted with local crest',()=>{
 assert.equal(crestPath,'/branding/cobreloa.svg');assert.equal(normalizeKit('away'),'away');assert.equal(normalizeKit('invalid'),'home');
 assert.notEqual(kitModes.home.shirt,kitModes.away.shirt);
 const svg=readFileSync(new URL('../public/branding/cobreloa.svg',import.meta.url),'utf8');
 assert.match(svg,/<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
 assert.match(readFileSync(new URL('../public/branding/ATTRIBUTION.txt',import.meta.url),'utf8'),/Bdzu.*2022/);
 const words=[],images=[];const ctx={fillRect(){},beginPath(){},lineTo(){},moveTo(){},closePath(){},fill(){},stroke(){},arc(){},fillText(t){words.push(t)},drawImage(im,...p){images.push(p)}};
 for(const mode of ['home','away'])paintKit(ctx,mode,{naturalWidth:320,naturalHeight:316});
 for(const name of ['SIKER','CODELCO','EL','ABRA','TASSARA','RENTAL','COBRELOA'])assert.ok(words.includes(name));
 paintAdvertising(ctx,{naturalWidth:320,naturalHeight:316});
 assert.ok(advertising.length>=12&&words.includes('GATORADE')&&words.includes('MINERA EL ABRA')&&words.includes('CHIER')&&images.length>=3);
});

import {createPlayers} from '../src/players.js';
test('Players keep 25 animated figures and switch the ten Cobreloa outfield shirts and dorsal atlas',()=>{
 const previous=globalThis.document;
 globalThis.document={createElement(){return {width:0,height:0,getContext(){return {fillRect(){},clearRect(){},createRadialGradient(){return {addColorStop(){}}},beginPath(){},lineTo(){},moveTo(){},closePath(){},fill(){},stroke(){},arc(){},fillText(){},drawImage(){}}}}}};
 try{
  const group=new Three.Group(),players=createPlayers(Three,group,n=>((Math.sin(n)*931)%1+1)%1);
  assert.equal(players.count,25);assert.equal(players.kit,'home');
  const jersey=group.children.find(m=>m.isInstancedMesh&&m.material.map&&m.geometry.type==='LatheGeometry');
  assert.ok(jersey&&jersey.count===10);const orange=jersey.material.map;
  players.setKit('away');players.update(1337);
  assert.equal(players.kit,'away');assert.notEqual(jersey.material.map,orange);assert.equal(jersey.count,10);
  players.setKit('home');players.update(2000);assert.equal(jersey.material.map,orange);
  const all=players.detailStats;assert.equal(all.near,25);
  const numbers=group.children.find(m=>!m.isInstancedMesh&&m.material.map&&m.material.alphaTest>0);
  const coords=numbers.geometry.attributes.position;
  assert.ok(coords.count>22*4&&coords.array.every(Number.isFinite));
  assert.ok(all.triangles<165000);
  for(const mesh of group.children.filter(m=>m.isInstancedMesh))assert.ok(mesh.count<=mesh.instanceMatrix.count);assert.equal(all.far,0);
  players.setQuality('auto',true);players.update(2000,{position:{x:0,y:70,z:80}});
  const far=players.detailStats;assert.equal(far.near,0);assert.equal(far.far,25);assert.ok(far.triangles<all.triangles*.36);assert.equal(jersey.count,10);
  players.update(2000,{position:{x:-49,y:1.7,z:0}});assert.ok(players.detailStats.near>0&&players.detailStats.far>0);
  for(const mesh of group.children.filter(m=>m.isInstancedMesh))assert.ok(mesh.count<=mesh.instanceMatrix.count);
  console.log('R92 player body triangles: all detailed='+all.triangles+' all distant='+far.triangles);
 }finally{globalThis.document=previous;}
});

import {pueblaWall} from '../src/puebla-mural.js';
test('R76: paired central concession modules, adjacent toilet bays and ticket office outside stairs',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r));
 const passages=openPassages(rows,pacificAccess(plan.pacifico),G),bays=exteriorServiceBays(passages);
 const north=bays.filter(b=>b.side===2);
 assert.equal(north.filter(b=>b.kind==='counter'&&Math.abs((b.a+b.b)/2)<7).length,2);
 assert.ok(north.filter(b=>b.kind==='wc').every(b=>Math.abs((b.a+b.b)/2)>11));
 assert.ok(exteriorBoundary.every(([a,b])=>!(a[0]===92&&b[0]===92&&Math.min(a[1],b[1])<26&&Math.max(a[1],b[1])>10)));
 assert.ok(pueblaWall.z>38.5&&pueblaWall.x0<pueblaWall.x1&&pueblaWall.h0>pueblaWall.h1);
 assert.ok(readFileSync(new URL('../public/heritage/puebla-mural.webp',import.meta.url)).length>10000);
});


import {pacificoTrees} from '../src/pacifico-landscape.js';
test('R77: Pacifico street frontage has clear central access, pale spear fence and ribbed facade',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),all=openPassages(rows,pacificAccess(plan.pacifico),G);
 const q=pacificoRearLayout(all[-1]),boxes=[];
 const world=(side,u,y,v)=>Math.abs(side)===2?[Math.sign(side)*v,y,u]:[u,y,Math.sign(side)*v];
 const deps={S:(side,u,y,v,w,h,d,m)=>boxes.push({side,u,y,v,w,h,d,m}),beam:()=>{},world,mat:c=>c,concrete:'concrete',steel:'steel',rust:'rust',windscreen:'screen',fenceMesh:'mesh',corridorLamp:'lamp'};
 const rear=addPacificoRear(null,null,all[-1],deps);
 assert.equal(rear.entrySteps,3);assert.equal(rear.lifts,2);
 assert.equal(rear.fascia,'vertical-ribbed');assert.equal(rear.liftFacade,'exposed-concrete');
 assert.ok(boxes.filter(b=>b.m===0x786257&&b.w<.04).length>500);
 assert.ok(boxes.filter(b=>b.m==='mesh'&&b.v>59).every(b=>b.h<=1.1));
 assert.ok(boxes.filter(b=>b.m===0xd9b044&&b.w>8).length===3);
 assert.equal(rear.endFlights,2);assert.equal(rear.passageCount,q.portals.length);
 const ext=addExteriorDetails(null,null,all,{...deps,put:()=>{}});
 assert.ok(ext.pacificoFencePanels>=40&&ext.pacificoSpearTips>650);
 assert.equal(ext.pacificoPlanters,pacificoTrees.length);
 for(const [x,z,h] of pacificoTrees){
  assert.ok(Math.abs(x)>8&&Math.abs(x)<54&&z>-68&&z<-63&&h>10);
  assert.equal(overlapsRoad(x,z),false);
 }
});

import {pacificoInteriorLayout,pacificoInteriorViews,addPacificoInterior} from '../src/pacifico-interior.js';
test('R78: public Pacifico and VIP presets are anchored to separate existing seats',()=>{
 const q=pacificoInteriorLayout(pacificAccess(plan.pacifico)),v=pacificoInteriorViews(plan,q);
 assert.equal(v.pacifico.seatId,'pacifico:3:9:155');
 assert.ok(v.pacifico.p[0]>17&&v.pacifico.p[2]>-49&&v.pacifico.p[1]<7.6);
 assert.equal(v.vip.seatId,'vip:2:0:29');assert.ok(v.vip.p[1]>9.4);
 assert.ok(v.palcos.p[1]===q.foyerY+1.62&&-v.palcos.p[2]>q.front&&-v.palcos.p[2]<q.back);
 assert.ok(v.palcos.t[2]>0&&v.pasarelaPalcos.t[0]<v.pasarelaPalcos.p[0]);
 // Both near touchline and pitch center remain above the walkway guard
 // when viewed from the actual visitor eye height.
 for(const target of [[0,.15,-34],[0,.15,0]]){
  const p=v.palcos.p,f=(-q.front-.045-p[2])/(target[2]-p[2]);
  assert.ok(p[1]+f*(target[1]-p[1])>q.foyerY+1.04);
 }
 assert.equal(cameraCategory('pasarelaPalcos'),'pacifico');
});
test('R78: walkable palcos walkway, VIP landing and mesh guards stay clear of numbered seats/stair heads',()=>{
 const q=pacificoInteriorLayout(pacificAccess(plan.pacifico)),boxes=[],bars=[];
 const collision=createCollisionIndex(),surfaces=createWalkSurfaces(()=>false),world=(side,u,y,v)=>[u,y,-v],m='concrete';
 const S=(side,u,y,v,w,h,d,material)=>{
  boxes.push({side,u,y,v,w,h,d,material});
  assert.ok([u,y,v,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0);
  if(material===m&&Math.min(w,d)>=.18)surfaces.addBox(u,y,-v,w,h,d);
  if(h>.035)collision.addBox(u,y,-v,w,h,d);
 };
 const beam=(a,b,w)=>{bars.push({a,b,w});collision.addBeam(a,b,w);};
 const stats=addPacificoInterior(null,q,{S,beam,world,mat:c=>c,concrete:m,steel:'steel',fenceMesh:'mesh'});
 assert.ok(stats.panels>60&&stats.walkwayWidth>1.15&&stats.intermediateWidth>=1.1);
 assert.equal(stats.landings,5);assert.equal(stats.openings,4);
 assert.ok(stats.thresholdRise<=.18);
 for(const [l,h] of q.gaps)assert.ok(boxes.filter(b=>b.material==='mesh'&&Math.abs(b.v-q.front-.045)<.001).every(b=>b.u+b.w/2<=l+.001||b.u-b.w/2>=h-.001));
 // Walk longitudinally on the fieldward lane; the shallow metal threshold
 // stays next to the windows and does not interrupt this continuous route.
 const start=[-6,q.foyerY+EYE,-(q.front+.28)],goal=[6,0,start[2]];
 const route=auditWalkRoute(start,[goal,start],surfaces,collision.canWalk);
 assert.ok(route.passed,JSON.stringify(route));
 const v=pacificoInteriorViews(plan,q);
 for(const key of ['palcos','pasarelaPalcos'])assert.equal(collision.overlaps(v[key].p).size,0);
 // Upper platform begins behind the final numbered row; lower landing is
 // inside the central unnumbered strip, not on public seating.
 assert.ok(q.front>39+16*.86+.43);
 for(const section of plan.pacifico)for(const [i,nums] of section.rows.entries()){
  const v=39+i*.86;
  if(v>=q.vip.front-.43&&v<=q.vip.back+.43)
   for(const n of nums)assert.ok(Math.abs((n-114.5)*.48)>q.vip.half+.55);
 }
});

import {structuralContacts} from '../src/contact-shadows.js';
import {ShaderLib} from 'three';
test('R79 metric material mapping keeps color, bump and PBR normal projection aligned',()=>{
 const material={};weatherMaterial(material,'concrete',{value:1});
 const shader={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader};
 material.onBeforeCompile(shader);
 for(const [chunk,uv] of [['map_fragment','vMapUv'],['roughnessmap_fragment','vRoughnessMapUv'],['normal_fragment_begin','vNormalMapUv'],['normal_fragment_maps','vNormalMapUv'],['bumpmap_pars_fragment','vBumpMapUv']]){
  assert.ok(shader.fragmentShader.includes('#define '+uv+' zddTextureUV()\n#include <'+chunk+'>\n#undef '+uv));
 }
 assert.ok(shader.fragmentShader.includes('vec2 zddTextureUV()'));
});
test('R79 structural contact shadows rest only on real floor surfaces and avoid the pitch',()=>{
 const floor=[0,0,-46,12,.2,8,0],pillar=[0,1.6,-46,.6,3,.6,0];
 const c=structuralContacts([pillar,pillar,[0,1.6,0,.6,3,.6,0],[5.9,1.6,-46,.6,3,.6,0]],[floor]);
 assert.equal(c.length,1);assert.ok(Math.abs(c[0].y-.105)<1e-9);assert.ok(c[0].w>.6);
 assert.deepEqual(structuralContacts([pillar],[]),[]);
});

test('R80 grass GLSL does not use the reserved tessellation qualifier patch',()=>{
 const material={};weatherMaterial(material,'grass',{value:1});
 const shader={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader};
 material.onBeforeCompile(shader);
 assert.doesNotMatch(shader.fragmentShader,/\bpatch\b/);
 assert.match(shader.fragmentShader,/\bzddPatch\b/);
 assert.equal(material.customProgramCacheKey(),'zdd-weather-r91-grass');
});

import {overviewPose,overviewSectors,pickOverviewSector} from '../src/overview-navigation.js';
import {frameBounds} from "../src/view-framing.js";
import {PerspectiveCamera,Raycaster,Vector2,Vector3} from 'three';
test('R81 overview exposes only the seven main destinations and hits each real model sector',()=>{
 assert.deepEqual(overviewSectors.map(s=>s.key).sort(),primaryViews.filter(k=>k!=='general').sort());
 for(const [width,height] of [[320,480],[390,580],[700,255],[1280,600]]){
  const aspect=width/height,v=overviewPose(aspect),camera=new PerspectiveCamera(frameBounds(v.p,v.t,v.bounds,aspect,v.margin,30),aspect,.12,1100);
  camera.position.set(...v.p);camera.lookAt(...v.t);camera.updateMatrixWorld();
  for(const sector of overviewSectors){
   const projected=new Vector3(...sector.anchor).project(camera);
   assert.ok(Math.abs(projected.x)<1&&Math.abs(projected.y)<1,sector.key+' outside frame');
   const ray=new Raycaster();ray.setFromCamera(new Vector2(projected.x,projected.y),camera);
   assert.equal(pickOverviewSector(ray.ray.origin.toArray(),ray.ray.direction.toArray()),sector.key);
  }
 }
 assert.equal(pickOverviewSector([0,150,0],[0,1,0]),null);
 assert.equal(pickOverviewSector([0,150,200],[0,-1,0]),null);
});

import {southCrowdStats,southFanVariant,selectGalleryFlags,southRearBanners,southRibbonPaths,applyCrowdMovement} from '../src/south-support.js';
test('R82 South match occupancy and standing decrease outward, with flags spread across rows',()=>{
 const rng=i=>{const f=Math.sin(i*127.1+17.13)*43758.5453;return f-Math.floor(f)};
 const gallery=[];for(const side of [-2,2])for(let r=0;r<G.rows;r++)for(let u=-G.length/2+.48;u<G.length/2-.3;u+=.58)if(!galleryClear(u,r))gallery.push({side,u,y:1+r*G.rise,v:G.front+r*G.depth});
 const fans=gallery.filter((s,i)=>rng(i+414)<occupancy(s));
 const [center,middle,edges]=southCrowdStats(gallery,fans,isStanding,rng);
 const rate=b=>b.occupied/b.places,stand=b=>b.standing/b.occupied;
 assert.ok(rate(center)>.95&&rate(center)>rate(middle)&&rate(middle)>rate(edges)&&rate(edges)>.50);
 assert.ok(stand(center)>.9&&stand(center)>stand(middle)&&stand(middle)>stand(edges));
 const flags=selectGalleryFlags(fans,isStanding,rng),south=flags.filter(q=>q.s.side===-2);
 assert.ok(south.length>=15&&south.length<=19&&flags.length<=23);
 for(const f of flags){assert.ok(isStanding(f.s,f.i,rng));assert.ok([-26,-9,9,26].every(a=>Math.abs(f.s.u-a)>2.1));assert.ok(f.s.v>=59.7&&f.s.v<=73.6);}
 for(const [i,a] of south.entries())for(const b of south.slice(i+1))assert.ok(Math.hypot(a.s.u-b.s.u,a.s.v-b.s.v)>=4);
 for(const [lo,hi] of [[59.7,64.4],[64.4,69.1],[69.1,73.6]])assert.ok(south.some(q=>q.s.v>=lo&&q.s.v<hi));
 for(let i=0;i<100;i++){assert.ok(southFanVariant(true,i,rng)>=10&&southFanVariant(true,i,rng)<16);assert.ok(southFanVariant(false,i,rng)>=0&&southFanVariant(false,i,rng)<10);}
});
test('R82 upper South banners leave scoreboard uncovered, paper ribbons remain near South goal',()=>{
 const screen=galleryScreenLayout(G),bs=southRearBanners(G,screen),left=G.score.u-G.score.w/2,right=G.score.u+G.score.w/2;
 assert.ok(bs.length>=7);
 for(const b of bs){
  assert.ok(b.u-b.w/2>=-G.length/2&&b.u+b.w/2<=G.length/2);
  assert.ok(b.u+b.w/2<left||b.u-b.w/2>right);
  assert.ok(b.y-b.h/2>=screen.base&&b.y+b.h/2<=screen.top);
 }
 const rng=i=>{const f=Math.sin(i*127.1+17.13)*43758.5453;return f-Math.floor(f)};
 const ribbons=southRibbonPaths(rng);assert.equal(ribbons.length,38);
 for(const r of ribbons)for(const [x,y,z] of r.points){assert.ok(x>=-56&&x<=-41&&Math.abs(z)<=15&&y>=.15&&y<=.18);}
});
test('R82 motion is shared by coarse and detailed instanced crowd shaders',()=>{
 const shader={uniforms:{},vertexShader:ShaderLib.standard.vertexShader};
 const time={value:1},motion={value:1};applyCrowdMovement(shader,time,motion);
 assert.equal(shader.uniforms.uCrowdTime,time);assert.equal(shader.uniforms.uCrowdMotion,motion);
 assert.match(shader.vertexShader,/zddCore/);assert.match(shader.vertexShader,/USE_INSTANCING/);
 assert.match(shader.vertexShader,/zddStanding/);
});

import {PACIFICO_BOX_LAYOUT,pacificoRooms,pacificoHospitality} from '../src/pacifico-boxes.js';
import {pacificoEntrance,pacificoEntranceViews,addPacificoEntrance} from '../src/pacifico-entrance.js';
test('R83: press and hospitality modules are distinct and end before the lateral exits',()=>{
 const q=PACIFICO_BOX_LAYOUT,rooms=pacificoRooms();
 assert.ok(q.half<q.deckHalf&&q.deckHalf<51.45-10);
 assert.equal(rooms.filter(r=>r.kind==='palco').length,6);
 assert.equal(rooms.filter(r=>r.kind==='radio').length,8);
 assert.equal(rooms.filter(r=>r.kind==='tv').length,2);
 for(const r of rooms){
  assert.ok(r.a>=-q.half&&r.b<=q.half&&r.w>4);
  if(r.kind==='palco')assert.ok(Math.abs(r.u)+r.w/2<=q.centralHalf+1e-8);
  else assert.ok(Math.abs(r.u)-r.w/2>=q.centralHalf-1e-8);
  assert.ok(r.b<=0||r.a>=0);
 }
 for(let i=1;i<rooms.length;i++)assert.ok(rooms[i-1].b<=rooms[i].a+1e-8);
 const rng=i=>.6,people=ambienceLayout(55.92,10.76,[],rng);
 assert.ok(people.filter(p=>p.role==='suite').every(p=>rooms.some(r=>r.kind==='palco'&&p.u>r.a&&p.u<r.b)));
});
test('R83: Pacifico entrance replaces the diagonal fence without overlapping the road',()=>{
 const q=pacificoEntrance,{a,b}=q,boxes=[],beams=[];
 assert.ok(exteriorBoundary.some(([A,B])=>A.every((v,i)=>v===a[i])||B.every((v,i)=>v===a[i])));
 assert.ok(exteriorBoundary.some(([A,B])=>A.every((v,i)=>v===b[i])||B.every((v,i)=>v===b[i])));
 for(let j=0;j<=20;j++)assert.equal(overlapsRoad(a[0]+(b[0]-a[0])*j/20,a[1]+(b[1]-a[1])*j/20),false);
 assert.ok(!exteriorBoundary.some(([A,B])=>Math.hypot(A[0]-a[0],A[1]-a[1])+Math.hypot(B[0]-b[0],B[1]-b[1])<.01));
 const stats=addPacificoEntrance({put:(m,x,y,z,w,h,d)=>boxes.push({m,x,y,z,w,h,d}),beam:(a,b,w)=>beams.push({a,b,w}),mat:c=>c,concrete:'concrete',steel:'steel',corridorLamp:'light'});
 assert.equal(stats.windows,6);assert.equal(stats.publicGates,3);assert.equal(stats.pierCount,4);assert.equal(stats.serviceGate,1);
 assert.ok(stats.length>29&&stats.length<34&&boxes.length>200&&beams.length>=8);
 for(const box of boxes)assert.ok([box.x,box.y,box.z,box.w,box.h,box.d].every(Number.isFinite)&&Math.min(box.w,box.h,box.d)>0);
 assert.equal(boxes.filter(b=>b.m===0x3c3d3b&&b.w===.40&&b.h===.22).length,6);
 for(const v of Object.values(pacificoEntranceViews))assert.ok(v.p.every(Number.isFinite)&&v.t.every(Number.isFinite));
});

test('R84: central hospitality is one joined continuous glazed strip, with side walls only',()=>{
 const q=PACIFICO_BOX_LAYOUT,h=pacificoHospitality(q);
 assert.equal(q.gap,0);
 assert.deepEqual(h.sideWalls,[-q.centralHalf,q.centralHalf]);
 assert.equal(h.panes.length,12);
 assert.equal(h.panes[0].a,h.a);assert.equal(h.panes.at(-1).b,h.b);
 assert.ok(h.a<0&&h.b>0&&h.w===q.centralHalf*2);
 for(let j=1;j<h.panes.length;j++)assert.ok(Math.abs(h.panes[j-1].b-h.panes[j].a)<1e-8);
 assert.ok(h.mullions.some(x=>Math.abs(x)<1e-8));
 const palcos=pacificoRooms().filter(r=>r.kind==='palco');
 for(let j=1;j<palcos.length;j++)assert.ok(Math.abs(palcos[j-1].b-palcos[j].a)<1e-8);
 assert.equal(palcos[0].a,h.a);assert.equal(palcos.at(-1).b,h.b);
});


import {M2010,publicSeatProfile} from '../src/seating-surfaces.js';
import {foxMonumentSpec} from '../src/heritage.js';
test('R85: documented M2010 seat sizes and label ranges preserve the numbered plan',()=>{
 assert.deepEqual([M2010.width,M2010.depth,M2010.height,M2010.thickness,M2010.fixings,M2010.labelWidth,M2010.labelHeight],[.42,.40,.32,.004,4,.045,.018]);
 for(const lod of [0,1,2]){
  const a=publicSeatProfile(lod);assert.ok(a.every(([z,y,w])=>Math.abs(z)<=.2&&y>=M2010.base&&y<=M2010.base+M2010.height+.00001&&w<=1&&w>0));
  assert.equal(a.at(-1)[1],.43);assert.ok(a.some(([z,y])=>z<0&&y>=.13&&y<.17));
 }
 for(const tab of ['andes','pacifico'])for(const sector of plan[tab])for(const n of sector.rows.flat())assert.ok(n>0&&n<256);
});
test('R85: memorial and the Sur ticket-office follow documented reference counts',()=>{
 assert.equal(foxMonumentSpec.pose,'walking-raised-forepaw');assert.equal(foxMonumentSpec.base,'natural-trunk');assert.equal(foxMonumentSpec.length,4);assert.equal(foxMonumentSpec.height,2.5);
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),all=openPassages(rows,pacificAccess(plan.pacifico),G),m={};
 const a=addMattaFrontage({S:()=>{},put:()=>{},beam:()=>{},world:(side,u,y,v)=>[u,y,v],mat:()=>m,concrete:m,rust:m,steel:m,corridorLamp:m,passages:all[-2]});
 assert.equal(a.ticketWindows,6);
});

import {parkingReference,parkingFootprints} from '../src/exterior-reference.js';
import {roomReferences,roomGeometry} from '../src/documented-rooms.js';
test('R86: parking sample fits inside the North apron without blocking the entrances',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),passages=openPassages(rows,pacificAccess(plan.pacifico),G);
 assert.equal(parkingReference.confidence,'approximate-location');
 const spots=parkingFootprints();
 assert.equal(spots.length,4);
 for(const a of spots){
  assert.ok(a.x-a.w/2>=85&&a.x+a.w/2<=91.65);
  assert.ok(!overlapsRoad(a.x,a.z,a.w,a.d));
  assert.ok(passages[2].every(p=>a.z+a.d/2<p.l-.4||a.z-a.d/2>p.h+.4));
  assert.ok(a.z+a.d/2<-5.5); // clear vehicle/pedestrian gate and ticket office.
 }
 assert.ok(parkingReference.hedgeX+.49/2<=91.65);
});
test('R86: reference rooms are finite isolated constructions and press area is 90 m²',()=>{
 assert.equal(roomReferences.prensa.width*roomReferences.prensa.depth,90);
 for(const id of Object.keys(roomReferences)){
  const {reference:r,boxes,rods,labels}=roomGeometry(id);
  assert.ok(boxes.length>50&&rods.length>=6);
  assert.ok(r.camera[1]>1.5&&r.camera[1]<r.height&&Math.abs(r.camera[2])<r.depth/2);
  for(const a of boxes)assert.ok([a.x,a.y,a.z,a.w,a.h,a.d,a.rotation].every(Number.isFinite)&&Math.min(a.w,a.h,a.d)>0);
  for(const a of rods)assert.ok(a.a.every(Number.isFinite)&&a.b.every(Number.isFinite)&&a.r>0&&Math.hypot(...a.a.map((v,i)=>v-a.b[i]))>.005);
  for(const a of labels)assert.ok(a.w>0&&a.h>0&&[a.x,a.y,a.z,a.rotation].every(Number.isFinite));
 }
 assert.equal(roomGeometry('local').boxes.filter(b=>b.m==='wood').length,2);
 assert.equal(roomGeometry('prensa').boxes.filter(b=>b.m==='chair').length,48);
 assert.ok(roomGeometry('prensa').labels.some(x=>x.kind==='pressPlaque'));
});

import {broadcastEquipment,broadcastView} from '../src/broadcast-detail.js';
test('R87: referenced visitor mural and plaque, illustrative washroom',()=>{
 assert.ok(roomGeometry('visita').labels.some(x=>x.kind==='visitorMural'));
 assert.ok(roomGeometry('pasillo').labels.some(x=>x.kind==='transmissionPlaque'));
 assert.equal(roomGeometry('banos').boxes.filter(b=>b.shape==='ring').length,7);
 assert.match(roomReferences.banos.confidence,/ILUSTRATIVA/);
});
test('R87: broadcast detail stays inside 8 radio and 2 TV cabins, not the continuous hospitality',()=>{
 let counts={radio:0,tv:0};
 const cabins=pacificoRooms();
 for(const r of cabins){
  const {boxes,beams}=broadcastEquipment(r,11,51);
  if(r.kind==='palco'){assert.equal(boxes.length+beams.length,0);continue;}
  counts[r.kind]++;
  assert.ok(boxes.length>10&&beams.length>=3);
  for(const p of boxes){assert.ok(p.u-p.w/2>r.a&&p.u+p.w/2<r.b&&p.v-p.d/2>49&&p.v+p.d/2<52.7);}
 }
 assert.deepEqual(counts,{radio:8,tv:2});
 const v=broadcastView(cabins,11,51);assert.ok(cabins.some(r=>r.kind==='radio'&&v.p[0]>r.a&&v.p[0]<r.b));assert.ok(v.t[2]>v.p[2]);
});

import {passageLightPools,pacificoLightPools,concourseLightProfile} from '../src/concourse-lighting.js';
import {pitchLightEstimate,haloFacing} from '../src/twilight.js';
test('R88: corridor light pools stay on real landings and individual treads',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),passages=openPassages(rows,pacificAccess(plan.pacifico),G);
 const pools=[...passageLightPools(passages),...pacificoLightPools(passages[-1],4.15,54.1,55.25)];
 assert.ok(pools.length>100&&pools.some(p=>p.kind==='passage')&&pools.some(p=>p.kind==='rear')&&pools.some(p=>p.kind==='vip'));
 for(const p of pools){
  assert.ok([p.u,p.y,p.v,p.w,p.d,p.gain].every(Number.isFinite)&&p.w>0&&p.d>0);
  assert.ok(p.u-p.w/2>=p.l&&p.u+p.w/2<=p.h&&p.v-p.d/2>=p.from-1e-8&&p.v+p.d/2<=p.to+1e-8,JSON.stringify(p));
  if(p.kind==='step')assert.ok(p.d<.28);
 }
 assert.ok(concourseLightProfile('night')>concourseLightProfile('evening')&&concourseLightProfile('day')===0);
});
test('R88: aimed paired masts more evenly illuminate pitch and fade exterior glare',()=>{
 const banks=[-1,1].flatMap(side=>[-40.5,-13.5,13.5,40.5].map(u=>({side,u,y:side===-1?24.43:24.59,z:side*(side===-1?56.82:55.74)})));
 const points=Array.from({length:21},(_,i)=>-50+i*5).flatMap(x=>Array.from({length:17},(_,j)=>[x,-32+j*4]));
 const before=pitchLightEstimate(banks,points,{intensity:8700,angle:.64,penumbra:.62},(side,u)=>[u*.84,.12,-Math.sign(side)*4]);
 const after=pitchLightEstimate(banks,points,floodlightProfile('night'));
 assert.ok(after.uniformity>before.uniformity*1.30,JSON.stringify({before,after}));
 assert.ok(after.min>before.min&&after.max<before.max*1.15);
 for(const side of [-1,1]){
  assert.equal(haloFacing(side,[0,22,side*55],[0,1,side*75]),0);
  assert.ok(haloFacing(side,[0,22,side*55],[0,1,0])>.90);
 }
});

import {fanClothingStyle,fanClothingTone} from '../src/fan-clothing.js';
test('R88: supporter apparel has varied original fabric details without changing geometry',()=>{
 assert.ok(new Set(Array.from({length:16},(_,i)=>fanClothingStyle(i))).size>=5);
 for(let k=0;k<16;k++)for(let x=-1;x<=1;x+=.2)for(let y=-1;y<=1;y+=.2){
  const f=fanClothingTone(k,x,y,.6);assert.ok(f>=.5&&f<=1&&Number.isFinite(f));
 }
 assert.ok(fanClothingTone(5,0,0,.8)<fanClothingTone(5,.55,0,.8));
 assert.ok(fanClothingTone(7,.85,0,.4)<fanClothingTone(7,.35,0,.4));
});

import {cornerPlazas,cornerPlazaGeometry,cornerFenceOpening,crossesFootprint} from '../src/corner-plaza.js';
import {turfLowLight} from '../src/pitch-finish.js';
test('R89: corner staircase and landing are continuous, outside road lanes and clear of perimeter fence',()=>{
 for(const q of cornerPlazas()){
  const {boxes,rails}=cornerPlazaGeometry(q),deck=boxes.find(b=>b.kind==='deck'),steps=boxes.filter(b=>b.kind==='step');
  assert.equal(steps.length,4);assert.ok(Math.abs(steps.at(-1).y+steps.at(-1).h/2-q.deckY)<1e-9);
  assert.ok(Math.abs(deck.y+deck.h/2-q.deckY)<1e-9);assert.ok(Math.abs(Math.abs(steps.at(-1).x)-steps.at(-1).w/2-q.edge)<1e-9);
  for(const b of [deck,...steps]){
   for(const [a,c] of exteriorBoundary)assert.equal(crossesFootprint(a,c,b,.09),false,JSON.stringify({q,b,a,c}));
   for(const sx of [-1,1])for(const sz of [-1,1])assert.equal(overlapsRoad(b.x+sx*b.w/2,b.z+sz*b.d/2),false,JSON.stringify(b));
  }
  const surface=createWalkSurfaces(()=>true);
  // Existing level concrete apron and continuous top surfaces.
  surface.addBox(q.sx*(q.outer+.9),-.07,q.sz*q.center,1.8,.10,q.width);
  for(const b of [deck,...steps])surface.addBox(b.x,b.y,b.z,b.w,b.h,b.d);
  const coll=createCollisionIndex();for(const r of rails)coll.addBeam(r.a,r.b,r.r);
  const start=[q.sx*(q.outer+.5),1.6,q.sz*q.center],goal=[q.sx*(q.edge-.7),0,q.sz*q.center];
  const result=auditWalkRoute(start,[goal,start],surface,coll.canWalk);
  assert.ok(result.passed&&result.maxY>=q.deckY-.01,JSON.stringify(result));
 }
 assert.ok(exteriorBoundary.some(([a,b])=>b===cornerFenceOpening.a)&&exteriorBoundary.some(([a,b])=>a===cornerFenceOpening.b));
});
test('R89: all grass quality and PBR paths apply matte roughness and low-angle highlight control',()=>{
 const hour={value:1},m={};weatherMaterial(m,'grass',{value:0},undefined,hour);
 const shader={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader};
 m.onBeforeCompile(shader);assert.equal(shader.uniforms.uTurfLowLight,hour);
 assert.match(shader.fragmentShader,/roughnessFactor=clamp\([^;]+,\.92,1\.\)/);
 assert.match(shader.fragmentShader,/reflectedLight\.directSpecular\*=turfSpecular/);
 assert.match(shader.fragmentShader,/reflectedLight\.indirectSpecular\*=turfSpecular/);
 assert.match(shader.fragmentShader,/turfShoulder/);
 assert.equal(turfLowLight('day'),0);assert.ok(turfLowLight('night')>turfLowLight('evening'));
 const other={};weatherMaterial(other,'concrete',{value:1});const s={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader};other.onBeforeCompile(s);assert.doesNotMatch(s.fragmentShader,/turfSpecular/);
});

import {athleteShadowProfile,shadowPatches} from '../src/athlete-shadows.js';
import {perimeterFenceLayout} from '../src/exterior-details.js';
test('R90: projected player shadows follow sun and opposing floodlights; clipped at turf boundary',()=>{
 const sun=[-72,95,40],banks=[-1,1].flatMap(side=>[-40.5,-13.5,13.5,40.5].map(x=>[x,24.5,side*56]));
 const day=shadowPatches(0,0,1.77,'day',sun,banks),night=shadowPatches(0,0,1.77,'night',sun,banks),dusk=shadowPatches(0,0,1.77,'evening',[-34,12,-110],banks);
 assert.equal(day.length,2);assert.equal(night.length,3);assert.equal(dusk.length,4);
 assert.ok(day[1].x>0&&day[1].z<0);
 assert.ok(night[1].z>0&&night[2].z<0);
 assert.ok(dusk[1].d>day[1].d&&dusk[1].d<=4);
 assert.ok(athleteShadowProfile('night').banks>athleteShadowProfile('evening').banks);
 for(const mode of ['day','evening','night'])for(const x of [-52.49,-25,0,25,52.49])for(const z of [-33.9,0,33.9]){
  const list=shadowPatches(x,z,1.8,mode,sun,banks);
  assert.ok(list.length<=4&&list.every(p=>p.alpha>0&&p.alpha<=.34&&p.w>0&&p.d>0&&[p.x,p.z,p.angle].every(Number.isFinite)));
  for(const p of list.slice(1)){
   const edgeX=p.x+Math.sin(p.angle)*p.d/2,edgeZ=p.z+Math.cos(p.angle)*p.d/2;
   assert.ok(Math.abs(edgeX)<=52.5&&Math.abs(edgeZ)<=34,JSON.stringify(p));
  }
 }
 assert.equal(shadowPatches(1,35,1.7,'night',sun,banks).length,1);
});
test('R90: perimeter shared junctions use one post and preserve existing gate gaps',()=>{
 const {runs,posts}=perimeterFenceLayout(),key=p=>Math.round(p.x*10000)+':'+Math.round(p.z*10000);
 assert.equal(new Set(posts.map(key)).size,posts.length);
 assert.ok(posts.length<runs.reduce((n,r)=>n+2*r.n,0));
 assert.equal(posts.filter(p=>p.reinforced).length,6);
 for(const p of posts)assert.equal(overlapsRoad(p.x,p.z),false);
 for(const [a,b] of [...exteriorGateBreaks,[cornerFenceOpening.a,cornerFenceOpening.b]])for(const end of [a,b])
  assert.ok(posts.some(p=>key(p)===key({x:end[0],z:end[1]})&&p.reinforced));
 for(const r of runs)assert.ok(r.w<=2.7&&r.w>0);
});
test('R90: roof metric color and relief preserve the original perforation alpha channel; steel stays matte',()=>{
 for(const kind of ['roof','steel']){
  const m={};weatherMaterial(m,kind,{value:1});const s={uniforms:{},vertexShader:ShaderLib.standard.vertexShader,fragmentShader:ShaderLib.standard.fragmentShader};m.onBeforeCompile(s);
  if(kind==='roof'){
   assert.match(s.fragmentShader,/#define vMapUv zddRoofUV/);assert.match(s.fragmentShader,/#define vBumpMapUv zddRoofUV/);
   assert.doesNotMatch(s.fragmentShader,/#define vAlphaMapUv/);assert.match(s.fragmentShader,/#include <alphamap_fragment>/);
  }else assert.match(s.fragmentShader,/roughnessFactor=clamp\([^;]+,\.70,1\.\)/);
 }
});


import {shadeTree,canopyFaces} from '../src/tree-canopy.js';
import {roadPolygons,sidewalkPolygons,subtractConvex,polygonArea as streetPolygonArea,surfacePolygonGeometry} from '../src/street-layout.js';
test('R91: varied shade crowns preserve the existing trunk location with fewer foliage triangles',()=>{
 const rng=i=>{const n=Math.sin(i*29.13)*43758.5453;return n-Math.floor(n);};
 for(let i=0;i<32;i++){
  const h=5+i%8,xyz=[-50+i*7,80,h],q=shadeTree(xyz,i,rng),faces=canopyFaces(q.cards);
  assert.deepEqual(q.branches[0].a,[xyz[0],-.12,xyz[1]]);
  assert.ok(q.branches.length>=21&&q.branches.length<=29);
  assert.ok(faces.length*2<63*80,'fewer foliage triangles than old icosahedron crowns');
  for(const c of faces)assert.ok([c.x,c.y,c.z,c.w,c.h,c.yaw,c.pitch,c.roll].every(Number.isFinite)&&c.w>0&&c.h>0&&c.y>h*.3&&c.y+c.h*.5<h*1.14);
  assert.ok(faces.some(c=>c.pitch>1),'horizontal view from above remains populated');
 }
});
test('R91: sidewalk polygon difference removes crossings without raised carriageway slabs',()=>{
 const rd=roadPolygons(),sw=sidewalkPolygons(),area=p=>Math.abs(streetPolygonArea(p));
 const total=p=>p.reduce((a,x)=>a+area(x),0);
 assert.ok(rd.length>20&&sw.length>40);
 for(const s of sw)for(const r of rd){
  const remaining=total(subtractConvex(s.poly,r.poly));
  assert.ok(Math.abs(remaining-area(s.poly))<1e-5,'sidewalk intersects carriageway '+JSON.stringify({s,r}));
 }
 for(let i=0;i<sw.length;i++)for(let j=0;j<i;j++)assert.ok(Math.abs(total(subtractConvex(sw[i].poly,sw[j].poly))-area(sw[i].poly))<1e-5,'walkway overlaps adjacent walkway');
 const g=surfacePolygonGeometry(sw);
 assert.ok(g.vertices.every(Number.isFinite)&&g.indices.every(i=>i>=0&&i<g.vertices.length/2));
});
test('R91: shared washroom dividers are unique, mirror fields stay aligned and doors are detailed',()=>{
 const data=roomGeometry('banos'),partitions=data.boxes.filter(b=>b.m==='partition'&&b.d===1.96);
 assert.equal(partitions.length,5);assert.equal(new Set(partitions.map(b=>b.x)).size,5);
 const mirrors=data.boxes.filter(b=>b.m==='mirror');assert.equal(mirrors.length,3);
 assert.ok(mirrors.every(b=>b.x===mirrors[0].x&&b.y===mirrors[0].y&&b.h===mirrors[0].h));
 assert.ok(data.boxes.filter(b=>b.m==='stallDoor').some(b=>b.rotation>0));
 assert.ok(data.boxes.some(b=>b.m==='metal'&&b.h===.57));
});


import {desertMeshData,desertProfile} from '../src/desert-relief.js';
import {playerDetail} from '../src/player-lod.js';
test('R92 desert relief is closed, low, irregular and layered with non-flat color variation',()=>{
 for(let l=0;l<2;l++){
  const {vertices,indices,tones}=desertMeshData(l);
  assert.ok(vertices.every(Number.isFinite)&&tones.every(Number.isFinite));
  for(let j=0;j<=10;j++)for(let k=0;k<3;k++)assert.ok(Math.abs(vertices[(j*321)*3+k]-vertices[(j*321+320)*3+k])<.00001);
  assert.ok(indices.every(i=>i>=0&&i<vertices.length/3));
  const heights=vertices.filter((_,i)=>i%3===1);assert.ok(Math.max(...heights)>10&&Math.max(...heights)<55);
  assert.ok(Math.max(...tones)-Math.min(...tones)>.12);
  const profile=Array.from({length:180},(_,i)=>desertProfile(i*Math.PI/90,l));assert.ok(Math.max(...profile)-Math.min(...profile)>9);
 }
});
test('R92 real seat identity remains unchanged and goal-centre angles are balanced, including edge sections',()=>{
 for(const [tab,sections] of Object.entries(plan))for(const s of sections)for(let row=0;row<s.rows.length;row++)for(const n of s.rows[row]){
  const a=seatAnchor(tab,s.section,row,n,plan),t=seatTarget(a.eye);
  const angle=x=>Math.atan2(x-a.eye[0],Math.abs(a.eye[2]));
  assert.ok(Math.abs(angle(t[0])-(angle(-52.5)+angle(52.5))/2)<1e-8);
  assert.equal(t[2],0);assert.ok(Number.isFinite(t[1]));
 }
});
test('R92 player detail radius respects quality, mobile budget and hysteresis',()=>{
 assert.ok(playerDetail(0,'low',true,false));assert.ok(!playerDetail(40,'auto',true,false));
 assert.ok(playerDetail(22,'high',true,false)&&!playerDetail(22,'auto',true,false));
 assert.ok(playerDetail(18,'auto',true,true)&&!playerDetail(18,'auto',true,false));
});


import {goalDimensions,goalNetGeometry,netTextureData,insideGoalEnvelope} from '../src/pitch-detail.js';
test('R93 goal openings retain regulation clear dimensions; nets are rear, side and roof only',()=>{
 const g=goalDimensions,half=g.openingWidth/2+g.radius;
 assert.equal(g.openingWidth,7.32);assert.equal(g.openingHeight,2.44);
 for(const side of [-1,1]){
  const {position,uv,indices}=goalNetGeometry(side);assert.ok(position.every(Number.isFinite)&&uv.every(Number.isFinite));
  assert.equal(position.length/3,uv.length/2);
  for(let k=0;k<position.length;k+=3){
   const [x,y,z]=position.slice(k,k+3);
   assert.ok(Math.abs(x)>=g.line-1e-8&&Math.abs(x)<=g.line+g.depth+.05&&Math.abs(z)<=half+1e-8);
   if(Math.abs(Math.abs(x)-g.line)<1e-8)assert.ok(Math.abs(Math.abs(z)-half)<1e-8||Math.abs(y-(g.base+g.openingHeight+g.radius))<1e-8);
  }
  for(let k=0;k<indices.length;k+=3){
   const xs=indices.slice(k,k+3).map(i=>position[3*i]);
   assert.ok(xs.some(x=>Math.abs(x)>g.line+.01),'no triangles across the front opening');
  }
 }
 const px=netTextureData();let covered=0;
 for(let i=1;i<px.length;i+=4)if(px[i])covered++;
 assert.ok(covered/(px.length/4)>.025&&covered/(px.length/4)<.04);
});
test('R93 both end galleries keep personnel outside goal envelopes and field access openings',()=>{
 const rng=i=>.61,gates=[{side:-2,center:-8},{side:2,center:9}];
 const people=ambienceLayout(55.92,10.76,gates,rng);
 assert.ok(insideGoalEnvelope(54.1,0,.65)&&insideGoalEnvelope(-54.1,0,.65));
 for(const side of [-2,2]){
  const staff=people.filter(p=>p.role==='security'&&p.side===side);
  assert.ok(staff.length>=3);
  assert.ok(staff.every(p=>!insideGoalEnvelope(Math.sign(side)*p.v,p.u,.65)));
  assert.ok(staff.every(p=>!gates.some(q=>q.side===side&&p.u>q.center-4&&p.u<q.center+1.6)));
 }
});

import {advertisingLayout} from '../src/advertising-layout.js';
import {advertisingAtlas,advertisingTile} from '../src/club-branding.js';
import {pacificoServiceLayout,furnishServiceRoom} from '../src/pacifico-services.js';
test('R94 advertising modules leave gate approaches, bench pits and every corner clear',()=>{
 const accesses=[-1,1,-2,2].flatMap(side=>[-29,29].map(center=>({side,center})));
 const boards=advertisingLayout(accesses);
 assert.ok(boards.length>35);
 for(const b of boards){
  const lo=b.u-b.w/2,hi=b.u+b.w/2;
  assert.ok(b.w>1.5&&b.w<=5.4&&b.h===.72);
  assert.ok(Math.abs(b.u)+b.w/2<=(Math.abs(b.side)===2?34.95:54.50));
  assert.ok(accesses.every(a=>a.side!==b.side||hi<a.center-3.75||lo>a.center+1.35));
  if(b.side===-1)assert.ok(hi<-22.6||lo>22.6);
 }
 for(const side of [-1,1,-2,2]){
  const run=boards.filter(b=>b.side===side);
  for(let i=1;i<run.length;i++)assert.ok(run[i].u-run[i].w/2>run[i-1].u+run[i-1].w/2);
 }
 for(let i=0;i<advertising.length;i++){
  const t=advertisingTile(i);assert.ok(t.x>=0&&t.y>=0&&t.x+t.w<=advertisingAtlas.width&&t.y+t.h<=advertisingAtlas.height);
 }
});
test('R94 complete Pacifico service bays preserve passages, with fixtures inside the room envelope',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r)),passages=openPassages(rows,pacificAccess(plan.pacifico),G)[-1],q=pacificoRearLayout(passages);
 const rooms=pacificoServiceLayout(q),boxes=[],m={};
 assert.ok(rooms.filter(r=>r.kind==='wc').length>7&&rooms.filter(r=>r.kind==='counter').length>=4);
 for(const r of rooms){
  assert.ok(passages.every(p=>r.b<=p.l-.12||r.a>=p.h+.12));
  const fixtures=[];
  const n=furnishServiceRoom((u,y,v,w,h,d)=>fixtures.push({u,y,v,w,h,d}),r,{});
  assert.equal(n,fixtures.length);
  if(r.kind==='technical'){assert.equal(n,0);continue;}
  assert.ok(r.front-r.back>3&&r.b-r.a<=5.25&&n>=9);
  for(const f of fixtures)assert.ok(f.u-f.w/2>=r.a-.001&&f.u+f.w/2<=r.b+.001&&f.v-f.d/2>=r.back-.001&&f.v+f.d/2<=r.front+.001&&f.y-f.h/2>=r.base-.001&&f.y+f.h/2<=r.base+r.height+.001,JSON.stringify({r,f}));
 }
 const result=addPacificoRear(null,null,passages,{S:(side,u,y,v,w,h,d)=>boxes.push({u,y,v,w,h,d}),beam:()=>{},world:(side,u,y,v)=>[u,y,-v],mat:()=>m,concrete:m,steel:m,rust:m,windscreen:m,fenceMesh:m,corridorLamp:m});
 assert.ok(result.serviceRooms>=10&&result.serviceFurnishings>100&&result.serviceCounters>=4);
 for(const r of rooms){
  const u=(r.a+r.b)/2,y=r.base+r.height/2,v=(r.front+r.back)/2;
  const has=(fn)=>assert.ok(boxes.some(fn),JSON.stringify(r));
  const near=(a,b)=>Math.abs(a-b)<.001;
  has(b=>near(b.u,u)&&near(b.y,y)&&near(b.v,r.back)&&near(b.w,r.b-r.a)&&near(b.h,r.height));
  for(const x of [r.a+.08,r.b-.08])has(b=>near(b.u,x)&&near(b.y,y)&&near(b.v,v)&&near(b.d,r.front-r.back));
  has(b=>near(b.u,u)&&near(b.y,r.base-.085)&&near(b.v,v));
  has(b=>near(b.u,u)&&near(b.y,r.base+r.height+.065)&&near(b.v,v));
 }
});

import {buildAndesMosaic,andesColor} from '../src/andes-mosaic.js';
import {galleryColor} from '../src/gallery-mosaic.js';
import {mosaicPalette,northStencils,southStencils,andesStencils} from '../src/seat-mosaic.js';
test('R95 photographic mosaics: rectangular continuous stencils and exact Andes seat identities',()=>{
 for(const def of [...Object.values(northStencils),...Object.values(southStencils),...Object.values(andesStencils)]){
  assert.ok(def.rows.every(r=>r.length===def.rows[0].length&&/^[01]+$/.test(r)));
 }
 const m=buildAndesMosaic(plan.andes);
 assert.deepEqual(m.panels.map(p=>[p.section,p.word]),[[5,'CA'],[4,'LA'],[3,'MA']]);
 assert.deepEqual([m.first,m.last,m.split],[5,16,9]);
 for(const p of m.panels){
  assert.equal(p.columns.length,24);
  assert.ok(p.columns.every((n,i)=>i===0||n===p.columns[i-1]-1));
  const s=plan.andes.find(s=>s.section===p.section);
  for(let r=p.first;r<=p.last;r++)assert.ok(p.columns.every(n=>s.rows[r].includes(n)));
  for(const r of [0,4,5,8,9,10,16,17,20]){
   for(const n of s.rows[r]){
    const stroke=m.pixels.has(r+':'+n);
    const expected=((r<=m.split)!==stroke)?mosaicPalette.orange:mosaicPalette.white;
    assert.equal(andesColor(m,n,r,p.section,.13),expected);
    assert.equal(andesColor(m,n,r,p.section,.91),expected);
   }
  }
 }
 // Upper A is a flat cap across 11 whole seats. Each two-letter pair
 // maintains a two-seat space, even through the split in background.
 for(const p of m.panels){
  const upperA=p.columns.slice(13);
  assert.ok(upperA.every(n=>m.pixels.has('16:'+n)));
  for(const r of [5,9,10,16])assert.ok(p.columns.slice(11,13).every(n=>!m.pixels.has(r+':'+n)));
 }
});
test('R95 end letters preserve pitch-facing orientation and their measured colour inversion',()=>{
 const north=buildGalleryMosaic(G,galleryClear,2),south=buildGalleryMosaic(G,galleryClear,-2);
 assert.deepEqual(north.panels.map(p=>p.word),['I','M','C']);
 assert.deepEqual(south.panels.map(p=>p.word),['Z','DEL','D']);
 for(const m of [north,south])for(const p of m.panels){
  const sign=m.side===2?1:-1;
  assert.ok(p.indices.every((n,i)=>i===0||n===p.indices[i-1]+sign));
  for(const n of p.indices)for(let r=p.first;r<=p.last;r++)assert.ok(!galleryClear(m.columns[n],r));
  for(const n of p.indices)for(const r of [p.first,p.last]){
   if(p.word==='DEL')assert.equal(galleryColor(m,n,r,.2),m.pixels.has(r+':'+n)?mosaicPalette.orange:mosaicPalette.white);
   else assert.equal(galleryColor(m,n,r,.2),((r<=m.split)!==m.pixels.has(r+':'+n))?mosaicPalette.orange:mosaicPalette.white);
  }
 }
 const I=north.panels[0];
 assert.equal(I.indices.length,4);
 for(let r=I.first;r<=I.last;r++)assert.ok(I.indices.every(n=>north.pixels.has(r+':'+n)));
 const C=north.panels[2];
 assert.ok(north.pixels.has('12:'+C.indices[0])&&!north.pixels.has('12:'+C.indices.at(-1)));
 const Z=south.panels[0];
 assert.ok(south.pixels.has('15:'+Z.indices.at(-2))&&!south.pixels.has('15:'+Z.indices[0]));
 assert.ok(south.pixels.has('7:'+Z.indices[0])&&!south.pixels.has('7:'+Z.indices.at(-1)));
 const del=south.panels[1];
 assert.equal(del.first,10);assert.equal(del.last,17);
 assert.ok(del.indices.every(n=>!south.pixels.has('8:'+n)&&galleryColor(south,n,8,0)===mosaicPalette.white));
});

import {photoPolicy,photoFrameBudget} from '../src/photo-pipeline.js';
import {reliefPixels,reliefSpecs} from '../src/surface-relief.js';
import {daylightRGB} from '../src/photo-sky.js';
test('R96 photographic depth pass is opt-in, mobile-bounded, and released by eco mode',()=>{
 assert.equal(photoPolicy('high').enabled,true);
 assert.equal(photoPolicy('high',true).enabled,false);
 assert.equal(photoPolicy('low').enabled,false);assert.equal(photoPolicy('auto').enabled,false);
 assert.ok(photoPolicy('high',false,true).samples<=photoPolicy('high').samples);
 assert.ok(photoFrameBudget(true)<photoFrameBudget(false));
 assert.ok(qualityProfile('high',true).pixels<=1800000&&qualityProfile('high',true).shadow<=2048);
 assert.ok(renderRatio('high',390,740,3,4096,Infinity,true)<=2);
 assert.equal(materialProfile('high').name,'Fotorrealista');assert.equal(materialProfile('auto').name,'Realista');
});
test('R96 local normal maps remain normalized and roughness is matte for grass',()=>{
 const n=32,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let i=(y*n+x)*4,v=128+Math.round(51*Math.sin(x/n*Math.PI*2)*Math.cos(y/n*Math.PI*2));data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;}
 for(const kind of Object.keys(reliefSpecs)){
  const {normal,rough}=reliefPixels(data,n,n,kind);assert.equal(normal.length,data.length);assert.equal(rough.length,data.length);
  let tilt=0;
  for(let i=0;i<normal.length;i+=4){
   const vector=[normal[i],normal[i+1],normal[i+2]].map(v=>v/127.5-1);
   assert.ok(Math.abs(Math.hypot(...vector)-1)<.015);assert.equal(normal[i+3],255);
   assert.ok(rough[i]>=Math.floor(reliefSpecs[kind].min*255)&&rough[i]<=Math.ceil(reliefSpecs[kind].max*255));
   assert.equal(rough[i],rough[i+1]);if(normal[i]!==128||normal[i+1]!==128)tilt++;
  }
  assert.ok(tilt>200);
 }
 const grass=reliefPixels(data,n,n,'grass').rough;assert.ok(grass.every((v,i)=>i%4===3||v>=243));
});
test('R96 clear desert sky is seam-free, brighter at the horizon and not uniformly tinted',()=>{
 for(const v of [0,.1,.2,.35,.49,.55,.75,1])assert.deepEqual(daylightRGB(0,v),daylightRGB(1,v));
 const zenith=daylightRGB(.3,.02),horizon=daylightRGB(.3,.49);
 assert.ok(zenith[2]>zenith[0]+35&&horizon[0]>zenith[0]+90);
 assert.notDeepEqual(daylightRGB(.15,.29),daylightRGB(.89,.29));
 for(let u=0;u<1;u+=.05)for(let v=0;v<1;v+=.05)assert.ok(daylightRGB(u,v).every(x=>Number.isInteger(x)&&x>=0&&x<=255));
});

import {portrait} from '../src/portrait.js';
test('R97 nearby portraits fit the neck and stay within the previous face geometry budget',()=>{
 for(let k=0;k<16;k++){
  const g=portrait(Three,k,0xba835b);g.computeBoundingBox();
  const size=g.boundingBox.getSize(new Three.Vector3());
  assert.ok(size.x<.2&&size.y>.22&&size.y<.26&&size.z<.24);
  assert.ok(g.index.count/3<1500);
  for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite));
  assert.ok(g.index.array.every(i=>i<g.attributes.position.count));g.dispose();
 }
});

import {closeTurf,playableGrass} from '../src/close-turf.js';
test('Close grass leaves the pitch paint, spots and curved lines clear',()=>{
 for(const [x,z] of [[0,8],[9.15,0],[41.5,0],[32.35,0],[47,4],[36,12],[51.5,33.99],[42,20.16],[53,9],[23,34],[52.5-.707,34-.707]])
  for(const side of [-1,1])assert.equal(playableGrass(side*x,-z),false);
 assert.ok(playableGrass(4,2)&&playableGrass(45,12));
});
test('Field-level grass has fixed roots, a mobile cap and no idle batch',()=>{
 const scene=new Three.Scene(),t=closeTurf(Three,scene),p={x:2.2,y:1.7,z:3};
 t.configure('auto',false);t.update(p);assert.equal(scene.children.length,0);
 t.configure('high',false);t.update(p);assert.ok(t.count>25000&&t.count<=48600);
 const pos=scene.children[0].geometry.attributes.position,rev=pos.version;
 t.update({...p,x:2.8});assert.equal(pos.version,rev);
 for(let i=0;i<t.count*3;i+=3)assert.ok(playableGrass((pos.getX(i)+pos.getX(i+1))/2,(pos.getZ(i)+pos.getZ(i+1))/2));
 t.configure('high',true);t.update(p);assert.ok(t.count>10000&&t.count<=15680);
 t.update({...p,y:18});assert.equal(t.count,0);
 t.configure('low',false);assert.equal(scene.children.length,0);
});

import {addLandscape} from '../src/atmosphere.js';
test('R99 horizon closes in color, normals and position on both ridges',()=>{
 const scene=new Three.Scene();addLandscape(Three,scene);
 assert.equal(scene.children.length,2);
 for(const [i,m] of scene.children.entries()){
  const n=i?512:768,g=m.geometry;
  assert.ok(g.index.count/3<31000);
  for(const a of Object.values(g.attributes)){
   assert.ok(a.array.every(Number.isFinite));
   for(let j=0;j<a.count;j+=n+1)for(let k=0;k<3;k++)
    assert.ok(Math.abs(a.array[j*3+k]-a.array[(j+n)*3+k])<.0001);
  }
 }
});
import {finishWindows} from '../src/urban-light.js';
test('R99 facade windows move through twilight without replacing materials',()=>{
 const mat=new Three.MeshStandardMaterial(),change=finishWindows(mat);
 const shader={uniforms:{},vertexShader:Three.ShaderLib.standard.vertexShader,fragmentShader:Three.ShaderLib.standard.fragmentShader};
 mat.onBeforeCompile(shader);
 assert.match(shader.vertexShader,/vPane=vec4/);
 assert.match(shader.fragmentShader,/totalEmissiveRadiance\+=uInterior/);
 const light=shader.uniforms.uInterior;
 change(false,true);const twilight=light.value;
 change(true,true);assert.ok(light.value>twilight&&twilight>0);
 change(false,false);assert.equal(light.value,0);
});

test('All 18 tunnel mouths join their aisle half-tread in both directions',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r));
 const all=openPassages(rows,pacificAccess(plan.pacifico),G);
 let checked=0;
 for(const side of [-1,1,-2,2]){
  const surfaces=createWalkSurfaces(()=>false),collision=createCollisionIndex();
  const S=(s,x,y,z,w,h,d,m)=>{
   if(s!==side)return;
   if(m==='concrete'&&Math.min(w,d)>=.18)surfaces.addBox(x,y,z,w,h,d);
   collision.addBox(x,y,z,w,h,d);
  };
  addOpenPassages(all,{S,beam:(a,b,w)=>collision.addBeam(a,b,w),world:(s,u,y,v)=>[u,y,v],mat:()=>0,concrete:'concrete',steel:'steel'});
  for(const p of all[side]){
   const u=(p.l+p.h)/2,mouth=p.front+p.first*.86-.43,deck=1+(p.first-1)*.49;
   const start=[u,p.floor+EYE,p.landingY?galleryAccessFlight(p).entry-.05:p.front+(p.last+1)*.86];
   S(side,u,deck-.16,mouth-.43,1.4,.32,.87,'concrete');
   S(side,u,deck+.1225,mouth-.215,1.4,.245,.43,'concrete');
   let last=p.floor;
   for(let z=start[2];z>mouth;z-=.02){
    const y=surfaces.heights(u,z)[0];
    assert.ok(y>=last-1e-6&&y-last<=.175001);
    if(z<mouth+1.19)assert.ok(Math.abs(y-deck-.245)<1e-6);
    last=y;
   }
   const result=auditWalkRoute(start,[[u,0,mouth-.68],start],surfaces,collision.canWalk);
   assert.ok(result.passed,JSON.stringify({side,u,result}));
   checked++;
  }
 }
 assert.equal(checked,18);
});

import {foxGeometry,oreGeometry,oreSite,addOreCollision} from '../src/monument.js';
import {furnishHospitality} from '../src/pacifico-boxes.js';
test('R102 sculpture fits the trunk and mineral surface has a flat bearing plane',()=>{
 const fox=foxGeometry(Three),rock=oreGeometry(Three);
 for(const g of [fox,rock]){
  g.computeBoundingBox();
  for(const k of ['position','color','normal','uv'])assert.ok(g.attributes[k].array.every(Number.isFinite));
  assert.equal(g.attributes.color.count,g.attributes.position.count);
 }
 const size=fox.boundingBox.getSize(new Three.Vector3());
 assert.ok(Math.abs(size.x-4)<.06&&Math.abs(size.y-2.5)<.05);
 assert.ok(Math.abs(rock.boundingBox.min.y+.56)<1e-6);
 assert.ok(rock.attributes.position.count/3<16000);
});
test('R102 every restroom leaf and its jamb clear the rear concrete columns',()=>{
 const rows=Array.from({length:21},(_,r)=>andesRow(plan.andes,r));
 const passages=openPassages(rows,pacificAccess(plan.pacifico),G)[-1],q=pacificoRearLayout(passages);
 const rooms=pacificoServiceLayout(q).filter(r=>r.kind==='wc'),boxes=[];
 addPacificoRear(null,null,passages,{S:(side,u,y,v,w,h,d,m)=>boxes.push({u,y,v,w,h,d,m}),beam:()=>{},world:(s,u,y,v)=>[u,y,-v],mat:c=>c,concrete:'concrete',steel:'steel',windscreen:'screen',rust:'rust',fenceMesh:'mesh',corridorLamp:'light'});
 assert.equal(rooms.length,11);
 for(const r of rooms){
  const {u,width}=r.opening;
  assert.ok(width>=.9&&u-width/2>r.a+.18&&u+width/2<r.b-.18);
  assert.ok(q.piers.every(x=>Math.abs(x-u)>width/2+.33));
  const leaf=boxes.find(b=>b.u===u&&b.m===0xd77a31&&b.w===width);
  assert.ok(leaf);
  assert.ok(!boxes.some(b=>b.m==='concrete'&&Math.abs(b.u-u)<(b.w+width)/2&&
   b.y-b.h/2<q.floor+2.13&&b.y+b.h/2>q.floor+.03&&Math.abs(b.v-r.front)<b.d/2+.18));
 }
});
test('R102 the central salon retains a walkable longitudinal aisle between tables and sofas',()=>{
 const boxes=[],surfaces=createWalkSurfaces(()=>false),collision=createCollisionIndex();
 furnishHospitality(pacificoHospitality(),pacificoRooms(),10.76,56.47,(s,u,y,v,w,h,d,m)=>{
  boxes.push({u,y,v,w,h,d,m});
  if(m==='tile')surfaces.addBox(u,y,-v,w,h,d);
  else collision.addBox(u,y,-v,w,h,d);
 },{tile:'tile',amber:'amber',sofa:'sofa',table:'table'});
 assert.equal(boxes.filter(b=>b.m==='sofa').length,18);
 const start=[-15.55,11.4,-56.47],mid=[0,0,-56.47],end=[15.55,0,-56.47];
 const result=auditWalkRoute(start,[mid,end,mid,start],surfaces,collision.canWalk);
 assert.ok(result.passed,JSON.stringify(result));
});

test('R103 entrance stone follows the left peak and stays inside the turf inset',()=>{
 const g=oreGeometry(Three),p=g.attributes.position;
 g.computeBoundingBox();
 assert.ok(g.index.count/3<16000);
 const size=g.boundingBox.getSize(new Three.Vector3());
 assert.ok(size.x/size.y>1.10&&size.x/size.y<1.25);
 let toe=-Infinity,peak=-Infinity;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i)-g.boundingBox.min.y;
  assert.ok(Math.abs(x)<oreSite.width/2&&Math.abs(p.getZ(i))<oreSite.depth/2);
  if(y>.84*size.y)peak=Math.max(peak,x);
  if(y<.40*size.y)toe=Math.max(toe,x);
 }
 assert.ok(peak<0&&toe>1);
 const collision=createCollisionIndex(),{x,z}=oreSite;
 addOreCollision(collision,.72);
 assert.ok(collision.overlaps([x,1.5,z]).size>0);
 assert.equal(collision.overlaps([-68.65,2.19,-49.05]).size,0);
 assert.equal(collision.canWalk([x-1.6,.72,z-1.6],[x,.72,z]),false);
 assert.ok(collision.canWalk([x-2,.72,z-2],[x+2,.72,z-2]));
});

test('R104 standing fox has three supports, one raised wrist and an extended tail',()=>{
 assert.equal(foxMonumentSpec.fence,'rectangular-scrollwork');
 const p=foxGeometry(Three).attributes.position;
 const points=Array.from({length:p.count},(_,i)=>new Three.Vector3().fromBufferAttribute(p,i));
 const tail=points.filter(v=>v.x>1.7);
 assert.ok(tail.length&&tail.every(v=>v.y>.50&&v.y<1.3));
 for(const x of [-.31,.95,1.447])assert.ok(points.some(v=>Math.abs(v.x-x)<.1&&v.y<.06));
 const wrist=Math.min(...points.filter(v=>v.x< -1.1).map(v=>v.y));
 assert.ok(wrist>.37&&wrist<.59);
});

test('R110 public dock has exactly the primary camera set, with independent detail views',async()=>{
 const {readFile}=await import('node:fs/promises');
 const html=await readFile(new URL('../3d.html',import.meta.url),'utf8');
 const keys=Array.from(html.matchAll(/data-place="([^"]+)"/g),m=>m[1]);
 assert.deepEqual(keys.sort(),[...primaryViews].sort());
 const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);
 for(const id of ['orbit','nav-toggle','map-toggle','header-seats','options','dismiss','hour','match','arrival','view-picker'])assert.ok(ids.includes(id));
 assert.equal((html.match(/data-view="/g)||[]).length,76);
});

import {arrivalFrame,createArrival} from '../src/camera-arrival.js';
test('R116 camera cuts are masked, finish on the exact pose and honour reduced motion',()=>{
 for(const aerial of [true,false]){
  const d=aerial?1050:640;
  assert.equal(arrivalFrame(d*(aerial?.46:.32),aerial).cover,1);
  assert.equal(arrivalFrame(d,aerial).cover,0);
  assert.equal(arrivalFrame(d,aerial).done,true);
 }
 const before=globalThis.document;
 try{
  globalThis.document={hidden:false,addEventListener(){}};
  const camera=new Three.PerspectiveCamera(60,1,.12,1100),mask={style:{}},reduce={matches:false};
  const stage={addEventListener(){},classList:{add(){},remove(){}}};
  const a=createArrival({camera,mask,canvas:{closest:()=>stage},reduce,enabled:()=>true});
  camera.position.set(0,172,60);camera.lookAt(0,0,0);a.begin([44,15,-49]);
  camera.position.set(20,6,-45);camera.lookAt(0,0,0);
  const goal=camera.quaternion.clone();
  assert.equal(a.sample(10).position.y,172);
  const shot=a.sample(330);assert.ok(shot.position.y>80&&shot.position.y<172);
  assert.deepEqual(camera.position.toArray(),[20,6,-45]);
  assert.equal(a.sample(1100),camera);assert.ok(goal.equals(camera.quaternion));
  reduce.matches=true;a.begin();assert.equal(a.sample(1200),camera);
 }finally{if(before===undefined)delete globalThis.document;else globalThis.document=before;}
});
test('R116 stair eye reaches 1.62 metres above the landing without oscillating',()=>{
 for(const step of [.18,-.18]){
  const floor={near:()=>step};
  let state={foot:[0,0,0],eye:EYE,velocity:0};
  for(let i=0;i<60;i++){
   const prior=state.eye;
   state=walkStep(state,[.01,0,0],1/60,floor);
   assert.ok((state.eye-prior)*step>=0);
   assert.ok(Math.abs(state.eye-(step+EYE))<=Math.abs(prior-(step+EYE)));
  }
  assert.equal(state.eye,step+EYE);
 }
});

import {periods,periodFromUrl,sunFrustum,radianceMap} from '../src/solar-light.js';
import {bakeLight,fieldSize} from '../src/baked-light.js';
import {linkFields as periodFields} from '../src/view-links.js';
test('R124 six lighting presets round trip through shared links without changing legacy links',()=>{
 assert.equal(Object.keys(periods).length,6);
 for(const hour of Object.keys(periods)){
  const fields=periodFields({view:'andes'},{hour});
  assert.equal(periodFromUrl(fields.hora),hour);
  assert.equal(visualLight(hour).sun,periods[hour].power);
 }
 assert.equal(periodFromUrl('tarde'),'evening');
 assert.equal(periodFromUrl('unknown'),'day');
 assert.ok(periods.morning.sun[2]>0&&periods.afternoon.sun[2]<0);
});
test('R124 the light frustum contains bowl and towers for all four solar directions',()=>{
 for(const p of Object.values(periods).filter(p=>p.power)){
  const f=sunFrustum(p.sun),cam=new Three.OrthographicCamera(f.left,f.right,f.top,f.bottom,f.near,f.far);
  cam.position.set(...p.sun).setLength(190);cam.lookAt(0,0,0);cam.updateMatrixWorld();
  for(const x of [-83,83])for(const z of [-68,68])for(const y of [0,38]){
   const pt=new Three.Vector3(x,y,z).project(cam);
   assert.ok(pt.toArray().every(v=>Math.abs(v)<=1.001),p.url);
  }
 }
});
test('R124 concrete shelter and indirect pools have bounded support and clear the roof',()=>{
 const data=bakeLight([[0,5,0,10,.2,14,Math.PI/3]],[[0,4,0]]);
 const [w,h,d]=fieldSize;
 const sample=(x,y,z,c)=>data[2*(w/2+x+w*(y+h*(d/2+z)))+c];
 assert.equal(data.length,2*w*h*d);
 assert.equal(sample(0,0,0,0),255);
 assert.equal(sample(0,6,0,0),0);
 assert.equal(sample(20,0,0,0),0);
 assert.ok(sample(0,1,0,1)>sample(4,1,0,1));
 assert.equal(sample(7,1,0,1),0);
});
test('R124 radiance preserves unclipped sunlight and removes it at night',()=>{
 const prior=globalThis.document;
 try{
  globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData:()=>({data:new Uint8Array(256*128*4).fill(64)})})})};
  for(const key of ['day','night']){
   const env=radianceMap(Three,{},periods[key]);
   let peak=0;
   for(let i=0;i<env.image.data.length;i+=4)peak=Math.max(peak,Three.DataUtils.fromHalfFloat(env.image.data[i]));
   assert.ok(key==='day'?peak>10:peak<.1);
   env.dispose();
  }
 }finally{if(prior===undefined)delete globalThis.document;else globalThis.document=prior;}
});

import {periodicGrain,materialPixels,seatGrain} from '../src/surface-grain.js';
test('R132 concrete keeps local pores without large changes in slab tone',()=>{
 const noise=periodicGrain(512,11,13,42);
 for(const x of [0,12.5,511.75])assert.ok(Math.abs(noise(x,3)-noise(x+512,515))<1e-10);
 const pixels=materialPixels('concrete'),blocks=new Float32Array(64);
 let pits=0;
 for(let i=0;i<512*512;i++){
  blocks[(i%512>>6)+(i>>15)*8]+=pixels[i*4]/4096;
  if(pixels[i*4]<190)pits++;
 }
 assert.ok(pits>1500&&pits<5000);
 assert.ok(Math.max(...blocks)-Math.min(...blocks)<8);
});
test('R132 VIP weave is rougher on average than molded seats',()=>{
 const meanG=data=>data.reduce((s,x,i)=>s+(i%4===1?x:0),0)*4/data.length;
 assert.ok(meanG(seatGrain(true))>meanG(seatGrain(false))+20);
});
test('R132 net top bows between fixed supports at both ends',()=>{
 for(const side of [-1,1]){
  const roof=goalNetGeometry(side,4,4).position.slice(-45);
  const height=i=>roof[i*3+1];
  for(const i of [0,2,4,5,9,10,12,14])assert.equal(height(i),height(0));
  assert.ok(Math.abs(height(0)-height(7)-.045)<1e-8);
 }
});

import {stepPose} from '../src/match-motion.js';
import {cityBackdrop} from '../src/calama-blocks.js';
import {mattaGrove} from '../src/pacifico-landscape.js';
import {desertVertex} from '../src/desert-relief.js';
const modelSeed=n=>{const a=Math.sin(n*127.1+17.13)*43758.5453;return a-Math.floor(a);};

test('R140 gait keeps a supporting foot and a stable knee through a full cycle',()=>{
 for(const i of [0,2,7,11,18,24]){
  const p={x:12,z:-9,team:Math.floor(i/11),i,keeper:i===0||i===11,phase:modelSeed(i+50)*Math.PI*2};
  for(let t=0;t<20000;t+=53){
   const motion=athleteMotion(p,t),a=stepPose(motion,1,p.keeper),b=stepPose(motion,-1,p.keeper);
   assert.equal(Math.min(a.lift,b.lift),0);
   assert.equal(a.bob,b.bob);
   for(const {hip,knee,ankle,lift} of [a,b]){
    assert.ok(hip[1]>knee[1]&&knee[1]>ankle[1]&&lift<.13);
    for(const q of [hip,ankle])assert.ok(Math.abs(Math.hypot(...q.map((v,n)=>v-knee[n]))-.454)<.006);
   }
  }
 }
});
test('R140 the kit view retains a moving player without locking the camera',()=>{
 const i=7,p={i,team:0,x:-18+(modelSeed(i)-.5)*7,z:7+(modelSeed(i+75)-.5)*4,phase:modelSeed(i+50)*Math.PI*2};
 for(let t=0;t<90000;t+=521){
  const {x,z,heading}=athleteMotion(p,t);
  assert.ok(Math.hypot(x+20.76,z-8.41)<.42);
  assert.ok(Math.sin(heading)>.8&&playerDetail(Math.hypot(x+17.68,z-7.93),'low',true,false));
 }
});
test('R140 distant blocks leave roads, park, desert lots and existing structures free',()=>{
 const occupied=[...neighborhoodGeometry(modelSeed).buildings,...skylineGeometry().buildings];
 const trees=[[165,195,6]],{blocks}=cityBackdrop(modelSeed,occupied,trees);
 assert.ok(blocks.length>500&&blocks.length*12<12000);
 blocks.forEach((b,i)=>{
  const {x,z,w,d,h}=b;
  assert.ok(h<7&&!precinctReserved(x,z,w,d)&&!reservedUrbanLot(x,z,w,d)&&!overlapsRoad(x,z,w,d));
  assert.ok(Math.abs(x-165)>w/2||Math.abs(z-195)>d/2);
  const overlap=a=>Math.abs(x-a.x)<(a.w+w)/2&&Math.abs(z-a.z)<(a.d+d)/2;
  assert.ok(!occupied.some(overlap)&&!blocks.slice(0,i).some(overlap));
  const radius=Math.hypot(Math.abs(x)+w/2,Math.abs(z)+d/2);
  const toe=desertVertex(Math.atan2(z,x),0,0);
  assert.ok(radius<Math.hypot(toe.x,toe.z));
 });
});
test('R140 Matta has continuous painted trunk bases, varied crowns and pedestrian clearance',()=>{
 const g=mattaGrove(modelSeed);
 assert.equal(g.cards.length,pacificoTrees.length*105);
 assert.ok(g.cards.every(c=>c.y-c.h/2>=2.549&&c.shade>.5));
 for(const [i,[x,z]] of pacificoTrees.entries()){
  assert.deepEqual(g.paint[i].a,[x,.16,z]);
  assert.deepEqual(g.paint[i].b,g.patina[i].a);
  assert.ok(g.branches.some(branch=>branch.a.every((v,n)=>v===g.patina[i].b[n])));
 }
});
test('R140 hills descend to the ground at both ends and retain angular continuity',()=>{
 for(const l of [0,1])for(let i=0;i<=128;i++){
  const a=i*Math.PI/64;
  for(const t of [0,1])assert.ok(desertVertex(a,t,l).y<-.045);
  for(const t of [.33,.47,.59]){
   const p=desertVertex(a,t,l),q=desertVertex(a+Math.PI*2,t,l);
   for(const field of ['x','y','z','tone'])assert.ok(Math.abs(p[field]-q[field])<1e-7);
  }
 }
});

import {footballBoot,relaxedHand} from '../src/athlete-gear.js';
test('R141 boot studs contact the pitch and the articulated figure keeps its detail budget',()=>{
 const boot=footballBoot(Three),hand=relaxedHand(Three);
 for(const g of [boot,hand]){
  g.computeBoundingBox();
  assert.equal(g.attributes.color.count,g.attributes.position.count);
  assert.ok(g.attributes.position.array.every(Number.isFinite));
  assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
  assert.ok(g.index.count/3<=500);
 }
 assert.ok(Math.abs(boot.boundingBox.min.y)<1e-6);
 assert.ok(boot.boundingBox.max.z-boot.boundingBox.min.z<.29);
 assert.ok(hand.boundingBox.min.y<-.10&&hand.boundingBox.max.y>0);
 boot.dispose();hand.dispose();
});

import {footballPanels,createFootball} from '../src/football.js';
test('R142 ball has 12 pentagons, 20 hexagons and rolls around the travel normal',()=>{
 const planes=footballPanels(Three);
 assert.equal(planes.length,32);
 for(const p of planes)assert.equal(planes.filter(q=>p.dot(q)>=p.lengthSq()-1e-6).length,1);
 const group=new Three.Group(),move=createFootball(Three,group);
 const ball=group.children[0];
 move({x:2,y:.28,z:1},0);
 move({x:2+.11*Math.PI/2,y:.28,z:1},50);
 const up=new Three.Vector3(0,1,0).applyQuaternion(ball.quaternion);
 assert.ok(up.distanceTo(new Three.Vector3(1,0,0))<1e-6);
 const before=ball.quaternion.clone();
 move({x:5,y:.28,z:7},5000);
 assert.ok(before.equals(ball.quaternion));
});
test('R142 short passes roll and longer passes settle after diminishing bounces',()=>{
 const heights=d=>{
  const team=[{i:2,x:0,z:0,team:0},{i:3,x:d,z:0,team:0}];
  return Array.from({length:211},(_,i)=>ballMotion(team,1188+10*i).y);
 };
 assert.ok(heights(1).every(y=>y===.28));
 const ys=heights(26),peaks=ys.filter((y,i)=>y>ys[i-1]&&y>ys[i+1]);
 assert.ok(peaks.length>=3&&peaks.every((y,i)=>!i||y<peaks[i-1]));
 assert.equal(ys.at(-1),.28);
});
