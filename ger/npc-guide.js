// Local translations. Keep original strings verbatim, including truncated labels.
const story=[
 ['Lindow (after returning)','Marks Lindow’s return. The same profile changes his blade, gun and shield at story progress 75.'],
 ['Alisa (ineffective)','Marks Alisa’s impaired state during Grief and New Start. Those conditions separately control her combat behavior.'],
 ['Alisa (perfect)','Marks Alisa’s recovered state. Her regular profile switches to this flag at story progress 19. Alternate 2 also uses it.'],
 ['Soma (ate Shio)','Internal shorthand for Soma’s story change at progress 45. His white equipment is assigned separately.'],
 ['Sakuya (Lindow missing)','Marks Sakuya’s profile during Lindow’s absence, starting at story progress 13.'],
 ['Sakuya (Lindow back home)','Marks Sakuya’s profile after Lindow returns at story progress 75.']
];
const behavior={
 1150:['Following distance','Adjusts the preferred distance while following. The actual distance per level is unknown.'],
 1151:['Firing distance','The NPC setup routine reads this range setting. No package supplies a value.'],
 1158:['More frequent repositioning','Alisa’s profiles use this setting to adjust how often she repositions.'],
 1159:['Unable to attack','Alisa’s Grief condition uses this flag to restrict attacks.'],
 1160:['Shorter firing interval','Alisa’s New Start condition references this firing interval adjustment. The timing change is unmeasured.'],
 1956:['Kota’s bullet','Identifies the bullet assigned through Kota Fujiki’s built-in ability. The exact shot parameters are unknown.'],
 1957:['Gina’s bullet','Identifies the bullet assigned through Gina Dickinson’s built-in ability. The exact shot parameters are unknown.']
};
const names={リンドウ:'Lindow',アリサ:'Alisa',ソーマ:'Soma',シオ:'Shio',タツミ:'Tatsumi',ブレンダン:'Brendan',シュン:'Shun',レン:'Ren',フェデリコ:'Federico',アネット:'Annette',カノン:'Kanon',カレル:'Karel',ジーナ:'Gina',サクヤ:'Sakuya'};
function character(jp){
 const entry=Object.entries(names).find(([k])=>jp.startsWith(k));
 if(!entry)throw Error('Unknown NPC '+jp);
 return entry[1];
}
function translate(e){
 const {id,name:jp}=e;
 if(behavior[id])return [id>=1956?'Bullets':'Behavior',...behavior[id]];
 if(story[id-1220])return ['Story',...story[id-1220]];
 const who=character(jp);
 if(id>=1500&&id<=1523){
  const variant=({1500:'normal',1501:'Aragami',1502:'returned',1503:'original',1504:'white',1523:'alternate 2'})[id]??(id>=1513?'alternate':'');
  return ['PA',who+(variant?' ('+variant+')':'')+' PA',id===1501?'Defines an Aragami Lindow PA profile. No NPC setup assigns this package.':
   'Selects the PA profile for '+who+(variant?' ('+variant+')':'')+'. The individual moves and bonuses are unverified.'];
 }
 const slot=id<1260?'blade':id<1280?'gun':'shield';
 const version=jp.includes('復帰後')?'after returning':jp.includes('白')?'white':'new '+jp.normalize('NFKC').slice(-1);
 return ['Equipment',who+'’s '+slot+' ('+version+')','Identifies the '+slot+' variant used by '+who+' in this story profile.'];
}
export function npcGuide(data,tuning){
 const effects=new Map(),packages=new Map(),entries=[];
 const japanese=s=>/[一-龯ぁ-ヿ]/u.test(s);
 const add=(entry,ids)=>{
  entry.links=ids.flatMap(id=>(tuning.links[id]??[]).map(([row,progress,field])=>({pkg:id,row,progress,field})));
  entry.assigned=entry.links.length>0;
  entry.sources=ids;
  if(entry.effect)effects.set(entry.effect,entry);
  if(entry.pkg)packages.set(entry.pkg,entry);
  entries.push(entry);
 };
 for(const e of data.effects.filter(e=>japanese(e.name))){
  const [group,en,fn]=translate(e),grants=data.usage.get(e.id).npc.map(g=>g.skill);
  const paired=grants.length===1&&grants[0].name===e.name&&grants[0].components.length===1?grants[0]:null;
  add({group,en,fn,jp:e.name,effect:e.id,pkg:paired?.id},grants.map(g=>g.id));
 }
 for(const k of data.skills.filter(k=>japanese(k.name)&&!packages.has(k.id))){
  const who=character(k.name),truncated=!k.name.endsWith(')');
  const parts=k.components.map(([id])=>id===1148?'No Oracle Reserve (−1)':effects.get(id).en.replace(who+'’s ',''));
  const variant=parts.find(p=>p.includes('new '))?.match(/new (\d)/)?.[1]??'';
  const en=who+' (skill support)'+(variant?' · '+variant:' · base');
  const fn='Assigns '+parts.join(', ')+'.'+(truncated?' The source label is cut off. Translation inferred from matching packages.':'');
  add({group:'Equipment',en,jp:k.name,fn,pkg:k.id},[k.id]);
 }
 return {entries,packages,effects,source:tuning.source};
}
export function matchingEntries(guide,{jpType,jpGroup,jpStatus}){
 return guide.entries.filter(e=>(!jpType||e[jpType])&&(!jpGroup||e.group===jpGroup)&&(!jpStatus||e.assigned===(jpStatus==='assigned')));
}
