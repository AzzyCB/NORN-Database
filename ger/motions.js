import {grade,elements,typeOnes,impulseGrade,postHit,adjustment} from './combat.js';
import {referenceMultiplier} from './element-research.js';
import {devourSlots} from './projectiles.js';

// The key is the first type byte in the group. Only the first power comes
// from the candidate chip. Extra contacts and total OP come from the IE study.
export const ieTypes=[
 {id:1,label:'Bomb',last:4,op:13,extra:[]},
 {id:5,label:'Bullet',last:8,op:12,extra:[26,26]},
 {id:9,label:'Radial',last:12,op:20,extra:[]},
 {id:13,label:'Toxin, Special',last:13,op:12,extra:[40,36],family:'Curse Katana'},
 {id:14,label:'Special',last:14,op:30,extra:[60,60],family:'Graveblade: Shadow'},
 {id:15,label:'Heal, Special',last:15,op:40,extra:[],family:'GE Chocolate',heal:true}
];
export function impulse(data,bladeId){
 return impulseCode(data,data.types[bladeId]);
}
export function impulseCode(data,code){
 const type=ieTypes.find(t=>code>=t.id&&code<=t.last);
 if(!type)return null;
 const chipId=3800+code,chip=data.chips[chipId];
 if(!chip)return null;
 const powers=type.heal?[]:[chip.crush||chip.pierce,...type.extra];
 return {...type,code,chipId,chip,powers,channel:type.heal?'Healing':chip.crush?'Gun Crush':'Gun Pierce',
  defenseIndex:type.heal?null:chip.crush?7:8,total:powers.reduce((a,b)=>a+b,0)};
}
export function impulseEstimate(profile,stats,hit,choice,skills={}){
 if(!profile||profile.heal||hit?.length!==9)return null;
 const attack=stats[0]+stats[1]+stats[2],defense=hit[profile.defenseIndex];
 const choices=elements.flatMap((label,i)=>{
  const raw=stats[3+i],effective=impulseGrade(raw,skills[typeOnes[i].field]===true);
  return effective?[{i,label,blade:grade('Long Blade',raw),effective,part:grade('part',hit[3+i])}]:[];
 });
 const element=choices.find(e=>String(e.i)===choice)??choices.find(e=>skills[typeOnes[e.i].field])??choices[0];
 const factor=element?referenceMultiplier('ger-ie',element.effective,element.part):1;
 // Continuous product kept for comparison with the original reference model.
 const melee=1+(skills.ieMelee ? 0.1:0)+(skills.ieSpecialist ? 0.2:0)+(skills.allOut ? 0.2:0);
 const gun=1+(skills.ieGun ? 0.1:0)+(skills.ieSpecialist ? 0.2:0);
 const pass=Math.max(0,100-defense);
 const hits=factor==null?[]:profile.powers.map(mv=>attack*mv/100*melee*gun*factor*pass/100);
 // Fit to the two neutral IE captures. A chained 90% of rounded hit 2
 // gives 308 at 854 attack. A one-step 36% gives 307 instead.
 const stages=[];
 if(factor!=null)for(const [i,power] of profile.powers.entries()){
  const chained=profile.id===13&&i===2;
  const scaled=chained?Math.round(stages[1].scaled*0.90):Math.round(attack*power*melee*gun/100);
  const physical=Math.round(scaled*pass/100);
  const elemental=Math.floor(physical*factor);
  const {tier,baseline}=postHit([scaled,0,0],[defense,0,0],elemental,{swordMaster:!!skills.swordMaster});
  stages.push({power,chained,scaled,physical,elemental,tier,damage:baseline});
 }
 const damage=stages.length?stages.reduce((sum,x)=>sum+x.damage,0):null;
 return {attack,defense,element,choices,melee,gun,factor,hits,total:hits.length?hits.reduce((a,b)=>a+b):null,stages,damage};
}
export const impulseTrials={
 grave:{weapon:'11097',ieLevel:'30',species:'1',part:'Tiger_Head_Default|0',allOut:true},
 curse:{weapon:'11024',ieLevel:'2',species:'6',part:'Gorilla_Body_Default|0',allOut:false}
};
export function trialSelection(name){
 if(!Object.hasOwn(impulseTrials,name))throw Error('Unknown Impulse Edge test');
 return {...impulseTrials[name],swordMaster:true,ieGun:false,ieMelee:false,ieSpecialist:false,ieElement:'',active:false,broken:false,mission:'',q:'',pages:{},type:'Long Blade',move:'impulse',burstLevel:'0',manualBasis:false};
}
const groups=new Map([[110,[116]],[144,[145,146]],[172,[173,174]],[210,[211,212]]]);
const secondary=new Set([...groups.values()].flat());
export function moveName(r){
 return [144,172,210].includes(r.actionId)?'Heavy Aerial':r.name;
}
export function motionRows(records){
 return records.filter(r=>!secondary.has(r.actionId)&&![80,85,178].includes(r.actionId)).map(r=>{
  const all=[r,...records.filter(x=>groups.get(r.actionId)?.includes(x.actionId))];
  return {r,all,name:moveName(r),ids:all.map(t=>'#'+t.actionId).join(' / ')};
 });
}
export function usableMove(r){return (r.scope==='base'||r.scope==='multi-hit')&&!secondary.has(r.actionId)&&r.actionId!==178;}
export const devourContacts=[
 {"run":1,"id":209,"part":"Head","damage":14,"burst":0},
 {"run":1,"id":206,"part":"Torso","damage":46,"burst":1},
 {"run":1,"id":201,"part":"Torso","damage":46,"burst":1},
 {"run":1,"id":302,"part":"Cape","damage":2,"burst":1},
 {"run":2,"id":212,"part":"Head","damage":14,"burst":0},
 {"run":2,"id":209,"part":"Cape","damage":2,"burst":1},
 {"run":2,"id":222,"part":"Head","damage":15,"burst":1},
 {"run":2,"id":301,"part":"Torso","damage":46,"burst":1},
 {"run":3,"id":311,"part":"Cape","damage":2,"burst":0}
];
// Default MV at 0x1E2F274 is separate from the +1 adjustment at 0x1BE7D4D.
export function devourMoves(styles,category){
 return styles.flatMap(s=>{
  const {values}=devourSlots(s);
  const contact=(suffix,mv,variant='')=>({name:s.name+suffix,actionId:'devour-'+s.id+variant,styleId:s.id,devour:true,category,scope:'base',baseMV:mv});
  if(s.id===221)return [contact(' · ordinary',values[0]),contact(' · guard counter',values[1],'-counter')];
  // Only estimate one contact. Duplicate MV slots do not establish hit counts.
  const suffix=s.id===103?' · bite only':s.id===205?' · per hit':devourTest(s)[0]==='Single value'?' · estimate':'';
  return [contact(suffix,values[0])];
 });
}
export const hammerContacts=[
 {run:4,id:201,part:'Torso',damage:22,burst:0},
 {run:4,id:206,part:'Torso',damage:24,burst:1},
 {run:4,id:209,part:'Torso',damage:24,burst:1},
 {run:4,id:302,part:'Head',damage:103,burst:1}
];
export const vajraBites=[...devourContacts,...hammerContacts];
export function vajraLoadout(t){
 const hammer=t.run===4;
 return {type:hammer?'Boost Hammer':'Short Blade',weapon:hammer?'11403':'10719',species:'1',
  mission:'156_Training_NormalRank02',part:'Tiger_'+({Head:'Head',Torso:'Body',Cape:'Cloack'}[t.part])+'_Default|0',burstLevel:String(t.burst),move:'devour-'+t.id,swordMaster:!hammer,calcTab:'calculator'};
}

