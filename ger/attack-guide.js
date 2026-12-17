export function scytheHits(id){
 if(id===194||id===217)return 'Light Ground 3 · two 95 MV records (#194 and #217). Both segments fit the Vajra strings.';
 if(id>=196&&id<=199)return 'Two hitboxes. All three full Hart Haken P strings matched.';
 if(id===201)return 'Same hitboxes as Heavy Ground 1. The extra contact is at +200.';
 if(id===206)return 'Cleave Fang · 1–6 hits recorded. Six contacts also landed entirely on the torso for 192 damage.';
 if(id===205)return 'Vertical Fang · up to four hits observed. The main contact has 130 MV.';
 if([202,203,204,218].includes(id))return 'Round Fang · start and all loops share identical values. Up to four hits observed.';
 if(id>=210&&id<=212)return 'Only #210 links to the pair. No additional hits are assigned to #211 or #212.';
 if([207,208,209].includes(id))return 'Three repeated aerial strings fit 90 → 100 → 110 MV with Combo Master.';
 if([192,193,195,200].includes(id))return 'Ground string fits 100 → 110 → 95 + 95 → 150 MV. Both possible openers have 100 MV.';
 return 'One contact modeled. Total hit count unverified.';
}
const fangAttempts=[
 [[[0,46],[1,17],[1,17]],[[2,5],[2,7]],[[3,35],[4,62],[2,7],[2,10],[2,17]]],
 [[[2,4],[1,17],[1,17]],[[2,5],[2,7],[2,7]],[[3,35],[4,62],[2,7],[2,8],[2,19]]],
 [[[2,4],[1,24]],[[4,52],[2,8],[0,79]],[[4,61],[4,71],[2,10],[2,18]]],
 [[[1,24],[0,52],[2,4]],[[2,7],[0,79],[2,8]],[[0,92],[3,54],[2,8],[2,9],[2,19]]],
 [[[1,17],[2,4],[1,24]],[[2,7],[4,52],[2,8]],[[2,8],[4,62],[2,8],[2,11],[2,17]]],
 [[[1,24],[1,52],[0,52]],[[2,7],[4,61]],[[4,70],[2,10],[2,18]]],
 [[[1,52],[2,6]],[[2,14],[4,61],[0,79]],[[2,18],[2,9],[4,79]]],
 [[[4,104],[0,71]],[[4,113],[2,8]],[[4,141],[2,10]]],
 [[[2,13]],[[4,113],[0,92]],[[2,18]]]
];
const fangParts=['Front leg','Back leg','Cape','Head','Torso'];
const attackTotal=hits=>hits.reduce((s,[,damage])=>s+damage,0);
const describeFang=hits=>[...new Set(hits.map(([part])=>part))].map(part=>
 fangParts[part]+' '+hits.filter(([idx])=>idx===part).map(([,v])=>v).join(' + ')
).join('<br>');
function fangStudy(){
 return `<details open><summary>Fang combo · nine attempts at increasing distance</summary>
 <p>Training Vajra lost 2,607 HP, from 73,823 to 71,216. Cleave Fang connected four or five times on each of the first five pulls and one to three times on the last four. The earlier run reached six. The video shows relative spacing, so the exact distance at which a contact drops out is unknown.</p>
 <div class="table-wrap"><table class="fang-trials"><thead><tr><th>Attempt</th><th>Round Fang</th><th>Vertical Fang</th><th>Cleave Fang</th><th>Total damage</th></tr></thead><tbody>
 ${fangAttempts.map((trial,i)=>`<tr><td>${i+1}</td>${trial.map(h=>`<td><details><summary>${h.length} hit${h.length===1?'':'s'} · ${attackTotal(h)}</summary><div class="secondary">${describeFang(h)}</div></details></td>`).join('')}<td>${attackTotal(trial.flat())}</td></tr>`).join('')}
 </tbody></table></div>
 <p class="compact-note">Expand a hit count for the damage by part. The first Round Fang’s 34 on the back leg is shown as 17 + 17. One number is cut off at the edge of the recording. All nine Cleave Fang totals match the video and part counters. <a href="GER_Vajra_Fang.csv" download>Download the Fang data (CSV)</a></p>
 <p><strong>Fewer hits can still deal more damage.</strong> Attempt 8 dealt 447 in six hits. Its two-hit pull dealt 141 to the torso and 10 to the cape. The five-hit pull on attempt 1 dealt 131 in total.</p>
 <details><summary>Main hitboxes in the long-range test</summary>
 <p>Attempt 8 landed one distinct torso hit from each move. Assuming Hart Haken II at 216 Slash and Combo Master stages 1–3, the rounded attack values are 216, 218 and 220. Vajra’s torso lets through 40% of Slash.</p>
 <div class="table-wrap"><table><thead><tr><th>Move</th><th>Torso hit</th><th>Extracted main MV</th><th>Other hit</th></tr></thead><tbody>
 <tr><td>Round Fang</td><td>104</td><td>120</td><td>Front leg 71</td></tr>
 <tr><td>Vertical Fang</td><td>113</td><td>130</td><td>Cape 8</td></tr>
 <tr><td>Cleave Fang</td><td>141</td><td>160</td><td>Cape 10</td></tr>
 </tbody></table></div>
 <p>The three main hitboxes reproduce these torso hits. These examples do not establish a separate distance multiplier.</p></details></details>`;
}

