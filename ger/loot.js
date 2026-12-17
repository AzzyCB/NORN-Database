export function unpackLoot({shopText,...packed}){
 const out={};
 for(const [name,{size,columns}] of Object.entries(packed)){
  const list=Array.from({length:size},()=>({}));
  for(const {key,dict,values} of columns)values.forEach((v,i)=>{if(v>=0)list[i][key]=dict[v];});
  out[name]=list;
 }
 if(shopText)out.descriptions=shopText;
 return out;
}
export function groupDrops(entries,tier){
 const groups=new Map();
 for(const r of entries){
  const key=JSON.stringify([r.item,r.family,r.method,r.part,tier(r.resources[0]),r.chance,r.draws??null,r.baseChance??null]);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(r);
 }
 return [...groups.values()];
}
const pointNo=p=>String(Number(p.volume.split('_').at(-1))||p.volume);
// Use stable mission resources. Other retail maps use their difficulty even
// when only one mission supplies the pickup table for that difficulty.
const independentPickups=new Set([
 '409_Temple_ExtraRank11', // Today's Fortune
 '322_EDEN_after_ExtraRank11' // Harvest Festival
]);
export function pickupIndex(rows,info){
 const layouts=new Map(),buckets=new Map(),byItem=new Map();
 for(const r of rows){
  const m=info(r.resource);
  if(!m)continue;
  if(!layouts.has(r.resource))layouts.set(r.resource,{...m,resource:r.resource,points:new Map()});
  const pts=layouts.get(r.resource).points;
  if(!pts.has(r.volume))pts.set(r.volume,{number:pointNo(r),position:r.position,volume:r.volume,rows:[]});
  pts.get(r.volume).rows.push(r);
 }
 for(const layout of layouts.values()){
  const key=JSON.stringify([layout.map,layout.tier,!!layout.archive]);
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(layout);
  const pts=[...layout.points.values()];
  for(const p of pts)p.key=JSON.stringify([p.volume,p.position,p.rows.map(r=>[r.item,r.raw]).sort((a,b)=>a[0]-b[0])]);
  layout.signature=pts.map(p=>p.key).sort().join('|');
  layout.pickupKind=layout.archive?'archive':independentPickups.has(layout.resource)?'special':'general';
  layout.general=layout.pickupKind==='general';
 }
 for(const bucket of buckets.values()){
  const groups=new Map();
  for(const l of bucket){
   const {general}=l;
   for(const p of l.points.values()){
    const key=general?p.key:l.resource+'|'+p.volume;
    if(!groups.has(key))groups.set(key,{layout:l,point:p,general,resources:[],exceptions:general?bucket.filter(b=>!b.general||b.signature!==l.signature).map(b=>b.resource):[]});
    groups.get(key).resources.push(l.resource);
   }
  }
  for(const g of groups.values()){
   for(const r of g.point.rows){
    if(!byItem.has(r.item))byItem.set(r.item,[]);
    byItem.get(r.item).push({...g,row:r});
   }
  }
 }
 return {byItem,layouts};
}

// One row per eligible slot and linked mission. A definition can have aliases.
// Do not merge identical rates across different missions or eligible slots.
export function rewardEntries(rewards,missions,keysFor,allowed,definition){
 const byKey=new Map(),out=[];
 for(const m of missions){
  for(const key of keysFor(m)){
   if(definition&&Number(definition)!==key)continue;
   if(!byKey.has(key))byKey.set(key,new Map());
   byKey.get(key).set(m.resource,m);
  }
 }
 for(const r of rewards){
  if(!allowed(r))continue;
  for(const mission of byKey.get(r.mission)?.values()??[]){
   out.push({source:r,mission,chance:r.raw/100});
  }
 }
 return out.sort((a,b)=>(a.mission.tier??999)-(b.mission.tier??999)||a.mission.title?.localeCompare(b.mission.title??'')||a.source.mission-b.source.mission||a.source.slot-b.source.slot);
}
