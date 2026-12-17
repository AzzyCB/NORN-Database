// Effects are keyed by PaSkill ID. Units and conditional semantics depend on the consumer.
const entries={
 1:['+50% melee ATK on the next strike','PC'],
 2:['+30% bullet ATK on the next shot','PC'],
 3:['+30% melee ATK · costs 5% Burst per strike','PC + guide'],
 12:['Blocks 100% of the next hit’s damage, once','Game text'],
 13:['+25% charge rate · 20% less charge time','PC','The charging routine uses 100 ÷ 80. A charge that takes 2 seconds would take 1.6 seconds before other modifiers.'],
 14:['+1%, +2%, +3%, then +4% melee ATK after the opener','PC','Each step replaces the preceding bonus. The PC combo lookup ends at +4%.'],
 15:['One stronger elemental response on a favorable melee hit (reported)','Guide','The file stores 10. The actual damage change depends on the original elemental matchup. A universal +10% bonus is unverified.'],
 16:['×1.10 damage on a qualifying melee weak point','PC','Applies at physical class 3 after the elemental calculation and before Sword Master.'],
 17:['About 16.7% less passive drain · 20% longer Burst','PC','For passive drain the divisor is (200 − 80) ÷ 100 = 1.20. Separate action costs still need verification.'],
 18:['+1 HP per recovery tick','PC + guide','The guide reports one tick per second. The PC routine adds 1 to the recovery amount.'],
 19:['+2 HP on a melee hit','PC + guide'],
 20:['+3 to OP absorption per qualifying hit','PC','The PC routine adds 3 to the absorption amount. Final OP gain can depend on the attack.'],
 21:['+3 to OP recovery per tick','PC','The PC routine adds 3 to the recovery amount. The interval between ticks is unverified.'],
 22:['Likely +50% attention gain','Estimate','Parameter 150. The actual change in target selection probability is unknown.'],
 23:['Resistance check uses 3.00 against a 0–1 roll','PC','The check compares 300 ÷ 100 with the random roll. It exceeds the roll when used alone. Which debuffs bypass this check is unverified.'],
 24:['+40% outgoing status buildup','PC','The buildup calculation multiplies by 140 ÷ 100. This does not set the damage per poison tick.'],
 25:['Cancels eligible Oracle attacks on melee contact','Game text','This is an on/off effect. No damage multiplier is specified.'],
 26:['Costs 5% Burst per extra step','PC + guide'],
 27:['+15 HP per successful devour','PC'],
 28:['+1 Aragami bullet on a qualifying devour','PC + guide'],
 29:['Grants allies Burst Lv. 1 or refills active Burst','PC + guide'],
 30:['Reported +15% ally ATK for 45 s','Guide','The PC unit stores 30. The ally buff runs through a separate effect. Its strength and timer need PC verification.'],
 31:['Reported +15% ally DEF for 45 s','Guide','The PC unit stores 30. The ally buff runs through a separate effect. Its strength and timer need PC verification.'],
 32:['2 targets → Burst Lv. 2 · 3+ → Lv. 3','PC','The devour count sets the target Burst level, preserving a higher current level.'],
 33:['+15% ATK · +50% damage taken','PC','Red Mist and Red Mist + contribute +40% to the same ATK adjustment together. Combined incoming damage is calculated separately.'],
 34:['+25% ATK · +100% damage taken','PC','Incoming damage doubles with this unit alone. Red Mist adds its own +15% to the ATK adjustment.'],
 35:['−25% damage taken · +10% stamina cost','PC','The PC factors are 0.75 and 1.10. These scale incoming damage and stamina expense.'],
 36:['−50% damage taken · +30% stamina cost','PC'],
 37:['+15% melee ATK · −20% gun ATK','PC'],
 38:['+15% gun ATK · −20% melee ATK','PC'],
 39:['+25 HP on Just Guard','PC'],
 40:['+50 OP on Just Guard','PC'],
 41:['+50 stamina on Just Guard','PC'],
 49:['+30 stamina per devour','PC'],
 50:['+20 HP to the receiving ally','PC'],
 51:['+50 power units per additional Aragami bullet','PC','The routine adds 50 × (bullet count − 1) to the power calculation. The final percentage depends on the base value.'],
 52:['Grants an ally Burst Lv. 3','Archive']
};
export function predatorAmount(k){
 const raw=k.effects.map(([type,v])=>'Effect '+type+' → '+v).join(' · ');
 let entry=entries[k.id];
 if(k.id>=4&&k.id<=11){
  const e=['Blaze','Freeze','Spark','Divine'][k.effects[0][1]-1];
  entry=['−'+(k.effects[0][0]===6?20:30)+'% '+e+' damage taken','Guide','The file identifies the element and tier. The guide reports that ++ takes priority over + for the same element.'];
 }
 const [amount,basis,note='']=entry??['Magnitude unconfirmed','Archive'];
 return {amount,basis,note,raw};
}
