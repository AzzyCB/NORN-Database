import {perilousHp} from './model.js';
export const missionFields=['lucky','rareTeam','noNpc','rateUp'];
// Support Skill Uses +1 allows two subsequent choices. A pair is
// conditional on both effects being offered and selected.
const supportAmount=id=>({1:1,2:2,3:2,'1+1':2,'1+2':3,'2+2':4})[id]??0;
export function missionOdds(base,s={}){
 const rare=base<=7?(+!!s.lucky + +!!s.rareTeam):0;
 const roster=s.noNpc?(base<=10?1:base<=20?2:4):0;
 const scale=1+supportAmount(s.rateUp)/100;
 return {base,rare,roster,scale,chance:Math.min(100,(base+rare+roster)*scale)/100};
}
export function defeats(data){
 return data.map(([resource,owner,family,item,raw,total])=>({
  resource,owner,family,item,raw,total,kind:'defeat',method:'Defeat',part:'Mission end',chance:raw/total
 }));
}
export function defeatOdds(p,count=1){
 const q=1-p;
 return 1-(q/2+q*q/3+q*q*q/6)**Math.min(4,Math.max(0,count));
}
export const extraBonds=s=>supportAmount(s.bondUp);
export function adjustDrops(rows,s){
 const bonus=Number(!!s.gourmet)+Number(!!s.rareDrops);
 const totals=new Map();
 // Each original rare slot gets the weight addition before repeated items merge.
 const additions=r=>bonus*r.weights.filter(w=>w>=1&&w<=7).length;
 const key=r=>r.resource+'|'+r.owner;
 if(bonus)for(const r of rows)if(r.kind==='devour')totals.set(key(r),(totals.get(key(r))??0)+additions(r));
 return rows.map(r=>{
  if(r.kind==='defeat'){
   const count=Math.max(1,Math.min(4,Number(s.defeats)||1));
   return {...r,count,atLeastOne:defeatOdds(r.chance,count)};
  }
  if(r.kind==='break')return {...r,extra:extraBonds(s)};
  if(r.kind!=='devour')return r;
  const total=r.total+(totals.get(key(r))??0),raw=r.raw+additions(r),chance=raw/total;
  const draws=r.draws==null?null:r.draws+Number(!!s.greedy);
  return {...r,baseWeight:r.raw,baseTotal:r.total,baseDraws:r.draws,baseChance:r.chance,raw,total,chance,draws,atLeastOne:draws?1-(1-chance)**draws:null};
 });
}
export function activation(p,slot,npcs,level){
 const s=p.status,base=s.hate_total?.[0]??0;
 if(base<=0)return null;
 const members=1+slot+Math.max(0,Math.min(3-slot,Number(npcs)||0));
 const hp=perilousHp(p.hp[slot],level),percent=s.angry_accumulate_bonus_threshold?.[0];
 const cutoff=hp===null||!Number.isFinite(percent)?null:Math.round(Math.fround(Math.fround(hp)*Math.fround(percent/100)));
 return {base,members,points:base*members,seconds:s.rage_time[0]/60,percent,cutoff,boost:s.angry_accumulate_bonus_factor[0]/100};
}

// Pass all weighted rows for ONE resource, before any item or species filter.
// Registration deduplicates class IDs, even if several enemies share one ID.
// The current dump has no classes with only some breakable parts populated.
export function bondBonus(rows,draws,entered=()=>true){
 const classes=new Map(),items=new Map();
 for(const r of rows){
  if(r.kind!=='break')continue;
  if(!classes.has(r.owner))classes.set(r.owner,{owner:r.owner,family:r.family,enabled:entered(r.owner),parts:new Set(),rows:[]});
  const group=classes.get(r.owner);
  group.parts.add(r.record);
  group.rows.push(r);
 }
 const active=[...classes.values()].filter(g=>g.enabled);
 for(const g of active)for(const r of g.rows){
  const p=r.chance/g.parts.size/active.length;
  if(!items.has(r.item))items.set(r.item,{item:r.item,chance:0,sources:[]});
  const item=items.get(r.item);
  item.chance+=p;
  item.sources.push({owner:g.owner,part:r.part,record:r.record,contribution:p});
 }
 return {classes:[...classes.values()],items:[...items.values()].map(r=>({...r,atLeastOne:1-(1-r.chance)**draws}))};
}

// Independent slot model. Reset the pass multiplier for each selected card.
export function supportQuantityChance(cards,tiers,item,minimum){
 let dist=[1];
 for(const tier of tiers)for(const scale of cards.scales.slice(0,cards.rounds[tier-1])){
  for(const [id,rate] of cards.slots)if(id===item){
   const p=scale*rate/100;
   dist=[...dist,0].map((v,i)=>v*(1-p)+(dist[i-1]??0)*p);
  }
 }
 return dist.slice(minimum).reduce((sum,p)=>sum+p,0);
}

// The mission loader converts a negative ID to a separate credit award of -10 * id.
// Alternate definition keys for the same mission can describe identical slots.
export function creditRewards(rows,missions,keysFor,s={}){
 const records=new Map(),out=[];
 for(const r of rows)if(r.item<0){
  if(!records.has(r.mission))records.set(r.mission,[]);
  records.get(r.mission).push(r);
 }
 const scale=1+supportAmount(s.fcCard)/4;
 for(const mission of missions){
  const groups=new Map();
  for(const key of keysFor(mission)){
   const slots=records.get(key);
   if(!slots)continue;
   const base=slots.find(r=>r.condition===0),bonus=slots.find(r=>r.condition>=14&&r.condition<=17);
   if(!base||!bonus||base.raw!==100||slots.length!==2)throw new Error('Unexpected credit slots for '+key);
   const signature=JSON.stringify([base.item,bonus.item,bonus.condition,bonus.raw]);
   if(!groups.has(signature)){
    const required=[1,3,5,10][bonus.condition-14];
    const eligible=(s.fcLevel??'all')==='all'||Number(s.fcLevel)>=required;
    const amount=r=>Math.trunc(-10*r.item*scale);
    const chance=eligible?missionOdds(bonus.raw,s).chance:0;
    const clear=amount(base),extra=amount(bonus);
    groups.set(signature,{mission,keys:[],base,bonus,scale,required,eligible,clear,extra,chance,average:clear+chance*extra});
   }
   groups.get(signature).keys.push(key);
  }
  out.push(...groups.values());
 }
 return out;
}
