export const elements=['Blaze','Freeze','Spark','Divine'];
export const blades=['Short Blade','Long Blade','Buster Blade','Boost Hammer','Charge Spear','Variant Scythe'];
export const guns=['Sniper','Assault','Blast','Shotgun'];
const shields=['Buckler','Shield','Tower Shield'];
export function grade(type,v){
 if(!Number.isInteger(v)||v<0)return null;
 const domain=type==='part'||shields.includes(type)?['XX','X','-','O','OO']:blades.includes(type)?['-','O','OO','OOO']:guns.includes(type)?[null,'XX','X','-','O','OO','OOO']:null;
 return domain?.[v]??null;
}
// Each active PA timer contributes once, regardless of who supplied it.
export const typeOnes=elements.map((element,i)=>({
 id:121+i,style:['Fuchsia','Azure','Gilt','Azalea'][i],field:'typeOne'+element,element
}));
export function typeOneGrades(stats,s={}){
 return stats.slice(3,7).map((base,i)=>Number.isInteger(base)&&s[typeOnes[i].field]===true?base+1:base);
}
export function impulseGrade(raw,active){
 return raw||active?['XX','X','-','O','OO'][raw+(active?2:0)]:null;
}
export function typeOneSummary(stats,type,s,variant=null,ie=false){
 if(!stats)return [];
 const boosted=typeOneGrades(stats,s);
 return typeOnes.flatMap(({element,style,field},i)=>{
  if(!s[field])return [];
  const raw=stats[i+3],applies=variant===null||variant===i;
  const base=ie?(impulseGrade(raw,false)??'none'):grade(type,raw);
  const effective=ie?impulseGrade(raw,true):grade(type,boosted[i]);
  return [{element,style,base,effective:applies?effective:null,applies}];
 });
}
export function response(tables,kind,attack,part){
 const rows=tables.ids[kind];
 if(!rows||attack.length!==4||part.length!==4)return null;
 let code=0,channel=null;
 for(let i=0;i<4;i++){
  if(!Number.isInteger(attack[i])||!Number.isInteger(part[i]))return null;
  const id=rows[attack[i]]?.[part[i]];
  if(!Number.isInteger(id))return null;
  if(id&&tables.priority[id]>=tables.priority[code]){code=id;channel=elements[i];}
 }
 return {code,channel,percent:tables.percent[code]};
}
const f=Math.fround;
const scale=(value,percent)=>Math.min(32767,Math.round(f(value*f(percent/100))));
export const boosts=[
 ['allOut','All Out Attack',20],['survival','Survival Instinct · HP ≤ 50',15],['wild','Wild Instinct · HP ≤ 25',30],
 ['meleeAtk','Melee ATK',10],['adrenaline','Adrenaline Rush · stamina < 25',20],['specialist','Melee Atk Specialist · special attack',20],
 ['burstAtk','【B】Melee ATK',10],['airAtk','【B】Mid-Air Melee ATK',20],['combo','Combo Master',0],['burstCombo','【B】Combo Master',0]
];
export function adjustment(s){
 const burst=Number(s.burstLevel||0),stage=Number(s.comboStage||1);
 if(![0,1,2,3].includes(burst)||![1,2,3,4,5].includes(stage))return null;
 const applied=devourPoints(s);
 // GER 0x1BE7D1B–0x1BE7D60. No override from skill 156 in the tested setups.
 if(s.devourContact)applied.push(['Devour adjustment',1]);
 if(burst)applied.push(['Burst '+burst,[0,10,15,20][burst]]);
 for(const [key,label,pct] of boosts){
  if(!s[key]||(!burst&&['burstAtk','airAtk','burstCombo'].includes(key)))continue;
  const points=['combo','burstCombo'].includes(key)?stage-1:pct;
  if(points)applied.push([label,points]);
 }
 return {applied,percent:100+applied.reduce((a,v)=>a+v[1],0)};
}
export function estimate(tables,weapon,move,part,s={}){
 if(!weapon||!move||move.category!==weapon.type||!blades.includes(weapon.type)||move.scope!=='base'||!Number.isInteger(move.baseMV)||move.baseMV<=0||!Array.isArray(part)||part.length!==9)return null;
 const bonus=adjustment({...s,devourContact:!!move.devour,specialist:s.specialist&&move.specialist,airAtk:s.airAtk&&move.aerialFlag}),responseData=response(tables,'blade',typeOneGrades(weapon.stats,s),part.slice(3,7));
 const basis=weapon.stats.slice(0,3).map((v,i)=>s.manualBasis?(/^\d+$/.test(String(s['basis'+i]??''))?Number(s['basis'+i]):null):v);
 if(!bonus||!responseData||basis.length!==3||basis.some(v=>!Number.isInteger(v)||v<0||v>32767)||!basis.some(Boolean)||!part.slice(0,3).every(Number.isInteger))return null;
 const movePct=scale(bonus.percent,move.baseMV);
 // The multi-hit path sets the action scale to 100, then scales the prepared attack at contact.
 const prepared=move.hitbox?basis.map(v=>scale(v,bonus.percent)):null;
 const attack=prepared?prepared.map(v=>scale(v,move.baseMV)):basis.map(v=>scale(v,movePct));
 return {basis,bonus,movePct:prepared?null:movePct,...(prepared?{prepared}:{}),...resolveAttack(attack,part,responseData,s)};
}
function resolveAttack(attack,part,responseData,s){
 const physical=attack.map((v,i)=>Math.max(0,Math.round(f(f((100-Math.min(100,part[i]))*v)/100))));
 const subtotal=physical.reduce((a,v)=>a+v,0);
 const afterElement=Math.floor(subtotal*responseData.percent/100);
 const stages=postHit(attack,part,afterElement,{...s,weakBooster:s.weakBooster&&Number(s.burstLevel)>0});
 return {attack,physical,subtotal,element:responseData,...stages};
}

