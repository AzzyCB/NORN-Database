// All probabilities are nominal. Draws are modeled as independent, with replacement.
export const arcClasses={0:'Normal',3:'Urgent',4:'DLC'};
export function arcWeights(config,type,card=0){
 if(!Object.hasOwn(arcClasses,type)||!config.weights[type])throw Error('Unknown mission class');
 const [,a,b]=config.weights[type];
 const chosen=Array.isArray(card)?card:[card];
 if(chosen.length>2||chosen.some(v=>v!==0&&!config.rareUp.includes(v)))throw Error('Unknown Rare Up effect');
 // Each selection adds to the running float before either pool is truncated.
 const factor=chosen.reduce((sum,v)=>Math.fround(sum+Math.fround(v/100)),1);
 const p1=Math.trunc(Math.fround(a*factor)),p2=Math.trunc(Math.fround(b*factor));
 return [100-p1-p2,p1,p2];
}
export function drawCount(config,added,free){
 if(![0,...config.partsUp,...config.partsUp.flatMap(a=>config.partsUp.map(b=>a+b))].includes(added)||!Number.isInteger(free)||free<0)throw Error('Invalid reward settings');
 return Math.min(3+added,free);
}
export function once(p,n){return p>=1&&n>0?1:-Math.expm1(n*Math.log1p(-Math.min(1,Math.max(0,p))))||0;}
export function arcOutcomes(data,rank,weights,base,category=false){
 const pools=weights.map((_,i)=>data.filter(r=>r.rank===rank&&r.pool===i));
 if(pools.some(p=>!p.length))throw Error('Missing rank data');
 const result=new Map(),denom=category?3:1;
 for(const [i,pool] of pools.entries()){
  for(const r of pool){
   const key=r.skill+'|'+r.level;
   if(!result.has(key))result.set(key,{skill:r.skill,level:r.level,rate:0,base:0,sources:[]});
   const rec=result.get(key);
   rec.rate+=weights[i]/100/pool.length/denom;
   rec.base+=base[i]/100/pool.length/denom;
   rec.sources.push({pool:i,choice:r.choice,size:pool.length});
  }
 }
 return [...result.values()];
}

// The PC routine maps three indices to two magnitudes (0, 1, 1).
// The guide documents ★ as the high effect. It isn't a fourth dispatch index.
export function supportCards(config,type){
 const marks=['◆','◆◆','◆◆◆'];
 const cards=marks.map((mark,i)=>({id:String(i+1),mark,rare:config.rareUp[i],parts:config.partsUp[i]}));
 if(Number(type)===3)cards.push({...cards[1],id:'star',mark:'★ Urgent'});
 return cards;
}

// Mission result slots, with the ordinary equipment preference.
// The random branch includes the type already equipped.
export const arcTargets=[['any','Any Arc'],['loadout','Any of the 3 equipped types'],...['blade','gun','shield'].flatMap(f=>[
 [f,'Any '+f+' type'],['equipped-'+f,'Equipped '+f+' type'],['other-'+f,'One specific unequipped '+f+' type']
])];
export function arcBonus(target,draws,runs=1){
 if(!arcTargets.some(([k])=>target===k)||![3,4,5,6,7].includes(draws)||!Number.isSafeInteger(runs)||runs<1)throw Error('Invalid +1 settings');
 const [kind,family]=target.split('-'),types={blade:6,gun:4,shield:3}[family];
 const chances=Array.from({length:draws},(_,i)=>{
  if(kind==='any')return .15;
  const direct=i===0 ? .6 : 1;
  if(kind==='loadout')return .15*(direct+(1-direct)*(1/6+1/4+1/3)/3);
  return .15/3*(types?(kind==='equipped'?direct:0)+(1-direct)/types:1);
 });
 let counts=[1];
 for(const p of chances)counts=Array.from({length:counts.length+1},(_,i)=>(counts[i]||0)*(1-p)+(counts[i-1]||0)*p);
 const perClear=1-counts[0],mean=chances.reduce((a,b)=>a+b,0);
 return {chances,counts,perClear,mean,expected:runs*mean,atLeastOne:once(perClear,runs),goal:Math.ceil(Math.log(.1)/Math.log1p(-perClear))};
}