const hartStudy=`<h2>Hart Haken P +0 · 93 Slash</h2>
 <p>Training Vajra · No damage boosts or Combo Master. Both recordings reconcile with AragamiWatch. The first dealt 761 damage and the second dealt 1,578.</p>
 <details open><summary>Heavy Ground · three identical strings</summary>
 <div class="table-wrap"><table><thead><tr><th>Attack</th><th>MV pair</th><th>Damage by part</th><th>Total</th></tr></thead><tbody>
 <tr><td>Heavy Ground 1</td><td>40 + 80</td><td>Torso 15 + back leg 15</td><td>30</td></tr>
 <tr><td>Heavy Ground 2</td><td>40 + 90</td><td>Cape 2 + back leg 17</td><td>19</td></tr>
 <tr><td>Heavy Ground 3</td><td>40 + 90</td><td>Front leg 22 + back leg 17</td><td>39</td></tr>
 <tr><td>Heavy Ground 4</td><td>50 + 100</td><td>Torso 19 + back leg 19</td><td>38</td></tr>
 </tbody></table></div>
 <p>Each full string landed eight contacts for <strong>126 damage</strong>. The three isolated openers also dealt 15 + 15. The extracted main MV is 80. On the back leg, 81 would also predict 15.</p>
 <p><strong>Heavy Step</strong> landed 44 on the front leg and 13 on the head. On that leg, 80 MV predicts 44 and 81 predicts 45. The file confirms 80 on both moves.</p>
 <p><strong>Heavy Aerial</strong> fits 60 and 120 MV. The final jump after a light attack did 45 + 22 to the torso. Another jump showed 6 + 3 on the cape inside one sample. A later recording shows 6 + 2 on the cape for 8. The earlier 8 remains unsplit.</p></details>
 <details open><summary>Fang contacts · 18 Round, 6 Vertical and 3 Cleave attacks</summary>
 <div class="table-wrap"><table><thead><tr><th>Move</th><th>Damage across all attempts</th><th>Individual observations</th></tr></thead><tbody>
 <tr><td>Round Fang</td><td>732</td><td>20 and 22 on the front leg during the same sweep match 35 and 40 MV.</td></tr>
 <tr><td>Vertical Fang</td><td>368</td><td>42 on the tail fits 60 MV. A separate loss of 49 on that tail fits 70 MV if it was a single hit.</td></tr>
 <tr><td>Cleave Fang</td><td>478</td><td>Three pulls dealt 205, 216 and 57 damage in 6, 6 and 5 contacts.</td></tr>
 </tbody></table></div>
 <p>On the second pull the tail lost 119 in one sample. The video shows <strong>56 + 63</strong> on that same part. They correspond to 80 and 90 MV respectively. A single repeated MV cannot explain both. The damage routine reads the MV from the hitbox that connected. The recording alone cannot identify its position on the blade.</p>
 <p>The 160 MV main hit accounts for the 60-point torso hit. These values describe individual contacts. Six remains the largest observed pull.</p></details>
 <p class="compact-note"><a href="GER_Hart_Haken_P.csv" download>Download both Hart Haken P runs (CSV)</a> · Each MV range lists integers that reproduce one damage number after rounding at 93 Slash and again after part defense. Combined or inferred amounts are flagged. Sample order does not always establish hit order.</p>`;
