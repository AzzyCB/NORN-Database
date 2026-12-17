// Share the material list's exact layout grouping. Never add a mission's extra points
// to a general scenario, or borrow a standard pool for a missing point.
export function scenarios(index,title,hasMap){
 const fields=new Map();
 for(const layout of index.layouts.values()){
  if(!hasMap(layout))continue;
  const {map,resource,tier,general}=layout;
  if(!fields.has(map))fields.set(map,[]);
  const list=fields.get(map);
  const common=general&&list.find(x=>x.general&&x.tier===tier&&x.layout.signature===layout.signature);
  if(common){common.resources.push(resource);continue;}
  list.push({map,resource,tier,general,layout,resources:[resource],
   label:general?'Standard pickups':title(resource),
   points:[...layout.points.values()].sort((a,b)=>Number(a.number)-Number(b.number))});
 }
 for(const list of fields.values())list.sort((a,b)=>(a.tier??999)-(b.tier??999)||Number(b.general)-Number(a.general)||a.label.localeCompare(b.label));
 return fields;
}
export function selectScenario(fields,preferredMap,resource,preferredTier){
 const map=fields.has(preferredMap)?preferredMap:fields.has('Tranquil Temple')?'Tranquil Temple':fields.keys().next().value;
 const list=fields.get(map)??[];
 const active=list.find(x=>x.resources.includes(resource))??list.find(x=>x.tier===(preferredTier??4))??list[0];
 return {map,list,active};
}
export function comparePools(active,other){
 if(other&&other.map!==active.map)throw Error('Choose two scenarios on the same map.');
 const locations=new Map();
 for(const [side,scenario] of [['current',active],['reference',other]]){
  for(const point of scenario?.points??[]){
   const key=JSON.stringify([point.volume,point.position]);
   if(!locations.has(key))locations.set(key,{point,current:null,reference:null});
   locations.get(key)[side]=point;
  }
 }
 const rows=[];
 for(const {point,current,reference} of locations.values()){
  const items=new Map();
  for(const [side,p] of [['current',current],['reference',reference]])for(const r of p?.rows??[]){
   if(!items.has(r.item))items.set(r.item,{item:r.item,point,selectable:!!current});
   items.get(r.item)[side]=r;
  }
  for(const r of items.values()){
   if(other){
    r.diff=(r.current?.chance??0)-(r.reference?.chance??0);
    r.change=!reference?'New point':!current?'Point absent':!r.current?'Removed':!r.reference?'Added':Math.abs(r.diff)<1e-10?'Unchanged':r.diff>0?'Higher':'Lower';
   }
   rows.push(r);
  }
 }
 return rows.sort((a,b)=>Number(a.point.number)-Number(b.point.number)||(b.current?.chance??0)-(a.current?.chance??0));
}
export function difficultyGroups(resources,getMission){
 const groups=new Map();
 for(const resource of new Set(resources)){
  const m=getMission(resource);
  if(!m)continue;
  const key=Number.isFinite(m.tier)?String(m.tier):'unknown';
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(resource);
 }
 return new Map([...groups].sort(([a],[b])=>(+a||999)-(+b||999)));
}
