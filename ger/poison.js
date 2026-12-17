import {challengeValue,perilousDurationFactor,perilousHp} from './model.js';
const f=Math.fround;
// The trigger first compares the current threshold with the exclusive limit.
// Accumulated buildup must then strictly exceed that threshold.
export const poisonLimit=650;
export function poisonEligible(profile){
 const value=profile?.status?.badstatus_poison_value?.[0];
 return Number.isFinite(value)&&value<poisonLimit;
}
// Arithmetic only, including profiles where the activation check blocks the first tick.
export function poisonModel(profile,level,slot=0){
 const base=profile?.status?.badstatus_poison_time?.[0],share=profile?.status?.badstatus_poison_down?.[0];
 const time=challengeValue(base,level,'duration'),max=perilousHp(profile?.hp?.[slot],level);
 if(!time||!max||!(share>0))return null;
 // PC setup divides by full seconds minus one. The actual timer tests elapsed % 60 while time remains.
 const divisor=Math.trunc(time/60)-1,ticks=Math.floor((time-1)/60);
 const zero=divisor===0, fraction=zero?null:f(f(f(share)*perilousDurationFactor(level))/divisor);
 const damage=divisor>0?Math.trunc(f(f(max*fraction)+.5)):null;
 return {time,max,divisor,ticks,damage,zero};
}
export function poisonPanel(profiles,level,slot){
 const eligible=profiles.filter(poisonEligible);
 const blocked=profiles.filter(p=>!poisonEligible(p));
 const link='<a href="#calculator/poison">See the +99 poison bug and exceptions</a>';
 const excluded=blocked.length?'<div class="notice info"><strong>Venom immunity'+(eligible.length?' in some missions':'')+'</strong><br>'+(eligible.length?'The following profiles are excluded from the estimates. ':'')+[...new Set(blocked.map(p=>p.resource==='156_Training_NormalRank02'?'Practice Tutorial Vajra':p.name))].map(name=>String(name).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')).join(', ')+'. The threshold is 4,000. Normal poison requires a threshold below 650, so the +99 bug cannot trigger. '+link+'</div>':'';
 const cases=eligible.map(p=>poisonModel(p,level,slot)).filter(Boolean);
 if(!cases.length)return excluded;
 const band=profiles.some(p=>p.resource==='437_Ship_DLCMission12'&&p.id===2);
 const nums=vs=>[...new Set(vs)].sort((a,b)=>a-b).map(v=>v.toLocaleString('en-US')).join(' / ');
 const risk=cases.filter(p=>p.zero&&p.ticks>0);
 const rule='<p>The game scales the poison fraction and duration by the challenge factor. It divides that fraction by floor(duration units ÷ 60) − 1. Every 60 units while the timer is positive, it applies the rounded product of maximum HP and this rate. The divisor can differ from the number of ticks.</p>';
 const recorded='<details class="panel"><summary>Balfa Mata · Bandersnatch tests at +0 and +99</summary><p>All four tests started with 2,078 damage to the torso. The poison and Hold timers were recorded separately. The timer values below come from the live mission settings. Seconds assume 60 units per second.</p><div class="table-wrap"><table><thead><tr><th>Status</th><th>Initial / repeat increase</th><th>Normal</th><th>Perilous +99</th></tr></thead><tbody><tr><td>Venom</td><td>350 / +32</td><td>750 units · 12.5 s<br>12 × 406 HP</td><td>94 units · 1.57 s<br>884,979 → 1 HP</td></tr><tr><td>Hold</td><td>400 / +400</td><td>210 units · 3.5 s</td><td>26 units · 0.43 s</td></tr></tbody></table></div><p>At +99 the stored rate was already positive infinity in both tests. Only poison applied it. Hold left HP at 884,979. The first poison tick arrived 1.00 s after impact. No later part counter changed. Each test triggered one status, so the repeat increases come from the settings alone.</p></details>';
 let result='';
 if(risk.length){
  result='<div class="notice"><strong>Venom at +'+level+' · 1 HP on the first tick</strong><br>'+ (band&&level===99&&slot===0?'Observed on Balfa Mata in Bandersnatch. ':'Predicted from the PC code. ')+'If poison takes effect and the target survives until the tick, its HP can fall to 1 after about one second. The affected timer values here are '+nums(risk.map(p=>p.time))+' units. <a href="#calculator/poison">See the +99 poison bug and test results</a></div>';
 }else if(cases.length===1&&cases[0].damage!==null){
  const p=cases[0];
  result='<details class="panel"><summary>Venom · '+p.ticks+' ticks × '+nums([p.damage])+' HP = '+nums([p.ticks*p.damage])+' HP estimated</summary>'+rule+'<p>At '+p.time+' units, the divisor is '+p.divisor+'. This assumes the selected HP slot, one full application and no additional modifiers. Poison leaves at least 1 HP.</p></details>';
 }
 return excluded+result+(band?recorded:'');
}

// Use the measured profile for the worked example, independent of the blade/gun calculator.
export function poisonGuide(profiles,selection,select,metric){
 const profile=profiles.find(p=>p.resource==='437_Ship_DLCMission12'&&p.id===2);
 if(!profile)return '<p>Bandersnatch profile unavailable.</p>';
 const level=/^(0|[1-9]\d?)$/.test(String(selection))?Number(selection):99;
 const m=poisonModel(profile,level),rate=Number(perilousDurationFactor(level).toFixed(3));
 const fmt=x=>x.toLocaleString('en-US'),start=m.max-2078,first=m.zero?1:Math.max(1,start-m.damage);
 const final=m.zero?1:Math.max(1,start-m.ticks*m.damage);
 const groups=new Map();
 for(const p of profiles){
  const z=poisonModel(p,99),base=p.status.badstatus_poison_time?.[0];
  if(!z?.zero||!z.ticks||!poisonEligible(p))continue;
  const count=groups.get(base)?.count||0;
  groups.set(base,{count:count+1,time:z.time});
 }
 const exceptions=[['Ouroboros',12],['Fallen Ouroboros',38],['Tezcatlipoca',37],['Vajra · Practice Tutorial only',1]].map(([label,family])=>{
  const rows=profiles.filter(p=>p.family===family&&!poisonEligible(p));
  if(!rows.length)return '';
  return `<tr><td>${label}</td><td>${fmt(rows[0].status.badstatus_poison_value[0])}</td><td>${poisonModel(rows[0],99).time} units</td><td>${rows.length}</td></tr>`;
 }).join('');
 const options=Array.from({length:100},(_,i)=>[String(i),i?'+'+i:'Normal (+0)']);
 const durationRows=[...groups].sort(([a],[b])=>a-b).map(([base,g])=>`<tr><td>${base} units</td><td>${challengeValue(base,98,'duration')} units</td><td>${g.time} units</td><td>${fmt(g.count)}</td></tr>`).join('');
 return `<div class="damage-guide poison-guide">
 <section class="panel">
 <h2>Why poison leaves 1 HP at +99</h2>
 <p>In Bandersnatch, Balfa Mata fell from <strong>884,979 to 1 HP</strong> on the first poison tick, one second after the hit. Hold left it at 884,979 HP. The target must actually become poisoned and remain alive until the tick.</p>
 <div class="notice info"><strong>Two steps give a zero divisor</strong>
 <ol><li>The game rounds the timer to the nearest whole unit. 750 × 0.125 = 93.75, which rounds up to <strong>94</strong>.</li>
 <li>It uses integer division to count whole seconds. 94 ÷ 60 gives <strong>1</strong> with 34 units left over. The game discards the remainder, then subtracts one. <strong>1 − 1 = 0</strong>.</li></ol>
 At +98, the timer is 188 units, so the same calculation gives 3 − 1 = 2.</div>
 <div class="table-wrap"><table><thead><tr><th>Balfa Mata</th><th>Normal · recorded</th><th>+98 · predicted</th><th>+99 · recorded</th></tr></thead><tbody>
 ${['Max HP','After a 2,078 hit','Timer units','Poison divisor','Poison damage','HP after poison'].map((name,i)=>`<tr><td>${name}</td>${[0,98,99].map(l=>{
  const p=poisonModel(profile,l);
  return '<td>'+[fmt(p.max),fmt(p.max-2078),p.time,p.divisor,p.zero?'Drops to 1 HP':fmt(p.damage)+' × '+p.ticks+' ticks',p.zero?'1':fmt(p.max-2078-p.ticks*p.damage)][i]+'</td>';
 }).join('')}</tr>`).join('')}
 </tbody></table></div>
 <p class="compact-note">The four recordings used the same torso hit. The poison threshold stayed at 350 with a repeat increment of 32. Hold stayed at 400 with a repeat increment of 400. Each run triggered the effect once. Repeat values are from the mission settings.</p>
 <a href="#aragami/balfa-99">Open Balfa Mata in Bandersnatch at +99</a>
 </section>
 <section class="panel">
 <h2>Try another Perilous level</h2>
 <div class="toolbar">${select('poisonLevel','Perilous Challenge',options,String(level))}<span>Balfa Mata · Bandersnatch · HP slot 1</span></div>
 <div class="metrics" aria-live="polite">
 ${metric('Poison duration',m.time+' units','750 × '+rate+' rounded')}
 ${metric('Divisor',m.divisor,'floor('+m.time+' ÷ 60) − 1')}
 ${metric('HP at first tick',fmt(first),fmt(start)+' HP before the tick')}
 ${metric('Final HP',fmt(final),m.zero?'Poison minimum':m.ticks+' × '+fmt(m.damage)+' damage')}
 </div>
 <p>Each tick normally deals the rounded result of <strong>maximum HP × (2% × level factor) ÷ divisor</strong> on this profile. The game applies a tick every 60 units while time remains. At normal difficulty the divisor is 11, yet 12 ticks fit inside 750 units.</p>
 <p class="notice ${m.zero?'':'info'}">${m.zero?'At +99 the timer shrinks to 94 units. The game divides 0.25% by zero, stores positive infinity and reaches the 1 HP minimum on the first tick.':'At +'+level+' the divisor is '+m.divisor+'. The predicted damage is '+fmt(m.damage)+' per tick.'}</p>
 <details><summary>How the PC game handles the invalid value</summary>
 <p>Both +99 captures contained positive infinity in the poison rate before the first attack. Converting the resulting damage to a signed 32-bit integer yields −2,147,483,648. The subtraction wraps to a negative HP value. The poison routine then raises it to 1. Hold never applies the poison rate.</p></details>
 </section>
 <section class="panel"><h2>Which Aragami are exempt?</h2>
 <p><strong>Ouroboros, Fallen Ouroboros and Tezcatlipoca cannot be poisoned through normal buildup.</strong> The Vajra in the Practice Tutorial has the same immunity. Ordinary Vajra profiles remain susceptible.</p>
 <p>The PC game checks that the current poison threshold is <strong>below 650</strong> before it checks accumulated buildup. A threshold of 4,000 fails that first check even if buildup exceeds 4,000. The zero divisor still exists, but no poison tick occurs.</p>
 <div class="table-wrap"><table><thead><tr><th>Exempt target</th><th>Initial threshold</th><th>Timer at +99</th><th>Profiles excluded</th></tr></thead><tbody>${exceptions}</tbody></table></div>
 <p class="compact-note">The PC code and mission data establish the exclusion. Both training Vajra recordings also show the 4,000 threshold and 650 limit in memory. The Fang tests did not attempt to apply poison.</p>
 </section>
 <section class="panel"><h2>Which other Aragami could be affected?</h2>
 <p>The remaining ${fmt([...groups.values()].reduce((n,g)=>n+g.count,0))} profiles in the current view pass the initial threshold check. Their +99 poison timers allow one tick with a zero divisor. Balfa Mata is the confirmed gameplay case. The other entries are predictions.</p>
 <div class="table-wrap"><table><thead><tr><th>Normal duration</th><th>At +98</th><th>At +99</th><th>Profiles at risk</th></tr></thead><tbody>${durationRows}</tbody></table></div>
 <p class="compact-note">Counts include separate mission entries for the same species. Resistance and special mission rules may prevent poisoning.</p></section></div>`;
}