export const scytheIntro=`<section class="panel hit-guide">
 ${hartStudy}
 <h2>Hart Haken II · 216 Slash</h2>
 <p>Earlier Training Vajra recording · 75,000 → 68,530 HP. All 6,470 damage reconciles with part counters. The recording separates at least 134 contacts across 118 HP changes. <a href="GER_Vajra_Scythe.csv" download>Download the hit data (CSV)</a></p>
 <p><strong>Reaper III includes Combo Master Lv. 10.</strong> Two five-hit ground strings match all ten numbers using stages 1–5. With the bonus off, only the openers match. The recording does not show input keys, so the labels below describe patterns.</p>
 <details><summary>Ground and aerial motion values</summary>
 <div class="table-wrap"><table><thead><tr><th>Pattern</th><th>MV per contact</th><th>Evidence</th></tr></thead><tbody>
 <tr><td>Light Ground</td><td>100 → 110 → 95 + 95 → 150</td><td>Front leg 130, head 84, cape 11, torso 85, head 118. The next string ends with head 74 and cape 17. Both openers have 100 MV.</td></tr>
 <tr><td>Heavy Ground paired sweeps</td><td>40 + 80 → 40 + 90 → 40 + 90 → 50 + 100</td><td>The first pair is shared with the step opener.</td></tr>
 <tr><td>Light Aerial</td><td>90 → 100 → 110</td><td>Cape 10, torso 87 and head 85 repeated three times. These fit stages 1–3.</td></tr>
 <tr><td>Heavy Aerial paired strike</td><td>60 + 120</td><td>Recorded example. Cape 7 + 13 appeared as one change of 20. Head 46 and front leg 155 or 157 also fit. Some jumps connected only once.</td></tr>
 </tbody></table></div>
 <p>The ordinary rows use the calculator. The paired fits first round 216 × (100 + bonus points) ÷ 100, then apply each hitbox MV and the part’s Slash defense with rounding after each step. The bonus points in the CSV are inferred. Other combinations may fit. The calculator also supports grouped hits when contacts resolve together on one part.</p></details>
 ${fangStudy()}
 <details><summary>Earlier Fang test · three attempts</summary>
 <div class="table-wrap"><table><thead><tr><th>Move</th><th>First</th><th>Second</th><th>Third</th></tr></thead><tbody>
 <tr><td>Round Fang</td><td>4 hits · 107</td><td>3 hits · 112</td><td>2 hits · 82</td></tr>
 <tr><td>Vertical Fang</td><td>3 hits · 48</td><td>3 hits · 18</td><td>1 hit · 46</td></tr>
 <tr><td>Cleave Fang</td><td>6 hits · 87</td><td>6 hits · 141</td><td>5 hits · 456</td></tr>
 <tr><td>Pull by part</td><td>Head 35<br>Cape 52</td><td>Head 35<br>Torso 62<br>Cape 44</td><td>Head 231<br>Front leg 225</td></tr>
 </tbody></table></div>
 <p>The last pull dealt 54 + 54 + 123 to the head and 106 + 119 to the front leg. The first two pulls landed mostly on the cape, which blocks 95% of Slash. The pull has six configured hitboxes. Which ones connect at a given distance still needs testing.</p></details>
 <details><summary>How to read the first recording and its CSV</summary>
 <p>Each CSV row is a reconstructed contact. HP lost appears once per sample. Hits within a sample are grouped by part and may be simultaneous. Blank MV cells mark unresolved attacks. Trial numbers restart within each pattern. The opening hit of 69 is kept separate.</p>
 <p>The <a target="_blank" rel="noopener" href="https://wikiwiki.jp/ger/各武器の詳細">Resurrection guide</a> reports up to two contacts per Heavy Ground or Heavy Step sweep. The <a target="_blank" rel="noopener" href="https://w.atwiki.jp/geresurrection/pages/18.html">Scythe overview</a> discusses blade position. <a href="GER_hit_log.csv" download>Blank test sheet (CSV)</a></p></details></section>`;