// Stored powers are independent of the observed damage. The first hit
// calibrates an effective scale, without assigning it to a particular skill.
export function dionaeaComparison(){
 const predict=(power,scale)=>{
  const pct=Math.round(power*scale/100);
  const attack=Math.round(1298*pct/100);
  return postHit([0,attack,0],[75,75,75],Math.round(attack*.25),{swordMaster:true}).baseline;
 };
 const fitted=Array.from({length:301},(_,i)=>i).find(p=>predict(200,p)===431);
 const cases=[[false,false],[true,false],[true,true]];
 return cases.map(([survival,wild])=>{
  const points=adjustment({burstLevel:1,burstAtk:true,mistPlus:true,survival,wild}).percent-100;
  return {fitted,survival,wild,points,damage:predict(60,fitted+points)};
 });
}
export const followups={
 103:'The 120 MV bite dealt 26 twice. The concentrated Vajra bullet dealt 403 with Sniper and 504 across six hits with Assault on a different part.',
 205:'10 MV per contact. One chain hit 22 times for 220 damage. A separate use hit once for 10. Maximum unknown.',
 221:'60 MV ordinarily. A qualifying block switches to the 200 MV counter. Belly 216 at low HP, legs 431 at full HP. See the Instinct comparison.'
};
import {typeOneBites} from './type-one-trials.js';
export function devourTest(style){
 const bites=typeOneBites(style.id);
 if(bites.length)return ['Bite matched',bites.map(b=>b.blade+' · '+b.damage).join(' / ')+'. Training Vajra torso before Burst.'];
 const contacts=vajraBites.filter(t=>t.id===style.id);
 if(contacts.length)return ['Contact observed',contacts.map(t=>(t.run===4?'Hammer P':'Knife P')+' · '+t.part+' · '+t.damage+' damage · '+(t.burst?'Burst 1':'outside Burst')).join(' / ')+'.'];
 const slots=devourSlots(style);
 if(!slots.explicit)return ['Contact','Check for HP loss on contact before assuming 100 MV.'];
 if(followups[style.id])return ['Follow-up',followups[style.id]];
 return ['Single value','Check damage against the stored MV and count contacts.'];
}
