// IDs below are local to a table. Missing translations or links alone do not qualify.
const rules={
 skill:new Map([
  ...[2000,2001,2002,2003,2010,2011,2012,2013].map(id=>[id,'Test data']),
  ...[300,301,302,303,304,305,306,307,308,317,318].map(id=>[id,'No GER Upgrade Part']),
  ...[1096,1254,2600,2601,2602,2701,2702,2711,2712,2713,4313,4900,4901,4902,4911,4912,4913].map(id=>[id,'No player source found']),
  ...[309,310,311,312,313,314].map(id=>[id,'Legacy Control Unit · no GER unit'])
 ]),
 effect:new Map([1712,1713,1714,1715].map(id=>[id,'Blood Rage · no package'])),
 burst:new Map([39,42,43,44,45,46,47,48,52].map(id=>[id,'Unreleased · progress 200'])),
 equipment:new Map([
  ...[22,23,24,30,31,37].map(id=>[id,'Debug equipment']),
  ...[548,553,558,20107,20171,20226].map(id=>[id,'Table terminator']),
  ...[10,11,12,13,14,15,16,17,18,19,20,21,25,26,27,28,29,32,33,35,36,2164,2165,2166,2167,3417,3418].map(id=>[id,'Reference gear · R:'])
 ]),
 item:new Map([[10365,'Test drops only']]),
 species:new Map([[147,'Test missions only']])
};
export const reason=(kind,id)=>rules[kind]?.get(Number(id))??'';
export function missionReason(m){
 if(!m)return '';
 if(m.resource==='Tr2')return 'Table folder';
 if(/_(TGS|Trial)Mission\d+$/.test(m.resource))return 'Demo';
 if(m.test||/_test_|^XXX_/i.test(m.resource))return 'Test';
 return '';
}
export function equipmentReason(id){
 if(reason('equipment',id))return reason('equipment',id);
 if([13614,13615,13642,13643,13666,13667].includes(id))return 'NPC equipment';
 if(id>=20000&&id<=20226)return 'Internal gear · numeric ID';
 return '';
}
export function visibleSkills(data,show){
 if(show)return data;
 return {...data,skills:data.skills.filter(k=>!reason('skill',k.id)),
  effects:data.effects.filter(e=>!reason('effect',e.id)),burst:data.burst.filter(k=>!reason('burst',k.id))};
}
export function visibleRecipes(rows,show){
 return show?rows:rows.filter(r=>r.outputKind!=='burst_skill'||!reason('burst',r.output));
}
export function visibleGear(rows,show){
 return show?rows:rows.filter(r=>!equipmentReason(r.id));
}
export function resetArchiveSelections(states,missions,show,resetPages=true){
 for(const [section,s] of Object.entries(states)){
  if(resetPages)s.pages={};
  delete s.includeTests;
  delete s.includeUnlinked;
  if(show)continue;
  delete s.compoundAudit;
  if(reason('species',s.species)){
   s.species=section==='drops'?'':'48';
   s.mission='';s.spawn='';s.part='';
  }
  if(missionReason(missions.get(s.mission))){s.mission='';s.spawn='';s.part='';}
  if(equipmentReason(Number(s.weapon)))s.weapon='';
  if(reason('skill',s.skill))s.skill='';
  if(reason('item',s.item))s.item='';
 }
}