export function formulaView(s,esc,itemName,speciesName){
 const r=s?.result,gun=s?.status==='single_module_estimate';
 if(s?.status==='scythe_contacts'){
  const description=[itemName(s.weaponItemId),s.action.name,speciesName(s.speciesId),s.activated?'Activated':'Normal'].map(esc).join(' · ');
  return `<section class="panel hit-guide"><h2>Variant Scythe · ${s.estimatedDamage??'—'} estimated damage</h2>
   <p>${description}</p>
   <p>Prepare each physical stat once by rounding stat × (100 + bonus points) ÷ 100. For each connected hitbox, round the prepared stat × its MV ÷ 100. Add the rounded attack values within each group on a single part. Apply defense to each physical channel, round, sum, then apply the element and drop the fraction. The calculator applies enabled conditional effects to the group.</p>
   ${s.contacts.map(h=>`<p>${h.slot} · ${esc(h.name)} · ${h.mv} MV · ${h.miss?'Miss':h.result?esc(h.part)+' · '+h.result.prepared.join(' / ')+' → '+h.result.attack.join(' / '):'Check attack stats'}</p>`).join('')}
   ${s.split?s.split.groups.map(({slots,result:x,part,defense})=>`<details open><summary>Hitbox ${slots.join(' + ')} · ${esc(part)} · ${x.baseline} damage</summary>
    <div class="formula">Slash / Crush / Pierce<br>Attack ${x.attack.join(' / ')}<br>Defense (${defense.slice(0,3).join(' / ')}) → ${x.physical.join(' + ')} = ${x.subtotal}<br>Element × ${x.element.percent}% → ${x.afterElement}<br>After Hidden Attack ${x.afterHidden} · booster ${x.boosted} · Sword Master ${x.baseline}</div></details>`).join('')+groupedNote(s.split):'<p>Check the attack, target and hitbox order.</p>'}
   ${s.split?`<p>Sum of hits · ${s.contacts.map(h=>h.miss?0:s.split.damage[h.slot]).join(' + ')} = ${s.estimatedDamage}</p>`:''}
   <button class="button" data-set="calcTab" data-value="calculator">Back to calculator</button></section>`;
 }

 if(s?.status==='impulse_edge_estimate'){
  const title=esc([itemName(s.weaponItemId)+' +'+s.level,s.action.name,...(s.action.heal?[]:[speciesName(s.speciesId),s.target?.name,s.activated?'Activated':'Normal',s.broken?'Broken':''])].filter(Boolean).join(' · '));
  const detail=!r?.stages.length?(s.action.heal?'This is a healing shot. Enemy damage is unverified.':!r?'Select a mapped part.':'The elemental multiplier is unknown.'):
   `<p>For each hit, round the blade attack × MV ÷ 100 × melee bonuses × gun bonuses. Apply the part’s ${s.action.channel} defense and round again. Round down after element, then apply Sword Master if enabled.</p>
   <div class="formula">${r.stages.map((x,i)=>`Hit ${i+1} · ${x.chained?'round('+r.stages[1].scaled+' × 0.90)':'round('+r.attack+' × '+x.power+'% × '+r.melee.toFixed(2)+' × '+r.gun.toFixed(2)+')'} = ${x.scaled}<br>After defense (${100-r.defense}% passes) → ${x.physical} · element ×${r.factor} → ${x.elemental} · Sword Master ${s.conditions.swordMaster?'on':'off'} → ${x.damage}`).join('<br>')}<br><strong>Estimated total · ${r.stages.map(x=>x.damage).join(' + ')} = ${r.damage}</strong></div>
   <p>The estimate assumes no Burst and all hits on one part. Other damage such as poison is excluded. Rounding is inferred from two recorded setups.</p>`;
  return `<section class="panel"><h2>Impulse Edge damage</h2><p>${title}</p>${detail}<p><button class="button" data-set="calcTab" data-value="calculator">Back to calculator</button></p></section>`;
 }
 const defenses=gun?s?.defense?.slice(7,9):s?.target?.resistance?.slice(0,3);
 const explain=gun?'Single gun module':s?.action?.devour?'Devour contact':'Ordinary blade hit';
 let live='<p>Choose a supported attack, weapon and target part in Calculator to see the arithmetic here.</p>';
 if(r){
  const label=[itemName(gun?s.gun:s.weaponItemId),gun?s.module:s.action.name,speciesName(s.speciesId??s.species),gun?s.target:s.target?.name,s.activated?'Activated':'Normal',s.broken?'Broken':''].filter(Boolean).join(' · ');
  const details=gun?
   [`Scaled module (Crush / Pierce) = ${r.attack.join(' / ')}`,`After distance × ${r.pct}% = ${r.scaled.join(' / ')}`,`After defense (${defenses?.join(" / ")}) = ${r.physical.join(' + ')}`,`Element = floor(${r.physical[0]+r.physical[1]} × ${r.element.percent} ÷ 100) = ${r.estimate}`]:
   [`Attack scale = round(${r.bonus.percent} × ${s.action.baseMV} ÷ 100) = ${r.movePct}%`,
   `Base stats (Slash / Crush / Pierce) = ${r.basis.join(' / ')}`,`Scaled attack = ${r.attack.join(' / ')}`,`After defense (${defenses?.join(" / ")}) = ${r.physical.join(' + ')} = ${r.subtotal}`,
   `Element = floor(${r.subtotal} × ${r.element.percent} ÷ 100) = ${r.afterElement}`,
   `Physical class ${r.tier} · Hidden Attack → ${r.afterHidden} · Weak Point Booster → ${r.boosted} · Sword Master → ${r.baseline}`];
  live=`<p>${esc(label)}</p><div class="formula">${details.map(esc).join('<br>')}</div><p class="compact-note">Unchanged steps can be inactive. Each value is the running damage after that step.</p>`;
 }
 return `<div class="damage-guide">
 <section class="panel"><h2>${explain}${r?' · '+(gun?r.estimate:r.baseline)+' estimated damage':''}</h2>${live}<button class="button small" data-set="calcTab" data-value="calculator">Change calculator inputs</button></section>
 <section class="panel"><h2>Blade damage per contact</h2>
 <p><strong>1. Scale the attack.</strong> A motion value (MV) of 100 uses the full physical stat before other adjustments. The global attack multiplier in the supplied PC settings is ×1. Add eligible bonus points to 100. Burst levels 1, 2 and 3 add 10, 15 and 20 points respectively. An active level 10 Survival Instinct adds 15. The calculator uses your selected conditions and combines supported Predator effects by effect ID.</p>
 <p><strong>Active bonuses at Lv. 10.</strong> Melee ATK contributes 10 points. 【B】Melee ATK adds another 10 in Burst. Adrenaline Rush adds 20 only below 25 stamina. Combo Master uses the counter before damage preparation increments it, up to +4. A move with several contacts can reuse a single preparation, so counting damage numbers alone can give the wrong stage.</p>
 <div class="formula">Scale % = round((100 + bonus points) × MV ÷ 100)<br>Attack = round(physical stat × scale % ÷ 100)</div>
 <p><strong>Devour contacts.</strong> Add one percentage point before applying the MV. At 100 MV, the tested hits use 101% outside Burst and 111% at Burst 1 without other attack bonuses. For example, Hammer P scales from 109 to 121 Crush. Vajra’s head lets 85% through, giving 103 damage. <a href="#motions/devour">Compare recorded hits</a></p>
 <p><strong>2. Apply the hitzone.</strong> Calculate Slash, Crush and Pierce separately. A defense of 40 lets 60% through. Each channel rounds before you add them.</p>
 <div class="formula">Channel = max(0, round(attack × (100 − min(defense, 100)) ÷ 100))<br>Physical damage = Slash + Crush + Pierce</div>
 <p><strong>3. Look up one elemental response.</strong> For Blaze, Freeze, Spark and Divine, start from the weapon grade. Add one grade for each matching active Type One effect before looking up the part grade. A blade can gain a new O or improve O to OO and OO to OOO. A repeated color only refreshes the effect. Use the highest-priority response from the game table. A neutral response can take priority over resistance. See Elemental response for the grade pairs.</p>
 <div class="formula">Element-adjusted damage = floor(physical damage × response % ÷ 100)</div>
 <p><strong>4. Apply conditional effects in order.</strong> Triggered Hidden Attack triples the result. In Burst, an active Vs. Weak Point Booster multiplies class 3 damage by 1.10. Sword Master then multiplies class 3 by 1.20, leaves class 2 unchanged and halves classes 0 and 1. Round at each step, rounding down when halving.</p>
 <details><summary>How the game determines the physical class</summary><p>For each channel, multiply its share of total scaled attack by (100 − defense). Drop the fractional part of each contribution, then sum. Scores of 70 or more give class 3, 40–69 class 2, 15–39 class 1, and lower scores class 0. Zero total defense or attack defaults to class 1. Element does not set this class.</p></details>
 <p><strong>Worked example.</strong> A single 500 Crush stat, 120 MV and 15 bonus points give a 138% scale and 690 attack. At 25 defense that rounds from 517.5 to 518. With a neutral response and only Sword Master active afterward, class 3 yields round(518 × 1.20) = 622.</p></section>
 <section class="panel"><h2>Gun damage per module</h2>
 <div class="formula">Attack = round(module MV × gun stat ÷ 100)<br>At range = round(attack × distance % ÷ 100)<br>Damage = floor((defended Crush + defended Pierce) × response % ÷ 100)</div>
 <p>Use the gun-specific defenses in step 2. The distance scale is 100% for an ordinary module without a range effect. Only the selected module element enters the lookup.</p></section>
 <section class="panel"><h2>Where the estimates stop</h2><p>These formulas describe the calculator. The PC configuration sets the global physical attack multiplier (DebugPlayer_CombatPowRate) to ×1.00 with no local override. The calculator caps the blade scale and attack at 32,767. Use the physical stats before the enabled bonuses to avoid counting them twice. Reinforcement and innate effects can change those inputs.</p>
 <p>Check charge damage, per-hit overrides, devour contacts, chained bullets, special defenses and unmodeled skill interactions in game. For multi-hit attacks, record each damage number and part separately before adding damage.</p><a href="GER_hit_log.csv" download>Download hit log (CSV)</a></section>
 <section class="panel"><h2>What to test next</h2>
 <p>Record the equipment and skills screen, then start AragamiWatch before the first contact. Run solo. Save the log and video together so each contact can be checked against its counter change.</p>
 <details open><summary>1 · Melee status buildup</summary><p>On Whirlwind +0, <a href="#calculator/buildup/pickaxe">Poison Pickaxe</a> with Debuff Stacking Lv. 10 gave 26 per contact and Venom on hit 14. Both opening Short Blade light attacks use 90 MV.</p><p><a href="#calculator/buildup/yang">Wild Sword: Yang</a> without Debuff Stacking gave 22 per contact and Hold on hit 19. <a href="#calculator/buildup/maiden">Iron Maiden II</a> gave the same result for Bind. These three tests cover 90 MV. To test scaling, keep the same blade and skill settings and compare the first two light attacks with Light Ground 3 (100 MV). With Hold or Bind Lv. 5 alone, expect 22, 22 and 25 points. An optional Poison Pickaxe run without Debuff Stacking would isolate its effect. Expect Venom on hit 16.</p></details>
 <details><summary>2 · Charge Crush and skill order</summary><p>On Blitz Hannibal, use the exact same Buster Blade and part each time. Save the weapon name, + level and displayed attack. Start with a fully charged standalone hit at full stamina, no Burst and no conditional damage bonuses. Repeat after a fixed opener. Then repeat both with Combo Master alone, followed by Melee Atk Specialist alone. Record the opener separately. Keep part state, detection, HP and range fixed.</p><p>The normal full charge selects #109 at 400 MV and passes the ordinary Specialist check. Holding longer leaves it at the same stage. A 54-point difference in the earlier broken-gauntlet readings can fit a one-point change in the attack adjustment. This does not establish its cause. Test position separately, holding the combo constant.</p></details>
 <details><summary>3 · Dionaea and other devours</summary><p>The PC action data resolves <a href="#motions/devour">Dionaea</a> at 60 MV for the ordinary bite and 200 MV for its guard counter. The previous hits differed in HP, part and Burst. To isolate the Instinct effects, compare ordinary bites on the same part at high and low HP with identical Burst and Predator effects. For styles marked as estimates, compare one contact at a time.</p></details>
 <details><summary>4 · Variant Scythe and Downed timing</summary><p>The <a href="#motions/scythe">scythe hitbox values</a> are known. For the unresolved 6 + 2 versus 6 + 3 cape hits, vary only range and capture the part counters. No need to repeat the full strings. Compare with the <a href="#calculator/scythe-cape">cape replay</a>.</p><p>The Whirlwind captures at +0, +10 and +99 match the <a href="#aragami/kongou-99">Kongou Downed timers</a>. No separate FPS test is scheduled.</p></details>
 <details><summary>5 · Lower-priority checks and additional files</summary><p>For a questionable recipe or ticket exchange, capture the terminal with the ingredients, cost and story progress visible. For a reward discrepancy, capture the mission, phase, conditions, active bonuses and results screen. A short run can verify eligibility, but cannot establish a rare probability.</p><p>No fresh full extraction is needed for this test plan. The files resolve the ordinary charge release, the two Dionaea attacks and the Scythe contact rules. A static extraction cannot supply the combo counter, stamina, target pose or actual support offers from an earlier fight.</p></details>
 </section></div>`;
}

