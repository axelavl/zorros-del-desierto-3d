// Optional CC0 texture preparation. A failed network request never blocks the site build.
import { mkdir, writeFile, readFile, rename } from 'node:fs/promises';
import { inflateRawSync } from 'node:zlib';
const dir=new URL('../public/materials/',import.meta.url);
const sources={grass:'Grass001',concrete:'Concrete048',asphalt:'Asphalt023L'};
await mkdir(dir,{recursive:true});
if(process.env.ZDD_SKIP_PBR==='1'){await writeFile(new URL('manifest.json',dir),JSON.stringify(Object.fromEntries(Object.keys(sources).map(k=>[k,false]))));console.log('[PBR] skipped for deterministic smoke build');process.exit(0);}
function unzipMaps(zip,id){
 let end=-1;for(let i=zip.length-22;i>=Math.max(0,zip.length-65557);i--)if(zip.readUInt32LE(i)===0x06054b50){end=i;break}
 if(end<0)throw Error('ZIP directory not found');
 let pos=zip.readUInt32LE(end+16),count=zip.readUInt16LE(end+10);const out={};
 for(let i=0;i<count;i++){if(zip.readUInt32LE(pos)!==0x02014b50)throw Error('ZIP entry invalid');
 const method=zip.readUInt16LE(pos+10),size=zip.readUInt32LE(pos+20),rawSize=zip.readUInt32LE(pos+24),n=zip.readUInt16LE(pos+28),extra=zip.readUInt16LE(pos+30),comment=zip.readUInt16LE(pos+32),offset=zip.readUInt32LE(pos+42),name=zip.toString('utf8',pos+46,pos+46+n);
 pos+=46+n+extra+comment;
 const m=name.match(/_(Color|NormalGL|Roughness)\.jpg$/i);if(!m||!name.includes(id))continue;
 if(rawSize>8*1024*1024||offset+30>zip.length||zip.readUInt32LE(offset)!==0x04034b50)throw Error('ZIP member invalid');
 const begin=offset+30+zip.readUInt16LE(offset+26)+zip.readUInt16LE(offset+28);if(begin+size>zip.length)throw Error('ZIP member truncated');
 const data=zip.subarray(begin,begin+size),image=method===0?data:method===8?inflateRawSync(data,{maxOutputLength:8*1024*1024}):null;
 if(!image||image.length!==rawSize||image[0]!==255||image[1]!==216)throw Error('Invalid JPG');
 out[m[1].toLowerCase()]=image;
 }
 if(!out.color||!out.normalgl||!out.roughness)throw Error('Missing PBR maps');return out;
}
const ready={};
await Promise.all(Object.entries(sources).map(async ([key,id])=>{
 try{
 const maps=['color','normalgl','roughness'];
 let cached=false;try{const x=await Promise.all(maps.map(m=>readFile(new URL(key+'-'+m+'.jpg',dir))));cached=x.every(b=>b[0]===255&&b[1]===216)&&(await readFile(new URL(key+'-source.txt',dir),'utf8')).trim()===id}catch{}
 if(!cached){const url='https://ambientcg.com/get?file='+id+'_1K-JPG.zip';const response=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error('HTTP '+response.status);
 const data=Buffer.from(await response.arrayBuffer());if(data.length>30*1024*1024)throw Error('Archive too large');
 const extracted=unzipMaps(data,id);
 for(const m of maps){const temp=new URL(key+'-'+m+'.tmp',dir);await writeFile(temp,extracted[m]);await rename(temp,new URL(key+'-'+m+'.jpg',dir))}await writeFile(new URL(key+'-source.txt',dir),id)
 }
 ready[key]=true;console.log('[PBR] '+id+' ready');
 }catch(e){ready[key]=false;console.warn('[PBR] '+id+' optional download unavailable: '+e.message)}
}));
await writeFile(new URL('manifest.json',dir),JSON.stringify(ready));

