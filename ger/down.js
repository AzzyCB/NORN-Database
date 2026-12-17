// Guide reports and local threshold labels are independent of en_base_down_array order.
const reports={};
function assign(pages,parts){
 for(const [id,page] of Object.entries(pages))reports[id]={page,parts};
}
assign({3:133,14:137},[['All','Falls back onto its right side.']]);
assign({6:138,27:463,28:466},[['Arms','Pitches forward with arms over its face.'],['Legs','Falls flat with arms spread.']]);
assign({7:142},[['Torso','Slumps with its head down.'],['Arm+Fin','Head tilts up, exposing the fang.']]);
assign({25:456,26:467},[['Body+Side Cannon','Slumps with its head down.'],['Arm+Fin','Head tilts up, exposing the fang.']]);
assign({8:140,29:457,30:450},[['Arm Wings','Bows with wings in front of its face.'],['Lower Body','Drops to one knee with wings spread.']]);
assign({53:150,52:449},[['Legs','Kneels with the right leg extended back.']]);
assign({51:478,1:144},[['Front Leg','Collapses onto the left foreleg.'],['Back Leg','Hind legs slide to the right.']]);
const borg=[['Front Leg','Stinger stays raised and the mouth opens.'],['Back Leg','Stinger sticks into the ground.']];
assign({10:148},borg);
assign({32:458,33:459},[['Lower Body+Front Leg',borg[0][1]],borg[1]]);
assign({11:147,36:462,37:468},[['Front Leg','Front armor opens.'],['Back Leg','Falls with front armor closed.']]);
assign({13:465,142:214,31:267},[['Front Leg','Pose unreported.'],['Back Leg','Pose unreported.']]);
assign({9:460},[['Torso','Falls forward.'],['Skirt','Drops into a seated position.']]);
assign({12:464,38:472,46:474},[['Tentacle','Braces on tentacles and feet.'],['Legs','Collapses with tentacles spread.']]);
const legs=['Legs','Falls face down with head lowered.'];
assign({48:471},[['Right Arm','Falls onto its right side.'],legs]);
assign({2:477},[['Left Arm','Falls onto its left side.'],legs]);
assign({124:211},[['Arm (side disputed)','Guide says right arm. The PC part list has Left Arm and Wrist. The exact counter needs testing.'],legs]);
assign({50:480},[['Arm (side unknown)','Falls onto its right side. The report does not identify the arm hit.'],['Legs','Falls forward.']]);
assign({47:476},[['Leg Armor','Kneels with head lowered.']]);
assign({49:479},[['Front Leg','Pose unreported.']]);
export function downData(id,profiles,parts){
 const {page,parts:triggers=[]}=reports[id]??{};
 const arrays=[...new Set(profiles.map(p=>p.down?.join(',')).filter(Boolean))].map(v=>v.split(',').map(Number));
 return {page,arrays,triggers:triggers.map(([part,reaction])=>({part,reaction,matched:parts.filter(p=>p.name===part)}))};
}
export const causes={
 poison:'Venom effects on melee hits or bullets.',
 hold:'Hold effects on melee hits or bullets cause brief paralysis.',
 vsgod:'Bind shots or melee effects reduce the Aragami’s attack multiplier to 80% while active.',
 defense_worse:'Critical hits with the “Sniper: Criticals Weaken Enemy DEF” module build this up. The effect lowers defense across body parts.',
 attack_better:'Trigger unknown. Norn lists Attack Boost for players (topic 298). This separate Aragami field has no confirmed source. Activation has its own multiplier.'
};
