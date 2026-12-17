// Pool membership must be fixed before applying any display or search filters.
const cached=new WeakMap();
export function weightedRows(rows,counts){
 if(cached.has(rows)&&cached.get(rows).counts===counts)return cached.get(rows).result;
 const pools=new Map();
 for(const r of rows){
  const kind=r.volume?'pickup':r.method.startsWith('Devour')?'devour':'break';
  const id=kind==='pickup'?r.volume:kind==='devour'?r.owner:r.record;
  const key=JSON.stringify([r.resource,kind,id]);
  if(!pools.has(key))pools.set(key,{kind,total:0,items:new Map()});
  const p=pools.get(key);
  p.total+=r.raw;
  if(!p.items.has(r.item))p.items.set(r.item,{...r,raw:0,weights:[]});
  const item=p.items.get(r.item);
  item.weights.push(r.raw);
  item.raw+=r.raw;
 }
 const result=[];
 for(const {kind,total,items} of pools.values()){
  for(const r of items.values()){
   const chance=r.raw/total,draws=kind==='devour'?counts[r.resource]?.[r.owner]:null;
   result.push({...r,kind,total,chance,draws,atLeastOne:draws?1-(1-chance)**draws:null});
  }
 }
 cached.set(rows,{counts,result});
 return result;
}
export function rewardLabel(r,labels){
 const label=labels[r.condition];
 return (r.condition===0?'No extra condition':label??'Condition '+r.condition)+' · slot '+(r.slot+1);
}
export function pctRange(values){
 const lo=Math.min(...values),hi=Math.max(...values);
 const fmt=x=>Number((x*100).toFixed(2))+'%';
 return fmt(lo)===fmt(hi)?fmt(lo):fmt(lo)+' – '+fmt(hi);
}
