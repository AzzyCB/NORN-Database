// An NPC ability and a player skill can have the same localized name.
// Use the effect IDs inside each package to determine who has an observed source.
export function burstName(text){
 return text.replace(/(?:㌫|\[B\]|【B】)\s*/gu,'【B】');
}
export function buildSkills(data,npc,upgrades=[],equipment=[]){
 const gearBySkill=new Map(),upgradeIds=new Set();
 for(const item of [...upgrades,...equipment]){
  for(const [id,level] of item.skills){
   if(item.type==='Upgrade Part')upgradeIds.add(id);
   if(!gearBySkill.has(id))gearBySkill.set(id,[]);
   gearBySkill.get(id).push({item,level});
  }
 }
 const effects=data.effects.map(e=>({...e,name:burstName(e.name)}));
 const skills=data.skills.map(k=>({...k,name:burstName(k.name)}));
 const npcIds=new Set(npc.packages),playerIds=new Set([...npc.playerPackages,...upgradeIds]);
 const sources=new Map(),usage=new Map(effects.map(e=>[e.id,{player:[],npc:[],other:[]}]));
 for(const k of skills){
  const side=npcIds.has(k.id)?'npc':playerIds.has(k.id)?'player':'other';
  const label=side==='npc'?'NPC ability':side==='other'?'Source unconfirmed':k.equipmentLinked?'Equipment':'Abandoned God Arc';
  sources.set(k.id,upgradeIds.has(k.id)?(npc.playerPackages.includes(k.id)?'Upgrade Part + Abandoned God Arc':'Upgrade Part'):label);
  k.components.forEach(([id],slot)=>usage.get(id)[side].push({skill:k,slot}));
 }
 for(const u of usage.values()){
  u.label=u.npc.length?
    u.player.length?'Shared with NPCs':u.other.length?'NPC · player unconfirmed':'NPC only':
    u.player.length?'Player':u.other.length?'Source unconfirmed':'No linked package';
 }
 return {...data,skills,effects,npc,sources,usage,gearBySkill,upgrades,effectIndex:new Map(effects.map(e=>[e.id,e]))};
}
export function effectVisible(u,view){
 if(view==='individual')return u.label==='NPC only';
 if(view==='shared')return u.label==='Shared with NPCs';
 if(view==='uncertain')return !!u.npc.length&&!u.player.length&&!!u.other.length;
 if(view==='unlinked')return u.label==='No linked package';
 return u.label!=='NPC only'&&u.label!=='No linked package';
}

// Control Unit effects use a separate ID space from skill_effect.
export const unitTypes=['Attack','Guard','Support','Devour','Compound'];
export function unlinkedNote(id){
 if([135,137].includes(id))return 'Arc rewards · The results code reads this effect, but all four stored bonus values are zero. No granting package was found.';
 if(id>=150&&id<=152)return 'Pierce bonus · The flat attack table includes this effect at level 10. No equipment, Arc seed or NPC package grants it.';
 if(id>=1113&&id<=1121)return 'NPC equipment · Rank and upgrade calculations read this effect. No granting package was found.';
 if(id>=1138&&id<=1141)return 'NPC shield · The equipment routine reads this elemental modifier. No granting package was found.';
 if([1151,1153,1154,1157].includes(id))return 'NPC behavior · The NPC setup routine reads this effect. No granting package was found.';
 return 'No granting package was found.';
}
export function gearEffects(d,effectId){
 const links=[];
 for(const {skill,slot} of d.usage.get(effectId).player){
  const fixed=d.npc.fixed[skill.id]?.includes(slot);
  for(const {item,level} of d.gearBySkill.get(skill.id)??[]){
   links.push({item,level,skill,value:skill.components[slot][1]/100*(fixed?1:level)});
  }
 }
 return links;
}
export function sourceSummary(d,effectId){
 const links=gearEffects(d,effectId),totals=new Map();
 for(const g of links)totals.set(g.item.id,(totals.get(g.item.id)??0)+g.value);
 const levels=[...new Set(totals.values())].sort((a,b)=>b-a);
 return {links,count:totals.size,levels};
}

// One named package can be an alias for just one effect.
export function compoundSkills(d,includeEquipment=false){
 const npc=new Set(d.npc.packages);
 return d.skills.filter(k=>!npc.has(k.id)&&!d.guide?.packages.has(k.id)&&
  (includeEquipment||!k.equipmentLinked)&&new Set(k.components.map(([id])=>id)).size>=2);
}
export function singleNames(u){
 return [...new Set([...u.player,...u.other].filter(({skill})=>skill.components.length===1).map(({skill})=>skill.name))];
}