// GER first classifies the physical response, independently of the element lookup.
// Each weighted contribution truncates toward zero. Zero defense sum is a special case.
export function postHit(attack,defense,afterElement,s={}){
 const total=attack.reduce((a,v)=>a+v,0);
 const score=total?attack.reduce((a,v,i)=>a+Math.trunc(f(f(v/total)*(100-defense[i]))),0):null;
 const tier=!total||!defense.slice(0,3).reduce((a,v)=>a+v,0)?1:score>=70?3:score>=40?2:score>=15?1:0;
 const hidden=s.hidden?Math.round(f(afterElement*3)):afterElement;
 const boosted=s.weakBooster&&tier===3?Math.round(f(hidden*f(1.1))):hidden;
 const baseline=!s.swordMaster||tier===2?boosted:tier===3?Math.round(f(boosted*f(120*f(.01)))):Math.floor(boosted/2);
 return {score,tier,afterElement,afterHidden:hidden,boosted,baseline};
}
export function replay(v){
 return v.observations.map(r=>{
  const power=v.analysis.fittedPreResistanceDamage;
  const first=Math.round(f(f(power*(100-r.crushResistance))/100));
  const stages=postHit([0,power,0],[0,r.crushResistance,0],first,{hidden:r.hidden,weakBooster:true,swordMaster:true});
  return {...r,...stages,delta:r.damage-stages.baseline};
 });
}
// Active Predator effects 1 and 29 are aggregated by effect ID before conversion.
// Convert via float, extended multiply/subtract, float store, truncate (GER 01DF657D).

export function devourPoints(s){
 if(!Number(s.burstLevel))return [];
 const list=[];
 const delta=pct=>{
  const product=f(pct/100)*100;
  return Math.trunc(f((s.predatorPrecision==='single'?f(product):product)-100));
 };
 if(s.meleePredator)list.push(['Melee Specialist',delta(115)]);
 if(s.mist||s.mistPlus)list.push([[s.mist?'Red Mist':'',s.mistPlus?'Red Mist +':''].filter(Boolean).join(' and '),delta(100+(s.mist?15:0)+(s.mistPlus?25:0))]);
 return list;
}

// MultiHitDamage. The last queued contact for a part takes the integer remainder.
export function scytheShares(total,mvs){
 const sum=mvs.reduce((a,b)=>a+b,0);
 let left=total;
 return mvs.map((mv,i)=>{
  if(i===mvs.length-1)return left;
  const share=Math.trunc(f(f(mv/sum)*total));
  left-=share;
  return share;
 });
}
export function scytheGroups(hits,s={}){
 const mode=s.scytheMode??'separate';
 const order=hits.map(h=>h.slot);
 let batches=mode==='separate'?order.map(n=>[n]):[order];
 if(mode==='custom'){
  batches=String(s.scytheOrder??order.join(' ')).split('/').map(b=>b.trim().split(/\s+/).map(Number));
  const slots=batches.flat();
  if(slots.length!==order.length||new Set(slots).size!==order.length||slots.some(n=>!order.includes(n)))return null;
 }
 const groups=[],damage={},landed=hits.filter(h=>!h.miss);
 if(landed.some(h=>!h.result))return null;
 for(const batch of batches){
  const byPart=new Map();
  for(const slot of batch){
   const h=hits.find(x=>x.slot===slot);
   if(h.miss)continue;
   if(!byPart.has(h.targetKey))byPart.set(h.targetKey,[]);
   byPart.get(h.targetKey).push(h);
  }
  for(const list of byPart.values()){
   const first=list[0],mvs=list.map(h=>h.mv),slots=list.map(h=>h.slot);
   const power=[0,1,2].map(i=>list.reduce((sum,h)=>Math.min(32767,sum+h.result.attack[i]),0));
   const result=list.length===1?first.result:resolveAttack(power,first.defense,first.result.element,{...s,weakBooster:s.weakBooster&&Number(s.burstLevel)>0});
   const shares=scytheShares(result.baseline,mvs);
   slots.forEach((slot,i)=>damage[slot]=shares[i]);
   groups.push({slots,mvs,shares,result,part:first.part,defense:first.defense});
  }
 }
 return {groups,damage,total:groups.reduce((a,g)=>a+g.result.baseline,0),separate:landed.reduce((a,h)=>a+h.result.baseline,0)};
}

// Conditional replay. No damage measurement supplies an input to estimate().
export function chargeScenarios(d,v,actionId=109,adrenaline=false,predatorPrecision='wide'){
 const move=d.attacks.find(a=>a.category==='Buster Blade'&&a.actionId===actionId);
 const weapon={type:'Buster Blade',stats:[0,1298,0,0,0,0,0]};
 const skills={burstLevel:3,allOut:true,survival:true,wild:true,meleeAtk:true,specialist:true,burstAtk:true,combo:true,
  meleePredator:true,mist:true,mistPlus:true,weakBooster:true,swordMaster:true,adrenaline,predatorPrecision};
 return [1,2,3,4,5].map(comboStage=>{
  const results=v.observations.map(r=>estimate(d.elements,weapon,move,[0,r.crushResistance,0,2,2,2,2,0,0],{...skills,comboStage,hidden:r.hidden}));
  return {comboStage,percent:results[0].bonus.percent,attack:results[0].attack[1],damage:results.map(r=>r.baseline),
   matches:results.filter((r,i)=>r.baseline===v.observations[i].damage).length};
 });
}