export const hammerIntro=`<section class="panel hit-guide">
 <h2>Heavy Aerial · 140 MV on training Vajra</h2>
 <p>Hammer P · 109 Crush · Sword Master equipped · no Burst. All three slams hit the head once for <strong>156 damage</strong>. Only one Light hit connected in the two-swing attempt.</p>
 <details><summary>Compare all three jumps and the Sword Master calculation</summary>
 <div class="table-wrap"><table><thead><tr><th>Jump</th><th>Light swings</th><th>Cape damage</th><th>Head damage</th><th>HP after slam</th></tr></thead>
 <tbody><tr><td>1</td><td>0</td><td>—</td><td>156</td><td>74,844</td></tr>
 <tr><td>2</td><td>1</td><td>3</td><td>156</td><td>74,685</td></tr>
 <tr><td>3</td><td>2</td><td>3 · one contact</td><td>156</td><td>74,526</td></tr></tbody></table></div>
 <p><strong>Head · 15 Crush defense.</strong> 109 × 1.40 rounds to 153. The head takes 85%, which rounds to 130. Sword Master adds 20% for 156. The 110 MV alternative predicts 122 with the skill.</p>
 <p><strong>Cape · 95 Crush defense.</strong> Both Light Aerial values (120 and 130 MV) predict 7 before Sword Master. The hard-part penalty halves it and rounds down to 3. These hits cannot distinguish the two Light values.</p>
 <p>The head counter fell by 468 and the cape counter by 6, accounting for all 474 HP lost. The PC selector routes a direct Heavy Aerial and one after either Light Aerial (#142 or #143) to #144, at 140 MV. These inputs do not select the 110 MV entries #145 or #146.</p>
 <a href="GER_Hammer_Vajra.csv" download>Download the five contacts (CSV)</a></details></section>`;

