import {blades,guns} from './combat.js';

// IDs 147–155 map to built-in flat physical boosts applied before reinforcement.
const flat=[666,765,838,666,765,999,800,896,999];
export function reinforced(item,level,packages){
 if(!Number.isInteger(level)||level<0||level>30)throw Error('Select a + level from 0 to 30.');
 const blade=blades.includes(item.type),shield=['Buckler','Shield','Tower Shield'].includes(item.type);
 if(!blade&&!shield&&!guns.includes(item.type))throw Error('Unsupported equipment type');
 const base=item.stats.slice(),applied=[];
 if(blade){
  for(const [id,lv] of item.skills){
   for(const [effect,ratio] of packages.get(id)?.components??[]){
    if(effect<147||effect>155||lv*ratio<1000||applied.includes(effect))continue;
    base[[0,2,1][Math.floor((effect-147)/3)]]+=flat[effect-147];
    applied.push(effect);
   }
  }
 }
 const stats=base.map((v,i)=>i>=3?v:v+(shield?6*level:Math.trunc(v*level/100)));
 return {stats,base,applied};
}
export function materialPools(materials,drops,visible){
 const direct=new Set(drops.drops.concat(drops.defeats??[]).filter(r=>visible(r.resource)).map(r=>r.item));
 const map=new Set(materials.pickups.filter(r=>visible(r.resource)).map(r=>r.item));
 const shop=new Set(materials.shops.map(r=>r.item));
 const aragami=new Set(direct),other=new Set();
 for(const {id,category,subtype} of materials.items){
  // Mission-only Aragami rewards include the eight Aragami Crystals and Cronus Crown.
  if(category===10&&(subtype===1||subtype===2))aragami.add(id);
  if(map.has(id)||shop.has(id)||(!aragami.has(id)&&!(category===8&&subtype>=3)))other.add(id);
 }
 return {aragami,other,map,shop,direct};
}
export function itemRecipes(recipes,method){
 return recipes.filter(r=>r.kind==='article_composition'&&(!method||method===(r.ticket?'ticket':r.type===1?'exchange':'craft')));
}
export function itemSources(id,drops,materials,visible){
 return {
  enemies:drops.drops.concat(drops.defeats??[]).filter(r=>r.item===id&&visible(r.resource)),
  pickups:materials.pickups.filter(r=>r.item===id&&visible(r.resource)),
  rewards:drops.rewards.filter(r=>r.item===id)
 };
}

// Infer a pickup map only where every labelled resource with this map code agrees.
export function pickupMaps(missions){
 const labels=new Map();
 for(const {resource,mapLabel} of missions){
  const code=resource.split('_')[1];
  if(!code||!mapLabel)continue;
  if(!labels.has(code))labels.set(code,mapLabel);
  else if(labels.get(code)!==mapLabel)labels.set(code,null);
 }
 return resource=>labels.get(resource.split('_')[1])||resource;
}

export function unlinkedRewards(definitions,linked,rewardKeys,titles){
 return definitions.missions.flatMap(({keys,difficulty})=>{
  const ids=keys.filter(k=>!linked.has(k)&&rewardKeys.has(k));
  if(!ids.length)return [];
  return [{resource:'reward-'+ids[0],title:(titles[ids[0]]??'Record '+ids[0])+' · rewards only',tier:difficulty,definitionKeys:ids,rewardsOnly:true}];
 });
}
