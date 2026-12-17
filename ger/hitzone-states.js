import {displayHitzones,defenseValues} from './model.js';

const labels={
 guard:['Defensive stance','During the guard and the defensive dash, spear, shot and attack sequences.'],
 open:['Open','During the arm topple and the opening stages of Tomahawk and Napalm Tomahawk.'],
 rail:['Stun Rail Gun','Applies to the three Stun Rail Gun records. The Solar Core has a separate defense from the other affected regions.'],
 pillar:['Lunge Pillar','Only the final Lunge Pillar record switches these regions.'],
 change:['Form change','During the transformation itself. Both cape and wing entries use the shared transformation values.'],
 combat:['Combat actions','Selected attacks, Hold and upper or lower body topples use this set. Tsukuyomi’s movement and idle records use Normal. Activation is a separate setting.'],
 dash:['Dash','Applies during selected pounce, Rage Dash and Thunder Dash actions.']
};
export function stateLabel(key,family){
 if(key==='down')return Number(family)===49?['Downed','During the middle stage of a front or back leg topple.']:['Downed','During an arm or torso topple.'];
 return labels[key]??['Normal',''];
}
// Named joint clusters, ordered threshold slots and all three action sets agree.
// Keep the evidence grade visible because the physical contacts have not been logged.
const jellyNames={Quadriga:'Back Jelly',Sariel:'Right Jelly',BolgCamlann:'Left Jelly',GboroGboro:'Rear Jelly'};
function jellyPart(record,parts){
 const name=jellyNames[record.recordKey.split('_')[2]];
 const matched=record.sourceRecords.map(r=>parts.find(p=>p.resource===r.resource&&p.owner===r.owner&&p.name===name));
 if(!name||!matched.length||matched.some(p=>!p))return null;
 const breakable=matched.every(p=>p.b?.some(v=>v>0));
 return {...record,bondStatus:breakable?'present':'absent',partBinding:{partName:name,method:'Inferred from joint names, action slots and threshold order',collisionLinkVerified:false},jelly:true};
}
export function hitzoneView(grouped,parts,modes={},family,requested='normal',active=false){
 const display=displayHitzones(grouped,active);
 const options=[['normal','Normal'],...Object.keys(modes).map(k=>[k,stateLabel(k,family)[0]])];
 const key=Object.hasOwn(modes,requested)?requested:'normal';
 const [title,note]=stateLabel(key,family),mode=modes[key];
 const byKey=new Map(grouped.shared.map(r=>[r.recordKey,r]));
 const jelly=grouped.shared.filter(r=>/^Venus_Jelly_.+_Default$/.test(r.recordKey)).map(r=>jellyPart(r,parts)).filter(Boolean);
 const primary=[...display.primary];
 for(const r of jelly){
  for(const broken of [false,true]){
   if(broken&&r.bondStatus!=='present')continue;
   const values=defenseValues(r,active,broken);
   if(values.length===9)primary.push({label:r.partBinding.partName+(broken?' (broken)':''),record:r,broken,values});
  }
 }
 const shown=primary.map(entry=>{
  const base=entry.record,alternate=byKey.get(mode?.replace[base.recordKey]);
  if(!alternate)return entry;
  const values=defenseValues(alternate,active,entry.broken);
  if(values.length!==9)throw Error('Missing defense for '+entry.label+' during '+title);
  return {...entry,values,before:entry.values,alternate,changed:values.some((v,i)=>entry.values[i]!==v)};
 });
 const routed=new Set(Object.values(modes).flatMap(m=>Object.values(m.replace)));
 const hidden=new Set(jelly.map(r=>r.recordKey));
 // The duplicate Dyaus records agree across all 28 matching profiles.
 for(const [alias,real] of [['Neopita_GenocideChange_Default','NeoPita_GenocideChange_Default'],['NeoPita_Cloak_Default','NeoPita_Cloak_Normal_Default']]){
  const a=byKey.get(alias),b=byKey.get(real);
  if(a&&b&&['normal','active'].every(k=>JSON.stringify(a[k])===JSON.stringify(b[k])))hidden.add(alias);
 }
 const additional=display.additional.filter(e=>e.record.variantIndex||(!routed.has(e.record.recordKey)&&!hidden.has(e.record.recordKey)));
 return {key,title,note,options,primary:shown,additional,changed:shown.filter(e=>e.changed).length,actions:mode?.actions??[]};
}
