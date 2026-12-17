// Only annotate extra rows. A shared state need not correspond to one stagger counter.
export function defenseAction(record,index,grouped){
 const links=record.sourceRecords.map(r=>index[r.resource+'|'+r.owner+'|'+r.id]).filter(Boolean);
 if(!links.length)return null;
 const [kind]=links[0];
 if(!links.every(x=>x[0]===kind)||links.length!==record.sourceRecords.length)return null;
 const arm=grouped.shared.find(r=>r.recordKey==='Scorpion_Arm_Default')?.partBinding?.partName??'Arm';
 const info={
  guard:[arm+' · defensive stance','Defense, defensive dash, spear, shot and attack. The general slot also switches.'],
  armor:['Front Armor · open','Arm down, Tomahawk and Napalm Tomahawk.'],
  upper:['Upper Body · open','Arm down, Tomahawk and Napalm Tomahawk.'],
  rail:['Stun Rail Gun · shared','Head, Front Leg, Torso, Back Leg and Cannon. Solar Core has its own row.'],
  change:['Form change · shared','All nine entries switch during the two transformation records.'],
  down:['Arm or torso down · shared','Head, Torso and Legs, plus an extra slot absent from idle.'],
  skirt:['Arm or torso down · shared','Head, Torso, Legs and Skirt.'],
  jellyDown:[null,'Foreleg and hindleg down actions.'],
  jellyDefault:[null,'Ordinary jelly region. The down and dash rows use this same slot.'],
  jellyDash:[null,'Dash actions, including Thunder and Rage Dash.'],
  general:[null,'General region in the first slot. No specific part identified.'],
  unlinked:[null,'No matching action in the checked mission tables. Use in play remains unknown.']
 }[kind];
 if(!info)return null;
 if(kind==='unlinked'){
  if(record.recordKey==='NeoPita_Wing_Default')info[1]='The mission actions use the two form-specific records. No action was found that selects this generic Wing row.';
  if(record.recordKey==='Tiger_Default')info[1]='The ID matches the first region slot, but the hit-region table has no matching link. Its use as a fallback is unconfirmed.';
  if(record.recordKey==='QueenPapilam_Open_Eye')info[1]='Found only in an Aether test profile. No matching action was found.';
 }
 const counts=[...new Set(links.map(r=>r[1]))].sort((a,b)=>a-b);
 const count=counts.length===1?counts[0]:counts[0]+'–'+counts.at(-1);
 const evidence=kind==='unlinked'?'No action link':count+' action records per profile';
 const note=links.some(x=>x[3])?' Dead Charger uses an inferred match by record ID and name.':'';
 return {kind,label:info[0],description:info[1]+note,evidence};
}
