import {elements,response,grade,typeOneGrades} from './combat.js';
export const prominenceHits=[
 {frame:0,part:'Neck',mv:86,defense:75,blaze:4,loss:24},
 {frame:6,part:'Scales',mv:57,defense:25,blaze:3,loss:47},
 {frame:12,part:'Scales',mv:57,defense:25,blaze:3,loss:47},
 {frame:18,part:'Scales',mv:57,defense:25,blaze:3,loss:47}
];
// Only the 0x13 bullet class has this resistance clamp. Keep ordinary gun modules separate.
export function aragamiResponse(tables,gun,element,values,s={}){
 const active=element?element.split(' + '):[];
 if(active.some(e=>!elements.includes(e))||!values||values.length!==9)return null;
 const attack=typeOneGrades(gun.stats,s).map((v,i)=>active.includes(elements[i])?v:0);
 const defense=values.slice(3,7).map(v=>Number.isInteger(v)?Math.min(v,2):null);
 const result=response(tables,'gun',attack,defense);
 if(!result)return null;
 const channels=elements.flatMap((e,i)=>active.includes(e)?[{
  element:e,gun:grade(gun.type,attack[i]),part:grade('part',values[i+3]),effective:grade('part',defense[i]),
  percent:tables.percent[tables.ids.gun[attack[i]][defense[i]]]
 }]:[]);
 return {...result,channels};
}
// One impact and one explosion, both on the selected zone. No chain falloff.
export function crimsonDamage(b,gun,values,percent){
 if(b.id!==811||!values||values.length!==9||!Number.isFinite(percent))return null;
 const hits=[];
 for(const [i,stat] of [[0,2],[1,1]]){
  const defense=values[6+stat],mv=i?b.parts[i].crush:b.parts[i].pierce;
  if(!Number.isFinite(defense)||defense<0||defense>=100||!mv||!gun.stats[stat])return null;
  const scaled=Math.round(mv*gun.stats[stat]/100);
  const physical=Math.round(scaled*(100-defense)/100);
  if(!physical)return null;
  hits.push(Math.floor(physical*percent/100));
 }
 return hits;
}
export const blackRageHits=[
 {frame:0,part:'Neck',mv:99,defense:75,blaze:4,loss:211},
 {frame:6,part:'Belly',mv:65,defense:75,blaze:4,loss:139},
 {frame:12,part:'Scales',mv:65,defense:25,blaze:3,loss:416},
 {frame:18,part:'Scales',mv:65,defense:25,blaze:3,loss:416}
];
export const observedChains={443:prominenceHits,433:blackRageHits};
// Only the index and the indicated English bullet records are read.
const hex=bytes=>Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('');
export async function collectBullets(file,index){
 if(file.size!==index.size)throw Error('File size differs from the indexed GER build. Select the matching bin.qpck.');
 const bytes=async(start,length)=>new Uint8Array(await file.slice(start,start+length).arrayBuffer());
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',await bytes(0,index.indexLength)));
 if(hex(digest)!==index.indexSha256)throw Error('The archive index differs from this GER build. No bullet records were read.');
 const records=[];
 for(const [model,key,start,size] of index.entries){
  if(!Number.isSafeInteger(start)||start<index.indexLength||size<34||size>2048||start+size>file.size)throw Error('Invalid bullet range.');
  const raw=await bytes(start,size);
  if(raw.length!==size||hex(raw.subarray(0,4))!=='626c7a34'||new DataView(raw.buffer).getUint32(4,true)!==1076)
   throw Error('Unexpected bullet format at '+model+' / '+key+'. No export created.');
  records.push({model,key,blz4:btoa(String.fromCharCode(...raw))});
 }
 return {schema:1,game:'GER',indexSha256:index.indexSha256,records};
}
// Relative first appearance of each new damage counter, Type50 capture at 60 fps.
export const spitFrames=[0,8,10,18,22,30];
export const gaps=values=>values.slice(1).map((value,i)=>value-values[i]);
export function timingLabel(b){
 const t=b.timing;
 if(b.id===811)return '1–2 frames at 60 fps · observed counters';
 if(b.id===754)return gaps(spitFrames).join(' / ')+' frames at 60 fps · observed';
 if(t.chain)return observedChains[b.id]?'100 ms · observed':'≈100 ms · estimated';
 if(t.volley)return [...new Set(gaps(t.volley))].map(v=>Math.round(v*1000/30)).join(' then ')+' ms · volley estimate';
 if(t.stages)return 'Beam stages only';
 if(t.local)return 'Local delays only';
 return 'Unverified';
}
export function bulletRows(data,guns,name,s){
 const result=[];
 for(const ar of data){
  if(s.agSpecies&&String(ar.id)!==s.agSpecies)continue;
  for(const [i,gun] of guns.entries()){
   if(s.agGun&&s.agGun!==gun)continue;
   const shot=ar.shots[i],dispute=!!(shot?.altPower||shot?.altElement);
   if(s.agEvidence==='missing'&&shot||s.agEvidence==='reported'&&!shot||s.agEvidence==='conflict'&&!dispute)continue;
   const bullet=ar.bullets[i],t=bullet.timing;
   if(s.agTiming==='dual'&&!bullet.parts.some(p=>(p.crush||p.pierce)&&p.element.includes('+')))continue;
   if(s.agTiming==='chain'&&!t.chain||s.agTiming==='volley'&&!t.volley||s.agTiming==='observed'&&bullet.id!==754&&bullet.id!==811&&!observedChains[bullet.id]||
      s.agTiming==='other'&&!t.stages&&!t.local)continue;
   const parts=bullet.parts.filter(p=>p.crush||p.pierce);
   const type=[parts.some(p=>p.crush)?'Crush':'',parts.some(p=>p.pierce)?'Pierce':''].filter(Boolean).join(' + ');
   if(s.agDamage&&!type.includes(s.agDamage))continue;
   result.push({ar,gun,i,shot,type,dispute,name:name(ar.id),pattern:ar.pattern[i]||'—',bullet,parts});
  }
 }
 return result.sort((a,b)=>a.name.localeCompare(b.name)||a.i-b.i);
}