export const spearIntro=`<section class="panel hit-guide">
 <h2>Heavy Aerial · 130 MV on Training Vajra</h2>
 <p>Halberd P +0 · 97 Pierce · no Burst. The same single hit landed with zero, one or two Light Aerial attacks before the dive. All 11 logged Heavy contacts matched 130 MV.</p>
 <div class="table-wrap"><table><thead><tr><th>Sequence</th><th>Part</th><th>Logged dives</th><th>Damage per Heavy</th><th>At 110 MV</th></tr></thead>
 <tbody><tr><td>Heavy</td><td>Front Leg</td><td>3</td><td>6</td><td>5</td></tr>
 <tr><td>Heavy</td><td>Head</td><td>2</td><td>44</td><td>37</td></tr>
 <tr><td>Light → Heavy</td><td>Head</td><td>3</td><td>44</td><td>37</td></tr>
 <tr><td>Light → Light → Heavy</td><td>Head</td><td>3</td><td>44</td><td>37</td></tr></tbody></table></div>
 <p class="compact-note">Replay a single dive in the calculator. This replaces your current setup.</p>
 <div class="toolbar"><button class="button" data-action="spear-trial" data-id="Head">Head · 44</button><button class="button" data-action="spear-trial" data-id="Forefoot">Front Leg · 6</button></div>
 <h3>Light Aerial · Serpent Spear EX +0</h3>
 <p>All 11 hits matched 593 Pierce and Blaze OO. Select a damage number to replay it. The cape takes 5% Pierce and applies ×0.70 for Blaze. The torso takes 80% and applies ×1.35.</p>
 <div class="table-wrap"><table><thead><tr><th>Attack</th><th>MV</th><th>Part</th><th>Recorded hits</th><th>Damage per hit</th></tr></thead>
 <tbody><tr><td>Light Aerial 1</td><td>100</td><td>Cape</td><td>4</td><td><button class="table-link" data-action="spear-trial" data-id="light1">21</button></td></tr>
 <tr><td>Light Aerial 2</td><td>110</td><td>Cape</td><td>6</td><td><button class="table-link" data-action="spear-trial" data-id="light2">23</button></td></tr>
 <tr><td>Light Aerial 1</td><td>100</td><td>Torso</td><td>1</td><td><button class="table-link" data-action="spear-trial" data-id="torso">639</button></td></tr></tbody></table></div>
 <p class="compact-note">Four complete cape pairs gave 21 → 23. The last pair gave 639 → 23 across two parts. One other jump registered only the second contact. Total HP lost · 861. <a href="GER_Serpent_Spear_EX.csv" download>Download 11 hits (CSV)</a></p>
 <details><summary>What the three Heavy Aerial records mean</summary>
 <p>#172 stores 130 MV. #173 and #174 store 110 MV each. Only #172 and #173 carry the aerial flag. The PC selector routes a direct dive and a dive after either Light Aerial (#170 or #171) to #172. Those three inputs do not select either 110 MV record. Other routes remain unconfirmed.</p>
 <p>At 130 MV, 97 Pierce scales to 126. The head passes 35% for 44 damage and the front leg passes 5% for 6. The 11 dives account for 370 of the 1,072 HP lost across 38 logged contacts. Another 44 appeared on screen around 0:16 with no matching HP or part change. It is excluded from the counts.</p>
 <p>Both 100 and 110 MV give 5 damage on the cape and front leg. The two other 34-damage endings fit a 100 MV hit and are excluded from the dive totals. The Serpent Spear EX comparison above separates these two Light values.</p>
 <a href="GER_Spear_Vajra.csv" download>Download all 38 logged contacts (CSV)</a></details></section>`;

export function groupedNote(split){
 const merged=split.groups.filter(g=>g.slots.length>1);
 if(!merged.length)return '';
 return `<p class="compact-note"><strong>Separate hits would deal ${split.separate} damage.</strong> Each group divides damage in proportion to MV. The game drops fractions and gives the remainder to the last contact.</p>`+
 merged.map(g=>`<p class="compact-note">Hitboxes ${g.slots.join(' → ')} · ${g.mvs.join(' + ')} MV · ${g.shares.join(' + ')} = ${g.result.baseline} damage</p>`).join('');
}
