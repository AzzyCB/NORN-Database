import consumableCards from './consumable-cards.js';
import {hitzoneView} from './hitzone-states.js';
import {defenseAction} from './defense-actions.js';
import {creditRewards,supportQuantityChance,bondBonus,adjustDrops,missionFields,missionOdds,extraBonds,defeats,activation,defeatOdds} from './reward-model.js';
import {meleeBuildup,applications,limits,statusKeys,statusPlan,statusReport,ocean,oceanStudy} from './status.js';
import {scytheGroups} from './combat.js';
import {toppleParts} from './topple.js';
import {scythePanel,readScythe,replay as replayScythe,linkedValues,unpackScythe} from './scythe-hitboxes.js';
import {crimsonDamage,prominenceHits,observedChains,aragamiResponse,bulletRows,collectBullets,spitFrames,gaps,timingLabel} from './aragami-bullets.js';
import {dionaeaComparison,trialSelection,vajraBites,vajraLoadout,devourMoves,ieTypes,impulseCode,impulse,impulseEstimate,moveName,motionRows,usableMove,devourTest} from './motions.js';
import {poisonPanel,poisonGuide,poisonEligible} from './poison.js';
import {scytheHits,scytheIntro,hammerIntro,spearIntro,formulaView,groupedNote} from './attack-guide.js';
import {scenarios,selectScenario,comparePools,difficultyGroups} from './field-guide.js';
import {downData,causes} from './down.js';
import {predatorAmount} from './predator.js';
import {npcGuide,matchingEntries} from './npc-guide.js';
import {reason,missionReason,equipmentReason,visibleSkills,visibleRecipes,visibleGear,resetArchiveSelections} from './availability.js';
import {compoundSkills,singleNames,buildSkills,effectVisible,burstName,sourceSummary,unlinkedNote,unitTypes} from './skill-access.js';
import {unpackLoot,groupDrops,pickupIndex,rewardEntries} from './loot.js';
import {modulesFor,defaultGun,rateAt,statusAt,stackingLevel,curveName,distanceKey,gunHit,devourSlots,variantName,sizeOrder} from './projectiles.js';
import {weightedRows,rewardLabel,pctRange} from './material-rates.js';
import {reinforced,materialPools,itemRecipes,itemSources,pickupMaps,unlinkedRewards} from './inventory.js';
import {arcBonus,arcTargets,supportCards,arcClasses,arcWeights,drawCount,once,arcOutcomes} from './arc-rates.js';
import {guns,grade,boosts,chargeScenarios,estimate,replay,typeOnes,typeOneGrades,typeOneSummary} from './combat.js';
import {defenseGrades,elementReferences,referenceMultiplier} from './element-research.js';
import {unique,searchRows,sortRows,pageRows,csvText,range,defenseValues,filterArcs,missionKeys,speciesHitzones,displayHitzones,hitzoneHeaders,perilousHp,challengeRates,challengeValue,perilousDurationFactor,statusParameterRows} from './model.js';
const $=s=>document.querySelector(s),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=x=>Number.isFinite(Number(x))?Number(x).toLocaleString():'Unknown';
const cache={},tables={};let core,missionMap,pickupMap,tab='aragami',renderSerial=0;const states={};
const types=['Short Blade','Long Blade','Buster Blade','Boost Hammer','Charge Spear','Variant Scythe','Sniper','Assault','Blast','Shotgun','Buckler','Shield','Tower Shield'];
const sections=[['aragami','Aragami','Species, mission profiles and part records.'],['drops','Aragami drops','Find materials by Aragami, mission and acquisition method.'],['materials','Other materials','Salvage, consumables and mission reward sources.'],['crafting','Crafting & exchanges','Browse item recipes, conversions and ticket exchanges.'],['arcs','Abandoned God Arcs','Find skill and level odds for mission rewards and compare difficulties.'],['skills','Skills','Individual effects and the skills that contain them.'],['equipment','Equipment','Weapon and shield records, recipes and innate skills.'],['motions','Motion values','Weapon-side attack damage coefficients, organized by weapon.'],['calculator','Damage calculator','Compare blade or gun damage by part and inspect each damage channel.']];
const icons=['<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>','<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/>','<path d="m3 7 9-5 9 5v11l-9 5-9-5Zm0 0 9 5 9-5M12 12v11"/>','<path d="m4 20 10-10m-5-6 4-2 8 8-2 4-4-3-3 1-2-3Z"/>','<path d="m12 2 8 10-8 10-8-10Zm-8 10h16M12 2v20"/>','<path d="M4 3h7v18H4Zm9 0h7v18h-7M6 7h3m6 0h3M6 11h3m6 0h3"/>','<path d="m15 2 6 1-1 6-11 11-5-5ZM7 13l4 4M2 22l4-4"/>','<path d="m8 3 12 9-12 9ZM3 5v14"/>','<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M7 6h10M7 11h3m4 0h3M7 15h3m4 0h3M7 19h3m4 0h3"/>'];
let showUnused=false;
const archiveKey='ger-show-unused-v1';
const archiveTag=label=>label?`<span class="archive-tag">${esc(label)}</span>`:'';
const markedName=(text,label)=>label?text+' · '+label:text;
async function load(name){
 if(['skills','equipment','crafting'].includes(name)){
  const show=showUnused,key=name+(show?'Full':'Retail');
  if(!cache[key])cache[key]=name==='skills'
   ?Promise.all([rawData('skills'),rawData('npc-index'),rawData('upgrades'),rawData('equipment'),rawData('npc-tuning'),rawData('compound-sources')]).then(([d,npc,up,gear,tuning,compounds])=>{const result=buildSkills(visibleSkills(d,show),npc,up,visibleGear(gear,false));result.guide=npcGuide(result,tuning);result.compounds=compounds;return result;})
   :rawData(name).then(d=>name==='equipment'?visibleGear(d,show):visibleRecipes(d,show));
  return cache[key];
 }
 return rawData(name);
}
async function rawData(name){
 if(name==='scythe-replay')return cache[name]??=fetch('GER_Hart_Haken_P.csv').then(r=>r.ok?r.text():'').catch(()=>'');
 if(!cache[name]&&name==='loot')cache[name]=fetch('data/loot.json').then(r=>{if(!r.ok)throw Error('Could not load item sources.');return r.json();}).then(unpackLoot).then(async d=>({...d,defeats:defeats(await rawData('defeat'))}));
 if(!cache[name]&&['drops','materials'].includes(name))cache[name]=load('loot');
 if(!cache[name])cache[name]=fetch(`data/${name}.json`).then(r=>{if(!r.ok)throw Error(`Could not load ${name} data (${r.status})`);return r.json();}).then(data=>{if(name==='damage-validation')for(const skill of data.skills)skill.name=burstName(skill.name);return data;});return cache[name];}
function state(){return states[tab]??=( {...(['drops','materials'].includes(tab)?Object.fromEntries(missionFields.map(k=>[k,states[tab==='drops'?'materials':'drops']?.[k]])):{}),q:'',pages:{},sorts:{},species:'48',mission:'',spawn:'',slot:'0',active:false,mode:tab==='skills'?'individual':'default',method:'',item:'',rank:'',pool:'',min:'1',max:'10',type:types[0],includeEquipment:false,weapon:'10719',part:'',rare:false} );}
const itemName=id=>core.items[id]?burstName(core.items[id]):(Number(id)<0?`Currency encoding ${id}`:`Unresolved item #${id}`);
const mission=res=>missionMap.get(res);
const missionName=res=>mission(res)?.title??mission(res)?.archiveLabel??res;
function labelArchive(){
 const labels={15:'Vajratail (Blaze)',18:'Vajratail (Spark)',147:'Dyaus Pita (Santa · test)'};
 for(const family of core.species)if(labels[family.id])family.name=labels[family.id];
 for(const m of core.missions){
  if(!missionReason(m))continue;
  const demo=m.resource.match(/_(TGS|Trial)Mission(\d+)$/);
  m.archiveLabel=demo?`${demo[1]} mission ${Number(demo[2])} · ${pickupMap(m.resource)} (demo)`:m.resource==='Tr2'?'Tr2 · table folder':`Test · ${modelLabel(m.resource).replace(/^test /i,'')}`;
  m.archive=missionReason(m);
 }
}
const missionDifficulty=res=>mission(res)?.tier?`Difficulty ${mission(res).tier}`:'Difficulty unknown';
const speciesName=id=>core.species.find(s=>s.id===Number(id))?.name??'Unresolved Aragami';
const knownRes=res=>showUnused||!mission(res)?.archive;
const pill=(text,kind='')=>`<span class="pill ${kind}">${esc(text)}</span>`;
const unknown=(text='Unknown')=>`<span class="unknown">${esc(text)}</span>`;
const notice=(s,info=false)=>`<div class="notice${info?' info':''}">${s}</div>`;
const empty=(h,p)=>`<div class="empty"><h3>${esc(h)}</h3><p>${p}</p></div>`;
const metric=(title,value,meta)=>`<div class="metric"><div class="label">${esc(title)}</div><div class="value">${esc(value)}</div><div class="meta">${esc(meta)}</div></div>`;
function select(id,label,options,value,wide=false,disabled=false){return `<div class="control ${wide?'wide':''}"><label for="${id}">${esc(label)}</label><select id="${id}" data-field="${id}" ${disabled?'disabled':''}>${options.map(o=>`<option value="${esc(o[0])}" ${String(o[0])===String(value)?'selected':''}>${esc(o[1])}</option>`).join('')}</select></div>`;}
function check(id,label,value,disabled=false){return `<label class="check" ${disabled?'title="Unavailable for this selection"':''}><input type="checkbox" data-field="${id}" ${value?'checked':''} ${disabled?'disabled':''}>${esc(label)}</label>`;}
function toggle(id,label,value,disabled=false){return `<label class="switch ${value?'on':''}"><input type="checkbox" data-field="${id}" ${value?'checked':''} ${disabled?'disabled':''}>${esc(label)}</label>`;}
function search(placeholder='Search this table…'){return `<div class="control wide"><label for="search">Search within filters</label><input id="search" type="search" placeholder="${esc(placeholder)}" value="${esc(state().q)}" autocomplete="off"></div>`;}
function subtabs(options,field,value){return `<div class="subtabs" role="tablist">${options.map(([id,label])=>`<button class="subtab ${id===value?'active':''}" role="tab" aria-selected="${id===value}" data-set="${field}" data-value="${esc(id)}">${esc(label)}</button>`).join('')}</div>`;}
function controls(html){return `<div class="toolbar">${html}<button class="button" data-action="reset">Reset filters</button></div>`;}
function speciesSelect(all=false){return select('species','Aragami',[...(all?[['','All Aragami']]:[]),...core.species.filter(x=>showUnused||!reason('species',x.id)).map(s=>[s.id,s.name])],state().species);}
function missionSelect(resources,label='Mission / resource',any='All associated missions'){return select('mission',label,[['',any],...unique(resources).filter(knownRes).sort((a,b)=>missionName(a).localeCompare(missionName(b))).map(r=>[r,`${missionName(r)}${mission(r)?.title||mission(r)?.archive?'':' · title unlinked'}`])],state().mission,true);}
function c(text,html=null,value=null){return {text:String(text??''),html:html??esc(text),value:value??text};}
function itemCell(id,label=reason('item',id)){return c(markedName(itemName(id),label),`<button class="table-link" data-action="item" data-id="${id}">${esc(itemName(id))}</button><span class="secondary">Item #${id}</span>${archiveTag(label)}`);}
function resourceCell(res){return c(missionName(res),`${esc(missionName(res))}<span class="secondary">${esc(missionDifficulty(res))}${mission(res)?.title?'': ' · mission link pending'}</span>`);}
function row(cells,search,cls=''){return {cells,search,cls};}
function sectionTitle(title,meta=''){return `<div class="section-head"><h2>${esc(title)}</h2><span>${meta}</span></div>`;}
function table(key,headers,rows,{query=true,size=30}={}){
 const s=state();let filtered=query?searchRows(rows,burstName(s.q)):rows;const sort=s.sorts[key];if(sort)filtered=sortRows(filtered,sort.index,sort.dir);const pg=pageRows(filtered,s.pages[key]??0,size);s.pages[key]=pg.page;tables[key]={headers,rows:filtered};
 return `<div class="data-card">${filtered.length?`<div class="table-wrap"><table><thead><tr>${headers.map((h,i)=>`<th><button class="sort-button" data-sort="${key}" data-index="${i}">${esc(h)}${sort?.index===i?`<span class="sort-mark">${sort.dir===1?'↑':'↓'}</span>`:''}</button></th>`).join('')}</tr></thead><tbody>${pg.rows.map(r=>`<tr class="${r.cls??''}">${r.cells.map(cell=>`<td${typeof cell.value==='number'?' class="numeric"':''}>${cell.html??esc(cell.text??cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:empty('No matching records','Try changing the filters or search terms. Missing records do not establish that an item or part is unavailable in-game.')}<div class="pagination"><span>${filtered.length?`${n(pg.page*size+1)}–${n(Math.min((pg.page+1)*size,pg.total))} of ${n(pg.total)}`:'0 matching records'}</span><div><button class="button small" data-action="export" data-key="${key}" ${!filtered.length?'disabled':''}>Export filtered CSV</button><button class="button small" data-page="${key}" data-delta="-1" aria-label="Previous page" ${pg.page===0?'disabled':''}>Previous</button><span>${pg.page+1} / ${pg.pages}</span><button class="button small" data-page="${key}" data-delta="1" aria-label="Next page" ${pg.page===pg.pages-1?'disabled':''}>Next</button></div></div></div>`;
}
function evidenceButton(data,label='Source record'){const id='ev'+nextEvidence++;evidences[id]=data;return `<button class="table-link" data-action="evidence" data-id="${id}">${label}</button>`;}
let evidences={},nextEvidence=0;
function title(){const sec=sections.find(x=>x[0]===tab);return `<div class="eyebrow">RESURRECTION ARCHIVE</div><div class="page-title"><div><h1>${sec[1]}</h1><p>${tab==='skills'&&state().mode==='rewards'?'Explore how skills and support cards change drop rates, item counts and FC payouts.':sec[2]}</p></div>${showUnused?pill('Includes unused records','pending'):pill('Research edition')}</div>`;}
function modelLabel(name){return name.replace(/^\d+_/,'').replaceAll('_',' ');}
function downView(id,profiles,parts,checks,level){
 const rates=challengeRates(level),scaled=rates&&level>0;
 const {page,arrays,triggers}=downData(id,profiles,parts);
 const src=page?`<a href="https://w.atwiki.jp/geresurrection/pages/${page}.html" target="_blank" rel="noopener">GER guide · trigger reports ↗</a>` : 'PC game code';
 let html=sectionTitle('Downed',src);
 const rows=[];
 for(const [name,rule] of checks){
  if(!rule)continue;
  const reaction=triggers.find(t=>t.part===name)?.reaction??'Pose unverified';
  const times=unique(arrays.map(a=>a[rule.timer]).filter(Number.isFinite)).sort((a,b)=>a-b);
  const secs=xs=>xs.length?xs.map(t=>Number((t/60).toFixed(3))).join(' / '):'—';
  const ticks=scaled?unique(times.map(t=>challengeValue(t,level,'down'))):[];
  const cells=[c(name),c(rule.staggers),c(secs(times))];
  if(scaled)cells.push(c(secs(ticks)));
  cells.push(c(reaction));
  rows.push(row(cells,name+' '+reaction+' Downed'));
 }
 if(rows.length)html+=table('downs',['Trigger part','Staggers to topple','Base duration (s)',...(scaled?['Duration +'+level+' (s)']:[]),'Reported reaction'],rows);
 else html+='<p class="legend">No stagger-based topple check found for this form. Other reactions may still be possible.</p>';
 if(id===6&&profiles.some(p=>p.resource==='032_Step_NormalRank02'))html+='<p class="compact-note"><strong>Whirlwind · 1 player</strong> — The +0 and +10 recordings show the arms resetting after three staggers. Legs reset after two at all three levels. At +99 the arms reached two of three with 3,992 part HP left and only 575 total HP remaining. <a href="#aragami/kongou-99">View +99 thresholds</a></p>';
 if(id===124||id===50)html+='<p class="compact-note">The arm check uses the third part in the PC profile. Its label identifies the counter. The side of the falling animation can differ.</p>';
 if(rows.length){
  const fields=[...checks].filter(([,rule])=>rule).map(([name,rule])=>({name,...rule}));
  const file=profiles.map(p=>({mission:p.resource,profile:p.id,en_base_down_array:p.down,source:p.source,timers:fields.map(r=>({...r,baseUnits:p.down[r.timer],adjustedUnits:challengeValue(p.down[r.timer],level,'down')}))}));
  const meta=rates?'Perilous +'+level+' · ×'+Number(rates.down.toFixed(3)):'Enter a level from 0 to 99 to see adjusted times.';
  html+='<div class="down-times"><div><strong>'+meta+'</strong><p>Each stagger trigger selects a timer. Times use 60 units per second and exclude the fall and recovery. The game rounds the adjusted timer to whole units before conversion.</p></div>'+evidenceButton(file,'Timer records')+'</div>';
  html+='<details class="panel"><summary>Downed duration by Perilous level</summary><p>+0–9 ×1 · +10–29 ×0.857 · +30–49 ×0.571 · +50–79 ×0.428 · +80–98 ×0.285 · +99 ×0.142</p><p>The PC state constructors select the timer for each part. Both jelly triggers on Venus use the same timer. The third file value has no assigned stagger trigger in these checks.</p><p>Whirlwind Kongou reached 210 and 270 units for arms and legs at +0, then 180 and 231 at +10. At +99 the leg timer reached 38 units. The 30-unit arm value comes from the loaded profile. These recordings check Kongou only.</p></details>';
 }
 return html;
}
function activationView(profiles,parts,flags,slot,level){
 const raw=profiles.map(p=>activation(p,slot,0,level)),values=raw.filter(Boolean);
 const names=new Map(),factors=new Map(),events=[];
 for(const p of parts){
  const tag=flags[p.resource+'|'+p.owner+'|'+p.id];
  if(tag){
   if(!names.has(p.name))names.set(p.name,new Set());
   names.get(p.name).add(tag[0]);
   events.push({mission:p.resource,profile:p.owner,part:p.name,flag:tag[0],storage:tag[1]});
  }
  const factor=p.angryDamageFactor?.[0];
  if(factor!=null&&factor!==1)factors.set(p.name,Number(factor.toFixed(3)));
 }
 const field=k=>range(values.map(v=>v[k]));
 let html=sectionTitle('Activation conditions',profiles.length===1?'Mission profile':'Species overview');
 const summary=values.length?'<div class="metrics">'+
 metric('ACTIVATION POINTS',field('points'),(slot+1)+' human player'+(slot?'s':'')+' · no NPCs')+
 metric('ACTIVE TIME',field('seconds')+' s','Nominal duration')+
 metric('LOW HP',field('percent')+'% or less',Number.isInteger(level)&&level>=0&&level<=99?'≤ '+field('cutoff')+' HP at +'+level:'Enter a valid Perilous level')+
 metric('POINT GAIN','×'+field('boost'),'At or below the HP cutoff')+'</div>':'';
 html+=summary;
 if(values.length){
  if(slot<3){
   const targets=Array.from({length:3-slot},(_,i)=>'<span><strong>+'+(i+1)+' NPC'+(i?'s':'')+'</strong> '+range(values.map(v=>v.base*(slot+i+2)))+' points</span>');
   html+='<div class="party-targets"><span>With allies</span>'+targets.join('')+'</div>';
  }
  html+='<p class="compact-note">Combat events add activation points. Each party member increases the target by '+field('base')+' points. Perilous changes the HP cutoff. A qualifying break can trigger activation early. Another state can delay it.</p>';
 }
 if(values.length<profiles.length)html+=notice((values.length?'Some profiles have':'This Aragami has')+' no positive activation point target. A timer alone does not establish a trigger.',true);
 const groups=new Map();
 for(const [part,tags] of names){
  const label=tags.size>1?'Varies by profile':tags.has(1)?'Can trigger activation':'No direct trigger';
  if(!groups.has(label))groups.set(label,[]);
  groups.get(label).push(part);
 }
 if(events.length){
  html+='<div class="activation-list"><strong>Bond breaks</strong>'+[...groups].map(([label,list])=>'<div><span>'+label+'</span> '+esc(list.join(', '))+'</div>').join('')+'</div>';
  html+='<p class="compact-note">A direct trigger allows an unconsumed bond break to start activation. Even without it, the hit can fill the point target.</p>';
  const varying=groups.get('Varies by profile')??[];
  if(varying.length){
   const lines=profiles.map(p=>{
    const selected=events.filter(e=>e.mission===p.resource&&e.profile===p.id&&varying.includes(e.part));
    if(!selected.length)return null;
    const partsFor=flag=>esc(selected.filter(e=>e.flag===flag).map(e=>e.part).join(', ')||'—');
    return {title:missionName(p.resource),row:'<tr><td>'+esc(missionName(p.resource))+' · #'+p.id+'</td><td>'+partsFor(1)+'</td><td>'+partsFor(0)+'</td></tr>'};
   }).filter(Boolean).sort((a,b)=>a.title.localeCompare(b.title));
   html+='<details class="panel"><summary>Compare bond triggers by mission ('+lines.length+')</summary><div class="trigger-scroll"><table><thead><tr><th>Mission · spawn</th><th>Can trigger</th><th>No direct trigger</th></tr></thead><tbody>'+lines.map(x=>x.row).join('')+'</tbody></table></div></details>';
  }
  if(events.some(e=>e.storage!=='explicit'))html+='<p class="compact-note">Some flags have no byte of their own. The PC loader reads the next stored flag or zero padding. Activation records show the source of each value.</p>';
 }
 if(factors.size)html+='<p class="compact-note"><strong>While active</strong> · '+[...factors].map(([part,f])=>esc(part)+' ×'+f.toFixed(2)).join(' · ')+'. These factors apply to stagger and bond damage only. Body HP damage is unchanged by this adjustment.</p>';
 if(values.length||events.length)html+=evidenceButton({profiles:profiles.map((p,i)=>({resource:p.resource,id:p.id,activation:raw[i],parameters:p.status})),breaks:events},'Activation records');
 return html;
}
function aragamiView(d,flags,actions,statesBySpecies){
 const s=state(),all=d.profiles.filter(p=>p.family===Number(s.species)&&knownRes(p.resource));if(s.mission&&!all.some(p=>p.resource===s.mission))s.mission='';
 const inMission=all.filter(p=>!s.mission||p.resource===s.mission);let chosen=s.mission?(inMission.find(p=>String(p.id)===s.spawn)??inMission[0]):null;
 if(chosen)s.spawn=String(chosen.id);const slot=Number(s.slot),ids=new Set(inMission.map(p=>p.resource+'|'+p.id));
 const parts=d.parts.filter(p=>ids.has(p.resource+'|'+p.owner));const names=unique(parts.map(p=>p.name));
 let html=controls(speciesSelect()+missionSelect(all.map(p=>p.resource),'Mission profile','Species overview')+(s.mission&&inMission.length>1?select('spawn','Spawn record',inMission.map(p=>[p.id,`${p.internal} · #${p.id}`]),s.spawn):'')+select('slot','Human players',[0,1,2,3].map(i=>[i,(i+1)+' · '+[100,115,130,145][i]+'% HP']),s.slot)+search('Search part or defense record…'));
 html+=`<div class="metrics">${metric('ARAGAMI',speciesName(s.species),'Variant-specific species ID '+s.species)}${metric(chosen?'BASE MISSION HP':'HP ACROSS PROFILES',chosen?n(chosen.hp[slot]):range(all.flatMap(p=>p.hp[slot]??[])),chosen?'Before Perilous Challenge':'Range across extracted profiles')}${metric('PART GROUPS',chosen?parts.filter(p=>p.resource===chosen.resource&&p.owner===chosen.id).length:names.length,'Includes non-bond parts')}${metric('MISSION RESOURCES',unique(all.map(p=>p.resource)).length,'Titles linked through extracted mission IDs')}</div>`;
 html+=notice('HP and part thresholds use the stored values for the selected player count. Lower physical defense lets more damage through. '+(chosen&&!mission(chosen.resource)?.title?'This resource has no decoded mission-title link.':''));
 if(showUnused)html+=notice('TGS and Trial names come from resource filenames. The English label [NO TRANSLATION] belongs to a Santa Dyaus Pita model found only in three test resources. Its display name is inferred from MS_023C_santapita.',true);
 const pcText=s.perilous??'0',pcLevel=String(pcText).trim()===''?NaN:Number(pcText),pcValid=Number.isInteger(pcLevel)&&pcLevel>=0&&pcLevel<=99;
 const pc=challengeRates(pcLevel),factor=k=>pc?'×'+Number(pc[k].toFixed(3)):'—';
 const pcHp=chosen&&pcValid?perilousHp(chosen.hp[slot],pcLevel):null;
 html+=`<section class="panel" aria-label="Perilous Challenge HP"><h2>Perilous Challenge HP</h2><div class="toolbar"><div class="control"><label for="perilous">Perilous Challenge level</label><input id="perilous" data-field="perilous" type="number" min="0" max="99" step="1" value="${esc(pcText)}" aria-describedby="perilous-help" ${pcValid?'':'aria-invalid="true"'}></div><div><strong>${!pcValid?'Enter a whole-number level from 0 to 99.':!chosen?'Select a mission profile to calculate HP.':pcHp===null?'HP unavailable for this player count.':`HP at +${pcLevel}: ${n(pcHp)}`}</strong>${chosen&&pcValid&&pcHp!==null?`<span class="secondary">Base mission HP: ${n(chosen.hp[slot])} · multiplier ${factor('hp')}</span>`:''}</div></div><p id="perilous-help" class="compact-note">Multiplayer HP uses the mission’s exact values. The PC game rounds Perilous HP to the nearest integer. ${pc?`At +${pcLevel}, total HP ${factor('hp')}, part HP ${factor('part')}, bond-break HP ${factor('bond')}.`:''}</p></section>`;
 const relevant=chosen?parts.filter(p=>p.resource===chosen.resource&&p.owner===chosen.id):parts;
 const checks=toppleParts(s.species,relevant);
 const partRows=unique(relevant.map(p=>p.name)).map(name=>{
  const list=relevant.filter(p=>p.name===name),values=(field,kind)=>list.map(p=>kind?challengeValue(p[field][slot],pcLevel,kind):p[field][slot]);
  const rule=checks.get(name);
  const cells=[c(name,`<span class="item-name">${esc(name||'Unnamed part')}</span>`),c(range(values('a'))),c(rule?.staggers??'—'),c(range(values('b')))];
  if(pc&&pcLevel>0)cells.push(c(range(values('a','part'))),c(range(values('b','bond'))));
  cells.push(c('File record',evidenceButton({topple:rule??null,records:list})));
  return row(cells,name);
 });
 html+=sectionTitle('Part thresholds',chosen?esc(chosen.internal):'Species overview · profile ranges')+table('parts',['Part','Base part HP','Staggers to topple','Base bond HP',...(pc&&pcLevel>0?[`Part HP +${pcLevel}`,`Bond HP +${pcLevel}`]:[]),'Evidence'],partRows,{size:40});
 html+='<p class="compact-note"><strong>Part HP resets after a stagger.</strong> Perilous changes the HP per stagger. The number of staggers needed on that part stays fixed. Bond HP tracks breaks separately. A dash means no stagger-based topple check was found for the part.</p>';
 const grouped=speciesHitzones(d,all);
 const shown=hitzoneView(grouped,relevant,statesBySpecies[s.species],s.species,s.hitzoneState,s.active);
 s.hitzoneState=shown.key;
 const makeDefenseRow=entry=>{
  const {record:r,label,values:v,broken,before,alternate}=entry,b=r.partBinding??{};
  const link=!b.partName?defenseAction(r,actions,grouped):null;
  const title=link?.label?link.label+(r.variantIndex?' · file variant '+(r.variantIndex+1):''):label;
  const meta=[r.resources.length+' mission resource'+(r.resources.length===1?'':'s'),r.variantCount>1?'file variants retained':'',link?.evidence??(!b.partName?'part name unmatched':''),r.jelly?'Inferred jelly location':''].filter(Boolean).join(' · ');
  const caption=link?'<span class="secondary">'+esc(link.description)+'</span>':'';
  const tag=alternate?'<span class="hz-state-tag">'+esc(shown.title)+(entry.changed?'':' · same values')+'</span>':'';
  const proof=alternate?{part:title,state:shown.title,activated:!!s.active,broken,normalState:before,selectedState:v,actions:shown.actions,baseRecord:r,selectedRecord:alternate}:link?{...r,actionEvidence:link}:r;
  const cells=v.map((x,i)=>{
   const to=statCell('part',x,i);
   if(!before||x===before[i])return to;
   const from=statCell('part',before[i],i);
   return c(from.text+' → '+to.text,`<span class="hz-change"><span class="hz-before">${from.html}</span><span class="hz-arrow">→</span><strong>${to.html}</strong></span>`,x);
  });
  return row([c(title+(link?' · '+link.description:''),`<span class="item-name">${esc(title)}</span>${tag}${caption}<span class="secondary">${esc(meta)}</span>`),...cells,c('Record',evidenceButton(proof))],`${title} ${link?.description??''} ${label} ${r.recordKey} ${alternate?.recordKey??''} ${r.resources.map(missionName).join(' ')}`,[broken?'broken':'',entry.changed?'hz-changed':''].filter(Boolean).join(' '));
 };
 const special=shown.options.length>1;
 const switches=special?'<div class="hz-options" role="group" aria-label="Hitzone state">'+shown.options.map(([key,title])=>`<button type="button" data-set="hitzoneState" data-value="${key}" aria-pressed="${shown.key===key}">${esc(title)}</button>`).join('')+'</div>':'';
 html+='<section class="hz-section" aria-label="Hitzones">'+sectionTitle('Hitzones',esc(speciesName(s.species))+' · '+(s.active?'Activated':'Not activated'))+`<div class="hz-controls">${switches}${toggle('active','Activated',s.active)}</div>`;
 if(shown.key!=='normal'){
  html+=`<div class="hz-info"><strong>${esc(shown.title)} · ${shown.changed} changed row${shown.changed===1?'':'s'}</strong><span>${esc(shown.note)} Arrows show Normal → ${esc(shown.title)} with the same activation and break settings.</span></div>`;
  if(s.species==37&&(!chosen||chosen.resource==='361_Step_NormalRank13'))html+='<p class="compact-note">Dead Charger uses an inferred link from matching region IDs and names.</p>';
 }
 if(Number(s.species)===49)html+='<p class="compact-note">Jelly locations are inferred from joint names and part order. The file confirms which values change for each jelly during a dash or topple.</p>';
 html+='<p class="legend">Lower physical defense means more damage. Only breakable parts have broken rows. Starred damage types and part correspondences are provisional.</p>'+gradeKey('part');
 if(grouped.variants.length)html+=notice(`Extracted files contain ${grouped.variants.length} alternate hitzone record${grouped.variants.length===1?'':'s'} for this species. The main table shows the most widely repeated exact records; alternatives and their mission sources are retained below. Values are never averaged.`,true);
 html+=table('defenses',['Part',...hitzoneHeaders,'Evidence'],shown.primary.map(makeDefenseRow),{size:40});
 if(shown.additional.length)html+=`<details class="panel"><summary>Additional defense records (${shown.additional.length})</summary><p>These rows cover general regions, alternate file versions and records without a confirmed action. A missing link does not establish that a value is unused.</p>${table('extraDefenses',['Part / special record',...hitzoneHeaders,'Evidence'],shown.additional.map(makeDefenseRow),{size:40})}</details>`;
 html+='</section>';
 html+=activationView(chosen?[chosen]:all,relevant,flags,slot,pcLevel);
 html+=downView(Number(s.species),chosen?[chosen]:all,relevant,checks,pcLevel);
 const statusProfiles=chosen?[chosen]:all,statusRecords=statusParameterRows(statusProfiles),durationFactor=pcValid?perilousDurationFactor(pcLevel):null;
 const durationRange=values=>{const xs=values.filter(Number.isFinite);if(!xs.length)return 'Unknown';const fmt=x=>x.toLocaleString(undefined,{maximumFractionDigits:3});return Math.min(...xs)===Math.max(...xs)?fmt(xs[0]):fmt(Math.min(...xs))+' – '+fmt(Math.max(...xs));};
 html+=sectionTitle('Status buildup and duration',chosen?'Selected mission profile':'Species overview · profile ranges')+`<p class="legend">Venom, Hold and Bind trigger when buildup <strong>exceeds</strong> the current threshold. Each activation clears that buildup. Further hits of the same status contribute nothing until it expires. The game stops accepting applications once the threshold reaches the status limit or after 15 activations. The <a href="https://w.atwiki.jp/geresurrection/pages/17.html" target="_blank" rel="noopener">GER status guide</a> also describes Defense Down. Seconds assume 60 units/s. The Balfa Mata and Kongou recordings support this estimate for Venom, Hold and Bind. The PC level adjustment changes duration and leaves the initial and repeat fields unchanged.</p>`;
 html+=table('statusOverview',['Status','Trigger','Initial threshold','Repeat increment','Max applications','Base duration · units','Base seconds · estimate',pcValid?`Duration +${pcLevel} · units`:'Challenge duration',pcValid?`Seconds +${pcLevel} · estimate`:'Challenge seconds','Evidence'],statusRecords.map(r=>{
  const durations=r.records.map(x=>x.duration).filter(Number.isFinite),scaled=pcValid?(r.key==='attack_better'?durations:durations.map(v=>challengeValue(v,pcLevel,'duration'))):[];
  const max=statusReport(r.key,r.records);
  const trigger=max==='Immune'&&r.key!=='poison'?'Immune to normal '+r.label+' buildup. Timer values are inactive.':r.key==='poison'&&statusProfiles.some(p=>!poisonEligible(p))?(statusProfiles.some(poisonEligible)?'Varies by mission. See exceptions below.':'Immune to normal poison buildup. Timer values are inactive.'):causes[r.key];
  return row([c(r.label),c(trigger,`<div class="status-cause">${esc(trigger)}</div>`),c(range(r.records.map(x=>x.threshold))),c(range(r.records.map(x=>x.increment))),c(max),c(range(durations)),c(durationRange(durations.map(v=>v/60))),c(range(scaled)),c(durationRange(scaled.map(v=>v/60))),c('Sources',evidenceButton({status:r.key,exclusiveLimit:limits[r.key],sourceRecords:r.records.map(v=>({...v,minimumBuildup:applications(r.key,v)})),perilousLevel:pcValid?pcLevel:null,durationFactor:r.key==='attack_better'?1:durationFactor,source:'PC condition time adjustment, rounded to integer units'}))],r.label+' '+causes[r.key]);
 }),{size:10});
 if(pcValid)html+=`<p class="compact-note">Ailment duration at +${pcLevel} uses ${factor('duration')} before rounding. The internal attack-up timer stays unchanged. Other gameplay modifiers may apply.</p>`;
 html+='<p class="compact-note">Threshold limits are 650 for Venom, 1,300 for Hold and 950 for Bind. Max applications assumes the target survives and can receive each effect. A dash means the repeat rule has not been established. Source records include minimum buildup for each application.</p>';
 if(s.species==='6')html+=chosen?.resource===ocean&&pcLevel===99?oceanStudy:'<p><a href="#aragami/kongou-status">View the Ocean Wall +99 Hold and Bind test</a></p>';
 if(pcValid)html+=poisonPanel(statusProfiles,pcLevel,slot);
 if(chosen)html+=`<details class="panel"><summary>Status and activation parameters</summary><p>These fields come from the mission file. Activation points depend on events and can build faster at low HP. They do not translate into a fixed amount of damage.</p>${table('status',['Parameter','Raw value'],Object.entries(chosen.status).map(([key,val])=>row([c(key),c(JSON.stringify(val))],key)),{size:35})}</details>`;
 return html;
}
function linkDifficulties(definitions){
 const values=new Map(definitions.missions.flatMap(m=>m.keys.map(key=>[key,m.difficulty])));
 for(const m of core.missions){
  const linked=unique(missionKeys(m).map(k=>values.get(k)).filter(Number.isFinite));
  if(linked.length===1)m.tier=linked[0];
 }
}
function bonusPicker(id,label,value,a,b){
 const two=[['1+1','1 + 1',2],['1+2','1 + 2 or 3',3],['2+2','Both 2 or 3',4]].map(([idPair,name,amount])=>[idPair,'Two cards · '+name+' · '+(id==='rateUp'?'×1.0'+amount:'+'+amount+' rewards')]);
 return select(id,label,[['0','Off'],['1','Tier 1 · '+a],['2','Tier 2 · '+b],['3','Tier 3 · '+b],...two],value??'0');
}
const ignoreBondTrial='Confirmed in game · You can earn F-Tickets with zero bonds broken when Ignore Bond is active. The game files show the same check for A-Tickets. That result still needs an in-game check.';
function ignoreBondGuide(){
 return `<article class="damage-guide">
 <section class="panel"><h2>How Ignore Bond works</h2>
 <p>With Ignore Bond active, you can qualify for mission tickets even if you break <strong>zero bonds</strong>. The effect satisfies the break requirement. The game still rolls each slot at its usual rate.</p>
 <h3>Mission reward examples</h3>
 <div class="table-wrap"><table><thead><tr><th>Mission</th><th>Reward</th><th>Normally required</th><th>With Ignore Bond</th><th>Base slot chance</th></tr></thead>
 <tbody><tr><td>Awakening God of War</td><td>Bronze F-Ticket</td><td>1 break</td><td>0 breaks</td><td>100%</td></tr>
 <tr><td>A Devil’s Heart</td><td>Platinum F-Ticket</td><td>3 breaks</td><td>0 breaks</td><td>50%</td></tr>
 <tr><td>Dragon-Tiger Fang</td><td>Platinum F-Ticket</td><td>5 breaks</td><td>0 breaks</td><td>100%</td></tr></tbody></table></div>
 <p>For example, in <strong>A Devil’s Heart</strong>, clearing with zero breaks usually leaves this Platinum F-Ticket slot unavailable. Ignore Bond gives you the same 50% base chance as breaking three bonds.</p>
 <details><summary>How the game checks the requirement</summary><p>The game subtracts 12 from the required break count before comparing it with your actual breaks. All three requirements pass at zero. The mission reward tables always show the original requirement.</p></details>
 </section>
 <div class="grid-two"><section class="panel"><h3>What about part rewards?</h3><p>Ignore Bond itself breaks no parts. You still need to break a part for its ordinary reward. Bond Break Reward Up separately grants extra draws from part reward pools.</p></section>
 <section class="panel"><h3>What’s confirmed?</h3><p>${ignoreBondTrial}</p></section></div>
 </article>`;
}
function rewardLink(topic){
 return '<a href="#skills/rewards'+(topic?'/'+topic:'')+'">Drop &amp; Reward Skills</a>';
}
function bonusPanel(s,rewards){
 let html='';
 if(rewards){
  html=toggle('lucky','Lucky',s.lucky)+toggle('rareTeam','Rare Items for All',s.rareTeam)+toggle('noNpc','No NPC allies',s.noNpc)+bonusPicker('rateUp','Reward Rate Up',s.rateUp,'×1.01','×1.02');
 }else{
  if(!s.method||s.method.startsWith('Devour')){
   html+=toggle('greedy','Greedy',s.greedy)+toggle('gourmet','Gourmet',s.gourmet)+toggle('rareDrops','God of Rare Drops',s.rareDrops);
  }
  if(!s.method||s.method==='Bond-break pool'){
   html+=bonusPicker('bondUp','Bond Break Reward Up',s.bondUp,'+1 reward','+2 rewards');
  }
  if(!s.method||s.method==='Defeat'){
   html+=select('defeats','Defeats per family',[[1,'1 defeat'],[2,'2 defeats'],[3,'3 defeats'],[4,'4+ defeats']],s.defeats??1);
  }
 }
 const topic=rewards?'mission':s.method==='Bond-break pool'?'bonds':s.method?.startsWith('Devour')?'devour':s.method==='Defeat'?'rules':'';
 return '<section class="modifiers" aria-label="Reward settings"><div class="modifier-options">'+html+'</div><p>'+rewardLink(topic)+'</p></section>';
}
function rateCell(rows){
 const r=rows[0],values=rows.map(r=>r.chance),label=pctRange(values);
 const notes=[];
 if(r.kind==='defeat')notes.push(pctRange(rows.map(v=>v.atLeastOne))+' for 1+ in '+r.count+(r.count===4?'+':'')+' defeat'+(r.count===1?'':'s'));
 if(r.kind==='devour'&&r.draws)notes.push(pctRange(rows.map(v=>v.atLeastOne))+' for 1+ in '+r.draws+' draw'+(r.draws===1?'':'s'));
 if(r.kind==='break'&&r.extra)notes.push('Ordinary break only');
 if(r.baseChance!=null&&rows.some(x=>Math.abs(x.baseChance-x.chance)>1e-9))notes.push('Base '+pctRange(rows.map(x=>x.baseChance)));
 return c([label,...notes].join(' · '),'<strong>'+label+'</strong>'+notes.map(v=>'<span class="secondary">'+v+'</span>').join(''),Math.min(...values));
}
const resultCache={};
function rememberRows(name,key,rows){
 resultCache[name]={key,rows,evidences,nextEvidence};
 return rows;
}
function recallRows(name,key){
 const saved=resultCache[name];
 if(saved?.key!==key)return null;
 evidences=saved.evidences;nextEvidence=saved.nextEvidence;
 return saved.rows;
}
const difficultyName=t=>t==='unknown'||t==null?'Unknown':'Difficulty '+t;
function missionChoices(resources,selected=''){
 const sorted=unique(resources).sort((a,b)=>missionName(a).localeCompare(missionName(b)));
 return `<div class="mission-choices">${sorted.map(res=>{
  const m=mission(res),place=m.mapLabel||pickupMap(res);
  return `<button type="button" class="mission-choice" data-action="drop-mission" data-resource="${esc(res)}" aria-pressed="${res===selected}">${esc(missionName(res))}<span class="secondary">${esc(place===res?'Map unavailable':place)}</span></button>`;
 }).join('')}</div>`;
}
function dropPicker(s,groups){
 const tier=s.dropDifficulty,group=groups.get(tier);
 const options=[['','All'],...[...groups.keys()].map(k=>[k,k==='unknown'?'Unknown':k])];
 const buttons=options.map(([k,label])=>`<button type="button" class="tier-choice" data-action="drop-tier" data-id="${k}" aria-label="${k?difficultyName(k):'All difficulties'}" aria-pressed="${k===tier}">${label}</button>`).join('');
 const pick=group?`<div class="mission-picker"><div class="mission-summary"><strong>${difficultyName(tier)} · ${group.length} ${group.length===1?'mission':'missions'}</strong>
 ${s.mission?`<button class="button small" data-action="drop-tier" data-id="${tier}">All missions at this difficulty</button>`:''}</div>
 ${s.mission?`<details><summary>${esc(missionName(s.mission))} · Change mission</summary>${missionChoices(group,s.mission)}</details>`:missionChoices(group)}</div>`:'';
 return `<section class="tier-picker"><div class="tier-strip" role="group" aria-label="Browse missions by difficulty"><strong>Difficulty</strong>${buttons}</div>${pick}</section>`;
}
function showDropMissions(button){
 const resources=JSON.parse(button.dataset.resources);
 modal(button.dataset.label+' · '+itemName(button.dataset.id),`<p class="compact-note">${esc(button.dataset.method)} · ${esc(button.dataset.rate)}. Select a mission to view its related drops.</p>${missionChoices(resources)}`);
 $('#detail').scrollTop=0;
}
function rewardTable(key,entries,rates,cacheKey){
 const s=state();
 cacheKey+=JSON.stringify(missionFields.map(k=>s[k]));
 const previous=recallRows(key,cacheKey);
 const rows=previous??entries().map(({source:r,mission:m,chance})=>{
  const title=missionName(m.resource),difficulty=missionDifficulty(m.resource);
  const label=title+' · '+difficulty,condition=rewardLabel(r,rates.conditions);
  const record='Record '+r.mission,odds=missionOdds(r.raw,s);
  const evidence={...r,odds};
  return row([itemCell(r.item),c(label,esc(title)+'<span class="secondary">'+esc(difficulty)+'</span>',m.tier??999),c(condition),rateCell([{chance:odds.chance,baseChance:chance}]),c(record,evidenceButton(evidence,record))],
    [itemName(r.item),label,record,condition].join(' '));
 });
 if(!previous)rememberRows(key,cacheKey,rows);
 return table(key,['Item','Mission / Difficulty','Reward condition','Slot chance','Evidence'],rows);
}
function whirlwindBondTrial(){
 return `<details class="rate-notes" ${location.hash==='#skills/rewards/bonds/whirlwind'?'open':''}><summary>Bond Break Reward Up · Whirlwind test</summary>
 <p><strong>◆◆ · One torso break · Three items</strong></p>
 <p>The Bond Break Rewards screen showed Simian Armament ×2 and Simian Trunk ×1. One ordinary torso reward plus two bonus draws accounts for all three items.</p>
 <p>Kongou’s torso normally awards one of these two materials with equal probability. The results screen combines identical items, so we cannot assign the ordinary draw to either material. Both materials come from the torso. The <a href="#skills/rewards/bonds/live-prey">Live Prey test</a> confirms bonus rewards from intact parts.</p></details>`;
}
function bandersnatchBondTrial(){
 return `<details class="rate-notes" ${location.hash==='#skills/rewards/bonds/bandersnatch'?'open':''}><summary>Bond Break Reward Up · Bandersnatch test</summary>
 <p><strong>◆◆◆ + ◆◆ · One clear · Zero breaks · Zero bond rewards</strong></p>
 <p>Both cards were selected together. Balfa Mata has three breakable parts, but Bandersnatch has no recorded items in their bond reward pools. The zero payout matches that result.</p>
 <p>This clear confirms the cards can be selected together. The <a href="#skills/rewards/bonds/live-prey">Live Prey test</a> confirms four rewards with this pair and a populated pool. On <a href="#drops/whirlwind-pair">Whirlwind with the same pair</a>, the model predicts four bonus items with zero breaks.</p></details>`;
}
function livePreyBondTrial(){
 return `<details class="rate-notes" ${location.hash==='#skills/rewards/bonds/live-prey'?'open':''}><summary>Bond Break Reward Up · Live Prey test</summary>
 <p><strong>◆◆◆ + ◆◆ · Two clears · Zero breaks · Four bonus items per clear</strong></p>
 <p>Both clears awarded materials from all three intact parts of Dyaus Pita. The first clear repeated the front leg. The +99 clear repeated the tail.</p>
 <div class="table-wrap"><table><thead><tr><th>Part</th><th>First clear</th><th>Second clear · +99</th></tr></thead>
 <tbody><tr><td>Head</td><td>Emperor Incisor ×1</td><td>Emperor Incisor ×1</td></tr>
 <tr><td>Front Leg</td><td>Imperial Claw ×2</td><td>Emperor Pelt ×1</td></tr>
 <tr><td>Tail</td><td>Volt Generator ×1</td><td>Imperial Wing ×2</td></tr>
 <tr><th>Total</th><td>4</td><td>4</td></tr></tbody></table></div>
 <p>The pair gave the predicted four bonus items both times. These clears establish that a part can supply multiple items. The linked bonus pool uses probabilities from the game files.</p>
 <p>The second screen also showed O-Ampule II ×1 and OG: Restore Post ×1 above Bond Break Rewards. Both match the <a href="#skills/rewards/consumables/live-prey">Lv10 mission reward slots</a> and are excluded from the totals.</p></details>`;
}
function bondPanel(d,rates,s){
 const draws=extraBonds(s);
 if(!draws||s.method&&s.method!=='Bond-break pool')return '';
 if(!s.mission)return notice('Choose a difficulty and mission to calculate extra bond rewards for the Aragami that appeared.');
 const key=id=>'entered_'+s.mission+'_'+id;
 const {classes,items}=bondBonus(weightedRows(d.drops,rates.counts).filter(r=>r.resource===s.mission),draws,id=>s[key(id)]!==false);
 if(!classes.length)return notice('This mission has no recorded items for extra bond rewards.');
 const labels=new Map(classes.map(g=>[g.owner,speciesName(g.family)+' · #'+g.owner]));
 const controls=classes.map(g=>toggle(key(g.owner),labels.get(g.owner)+' ('+g.parts.size+' part'+(g.parts.size===1?'':'s')+')',g.enabled)).join('');
 const rows=items.sort((a,b)=>b.chance-a.chance).map(r=>{
  const sources=r.sources.map(t=>labels.get(t.owner)+' · '+t.part+' ('+pctRange([t.contribution])+')');
  return row([itemCell(r.item),c(sources.join(', ')),c(pctRange([r.chance]),null,r.chance),c(pctRange([r.atLeastOne]),null,r.atLeastOne)],itemName(r.item)+' '+missionName(s.mission)+' '+sources.join(' '));
 });
 return '<section class="panel">'+sectionTitle('Extra bond rewards',draws+' bonus draw'+(draws===1?'':'s'))+
 '<p>Select the classes that appeared in this mission.</p>'+
 '<div class="modifier-options">'+controls+'</div>'+
 (items.length?table('extraBonds',['Material','Sources and share per draw','Per bonus draw','At least one in '+draws],rows,{size:10}):notice('Select at least one class to see its bonus pool.'))+
 '<p class="compact-note">Ordinary break and devour rates appear below.</p></section>';
}
function dropsView(d,definitions,rates){
 const s=state();
 let html=subtabs([['default','Bond breaks, devours & defeats'],['rewards','Mission rewards']],'mode',s.mode);
 const a=d,materials=d;
 linkDifficulties(definitions);
 const {aragami}=materialPools(materials,d,knownRes);
 const resources=a.profiles.filter(p=>(!s.species||p.family===Number(s.species))&&knownRes(p.resource)).map(p=>p.resource);
 if(!s.species){
  const linked=new Set(core.missions.flatMap(missionKeys));
  const keys=new Set(d.rewards.filter(r=>aragami.has(r.item)).map(r=>r.mission));
  for(const m of unlinkedRewards(definitions,linked,keys,core.missionTitles)){
   missionMap.set(m.resource,m);
   resources.push(m.resource);
  }
 }
 const groupsByTier=difficultyGroups(resources,mission);
 if(s.mission&&!resources.includes(s.mission))s.mission='';
 if(s.mission&&!s.dropDifficulty)s.dropDifficulty=String(mission(s.mission)?.tier??'unknown');
 if(!groupsByTier.has(s.dropDifficulty))s.dropDifficulty='';
 if(s.mission&&!groupsByTier.get(s.dropDifficulty)?.includes(s.mission))s.mission='';
 const selectedResources=s.mission?[s.mission]:(groupsByTier.get(s.dropDifficulty)??resources);
 const availableKeys=unique(selectedResources.flatMap(r=>missionKeys(mission(r))));if(s.rewardDefinition&&!availableKeys.includes(Number(s.rewardDefinition)))s.rewardDefinition='';
 const rewards=s.mode==='rewards';
 if(s.method==='Mission reward')s.method='';
 html+=controls(speciesSelect(true)+(rewards?'':select('method','Acquisition method',[['','All methods'],['Defeat','Defeat'],['Devour pool · candidate','Corpse devour'],['Bond-break pool','Bond break']],s.method))+search(rewards?'Search material, mission or condition…':'Search material, part or mission…'));
 html+=bonusPanel(s,rewards)+dropPicker(s,groupsByTier);
 if(rewards&&s.mission&&availableKeys.length>1)html+='<div class="toolbar">'+select('rewardDefinition','Reward definition',[['','All associated definition records'],...availableKeys.map(k=>[k,`${core.missionTitles[k]} · record ${k}`])],s.rewardDefinition??'',true)+'</div>';
 html+=notice(rewards?'Each row shows one eligible slot for a specific mission. The Aragami filter selects missions featuring that species. Rewards belong to the mission as a whole.':'Choose a difficulty above to see its missions. Select a difficulty in the table for missions with that drop rate. Rates are per draw or eligible bond break. Devour and defeat rows also show the chance of at least one copy.');
 if(!rewards)html+=bondPanel(d,rates,s);
 const cacheKey=JSON.stringify([s.species,s.mission,s.dropDifficulty,s.method,s.rewardDefinition,showUnused,rewards,s.greedy,s.gourmet,s.rareDrops,s.bondUp,s.defeats]);
 if(rewards){
  const entries=()=>rewardEntries(d.rewards,unique(selectedResources).map(mission),missionKeys,r=>aragami.has(r.item),s.rewardDefinition);
  return html+rewardTable('aragamiRewards',entries,rates,cacheKey);
 }
 const renderRows=out=>html+sectionTitle('Material sources',s.mission?'All related Aragami in the selected mission':'One row per difficulty and rate')+table('drops',['Material','Aragami / source','Mission / Difficulty','Method','Part / condition','Per draw','Weight / total','Evidence'],out);
 const existing=recallRows('drops',cacheKey);
 if(existing)return renderRows(existing);
 const entries=adjustDrops([...weightedRows(d.drops,rates.counts),...d.defeats],s).filter(r=>(s.mission||!s.species||r.family===Number(s.species))&&(!s.mission||r.resource===s.mission)&&(!s.method||r.method===s.method)&&knownRes(r.resource)).map(r=>({...r,method:r.kind==='devour'?'Corpse devour':r.kind==='defeat'?'Defeat':'Bond break',resources:[r.resource]}));
 const groups=groupDrops(entries.filter(r=>!s.dropDifficulty||String(mission(r.resources[0])?.tier??'unknown')===s.dropDifficulty),res=>mission(res)?.tier);
 groups.sort((a,b)=>(mission(a[0].resources[0])?.tier??999)-(mission(b[0].resources[0])?.tier??999));
 const out=groups.map(group=>{
  const r=group[0],res=unique(group.flatMap(x=>x.resources)),tiers=unique(res.map(x=>mission(x)?.tier).filter(Number.isFinite)).sort((a,b)=>a-b),unresolved=res.some(x=>!mission(x)?.tier);
  const coverage=s.mission?missionName(s.mission)+' · '+missionDifficulty(s.mission):(tiers.length?'Difficulty '+tiers.join(', '):'Difficulty unknown');
  const scope=r.family===null?'Mission-level':speciesName(r.family);const searchText=`${itemName(r.item)} ${scope} ${coverage} ${res.map(missionName).join(' ')} ${r.method} ${r.part}`;
  const listing=s.mission?esc(coverage):`<button class="table-link" data-action="drop-list" data-label="${esc(coverage)}" data-resources="${esc(JSON.stringify(res))}" data-method="${esc(r.method)}" data-rate="${esc(pctRange([r.chance])+' per draw')}" data-id="${r.item}" aria-haspopup="dialog">${esc(coverage)}</button><span class="secondary">${res.length===1?esc(missionName(res)):res.length+' missions'}</span>`;
  return row([itemCell(r.item),c(scope),c(coverage,listing,tiers[0]??999),c(r.method),c(r.part),rateCell(group),c(r.kind?unique(group.map(x=>x.raw+' / '+x.total)).join(', '):'—'),c('Sources',evidenceButton(group,group.length+' record'+(group.length===1?'':'s')))],searchText);
 });
 return renderRows(rememberRows('drops',cacheKey,out));
}
let mapIndex,fieldMaps,materialsSource,fields;
function mapFor(layout){return fieldMaps[layout.resource.split('_')[1]];}
function nearest(point,map){
 if(!map?.zones.length)return '';
 const [x,,z]=point.position;
 const dist=([,a,b])=>Math.hypot(x-a,z-b);
 return map.zones.reduce((a,b)=>dist(a)<dist(b)?a:b)[0];
}
function mapDiagram(layout,map,pts,target,hit,interactive=false){
 const [x0,z0,x1,z1]=map.bounds;
 const scale=Math.max(x1-x0,z1-z0,2000)/500;
 const X=x=>300+(x-(x0+x1)/2)/scale,Y=z=>300+(z-(z0+z1)/2)/scale;
 const areaLabels=map.zones.map(([name,x,z])=>{
  let dx=0,dy=0;
  for(const p of pts)if(Math.hypot(X(x)+dx-X(p.position[0]),Y(z)+dy-Y(p.position[2]))<25)dy+=Y(z)>Y(p.position[2])?27:-27;
  return `<text class="zone" x="${X(x)+dx}" y="${Y(z)+dy}">${esc(name)}</text>`;
 }).join('');
 const ordered=pts.filter(p=>p!==target).concat(target);
 const pins=ordered.map(p=>{
  const [x,,z]=p.position,r=hit(p);
  const attrs=interactive?`role="button" tabindex="0" aria-label="Map point ${esc(p.number)}" aria-pressed="${p===target}" data-volume="${esc(p.volume)}"`:'';
  return `<g ${attrs} transform="translate(${X(x)} ${Y(z)})"  class="pin ${p===target?'picked':r?'match':''}"><title>Point ${esc(p.number)} · ${r?pctRange([r.chance]):'View pickup pool'}</title><circle r="${pts.length>20?10:interactive?17:p===target?15:r?13:10}" /><text>${esc(p.number)}</text></g>`;
 }).join('');

 const drawPath=`<path transform="translate(${X(0)} ${Y(0)}) scale(${1/scale})" d="${map.path}" fill-rule="evenodd" vector-effect="non-scaling-stroke"/>`;
 return `<svg viewBox="0 0 600 600" role="${interactive?'group':'img'}" aria-label="${esc(layout.map)} pickup points, point ${esc(target.number)} selected" class="field-map ${pts.length>20?'dense':''}">${drawPath}${areaLabels}${pins}</svg>`;
}
function pickupModal(resource,volume,item){
 const layout=mapIndex.layouts.get(resource),map=mapFor(layout),pts=[...layout.points.values()];
 if(!map)return;
 const group=mapIndex.byItem.get(item)?.find(g=>g.layout===layout&&g.point.volume===volume);
 const context=group?.general?`General pickups · ${group.resources.length} ${group.resources.length===1?'mission':'missions'}`:missionName(resource);
 const target=layout.points.get(volume),hit=p=>p.rows.find(r=>r.item===item);
 const area=nearest(target,map);
 const matches=pts.filter(hit).map(p=>`<button type="button" class="map-choice ${p===target?'active':''}" aria-pressed="${p===target}" data-action="locate" data-id="${item}" data-resource="${esc(resource)}" data-volume="${esc(p.volume)}">Point ${esc(p.number)} · ${pctRange([hit(p).chance])}</button>`).join('');
 const pool=target.rows.map(r=>`<div class="pool-line ${r.item===item?'picked':''}"><span>${esc(itemName(r.item))}</span><b>${pctRange([r.chance])}</b></div>`).join('');
 modal(layout.map+' · '+itemName(item),`<div class="map-grid"><div>${mapDiagram(layout,map,pts,target,hit)}
 <p class="map-key"><i></i> Selected <i></i> Same item <i></i> Other pickups</p></div>
 <div><strong>${esc(missionDifficulty(resource))} · ${esc(context)}</strong><p class="compact-note">Game minimap outline and area labels. Letters show nearby landmarks.</p>
 <div class="map-points">${matches}</div>
 <h3>Point ${esc(target.number)}${area?' · nearest marker '+esc(area):''}</h3>
 <p class="compact-note">X ${n(Math.round(target.position[0]))} · Z ${n(Math.round(target.position[2]))} · elevation ${n(Math.round(target.position[1]))}</p>
 ${pool}<p class="compact-note">Rates apply to one pickup at this point before bonuses. Choose another point above to inspect its pool.</p><button class="button" data-action="open-field" data-resource="${esc(resource)}" data-volume="${esc(volume)}" data-id="${item}">Open in Pickup maps</button></div></div>`);
 $('#detail').scrollTop=0;
}
const scenarioName=x=>x.general?difficultyName(x.tier):difficultyName(x.tier)+' · '+x.label;
function fieldView(){
 const s=state(),{map:name,list,active}=selectScenario(fields,s.mapPick,s.fieldScenario,s.fieldTier);
 if(!active)return empty('No maps available','No maps have recorded pickup locations.');
 const previous=list.find(x=>x!==active&&x.resource===s.mapCompare);
 const {layout,points}=active,map=mapFor(layout);
 const all=comparePools(active,previous),target=layout.points.get(s.fieldPoint)??points[0];
 Object.assign(s,{mapPick:name,fieldScenario:active.resource,fieldTier:active.tier,fieldPoint:target.volume,mapCompare:previous?.resource??''});
 const itemIds=unique(list.flatMap(x=>x.points.flatMap(p=>p.rows.map(r=>r.item))));
 if(!itemIds.includes(+s.mapItem))s.mapItem='';
 const highlight=+s.mapItem,hit=p=>p.rows.find(r=>r.item===highlight);
 const standard=list.filter(x=>x.general),special=list.filter(x=>x.layout.pickupKind==='special'),archived=list.filter(x=>x.layout.pickupKind==='archive');
 const matchesItem=x=>!!highlight&&x.points.some(hit);
 const buttons=(xs,base)=>xs.map(x=>`<button class="tier-choice ${matchesItem(x)?'has-item':''}" title="${esc(scenarioName(x)+(highlight?(matchesItem(x)?' · Contains ':' · No ')+itemName(highlight):''))}" type="button"  aria-pressed="${x===active}" aria-label="${esc(scenarioName(x))}" aria-description="${highlight?(matchesItem(x)?'Contains item':'Item absent'):''}" data-action="scenario" data-resource="${esc(x.resource)}">${base?x.tier:esc(x.label)+' · '+difficultyName(x.tier)}</button>`).join('');
 const mapOptions=[...fields.keys()].sort().map(v=>[v,v]);
 const jumps=[...fields.values()].flat().filter(x=>x.layout.pickupKind==='special').sort((a,b)=>a.label.localeCompare(b.label));
 const jump=select('scenarioJump','Mission shortcut',[['','Jump to a mission…'],...jumps.map(x=>[x.resource,x.label+' · '+x.map+' · '+difficultyName(x.tier)])],'');
 let html=controls(select('mapPick','Map',mapOptions,name)+jump+select('mapCompare','Compare with',[['','No comparison'],...list.filter(x=>x!==active).map(x=>[x.resource,scenarioName(x)])],s.mapCompare,true,list.length===1)+select('mapItem','Highlight item',[['','All items'],...itemIds.map(id=>[id,itemName(id)]).sort((a,b)=>a[1].localeCompare(b[1]))],s.mapItem));
 html+=`<p class="map-help">${list.length>1?'<strong>Compare with</strong> sets a reference for this map. The table shows selected minus reference in percentage points. ':''}<span class="item-key">◆</span> marks difficulties and missions containing the highlighted item.</p>`;
 html+=`<section class="tier-picker">${standard.length?`<div class="tier-strip" role="group" aria-label="Standard pickup difficulty"><strong>Difficulty</strong>${buttons(standard,true)}</div>`:''}
 ${special.length?`<div class="tier-strip mission-scenarios" role="group" aria-label="Mission scenarios"><strong>Mission scenarios</strong>${buttons(special,false)}</div>`:''}
 ${archived.length?`<div class="tier-strip" role="group" aria-label="Archived pickups"><strong>Archived pickups</strong>${buttons(archived,false)}</div>`:''}</section>`;
 if(!standard.length)html+='<p class="compact-note">This map has only mission-specific pickups. No standard table is recorded.</p>';
 const context=active.general?`<details class="field-sources"><summary>Standard pickups · ${active.resources.length} ${active.resources.length===1?'mission':'missions'}</summary>${active.resources.map(r=>esc(missionName(r))).sort().join(' · ')}</details>`:`<span>${active.layout.archive?'Archived pickups':'Independent mission'} · ${esc(active.label)}</span>`;
 const choice=p=>`<button type="button" data-action="field-point" data-volume="${esc(p.volume)}" class="point-number ${hit(p)?'has-item':''}" aria-label="Point ${esc(p.number)}" aria-pressed="${p===target}">${esc(p.number)}</button>`;
 const near=nearest(target,map);
 const rate=r=>r?pctRange([r.chance]):'—';
 const atPoint=all.filter(r=>r.point===target);
 const pointInfo=atPoint.map(r=>`<div class="point-pool ${r.item===highlight?'is-hit':''}"><button class="table-link" data-action="item" data-id="${r.item}">${esc(itemName(r.item))}</button><b>${rate(r.current)}</b>${previous?`<span>${rate(r.reference)}</span>`:''}</div>`).join('');
 const hits=points.filter(hit);
 const matches=highlight?`<p class="field-hits">${esc(itemName(highlight))} · ${hits.length?hits.map(p=>`<button class="table-link" data-action="field-point" data-volume="${esc(p.volume)}">Point ${p.number} (${rate(hit(p))})</button>`).join(' · '):'No pickup in this scenario'}</p>`:'';
 html+=sectionTitle(name+' · '+difficultyName(active.tier),context);
 html+=`<div class="atlas">
 <div class="map-canvas">${mapDiagram(layout,map,points,target,hit,true)}</div>
 <div class="point-info" tabindex="0" role="region" aria-label="Selected pickup point and rates">
 <div class="mission-summary"><strong>Pickup points</strong><span class="muted">${points.length} total</span></div>
 <div class="map-points">${points.map(choice).join('')}</div>${matches}
 <h3>Point ${esc(target.number)}${near?' · near '+esc(near):''}</h3>
 <div class="point-pool headings"><span>Material</span><span>Selected</span>${previous?'<span>Reference</span>':''}</div>${pointInfo}
 ${previous?`<p class="compact-note">Reference · ${esc(scenarioName(previous))}${atPoint.every(r=>!r.reference)?' · Point absent':''}</p>`:''}
 <p class="compact-note">Base chances per pickup, before bonuses. Select a point on the map or use its number above.</p>
 </div></div>`;
 const header=scenarioName(active),compare=previous?scenarioName(previous):'';
 html+=sectionTitle(previous?'Compare pickup rates':'All pickup rates',previous?esc(header+' vs. '+compare):esc(header));
 if(previous)html+=`<p class="legend">Change is the selected rate minus the reference rate in percentage points. A dash means the item or point is absent in that scenario.</p>`;
 html+=`<div class="field-filters">${search('Search item, point or area…')}${previous?check('fieldChanges','Changes only',s.fieldChanges):''}</div>`;
 const rows=all.filter(r=>(!highlight||r.item===highlight)&&(!previous||!s.fieldChanges||r.change!=='Unchanged')).map(r=>{
  const p=r.point,area=nearest(p,map),label='Point '+p.number+(area?' · near '+area:'');
  const place=c(label,r.selectable?`<button class="table-link" data-action="field-point" data-volume="${esc(p.volume)}" data-reveal="1">${esc(label)}</button>`:esc(label),Number(p.number));
  const cell=v=>c(rate(v),esc(rate(v)),v?.chance??-1);
  const cells=[place,itemCell(r.item),cell(r.current)];
  if(previous){
   const delta=['Higher','Lower'].includes(r.change)?(r.diff>0?'+':'')+Number((r.diff*100).toFixed(2))+' pp':r.change;
   cells.push(cell(r.reference),c(delta,`<span class="rate-change ${r.diff>0?'gain':r.diff<0?'loss':''}">${esc(delta)}</span>`,r.diff));
  }
  return row(cells,[label,itemName(r.item),r.change??'',p.volume].join(' '),target===p?'current-point':'');
 });
 return html+table('fieldRates',['Location','Item',header,...(previous?[compare,'Change']:[])],rows,{size:40});
}
// Observations are per item per clear. Do not assign a combined result to a specific slot.
const consumableTrials=[
 {mission:266,condition:41,title:'Live Prey',observed:{2110:1},
  intro:'On the first clear, Soma and Erina joined the party. Erina had Get Consumable Items Lv10. Both selected rewards were Bond Break Reward Up. The game awarded OG: Restore Post ×1 under',
  note:'Erina alone met the requirement. The ◆◆ and ◆◆◆ clears each also showed one mission Restore Post. The ◆◆ clear gave two additional posts in Support Bonus Rewards. On the paired ◆◆ clear, the mission reward was one Restore Pill S across slots 19 and 20. The second Bond Break Reward Up test showed O-Ampule II ×1 and OG: Restore Post ×1 above the bond rewards. Both match this condition, though its heading is outside the crop. Both mission records list the same slots, shown here once.'},
 {mission:20032,condition:38,title:'Whirlwind',observed:{1941:1,1942:1,1957:1},
  intro:'The Difficulty 2 results screen grouped three items under',
  note:'The heading gives the minimum skill level. The exact card tier is unknown. This clear confirms that multiple slots can pay out together.'},
 {mission:20437,condition:41,title:'Bandersnatch',observed:{1943:1,1958:1},
  intro:'With ◆◆◆ Get Consumable Items, the Difficulty 14 results screen showed two items under',
  note:'Restore Pill S appeared once. Either slot 27 or 28 could have supplied it. The heading checks the team skill total. This clear does not establish a card tier requirement.'}
];
// Separate Live Prey clears. Only the Support Bonus Rewards section, in display order.
const livePreySupport=new Map([[1941,5],[1942,1],[1957,1],[1989,1],[2110,2],[2111,1]]);
const livePreyThree=new Map([[1941,4],[1957,2],[2111,1],[1942,1]]);
const livePreyPair=new Map([[1941,8],[1942,3],[1957,4],[2111,1]]);
function cardRolls(){
 const grouped=new Map();
 for(const [id,chance] of consumableCards.slots){
  if(!grouped.has(id))grouped.set(id,[]);
  grouped.get(id).push(chance);
 }
 const cells=(rates,pass)=>rates.map(rate=>rate*consumableCards.scales[pass]+'%').join(', ');
 const total=items=>[...items.values()].reduce((sum,n)=>sum+n,0);
 const observed=(items,id)=>items.has(id)?'×'+items.get(id):'Not shown';
 const open=location.hash==='#skills/rewards/consumables/live-prey-card';
 const trials=[livePreySupport,livePreyThree,livePreyPair];
 const rows=[...grouped].map(([id,rates])=>`<tr><td>${esc(itemName(id))}</td><td>${cells(rates,0)}</td><td>${cells(rates,1)}</td></tr>`).join('');
 const counts=[...grouped.keys()].map(id=>`<tr><td>${esc(itemName(id))}</td>${trials.map(items=>`<td>${observed(items,id)}</td>`).join('')}</tr>`).join('');
 const chance=tiers=>[1941,1957].reduce((p,id)=>p*supportQuantityChance(consumableCards,tiers,id,livePreyPair.get(id)),1);
 return `<details class="rate-notes" ${open?'open':''}><summary>Get Consumable Items · Support Bonus Rewards</summary>
 <h3>Live Prey · Three clears</h3>
 <p>Each column shows one clear. Only items visible under Support Bonus Rewards count toward the totals.</p>
 <div class="table-wrap"><table><thead><tr><th>Item</th><th>◆◆</th><th>◆◆◆</th><th>◆◆ + ◆◆</th></tr></thead><tbody>${counts}
 <tr><th>Units shown</th>${trials.map(items=>`<td><strong>${total(items)}</strong></td>`).join('')}</tr></tbody></table></div>
 <p>Each single-card clear showed OG: Restore Post ×1 under <a href="#skills/rewards/consumables/live-prey">the Lv10 mission condition</a>. The ◆◆ clear also showed two posts under Support Bonus Rewards. The paired clear showed Restore Pill S ×1 as its separate mission reward.</p>
 <p><strong>Do duplicate cards stack?</strong> The paired clear strongly supports stacking. Assuming independent rolls, the chance of getting at least eight regular Restore Pills and four O-Ampules together is 1 in ${Math.round(1/chance([2])).toLocaleString('en-US')} with one ◆◆ card and ${(100*chance([2,2])).toFixed(2)}% if both cards roll independently. This comparison uses two items from this clear, not the exact full result.</p>
 <h3>How the rolls work</h3>
 <p><strong>Mission rewards.</strong> The game adds eligible team members’ Get Consumable Items levels and compares the total with the mission requirement of Lv1, 3, 5 or 10. Qualifying slots can pay out even if you select other cards. The level in the results heading is the required total.</p>
 <p><strong>Selected card.</strong> The PC executable confirms one pass for ◆ and two passes for ◆◆ or ◆◆◆. The single-diamond tier has no recorded gameplay trial. Each percentage represents one chance to receive one item.</p>
 <div class="table-wrap"><table><thead><tr><th>Item</th><th>First pass · all tiers</th><th>Second pass · ◆◆ or ◆◆◆</th></tr></thead><tbody>${rows}</tbody></table></div>
 <p><strong>Why five Restore Pills matter.</strong> The first pass has only ${grouped.get(1941).length} regular Restore Pill slots. At least one of the five came from the second pass under this model.</p>
 <p><strong>Why the ◆◆◆ order matters.</strong> The game rolls Restore Pill II before Snare Trap. It appends new rewards and adds duplicates to existing rows. The screenshot shows Restore Pill II after Snare Trap. If the screen preserves that order, the pill first appeared on the second pass.</p>
 <p>The single-card clears fit the same two-pass model. One clear per tier cannot verify the individual percentages or show that either tier pays more.</p></details>`;
}
function consumableRewards(rewards,rates){
 return consumableTrials.map(t=>{
  const slots=new Map();
  for(const r of rewards)if(r.mission===t.mission&&r.condition===t.condition){
   if(!slots.has(r.item))slots.set(r.item,[]);
   slots.get(r.item).push(r.raw+'%');
  }
  const open=location.hash==='#skills/rewards/consumables/'+t.title.toLowerCase().replaceAll(' ','-');
  return `<details class="rate-notes" ${open?'open':''}><summary>Get Consumable Items · ${t.title} test</summary>
   <p>${t.intro} <strong>${esc(rates.conditions[t.condition])}</strong>.</p>
   <div class="table-wrap"><table><thead><tr><th>Item</th><th>Base chance per slot</th><th>${t.mission===266?'First clear':'One clear'}</th></tr></thead>
   <tbody>${[...slots].map(([id,chances])=>`<tr><td>${esc(itemName(id))}</td><td>${chances.join(' and ')}</td><td>${t.observed[id]?'×'+t.observed[id]:'Not shown'}</td></tr>`).join('')}</tbody></table></div>
   <p>${t.note} The base chances come from the game files.</p>${t.mission===266?'<p><a href="#skills/rewards/consumables/live-prey-card">Compare the ◆◆ and ◆◆◆ support card results</a></p>':''}</details>`;
 }).join('');
}
function creditNotes(){return `<details class="rate-notes"><summary>How FC rewards work</summary>
 <p>Each row covers one mission or phase. The game awards the clear amount and rolls once for the extra amount if the team meets the required level. The base chance is 30%. “Assume eligible” shows each mission at its required level.</p>
 <p>Average FC is the clear amount plus the bonus amount multiplied by its chance. The game drops fractional FC from each award. The estimate excludes item sales, other payments and wallet limits. Duplicate definitions with matching slots count once.</p>
 <p>Harvest Festival and Today’s Fortune each have a 500 FC clear award and a 28,000 FC bonus. Grand Prize has an 18,000 FC clear award and the same bonus. The other mission definitions give equal clear and bonus amounts.</p>
 <p>These figures come from PC mission records and the results code. Two cards require two offers and Support Skill Uses +1. The calculations have not been checked against a recorded payout.</p></details>`;}
function creditsView(d,s){
 const all=creditRewards(d.rewards,core.missions.filter(m=>knownRes(m.resource)),missionKeys,s);
 const tiers=unique(all.map(r=>r.mission.tier).filter(Number.isFinite)).sort((a,b)=>a-b);
 const cards=[['0','Off'],['1','◆ · +25%'],['2','◆◆ · +50%'],['3','◆◆◆ · +50%'],['1+1','◆ + ◆ · +50%'],['1+2','◆ with ◆◆ or ◆◆◆ · +75%'],['2+2','Two ◆◆ or ◆◆◆ · +100%']];
 const fields=select('fcLevel','Reward Credits Up · team level',[['all','Assume eligible'],...Array.from({length:11},(_,i)=>[i,i===10?'Lv10+':'Lv'+i])],s.fcLevel??'all')+
 select('fcCard','Reward Credits Up · cards',cards,s.fcCard??'0')+
 select('fcTier','Difficulty',[['','All difficulties'],...tiers.map(t=>[t,'Difficulty '+t])],s.fcTier??'')+
 search('Search mission, difficulty or record…');
 const modifiers=toggle('noNpc','No NPC allies',s.noNpc)+bonusPicker('rateUp','Reward Rate Up',s.rateUp,'×1.01','×1.02');
 const help=`<section class="modifiers" aria-label="FC reward settings"><div class="modifier-options">${modifiers}</div>
 <p>${rewardLink('credits')}</p></section>`;
 const money=v=>Math.round(v).toLocaleString('en-US');
 const rows=all.filter(r=>!s.fcTier||Number(s.fcTier)===r.mission.tier).sort((a,b)=>a.mission.tier-b.mission.tier||a.mission.title?.localeCompare(b.mission.title??'')).map(r=>{
  const m=r.mission,title=missionName(m.resource),difficulty=missionDifficulty(m.resource);
  const label=r.eligible?pctRange([r.chance]):'Locked';
  const amount=(v,slot)=>c(money(v),money(v)+(r.scale===1?'':'<span class="secondary">Base '+money(-slot.item*10)+'</span>'),v);
  return row([c(title+' · '+difficulty,esc(title)+'<span class="secondary">'+esc(difficulty)+'</span>',m.tier),amount(r.clear,r.base),
   c('Lv'+r.required+'+',null,r.required),amount(r.extra,r.bonus),c(label,null,r.chance),c(money(r.average),null,r.average),
   c(r.keys.join(', '),evidenceButton({records:r.keys,clear:r.base,bonus:r.bonus,multiplier:r.scale,eligible:r.eligible,chance:r.chance,average:r.average},r.keys.join(', ')))],
   [title,difficulty,...r.keys,'Lv'+r.required,label].join(' '));
 });
 return controls(fields)+help+table('creditRewards',['Mission / Difficulty','Clear FC','Required','Bonus FC','Chance','Average FC','Records'],rows);
}
function materialsView(d,definitions,rates,maps){
 const s=state();let html=subtabs([['default','Salvage & consumables'],['rewards','Mission rewards'],['credits','FC rewards'],['shop','Shop inventory']],'mode',s.mode);
 const drops=d;
 linkDifficulties(definitions);
 if(s.mode==='credits')return html+creditsView(d,s);
 const {other}=materialPools(d,drops,knownRes);
 const items=d.items.filter(i=>other.has(i.id)),shops=d.shops.filter(r=>other.has(r.item));
 const rewards=drops.rewards.filter(r=>other.has(r.item));
 if(s.mode==='default'){
  html+='<div class="npc-pages">'+subtabs([['items','By material'],['maps','Pickup maps']],'salvagePage',s.salvagePage??'items')+'</div>';
 if(materialsSource!==d){
  fieldMaps=maps;
  mapIndex=pickupIndex(weightedRows(d.pickups,rates.counts),resource=>{
   const m=mission(resource);
   return m&&knownRes(resource)?{map:m.mapLabel??pickupMap(resource),tier:m.tier,archive:!!m.archive}:null;
  });
  fields=scenarios(mapIndex,missionName,mapFor);
  materialsSource=d;
 }
  if(s.salvagePage==='maps')return html+fieldView();
 }
 const ids=s.mode==='rewards'?rewards.map(r=>r.item):s.mode==='shop'?shops.map(r=>r.item):items.map(i=>i.id);
 const available=unique(ids).map(id=>[id,itemName(id)]).sort((a,b)=>a[1].localeCompare(b[1]));
 if(s.item&&!ids.includes(Number(s.item)))s.item='';
 const pickupMode=s.mode==='default';
 if(!showUnused&&s.pickupMode==='archive')s.pickupMode='';
 html+=controls(select('item','Item',[['','All items'],...available],s.item,true)+(pickupMode?select('pickupMode','Pickup list',[['','All sources'],['general','General pickups'],['special','Mission-specific pickups'],...(showUnused?[['archive','Archived pickups']]:[])],s.pickupMode)+select('pickupDifficulty','Difficulty',[['','All difficulties'],...unique(core.missions.filter(m=>knownRes(m.resource)).map(m=>m.tier).filter(Number.isFinite)).sort((a,b)=>a-b).map(t=>[t,'Difficulty '+t])],s.pickupDifficulty):'')+search('Search item, mission or map record…'));
 if(s.mode==='shop')return html+notice('Purchase prices are read from the shop table. Unlock progress and flags are stored requirements; exact story availability remains unverified.')+table('shops',['Item','Description','Purchase price · FC','Unlock progress · raw','Evidence'],shops.filter(r=>!s.item||r.item===Number(s.item)).map(r=>row([itemCell(r.item),c(d.descriptions[r.item]??''),c(r.cost),c(r.progress??'Unknown'),c('Source',evidenceButton(r))],`${itemName(r.item)} ${d.descriptions[r.item]??''}`)));
 if(s.mode==='rewards'){
  html+=bonusPanel(s,true)+notice('Each eligible mission reward slot has a separate chance. The same settings apply to Aragami mission rewards.');
  const entries=()=>rewardEntries(rewards,core.missions.filter(m=>knownRes(m.resource)),missionKeys,r=>!s.item||r.item===Number(s.item));
  return html+rewardTable('materialRewards',entries,rates,JSON.stringify([showUnused,s.item]));
 }
 html+=notice('General pickups are grouped by map and difficulty, even when only one mission is available. Today’s Fortune and Harvest Festival have separate pickup tables. Choose a point to see it on the map.',true);
 const cacheKey=JSON.stringify([s.item,s.pickupMode,s.pickupDifficulty,showUnused]);
 const renderRows=rows=>html+table('materials',['Material / consumable','Category','Map','Difficulty / mission','Pickup location','Base rate','Evidence'],rows);
 const existing=recallRows('materials',cacheKey);
 if(existing)return renderRows(existing);
 const rows=[];
 for(const i of items.filter(i=>!s.item||i.id===Number(s.item))){
  const sources=mapIndex.byItem.get(i.id)??[],category=i.category===8?'Consumable':i.category===9?'Sellable':'Material';
  if(!sources.length&&!s.pickupMode&&!s.pickupDifficulty)rows.push(row([itemCell(i.id),c(category),c('No recorded pickup'),c('—'),c('—'),c('—'),c('—')],itemName(i.id)));
  for(const {row:r,point,layout,general,resources,exceptions} of sources){
   if(s.pickupMode&&s.pickupMode!==layout.pickupKind||s.pickupDifficulty&&+s.pickupDifficulty!==layout.tier)continue;
   const area=nearest(point,mapFor(layout)),label=`Point ${point.number}${area?' · near '+area:''}`;
   const context=missionDifficulty(r.resource)+(general?'':' · '+missionName(r.resource));
   const except=exceptions.length?`<details class="drop-list"><summary>${exceptions.length} excluded</summary>${exceptions.map(k=>esc(missionName(k))).join('<br>')}</details>`:'';
   rows.push(row([itemCell(i.id),c(category),c(layout.map),c(context,esc(context)+except,layout.tier??999),c(label,!mapFor(layout)?`<button class="table-link unavailable-point" disabled title="Map unavailable for this location">${esc(label)} · map unavailable</button>`:`<button class="table-link range-link" data-action="locate" data-id="${i.id}" data-resource="${esc(r.resource)}" data-volume="${esc(r.volume)}" aria-haspopup="dialog">${esc(label)}</button>`,Number(point.number)),rateCell([r]),c('Source',evidenceButton({resources,excluded:exceptions,representative:r}))],`${itemName(i.id)} ${layout.map} ${context} ${label} ${resources.map(missionName).join(' ')} ${r.volume}`));
  }
 }
 return renderRows(rememberRows('materials',cacheKey,rows));
}
const outputName=r=>r.outputKind==='burst_skill'?r.outputName:itemName(r.output);
const outputCell=r=>r.outputKind==='burst_skill'?c(outputName(r),`<button class="table-link" data-action="recipe" data-id="${r.kind}|${r.id}">${esc(outputName(r))}</button>`):itemCell(r.output);
const statNames=['Slash','Crush','Pierce','Blaze','Freeze','Spark','Divine'];
const kindLabel=r=>r.kind==='predator_skill_composition'?'Control Unit crafting':r.kind==='equipment_enhancement'?'Equipment upgrade':r.kind==='equipment_composition'?'Equipment crafting':r.ticket?'Ticket exchange (candidate)':r.type===1?'Conversion / exchange':'Item crafting';
function craftingView(d){
 const s=state();
 if(!['','craft','ticket','exchange'].includes(s.method))s.method='';
 const html=controls(select('method','Recipe type',[['','All item recipes'],['craft','Item crafting'],['ticket','Ticket exchanges'],['exchange','Other exchanges']],s.method)+search('Search output or ingredient…'))+notice('Ticket exchanges are identified by ticket ingredients. Some unlock conditions are still unverified.');
 const rows=itemRecipes(d,s.method).map(r=>row([outputCell(r),c(kindLabel(r)),c(r.quantity),c(r.cost),c(r.inputs.map(([id,q])=>`${itemName(id)} ×${q}`).join('; '),`<div class="row-stack">${r.inputs.map(([id,q])=>`<span><button class="table-link" data-action="item" data-id="${id}">${esc(itemName(id))}</button> ×${q}</span>`).join('')}</div>`),c('All sources',`<button class="table-link" data-action="obtain" data-id="${r.output}" aria-haspopup="dialog">All sources</button>`)],`${outputName(r)} ${r.inputs.map(([id])=>itemName(id)).join(' ')} ${kindLabel(r)}`));
 return html+table('recipes',['Output','Method','Quantity','Cost · raw FC','Ingredients','Details'],rows);}
const partsUpTrial='<strong>Confirmed in game · 7 Arcs</strong> Two ◆◆ Parts Up cards gave 3 base Arcs + 2 + 2. This checks the reward count only. Rare Up and +1 odds remain estimates.';
function plusView(s,config){
 const target=s.plusTarget??'any',runs=Number(s.plusRuns??1);
 const extra=Number(s.plusExtra??0),draws=drawCount(config,extra,7);
 const result=arcBonus(target,draws,runs),label=arcTargets.find(([k])=>target===k)[1];
 const fmt=p=>p<1&&p>.999999?'>99.9999%':(100*p).toFixed(4).replace(/\.?0+$/,'')+'%';
 const rate=p=>c(p>0&&p<.0000005?'<0.0001%':fmt(p),null,p);
 const across=p=>c(p>.999999?'>99.9999%':fmt(p),null,p);
 const total=runs+' eligible clear'+(runs===1?'':'s');
 const parts=[[0,'Off · 3 Arcs'],[1,'◆ · 4 Arcs'],[2,'High or +1 and +1 · 5 Arcs'],[3,'Two cards · +1 and +2 · 6 Arcs'],[4,'Two cards · +2 and +2 · 7 Arcs']];
 const filters=select('plusTarget','Target for +1',arcTargets,target,true)+select('plusExtra','Arc Parts Up',parts,extra)+select('plusRuns','Mission clears',[1,2,3,5,10,20,30,50,100].map(x=>[x,x]),runs);
 let html='<div class="toolbar">'+filters+'<button class="button" data-action="reset-plus">Reset filters</button></div>';
 html+='<p class="legend">Each mission Arc rolls <strong>15% for +1</strong> after its skill and level are chosen. The +1 is separate from skill level. Rare Up changes the skill pools. Arc Parts Up gives extra rolls. Two-card scenarios require Support Skill Uses +1 and separate offers. A high card is ◆◆, ◆◆◆ or the urgent ★.</p>';
 html+='<div class="metrics">'+metric('AT LEAST ONE',fmt(result.perClear),'One clear · '+draws+' Arcs')+metric('ACROSS CLEARS',across(result.atLeastOne).text,total+' · at least one')+metric('EXPECTED +1 ARCS',Number(result.expected.toFixed(3)),total+' · average')+metric('90% CHANCE',result.goal+' clears','At least one · '+label)+'</div>';
 html+=sectionTitle('Arc Parts Up comparison',label);
 html+='<p class="legend">'+partsUpTrial+'</p>';
 html+=table('plusCompare',['Arc Parts Up','Arcs per clear','First Arc','Each later Arc','At least one per clear','At least one · '+total],parts.map(([e,title])=>{
  const r=arcBonus(target,3+e,runs);
  return row([c(title.split(' · ').slice(0,-1).join(' · ')+(extra===e?' · selected':'')),c(3+e),...[r.chances[0],r.chances[1],r.perClear].map(rate),across(r.atLeastOne)],'');
 }),{query:false});
 html+='<p class="legend">First and later Arc odds include both your target and the +1 roll. Each clear starts again at the first Arc. The comparison assumes enough free slots and the same support effect on every clear.</p>';
 html+=sectionTitle('How many matching +1 Arcs?',draws+' draws · one clear');
 html+=table('plusCounts',['Matching +1 Arcs','Exactly this many','At least this many'],result.counts.map((p,i)=>row([c(i),rate(p),rate(i?result.counts.slice(i).reduce((a,b)=>a+b,0):1)],'')),{query:false});
 html+='<section class="panel"><h3>How equipment affects the draw</h3><p>Each Arc first rolls blade, gun or shield with equal odds. On the first Arc, the game picks your equipped type within that family 60% of the time. The remaining 40% draws from all 6 blade, 4 gun or 3 shield types, including yours. Later Arcs use the equipped type within the family they roll.</p>'+
 '<p>For example, a +1 of your equipped blade type has a 15% × ⅓ × (60% + 40% ÷ 6) = <strong>3.33%</strong> chance on the first Arc and <strong>5%</strong> on each later Arc. One specific unequipped blade type can only appear on the first roll under these settings.</p>'+
 '<h3>Mission rewards and rebuilding</h3><p>Normal, urgent and DLC rewards use the same +1 roll across difficulties. The PC rebuilding routine sets the bonus to zero. Rebuilt Arcs are excluded from these odds.</p>'+
 '<details><summary>Calculation assumptions</summary><p>These are estimates for independent rolls with the default equipment preference. For one clear, multiply the chances of missing on each draw, then subtract that product from 1. For multiple clears, raise the one-clear miss chance to the number of clears before subtracting. The 90% figure is the first clear count to reach that probability. No number of clears guarantees a bonus.</p><p>For a specific skill and level, multiply its per-Arc probability in Drop rates by 0.15 to include +1. A family filter there already accounts for the one-in-three family roll.</p></details></section>';
 return html;
}
function arcsView(data,sk,config){
 const s=state(),names=new Map(sk.skills.map(x=>[x.id,x])),effects=new Map(sk.effects.map(x=>[x.id,x.name]));
 const ranks=Array.from({length:11},(_,i)=>14-i),levels=Array.from({length:10},(_,i)=>[i+1,i+1]);
 const labels=new Map(core.missions.flatMap(m=>(m.definitionKeys??[]).map(k=>[k,m.title])));
 const missions=config.missions.map(m=>({...m,label:labels.get(m.keys[0])||m.title})).sort((a,b)=>a.label.localeCompare(b.label));
 const modes=[['default','Drop rates'],['plus','+1 bonuses'],['compare','Compare difficulties'],['pools','Pool entries']];
 if(!modes.some(([id])=>id===s.mode))s.mode='default';
 if(s.mode==='plus')return subtabs(modes,'mode','plus')+plusView(s,config);
 const rates=s.mode==='default',pools=s.mode==='pools',compare=s.mode==='compare';
 const selected=rates?missions.find(m=>String(m.keys[0])===s.arcMission):null;
 const exact=unique(data.map(r=>r.skill)).map(id=>[String(id),names.get(id)?.name??'Skill #'+id]).sort((a,b)=>a[1].localeCompare(b[1]));
 const used=new Set(),dupes=new Set();
 for(const [,name] of exact){if(used.has(name))dupes.add(name);used.add(name);}
 for(const x of exact)if(dupes.has(x[1]))x[1]+=' · #'+x[0];
 const arcNames=new Map(exact);
 const skillPicker=select('arcSkill','Exact skill',[['','Any matching skill'],...exact],s.arcSkill??'');
 const matchesSkill=r=>!s.arcSkill||r.skill===+s.arcSkill;
 if(selected){s.rank=String(selected.rank||14);s.missionClass=String(selected.type);}
 if(!ranks.includes(+s.rank))s.rank='14';
 if(!Object.hasOwn(arcClasses,s.missionClass))s.missionClass='0';
 const type=+s.missionClass,rank=pools&&ranks.includes(+s.poolRank)?+s.poolRank:+s.rank;
 if(pools)s.poolRank=String(rank);
 const cards=supportCards(config,type);
 s.rareCard??=s.rareValue==='7'?'1':'2';
 s.partsCard??=s.partsValue??'off';
 delete s.rareValue;delete s.partsValue;delete s.arcFree;s.arcFamily??='';
 if(type!==3){if(s.rareCard==='star')s.rareCard='2';if(s.partsCard==='star')s.partsCard='2';}
 const rareCard=cards.find(c=>c.id===s.rareCard)??cards[1],partsCard=cards.find(c=>c.id===s.partsCard);
 const pairOptions=[['','Use individual settings'],['7,7','Rare Up · +7% and +7%'],['7,15','Rare Up · +7% and +15%'],['15,15','Rare Up · +15% and +15%'],['1,1','Parts Up · +1 and +1'],['1,2','Parts Up · +1 and +2'],['2,2','Parts Up · +2 and +2 · 7 Arcs']];
 const pair=s.arcPair?.split(',').map(Number);
 const rareEffects=pair?(pair[0]>=7?pair:[]):(s.rare?[rareCard.rare]:[]);
 const plus=rareEffects.reduce((a,b)=>a+b,0);
 const extra=pair?(pair[0]<7?pair[0]+pair[1]:0):partsCard?.parts??0;
 const rep=drawCount(config,extra,7);
 const weights=arcWeights(config,type,rareEffects),base=arcWeights(config,type);
 const searchKey=r=>{
  const k=names.get(r.skill);
  return [k?.name,r.skill,...(k?.components??[]).map(([id])=>effects.get(id))].join(' ');
 };
 const format=p=>p<.00000001?'0%':(100*p).toFixed(4).replace(/\.?0+$/,'')+'%';
 const rate=p=>c(format(p),null,p);
 const skillCell=r=>{
  const name=arcNames.get(String(r.skill))??'Skill #'+r.skill;
  return c(name,`<button class="table-link" data-action="skill" data-id="${r.skill}">${esc(name)}</button>`);
 };
 let html=subtabs(modes,'mode',s.mode);
 let filters='';
 if(rates){
  const byMission=select('arcMission','Mission or phase',[['','Choose by difficulty and class'],...missions.map(m=>[m.keys[0],m.label+' · D'+m.difficulty+' · '+arcClasses[m.type]+(m.rank?'':' · No arcs')])],s.arcMission??'',true);
  const byRank=selected&&!selected.rank?select('rank','Difficulty',[['','D'+selected.difficulty+' · No arcs'],...ranks.map(r=>[r,'D'+r])],''):select('rank','Difficulty',ranks.map(r=>[r,'D'+r]),s.rank);
  const byClass=select('missionClass','Mission class',Object.entries(arcClasses),s.missionClass);
  filters=byMission+byRank+byClass;
 }else if(pools){
  filters=select('poolRank','Difficulty',ranks.map(r=>[r,'D'+r]),rank)+select('pool','Show pool',[['','All pools'],[0,'Pool 0'],[1,'Pool 1'],[2,'Pool 2']],s.pool);
 }
 filters+=skillPicker+search('Skill, component or ID…')+select('min','Minimum level',levels,s.min)+select('max','Maximum level',levels,s.max);
 if(!pools)filters+=select('arcFamily','Arc category',[['','Any category'],['blade','Blade'],['gun','Gun'],['shield','Shield']],s.arcFamily);
 html+=controls(filters);
 if(+s.min>+s.max)return html+empty('Invalid level range','Choose a minimum level no higher than the maximum.');
 if(pools){
  const sizes=[0,1,2].map(i=>data.filter(x=>x.rank===rank&&x.pool===i).length);
  const rows=filterArcs(data,{...s,rank}).filter(matchesSkill).map(r=>row([skillCell(r),c(r.level),c(r.pool),c(r.choice),rate(1/sizes[r.pool])],searchKey(r)));
  html+=sectionTitle('Pool entries','Difficulty '+rank);
  html+='<p class="legend">Each entry has equal odds once its pool is selected. Mission class and Rare Up affect which pool is drawn. Filtering keeps the full pool size as the denominator.</p>';
  return html+table('arcEntries',['Skill','Level','Pool','Entry index','Within pool'],rows)+'<p><a href="data/arcs.json" download>Download pool entries</a></p>';
 }
 if(selected&&!selected.rank){
  return html+empty('No Abandoned God Arc roll',selected.label+' has rank key 0. The results routine skips this reward. Choose another mission or change difficulty to browse eligible pools.');
 }
 html+='<div class="toolbar arc-options">'+select('arcPair','Two cards of the same type',pairOptions,s.arcPair??'')+'</div>';
 if(pair){
  const evidence=s.arcPair==='2,2'?partsUpTrial:'<strong>Estimated from game data.</strong> This card pair has no recorded in-game test.';
  html+='<p class="legend">'+evidence+' Both choices require separate offers after Support Skill Uses +1.</p>';
 }
 else if(compare){
  html+='<div class="toolbar arc-options">'+toggle('rare','Abandoned Arcs Rare Up',s.rare)+
   select('compareRare','Rare Up bonus',[[1,'+7%'],[2,'+15%']],rareCard.rare===7?1:2,false,!s.rare)+
   select('compareParts','Arc Parts Up',[['off','Off'],[1,'+1 arc'],[2,'+2 arcs']],extra||'off')+'</div>';
 }else{
  html+=`<div class="toolbar arc-options">${toggle('rare','Abandoned Arcs Rare Up',s.rare)}
  ${select('rareCard','Rare Up card',cards.map(x=>[x.id,x.mark+' · +'+x.rare+'%']),rareCard.id,false,!s.rare)}
  ${select('partsCard','Arc Parts Up card',[['off','Off'],...cards.map(x=>[x.id,x.mark+' · +'+x.parts+(x.parts===1?' arc':' arcs')])],partsCard?.id??'off')}</div>
  <p class="legend">◆ grants +7% Rare Up. ◆◆, ◆◆◆ and the urgent ★ each grant +15%. Select Urgent to see ★. Card bonuses apply only when selected on the results screen. </p>`;
 }
 const category=!!s.arcFamily;
 const scope=category?s.arcFamily+' only':'any category';
 const outcomes=(difficulty,cls)=>{
  const all=arcOutcomes(data,difficulty,arcWeights(config,cls,rareEffects),arcWeights(config,cls),category);
  return searchRows(all.filter(r=>matchesSkill(r)&&r.level>=+s.min&&r.level<=+s.max).map(r=>({...r,search:searchKey(r)})),burstName(s.q));
 };
 const sum=(rows,key='rate')=>Math.min(1,rows.reduce((v,r)=>v+r[key],0));
 const overview=!s.arcSkill&&!s.q.trim()&&+s.min===1&&+s.max===10;
 if(compare){
  html+=sectionTitle(overview?'At least one Lv.10 arc per result':'At least one matching arc per result',rep+' draws · '+scope);
  html+='<p class="legend">Without filters, this compares Lv.10 drops. Search includes compound skills. Select an exact skill to isolate it. Each column uses its own mission class with the same selected bonuses. A dash means there is no matching mission definition in the extract.</p>';
  html+=table('arcCompare',['Difficulty','Normal','Urgent','DLC'],ranks.map(r=>row([c(r),...[0,3,4].map(cls=>missions.some(m=>m.type===cls&&m.rank===r)?rate(once(sum(outcomes(r,cls).filter(x=>!overview||x.level===10)),rep)):c('—',null,-1))],'')),{query:false});
 }else{
  const matches=outcomes(rank,type),p=sum(matches);
  const headline=overview?matches.filter(r=>r.level===10):matches,rateShown=overview?sum(headline):p;
  const configText=arcClasses[type]+' · D'+rank+(plus?' · '+(pair?'Two cards':rareCard.mark)+' +'+plus+'%':' · Rare Up off');
  html+=`<div class="metrics">${metric('POOL 0 / 1 / 2',weights.join('% / ')+'%',configText)}${metric('ARCS PER RESULT',rep,'3 base + '+extra+' extra'+(pair&&extra?' · Two cards':!pair&&partsCard?' · '+partsCard.mark:''))}${metric(overview?'LV.10 PER ARC':'MATCH PER ARC',format(rateShown),headline.length+(headline.length===1?' skill and level pair · ':' skill and level pairs · ')+scope)}${metric(overview?'AT LEAST ONE LV.10':'AT LEAST ONE MATCH',format(once(rateShown,rep)),rep+' draws · estimated')}</div>`;
  if(!selected&&!missions.some(m=>m.rank===rank&&m.type===type))html+=notice('No eligible mission of this class and difficulty was found in the extract. These are hypothetical pool rates.');
  html+='<p class="legend"><a href="#arcs/plus">Explore +1 bonuses</a> by equipment type, Arc Parts Up and number of clears.</p>';
  html+=sectionTitle('Skill and level odds',configText);
  html+='<p class="legend">Per arc includes every pool that can give that skill at that level. Search includes components. Exact skill restricts the results to one named skill. Filters preserve the original odds. The last column estimates the chance of getting at least one copy across the selected draws.</p>';
  html+=table('arcOdds',['Skill','Level','Pools','Per arc · no Rare Up','Per arc · selected','At least one · '+rep+' draws'],matches.map(r=>row([skillCell(r),c(r.level),c(r.sources.map(x=>x.pool).join(', ')),rate(r.base),rate(r.rate),rate(once(r.rate,rep))],r.search)),{query:false});
  html+=sectionTitle('How the pools change','D'+rank+' · any category');
  const sizes=weights.map((_,i)=>data.filter(x=>x.rank===rank&&x.pool===i).length);
  html+=table('arcMix',['Pool','Entries','Normal / DLC · base','Urgent · base','Selected','Lv.10 within pool'],sizes.map((size,i)=>row([c(i),c(size),rate(config.weights[0][i]/100),rate(config.weights[3][i]/100),rate(weights[i]/100),rate(data.filter(x=>x.rank===rank&&x.pool===i&&x.level===10).length/size)],'')),{query:false});
 }
 html+=`<details class="panel"><summary>How to interpret these rates</summary>
 <p>These are estimates from the Resurrection results routine and the skill seed table. Each draw selects a blade, gun or shield with equal probability. All 13 equipment subtype lists match within each rank and pool. A category filter therefore divides per-arc odds by three. Subtype odds can depend on equipped gear and draw order.</p>
 <p>Rare Up assumes a selected support effect. Effect #134 stores 7, 15, 15 and 15. The results routine maps three internal indices to the first, second and second values. The <a href="https://wikiwiki.jp/ger/作戦支援スキル" target="_blank" rel="noopener">Resurrection support guide</a> identifies the displayed symbols, including the urgent star. Three diamonds can trigger a special event. Arc Parts Up follows the same grouping with one or two extra arcs.</p><p>${partsUpTrial}</p><p>Rare Up multiplies the weights of pools 1 and 2 by 1.07 or 1.15, then truncates each to a whole percent. Pool 0 gets the remainder. With Support Skill Uses +1, two separate card bonuses add before pool rounding. Cards with the same effect from the same source can merge into a single offer. These rates assume the displayed choices were available and selected. Equipping a particular skill level alone does not establish which support effect was selected.</p>
 <p>For each pool, multiply its chance by matching entries divided by all entries, then add across pools. At least one = 1 − (1 − per-arc chance) raised to the number of draws. The calculation assumes independent draws and available storage. It ignores tiny random-number rounding differences.</p>
 <p>Rates apply to one eligible reward screen. A phase label identifies its file entry and does not imply extra draws at every phase. All ${missions.length} mission entries have a zero mission component filter. Equivalent definition keys are combined. Results exclude skill rebuilding and have not been verified by repeated clears.</p>
 <a href="data/arc-rates.json" download>Download mission keys and weights</a> · <a href="data/arcs.json" download>Download pool entries</a></details>`;
 return html;
}
function componentRule(skill,sk,i){
 const value=skill.components[i][1]/100;
 return (value>0?'+':'')+value+(sk.npc.fixed[skill.id]?.includes(i)?' fixed':' per level');
}
function componentText(skill,sk){
 return skill.components.map(([id],i)=>`${sk.effectIndex.get(id)?.name??'Effect #'+id} (${componentRule(skill,sk,i)})`).join(' · ')||'No listed effects';
}
function skillSource(k,sk){
 const label=reason('skill',k.id)||sk.sources.get(k.id);
 if(label==='Source unconfirmed'&&k.components.length===1&&sk.usage.get(k.components[0][0]).player.length)return 'Standalone source unconfirmed';
 return label;
}
function usagePill(label){
 return pill(label,label==='Shared with NPCs'?'verified':label.includes('unconfirmed')?'pending':'');
}
function effectLink(id,sk){
 return `<button class="table-link" data-action="effect" data-id="${id}">${esc(sk.guide?.effects.get(id)?.en??sk.effectIndex.get(id)?.name??'Effect #'+id)}</button>`;
}
function componentCell(k,d){
 if(!k.components.length)return c('No listed effects');
 const labels=k.components.map(([id],i)=>`${d.guide.effects.get(id)?.en??d.effectIndex.get(id).name} (${componentRule(k,d,i)}) · ${d.usage.get(id).label}`);
 const parts=k.components.map(([id],i)=>`<div class="skill-part"><div>${effectLink(id,d)} <span class="skill-level">${esc(componentRule(k,d,i))}</span></div>${usagePill(d.usage.get(id).label)}</div>`);
 return c(labels.join(' / '),parts.join(''));
}
function unitNote(id){
 const label=reason('burst',id);
 return label?`${label} · #${id}`:'';
}
const signed=v=>v>0?'+'+v:String(v);
function ingredientList(recipe){
 const text=recipe.inputs.map(([id,q])=>itemName(id)+' ×'+q).join(' · ');
 return c(text,'<div class="row-stack">'+recipe.inputs.map(([id,q])=>`<span><button class="table-link" data-action="item" data-id="${id}">${esc(itemName(id))}</button> ×${q}</span>`).join('')+'</div>');
}
function accessoryTable(sk,craft,units){
 const s=state(),rankOptions=Array.from({length:units?3:14},(_,i)=>[i+1,'Rank '+(i+1)]);
 const rank=units?'unitRank':'upgradeRank';
 const typesControl=units?select('unitType','Unit type',[['','All types'],...unitTypes.map((v,i)=>[i,v])],s.unitType??''):'';
 const group=units?'predator_skill_composition':'equipment_composition';
 const recipes=new Map(craft.filter(r=>r.kind===group).map(r=>[r.output,r]));
 const list=units?sk.burst:sk.upgrades;
 const pkgs=new Map(sk.skills.map(k=>[k.id,k]));
 const html=controls(select(rank,'Rank',[['','All ranks'],...rankOptions],s[rank]??'')+typesControl+search('Search name, effect or crafting material…'))+
  (units?`<p class="legend">Equip a Control Unit on a Predator Style of the same or higher rank. Identical units do not stack. PC values use the extracted parameters and game routines. Guide values and estimates need testing. Select a unit to see the evidence. For movement speed, see <button class="table-link" data-action="upgrades">Speed in Upgrade Parts</button>.</p>`:
  `<p class="legend">Upgrade Parts grant skills while equipped. Select the part to inspect its recipe or an effect to compare all equipment that grants it.</p>`);
 const rows=[];
 for(const k of list){
  const r=recipes.get(k.id),name=units?k.name:itemName(k.id),level=units?k.cost:k.rank;
  if(s[rank]&&+s[rank]!==level)continue;
  if(units&&s.unitType&&+s.unitType!==k.type)continue;
  const note=units?unitNote(k.id):'',ingredients=ingredientList(r);
  const first=c(markedName(name,note),`<button class="table-link" data-action="${units?'burst':'item'}" data-id="${k.id}">${esc(name)}</button>${archiveTag(note)}`);
  const cells=[first,c(level)];
  if(units){
   const v=predatorAmount(k);
   cells.push(c(unitTypes[k.type]),c(k.description,`<div class="unit-desc">${esc(k.description)}</div>`),c(v.amount+' · '+v.basis,`<div class="unit-amount"><strong>${esc(v.amount)}</strong><span class="secondary">${esc(v.basis)}</span></div>`));
  }
  else{
   const contributions=k.skills.flatMap(([pkg,lv])=>pkgs.get(pkg).components.map(([eid,amount],slot)=>{
    const value=amount/100*(sk.npc.fixed[pkg]?.includes(slot)?1:lv);
    return {eid,text:sk.effectIndex.get(eid).name+' '+signed(value),value};
   }));
   cells.push(c(contributions.map(t=>t.text).join(' · '),contributions.map(t=>`<div>${effectLink(t.eid,sk)} <strong>${signed(t.value)}</strong></div>`).join('')));
  }
  const progress=(units?r.conditions.progressAnd:r.conditions.equipment_composition_anagura_progress_and)?.[0];
  cells.push(ingredients,c(r.cost,n(r.cost)),c(progress??'—'));
  rows.push(row(cells,[k.id,...cells.map(t=>t.text)].join(' ')));
 }
 const headings=units?['Control Unit','Rank','Type','Effect','Amount when active']:['Upgrade Part','Rank','Skill contributions'];
 return html+table(units?'controlUnits':'upgradeParts',[...headings,'Materials','Cost · FC','Story progress (file)'],rows);
}
function sourceInfo(e,d){
 const summary=sourceSummary(d,e.id);
 if(!summary.count)return c('—');
 const levels=summary.levels.map(signed).join(', ');
 const text=summary.count+' item'+(summary.count===1?'':'s');
 return c(text+' · '+levels,`<button class="table-link" data-action="effect" data-id="${e.id}">${text}</button><span class="secondary">${levels}</span>`,summary.count);
}
function japaneseView(d){
 const s=state(),guide=d.guide;
 const filters=select('jpType','Record type',[['','All records'],['pkg','Skill packages'],['effect','Individual effects']],s.jpType??'')+
 select('jpGroup','Function',[['','All functions'],...unique(guide.entries.map(e=>e.group)).sort().map(g=>[g,g])],s.jpGroup??'')+
 select('jpStatus','Assignment',[['','All assignments'],['assigned','Assigned'],['unknown','Unresolved']],s.jpStatus??'');
 const rows=matchingEntries(guide,s).map(e=>{
  const status=e.assigned?'Assigned':'Unresolved';
  const ids=[['skill','Package',e.pkg],['effect','Effect',e.effect]].filter(t=>t[2]);
  const links=ids.map(([kind,label,id])=>`<button class="table-link" data-action="${kind}" data-id="${id}">${label} #${id}</button>`);
  const cells=[c(e.jp,`<span lang="ja">${esc(e.jp)}</span>`),c(e.en,`<strong>${esc(e.en)}</strong><span class="secondary">${esc(e.group)}</span>`),c(e.fn),c(status,pill(status,e.assigned?'verified':'pending')),c(ids.map(([,label,id])=>label+' #'+id).join(' / '),`<div class="row-stack">${links.join('')}</div>`)];
  return row(cells,[...cells.map(v=>v.text),e.group,...e.sources.flatMap(id=>[id,d.skills.find(k=>k.id===id)?.name])].join(' '),'jp-entry');
 });
 return controls(filters+search('Search Japanese, English, NPC or ID…'))+`<p class="legend">These internal records cover behavior, equipment, story flags, PA and bullets. Choose Behavior in the Function filter for the five behavior settings. The 45 packages and 66 effects share a row where they match. Select an ID for profile assignments and linked skills. Assigned means the game lists the record in an NPC profile. Functions are interpretations of the original labels and links.</p>`+table('japanese',['Japanese','English','Function','Assignment','Records'],rows);
}
function guideDetails(g,id,kind){
 const e=g[kind].get(id);
 if(!e)return '';
 const links=e.links.map(x=>`<tr><td>${x.row}</td><td>${x.progress}</td><td>${esc(x.field)}</td><td><button class="table-link" data-action="skill" data-id="${x.pkg}">#${x.pkg}</button></td></tr>`).join('');
 return `<h3>${esc(e.en)}</h3><p>${esc(e.fn)}</p>${!links?notice('No assignment found in the 102 NPC profiles. Other uses remain unconfirmed.',true):`<details class="gear-source" ${e.links.length<=4?'open':''}><summary>NPC profile assignments (${e.links.length})</summary><p>Story progress and field names come from npc_tuning. These are internal profile settings. The field names alone do not establish the gameplay effect.</p><div class="table-wrap"><table><thead><tr><th>Profile</th><th>Story progress</th><th>Field</th><th>Package</th></tr></thead><tbody>${links}</tbody></table></div></details>`}`;
}
function compactNumbers(xs){
 const out=[];
 for(const n of xs){
  if(out.length&&out.at(-1)[1]===n-1)out.at(-1)[1]=n;
  else out.push([n,n]);
 }
 return out.map(([a,b])=>a===b?String(a):a+'–'+b).join(', ');
}
function compoundInfo(k,d){
 const record=d.compounds?.[k.id];
 if(!record)return '';
 if(record.source==='arc')return 'Difficulty '+compactNumbers(Object.keys(record.levels).map(Number));
 if(record.source==='gear')return record.count+' equipment '+(record.count===1?'entry':'entries');
 if(record.source==='upgrade')return 'Absent from all 88 craftable Upgrade Parts';
 if(record.source==='unknown')return 'No equipment, Upgrade Part or Arc match';
 return '';
}
function compoundDetails(k,d){
 const r=d.compounds?.[k.id];
 if(!r)return '';
 if(r.source==='arc'){
  const entries=Object.entries(r.levels).map(([rank,levels])=>`<tr><td>${rank}</td><td>${compactNumbers(levels)}</td></tr>`);
  return `<h3>Abandoned God Arc drops</h3><p>Difficulty and levels available in mission reward pools. See <button class="table-link" data-action="skill-odds" data-id="${k.id}">drop rates for this skill</button>.</p>
  <div class="table-wrap"><table><thead><tr><th>Difficulty</th><th>Skill levels</th></tr></thead><tbody>${entries.join('')}</tbody></table></div>`;
 }
 if(!['upgrade','unknown'].includes(r.source))return '';
 const same=d.skills.filter(x=>x.id!==k.id&&x.name===k.name&&['arc','gear'].includes(d.compounds[x.id]?.source));
 return notice(esc(compoundInfo(k,d))+'. No player source was found in the checked Resurrection data. The internal level templates also exist for test entries, so they do not establish availability.',true)+
 (k.id===300?'<p>Melee Upgrade A gives fixed Combo Master +10 and Oracle −3. The same combination appears in the <a href="https://w.atwiki.jp/ge2rb/pages/200.html" target="_blank" rel="noopener">Rage Burst upgrade list</a>. Resurrection has a separate Combo Master upgrade without that penalty.</p>':'')+
 same.map(x=>`<p>Available entry with the same name and different effects · <button class="table-link" data-action="skill" data-id="${x.id}">${esc(x.name)} #${x.id}</button></p>`).join('');
}

function rewardSkills(loot,rates){
 const [,,topic]=location.hash.split('/');
 const sections=[
  ['mission','Mission rewards','Lucky · Rare Items for All · Reward Rate Up',
   `<p>At Lv10, Lucky and Rare Items for All each add one percentage point to slots with a base chance of 7% or less. Together they turn a 7% slot into 9%. For Rare Items for All, only the strongest eligible team bonus counts.</p>
    <p><strong>Reward Rate Up</strong> multiplies the adjusted chance by 1.01 for ◆ or 1.02 for ◆◆ and ◆◆◆. Two cards add their bonuses before multiplication, up to ×1.04. Chances cap at 100%.</p>
    <p><strong>No NPC allies</strong> adds 1 point at base rates up to 10%, 2 points above 10% through 20%, and 4 points above 20%. This applies before Reward Rate Up. The PC game compares party size with the human player count. Unusual rosters and disconnects remain unverified.</p>
    <p>Eligible slots roll separately. Both mission tables share these settings.</p>
    <a href="#drops/rewards">Aragami mission rewards</a> · <a href="#materials/rewards">Other mission rewards</a>`],
  ['devour','Corpse devours','Greedy · Gourmet · God of Rare Drops',
   `<p><strong>Greedy</strong> adds one draw. <strong>Gourmet</strong> and <strong>God of Rare Drops</strong> each add 1 to every original slot with a weight of 1 through 7. The game adjusts the total weight before calculating the new chances. The drop table assumes Lv10 for all three skills.</p>
    <p>For example, a slot with weight 5 gets weight 7 with both rare bonuses. Its chance is 7 divided by the new total weight. Repeated item entries count together.</p>
    <a href="#drops/devour">View corpse devour rates</a>`],
  ['bonds','Part rewards','Bond Break Reward Up',
   `<p>◆ adds one bonus draw. ◆◆ and ◆◆◆ each add two. Two cards can give two, three or four bonus draws per mission. Ordinary break rates stay the same. Intact parts can supply bonus items if the mission has an eligible pool.</p>
    <p>Each draw picks a registered enemy class uniformly, then a breakable part uniformly, then an item by weight. A class counts once even if several enemies of that class appear. The same class and part can win again. The results screen takes the requested entries from a list of up to ten, assuming space for the rewards.</p>
    <p>On Whirlwind, Simian Larynx has an 18% chance on a tail break and a 6% chance per bonus draw.</p>
    ${livePreyBondTrial()+whirlwindBondTrial()+bandersnatchBondTrial()}
    Compare bonus pools for <a href="#drops/live-prey-pool">Live Prey</a>, <a href="#drops/whirlwind-pool">Whirlwind</a> or <a href="#drops/bandersnatch-pool">Bandersnatch</a>.`],
  ['ignore-bond','Mission tickets','Ignore Bond',ignoreBondGuide()],
  ['consumables','Items & support cards','Get Consumable Items',
   `<p>Eligible team members contribute their skill levels toward a mission requirement of Lv1, 3, 5 or 10. The support card rolls a separate set of items under <strong>Support Bonus Rewards</strong>.</p>
    <p>The PC executable gives ◆ one pass and both ◆◆ and ◆◆◆ two passes. The second pass halves each slot’s chance. Only the two higher tiers have gameplay results here.</p>
    ${cardRolls()+consumableRewards(loot.rewards,rates)}
    <a href="#materials/rewards">View mission reward slots</a>`],
  ['credits','FC payouts','Reward Credits Up',
   `<p>Team levels unlock the bonus roll. Selected cards increase both the clear and bonus amounts by 25% for ◆ or 50% for ◆◆ and ◆◆◆. Two cards add their bonuses, up to 100%. No NPC allies and Reward Rate Up affect the bonus chance.</p>
    ${creditNotes()}<a href="#materials/credits">Calculate FC rewards</a>`],
  ['arcs','Abandoned God Arcs','Abandoned Arc Parts Up · Abandoned Arcs Rare Up',
   `<p><strong>Parts Up</strong> adds one arc for ◆ and two for ◆◆ or ◆◆◆. ${partsUpTrial}</p>
    <p><strong>Rare Up</strong> multiplies pool 1 and 2 weights by 1.07 or 1.15. With two cards the bonuses add before the game rounds each weight down to a whole percent. Pool 0 gets the remainder.</p>
    <a href="#arcs">View arc rates</a> · <a href="#arcs/plus">Check +1 chances</a>`],
  ['rules','Related mechanics','Support Skill Uses +1 · Draws & defeat rewards',
   `<p><strong>Support Skill Uses +1</strong> allows a second selection. All two-card estimates assume two separate offers were available and selected. Offers from the same source can merge.</p>
    <p>Each devour, eligible bond reward or pickup chooses an item by weight. Filters preserve the full pool. The chance of at least one copy in n independent draws with probability p is 1 − (1 − p)ⁿ.</p>
    <p>Defeat rewards roll at mission end independently of devouring. Each eligible defeat gives one draw half the time, two draws one third of the time and three draws one sixth of the time. The game counts up to four defeats per family. The lowest loaded class ID supplies the family pool. In Jewel Hoard, Ogretail defeats use OgreTail_1 (profile 2), even though profiles 3 and 4 have empty lists.</p>`]
 ];
 const q=state().q.trim().toLowerCase();
 const matches=sections.filter(row=>row.slice(1).join(' ').replace(/<[^>]*>/g,' ').toLowerCase().includes(q));
 const cards=matches.map(([key,category,title,body])=>{
  const open=q||key===topic;
  if(q)body=body.replace(/<details class="rate-notes"[^>]*>([\s\S]*?)<\/details>/g,(all,text)=>
   text.replace(/<[^>]*>/g,' ').toLowerCase().includes(q)?'<details class="rate-notes" open>'+text+'</details>':all);
  return `<details class="reward-skill" id="reward-${key}" ${open?'open':''}><summary><span>${category}</span>${title}</summary><div class="reward-body">${body}</div></details>`;
 }).join('');
 return controls(search('Search skills, missions or items…'))+
  `<div class="reward-index">${cards||notice('No matching reward skills. Try a skill name or a mission such as Live Prey.')}</div>`;
}
function skillsView(...data){const s=state();let html=subtabs([['individual','Individual skills'],['compound','Compound skills'],['npc','NPC skills'],['burst','Predator / Burst skills'],['rewards','Drop & Reward Skills'],['unlinked','Unlinked effects']],'mode',s.mode);
 if(s.mode==='rewards')return html+rewardSkills(...data);
 const [d,craft]=data;
 if(s.mode==='npc'){
  html+='<div class="npc-pages">'+subtabs([['regular','NPC abilities'],['japanese','NPC settings (Japanese)']],'npcPage',s.npcPage??'regular')+'</div>';
  if(s.npcPage==='japanese')return html+japaneseView(d);
 }
 if(s.mode==='burst')return html+accessoryTable(d,craft,true);
 if(s.mode==='unlinked'){
  const rows=d.effects.filter(e=>effectVisible(d.usage.get(e.id),'unlinked')).map(e=>{
   const note=reason('effect',e.id)||unlinkedNote(e.id);
   return row([c(e.name,effectLink(e.id,d)),c(e.id),c(e.description||d.guide.effects.get(e.id)?.fn||'No description'),c(note)],`${e.name} ${e.description} ${note} ${e.id}`);
  });
  return html+controls(search('Search effect, ID or code reference…'))+notice('None of these effects has a granting skill package. Code references show where the game reads an effect. They do not establish that a player or NPC can obtain it.',true)+table('unlinked',['Effect','ID','In-game description','Evidence'],rows);
 }
 const npc=s.mode==='npc',individual=s.mode==='individual'||(npc&&['individual','shared','uncertain'].includes(s.npcMode));
 const options=[['packages','NPC ability packages'],['individual','NPC-only effects'],['shared','Shared effects'],['uncertain','Player source unconfirmed']];
 html+=controls((npc?select('npcMode','NPC records',options,s.npcMode):'')+search('Search skill, effect or description…')+(s.mode==='compound'&&showUnused?select('compoundAudit','Availability',[['','All records'],['linked','Player source found'],['missing','No player source (28)'],['legacy','Test or legacy Control Unit']],s.compoundAudit??''):'')+(s.mode==='compound'?check('includeEquipment','Include equipment-linked compounds',s.includeEquipment):''));
 if(npc)html+=notice('NPC abilities can grant effects that players also get from equipment or Abandoned God Arcs. The badge beside each effect shows who can use it. Select the effect to compare sources.',true);
 else if(individual)html+=`<p class="legend">Select an effect to see the exact equipment and skill levels that grant it. Negative levels indicate penalties. Upgrade stages count separately.</p>`;
 if(s.mode==='compound')html+='<p class="legend">306 compounds appear in Abandoned God Arc pools. Include equipment to see 928 more. Select a skill to see its sources and levels. Use Show unused records to review 28 compounds with no player source and 12 test or legacy entries.</p>';
 if(!individual)html+=`<p class="legend">+1 per level gives +5 at Lv.5. A fixed +3 stays +3. Select a package name for raw values or an effect name for its sources.</p>`;
 const rows=individual?d.effects.filter(e=>!d.guide.effects.has(e.id)&&effectVisible(d.usage.get(e.id),npc?s.npcMode:'main')).map(e=>{
  const access=reason('effect',e.id)||d.usage.get(e.id).label;
  const aliases=npc?[]:singleNames(d.usage.get(e.id)).filter(n=>n!==e.name);
  return row([c(e.name,`${effectLink(e.id,d)}<span class="secondary">Effect #${e.id}</span>${aliases.length?'<span class="secondary">Also listed as '+esc(aliases.join(' · '))+'</span>':''}`),c(e.description),c(access,usagePill(access)),sourceInfo(e,d),c('Source',evidenceButton(e))],`${e.id} ${e.name} ${e.description} ${access} ${aliases.join(' ')}`);
 }):(npc?d.skills.filter(k=>!d.guide.packages.has(k.id)&&d.npc.packages.includes(k.id)):compoundSkills(d,s.includeEquipment).filter(k=>{
  if(!showUnused||!s.compoundAudit)return true;
  const kind=d.compounds[k.id].source;
  return ({linked:['arc','gear'],missing:['upgrade','unknown'],legacy:['test','control']})[s.compoundAudit].includes(kind);
 })).map(k=>{
  const components=componentCell(k,d),source=skillSource(k,d),info=compoundInfo(k,d);
  const gearSearch=npc?'':(d.gearBySkill.get(k.id)??[]).map(x=>itemName(x.item.id)).join(' ');
  return row([c(k.name,`<button class="table-link" data-action="skill" data-id="${k.id}">${esc(k.name)}</button><span class="secondary">Package #${k.id}</span>`),c(k.description),components,c(info?source+' · '+info:source,pill(source)+(info?'<span class="secondary">'+esc(info)+'</span>':''))],`${k.id} ${k.name} ${k.description} ${components.text} ${source} ${info} ${gearSearch}`);
 });
 html+=table('skills_'+s.mode+(individual?'Effect':'Package'),individual?['Skill / effect','In-game description','Used by','Player equipment','Evidence']:[npc?'Skill package':'Compound skill','In-game description','Effects and who uses them','Package source'],rows);
 if(npc)return html;
 return html+`<details class="panel"><summary>Sword Master, Attack Up and Survival Instinct</summary><p>Descriptions alone do not establish their arithmetic stage. Conditional activation is separate from additive/multiplicative stacking. Exact scaling, trigger units and attack-specific exceptions are still being checked.</p><p><a href="https://note.com/slv8245/n/nce1647180890" target="_blank" rel="noopener">Original Impulse Edge experiments</a> are a research lead; they are not yet a validated universal formula for this build.</p></details>`;
}
function equipmentView(d,sk,craft){
 const nav=subtabs([...types,'Control Units','Upgrade Parts'].map(t=>[t,t]),'type',state().type);
 if(['Control Units','Upgrade Parts'].includes(state().type))return nav+accessoryTable(sk,craft,state().type==='Control Units');
 const s=state(),pkgs=new Map(sk.skills.map(k=>[k.id,k])),level=Number(s.plus??0);
 const levels=Array.from({length:31},(_,i)=>[i,'+'+i]);
 const shield=types.slice(10).includes(s.type),gun=types.slice(6,10).includes(s.type);
 let html=nav+controls(search('Search equipment, description or innate skill…')+select('plus','Equipment + level',levels,level));
 html+=gradeKey(s.type);
 html+=`<p class="legend">${shield?'Each + level adds 6 to each physical defense.':'Each + level adds 1% of each physical attack value, rounded down per channel. '}${gun?'Gun values use the original game table units. ':''}${!shield&&!gun?'Built-in flat attack skills apply before reinforcement. ':''}Element grades stay fixed. ${level?'Smaller numbers show the +0 value.':''}</p>`;
 const rows=d.filter(r=>r.type===s.type).map(r=>{
  const {stats,base,applied}=reinforced(r,level,pkgs);
  const physical=stats.map((v,i)=>{
   if(i>=3)return statCell(r.type,v,i);
   const label=applied.length&&base[i]!==r.stats[i]?'<span class="secondary">Innate bonus</span>':'';
   return c(v,`<strong>${v}</strong>${level?`<span class="secondary">+0 · ${base[i]}</span>`:''}${label}`,v);
  });
  const skills=r.skills.map(([id,l])=>[id,l,pkgs.get(id)?.name??id]);
  return row([itemCell(r.id,equipmentReason(r.id)),...physical,c(skills.map(([id,l,name])=>`${name} Lv.${l}`).join(' · '),skills.length?`<div class="row-stack">${skills.map(([id,l,name])=>`<span><button class="table-link" data-action="skill" data-id="${id}">${esc(name)}</button> Lv.${l}</span>`).join('')}</div>`:'—'),c(r.shops.length?r.shops.map(x=>n(x.cost)+' FC').join(' / '):'No shop entry'),c('Details',`<button class="table-link" data-action="equipment" data-id="${r.id}">View details</button>`)],`${itemName(r.id)} ${equipmentReason(r.id)} ${r.description} ${skills.map(x=>x[2]).join(' ')}`);
 });
 return html+table('equipment',['Equipment',...statNames.map((name,i)=>i<3?name+(shield?' DEF':'')+' +'+level:name),'Innate skills','Shop price','Recipes / components'],rows);
}
function elementIcon(type,v){
 const g=grade(type,v);
 if(!g)return unknown();
 const d=type==='part'||types.slice(10).includes(type),i=defenseGrades.indexOf(g);
 const meaning=(d?['Very weak','Weak','Neutral','Resistant','Very resistant']:['Very low','Low','Neutral','Strong','Very strong'])[i];
 return `<span class="element-grade grade-${i}" title="${meaning} · file code ${v}" aria-label="${g} · ${meaning}">${g}</span>`;
}
function statCell(type,v,i){return i>=3&&i<=6?c(grade(type,v)??'Unknown',elementIcon(type,v),v??''):c(v??'Unknown',null,v??'');}
function gradeKey(type){
 const defense=type==='part'||types.slice(10).includes(type);
 return '<div class="grade-key">'+(defense?['Very weak','Weak','Neutral','Resistant','Very resistant']:['Very low','Low','Neutral','Strong','Very strong']).map((name,i)=>i<2&&types.slice(0,6).includes(type)?'':`<span><b class="element-grade grade-${i}">${defenseGrades[i]}</b> ${name}</span>`).join('')+'</div>';
}
function movesLabel(r){if(r.contactMVs)return moveName(r)+' · '+r.contactMVs.length+' hitboxes';return moveName(r)+' · #'+r.actionId+' · '+r.baseMV+'%'+([144,170,171,172].includes(r.actionId)?' · Vajra tested':'');}
function butcheryCheck(){
 return `<details class="panel"><summary>Butchery · two concentrated Vajra bullets</summary>
 <p>Both runs started outside Burst. Each bite took 26 HP from the torso. The automatic shot landed during Burst 1. The Type50 run assumes Hammer P and the same damage skills as the first trial.</p>
 <div class="table-wrap"><table><thead><tr><th>Gun</th><th>Target</th><th>Shot damage</th><th>With bite</th></tr></thead>
 <tbody><tr><td>Sniper · Apega II</td><td>Torso</td><td>403</td><td>429</td></tr>
 <tr><td>Assault · Type50 Auto-Gun P</td><td>Head</td><td>3 × (98 + 70) = 504</td><td>530</td></tr></tbody></table></div>
 <p>AragamiWatch recorded 168, 98, 70, 98 and 70. The video separates the first 168 into 98 and 70. The head counter fell by 504. HP went from 75,000 to 74,470 including the bite.</p>
 <p>The <a href="https://w.atwiki.jp/geresurrection/pages/144.html" target="_blank" rel="noopener">Vajra guide</a> describes three exploding shots for Assault. The three pairs fit this pattern. SpitBolt uses 32 and 23 Crush. Multiplying both by 3.05 and rounding to the nearest integer reproduces 98 and 70. This factor fits one setup and includes the gun and hitzone. The Sniper bullet Spike Flash opens with 78 Pierce and has three possible 55 Pierce follow-ups. Only one damage number was observed. The concentration multiplier remains unresolved. To test scaling, keep the same gun type and hitzone while changing only the gun’s stats.</p>
 <a href="GER_Butchery_Trials.csv" download>Download both HP and part-counter traces</a> · <a href="#motions/aragami-bullets">Aragami bullets</a></details>`;
}
const bulletSource=page=>`<a href="https://w.atwiki.jp/geresurrection/pages/${page}.html" target="_blank" rel="noopener">Guide</a>`;
function intervalDetails(b){
 const t=b.timing,ms=units=>Math.round(units*1000/30);
 let html='';
 if(t.chain){
  const measured=observedChains[b.id];
  const power=p=>[p.crush&&p.crush+' Crush',p.pierce&&p.pierce+' Pierce'].filter(Boolean).join(' + ');
  html+=`<h3>${b.id===433?'Communion +30 · 1,182 damage in four hits':measured?'Apega II · 165 damage in four hits':'Possible hits per projectile'}</h3>
  <p><strong>${power(b.parts[0])}</strong> on contact, followed by up to three hits of <strong>${power(b.parts[1])}</strong> each. A follow-up can miss if the shot leaves the target.</p>
  <div class="table-wrap"><table><thead><tr><th>Contact</th><th>Power</th><th>${measured?'Observed':'Estimated'} time</th>${measured?'<th>Frame at 60 fps</th><th>Part</th><th>Damage</th>':''}</tr></thead><tbody>
  ${(measured??prominenceHits).map(({frame,part,loss},i)=>`<tr><td>${i?'Follow-up '+i:'Initial'}</td><td>${power(b.parts[i?1:0])}</td><td>${frame*1000/60} ms</td>${measured?`<td>${frame}</td><td>${part}</td><td>${loss}</td>`:''}</tr>`).join('')}</tbody></table></div>
  ${b.id===433?`<p>Corrosive Hannibal lost 1,182 HP, from 77,792 to 76,610. All four numbers appeared six frames apart at 60 fps. The two scales hits also removed 832 from the bond counter.</p>
  <p>Communion +30 has ×7.42 Pierce and O in both Blaze and Divine. The neck, belly and scales all resist Blaze and have Divine X. The recorded damage matches Divine ×1.15 on every hit.</p>
  <div class="formula">Neck · 99 × 7.42 → 735 × 25% → 184 × 1.15 → 211<br>Belly · 65 × 7.42 → 482 × 25% → 121 × 1.15 → 139<br>Scales · 65 × 7.42 → 482 × 75% → 362 × 1.15 → 416 each</div>
  <p>Round at the gun and defense steps, then drop the fraction after element. With Divine OO the multiplier would be ×1.25 and the total would reach 1,285. Only Divine gives a bonus here. This test cannot distinguish how two simultaneous weaknesses compete.</p>
  <a href="GER_Black_Rage.csv" download>Download the four-hit trace</a>`:measured?`<p>The four counters appeared six frames apart in one 60 fps recording of Hannibal. HP fell from 74,536 to 74,371. The neck lost 24 and the scales lost 141 from both counters.</p>
  <p>Base Apega II has ×1.10 Pierce. Rounding after each step gives 86 × 1.10 → 95, then 95 × 25% → 24 on the neck. Each follow-up gives 57 × 1.10 → 63, then 63 × 75% → 47 on the scales. Both parts resist Blaze. The recorded hits match a ×1.00 elemental response.</p>
  <a href="GER_Prominence_Rage.csv" download>Download the four-hit trace</a>`:
  `<p>This sequence shares the two-unit delay and one-unit damage window seen in Prominence Rage and Black Rage. The 100 ms interval is an estimate for this bullet. Actual contacts can vary.</p>`}`;
 }
 if(b.id===811){
  html+=`<h3>Recorded shots · Prithvi Mata’s tail</h3>
  <p>Noble Dining · Difficulty 10 · Normal state · Burst 1 · No damage boosts. The tail has Blaze XX and Divine X. Both guns have Blaze –. Switching from Andar (Divine O) to Apega II (Divine –) changed which element gave the larger multiplier.</p>
  <div class="table-wrap"><table><thead><tr><th>Gun</th><th>Blaze prediction</th><th>Divine prediction</th><th>Observed</th></tr></thead><tbody>
  <tr><th>Andar +0</th><td>×1.10 · 182</td><td><strong>×1.15 · 191</strong></td><td>147 + 44 = 191</td></tr>
  <tr><th>Apega II +0</th><td><strong>×1.10 · 106</strong></td><td>×1.05 · 101</td><td>72 + 34 = 106</td></tr>
  </tbody></table></div>
  <p>Both shots matched the higher multiplier. Each total adds the Pierce impact (200 MV) and the Crush explosion (114 MV). The tail takes 30% of each. Round after gun scaling and again after defense, then truncate each hit after applying the element.</p>
  <p>AragamiWatch recorded the same losses in HP and the tail counter. Each shot fell within one 109 ms sample. The damage counters appeared one frame apart with Andar and two with Apega II (about 17 and 33 ms at 60 fps). The exact in-game delay remains unknown.</p>
  <a href="GER_Crimson_Torrent.csv" download>Download both shots and damage comparisons</a>`;
 }
 if(b.id===754){
  html+=`<h3>Measured damage numbers · 60 fps</h3>
  <p>Butchery with Type50 Auto-Gun P on the training Vajra’s head. Each pair was 98 then 70. The first frame of each counter is measured relative to the first hit.</p>
  <div class="table-wrap"><table><thead><tr><th>Damage</th><th>Frame</th><th>Gap</th></tr></thead><tbody>
  ${spitFrames.map((v,i)=>`<tr><td>${i%2?70:98}</td><td>${v}</td><td>${i?gaps(spitFrames)[i-1]+' frames · '+Math.round(gaps(spitFrames)[i-1]*1000/60)+' ms':'—'}</td></tr>`).join('')}</tbody></table></div>
  <p>The three 98s appeared 10 and 12 frames apart. This records visible damage in one run. The HP log combined the first pair.</p>`;
 }
 if(t.volley)html+=`<h3>Volley spacing</h3><p>Launch offsets of ${t.volley.join(' / ')} units imply gaps of ${gaps(t.volley).map(ms).join(' / ')} ms at 30 units per second. Travel and contact can change the time between hits.</p>`;
 if(t.stages)html+=`<h3>Beam timing</h3><p>The linked segments have durations of ${t.stages.join(' / ')} units. The file does not establish which segments can damage the same target again.</p>`;
 if(t.local)html+=`<h3>Component delays</h3><p>Stored delays in file order are ${t.local.join(' / ')} units. They depend on parent components, so they cannot be read as a single timeline.</p>`;
 return html||'<p>No repeat-hit interval has been verified. Several components may activate together or under different conditions.</p>';
}
let bulletContext;
function typeOneNote(rows){
 if(!rows?.length)return '';
 return `<p class="type-one-summary"><strong>Type One</strong> ${rows.map(r=>esc(r.style+' · '+r.element+' '+(r.applies?r.base+' → '+r.effective:'· no matching module element'))).join('<br>')}</p>`;
}
function typeOneControls(s,rows,kind='blade'){
 const info=kind==='ie'?'Experimental IE model. Each effect raises its IE grade by two. For mixed elements, check the element selected below.':
  kind==='gun'?'Only matching projectile elements benefit. Neutral shots and status buildup are unchanged.':
  'Each color raises one element by a grade, up to OOO. Other elements stay on the blade. <a href="#calculator/elements">View Vajra tests</a>';
 return `<fieldset class="type-one"><legend>Active Type One effects</legend>
 <div class="type-one-options">${typeOnes.map(t=>check(t.field,t.style+' · '+t.element,s[t.field])).join('')}</div>
 ${typeOneNote(rows)}<p class="compact-note">${info} Include party effects active before this hit. Repeating a color refreshes its duration.</p></fieldset>`;
}
function bulletComparison(ctx){
 const {b,gun,gear,a,tables,s}=ctx;
 const weapons=gear.filter(r=>r.type===gun).sort((x,y)=>itemName(x.id).localeCompare(itemName(y.id)));
 const weapon=weapons.find(r=>r.id===Number(s.bulletWeapon))??weapons.find(r=>r.stats.slice(3).every(v=>v===3))??weapons[0];
 if(!weapon)return '';
 const profiles=a.profiles.filter(p=>p.family===Number(s.bulletTarget)&&knownRes(p.resource));
 const z=displayHitzones(speciesHitzones(a,profiles),s.bulletActive);
 const zones=[...z.primary,...z.additional].filter(r=>r.values.length===9);
 const part=zones.find(r=>r.label===s.bulletZone)??zones[0];
 const targets=new Set(a.profiles.filter(p=>knownRes(p.resource)).map(p=>p.family));
 const choices=core.species.filter(r=>(showUnused||!reason('species',r.id))&&targets.has(r.id));
 const controls=select('bulletWeapon',gun,weapons.map(r=>[r.id,itemName(r.id)]),weapon.id)+
  select('bulletTarget','Target',choices.map(r=>[r.id,r.name]),s.bulletTarget)+
  select('bulletZone','Part',zones.map(r=>[r.label,r.label]),part?.label)+toggle('bulletActive','Activated',s.bulletActive);
 const kinds=unique(b.parts.filter(p=>p.crush||p.pierce).map(p=>p.element));
 const summary=kinds.map(element=>{
  const result=aragamiResponse(tables,weapon,element,part?.values,s);
  if(!result)return '<p>Element data unavailable for this part.</p>';
  const rows=result.channels.map(r=>`<tr><td>${esc(r.element)}</td><td>${r.gun}</td><td>${r.part}</td><td>${r.effective}</td><td>×${(r.percent/100).toFixed(2)}</td></tr>`).join('');
  const winners=result.channels.filter(r=>r.percent===result.percent);
  const chosen=winners.length>1?'Equal response':result.channel??'Neutral';
  const hits=crimsonDamage(b,weapon,part?.values,result.percent);
  const estimate=hits?`<p>Estimated at +0 · ${hits[0]} Pierce + ${hits[1]} Crush = <strong>${hits[0]+hits[1]} damage</strong> if both hit this part.</p>`:'';
  return `<p>${esc(element||'Non-elemental')} · <strong>${chosen} ×${(result.percent/100).toFixed(2)}</strong></p>`+estimate+
   (rows?`<div class="table-wrap"><table><thead><tr><th>Element</th><th>Gun grade</th><th>Part</th><th>Effective defense</th><th>Response</th></tr></thead><tbody>${rows}</tbody></table></div>`:'');
 }).join('');
 return `<h3>Elemental response</h3><div class="toolbar">${controls}</div>${typeOneControls(s,[],'gun')}${summary}
 <p class="compact-note">Each component uses the selected gun’s effective grades for its elements. An attack grade of – still carries that element. Aragami bullets treat O and OO defense as neutral. The highest-priority response applies once per damaging component. For the available base guns this gives the larger multiplier. Other buffs are excluded.</p>`;
}
function changeBulletComparison(field,target){
 if(!bulletContext||!$('#bulletComparison'))return;
 const {s}=bulletContext;
 s[field]=target.type==='checkbox'?target.checked:target.value;
 if(field==='bulletTarget')s.bulletZone='';
 $('#bulletComparison').innerHTML=bulletComparison(bulletContext);
 $('#bulletComparison [data-field="'+field+'"]')?.focus?.({preventScroll:true});
}
async function bulletDetails(id,slot){
 const ar=(await load('aragami-bullets')).find(r=>r.id===Number(id)),i=Number(slot),gun=guns[i],b=ar?.bullets[i];
 if(!b)return;
 const [gear,a,d]=await Promise.all(['equipment','aragami','motion-values'].map(load));
 const dual=b.parts.some(p=>p.element.includes('+'));
 bulletContext={b,gun,gear,a,tables:d.elements,s:{bulletWeapon:b.id===811?11996:b.id===433?12044:12046,bulletTarget:b.id===433?'2':dual?'13':'48',bulletZone:b.id!==433&&dual?'Tail':'Neck',bulletActive:false}};
 const shot=ar.shots[i],named=b.file.toLowerCase().endsWith('_'+gun.toLowerCase());
 const alt=shot?.altPower?'Index power of '+shot.altPower[0]+' Crush / '+shot.altPower[1]+' Pierce. ':'';
 const links=unique([shot?.source,ar.page,14].filter(Boolean)).map(p=>bulletSource(p).replace('>Guide<','>'+(p===14?'Index':'Species guide')+'<')).join(' · ');
 modal(b.name+' · '+speciesName(ar.id)+' / '+gun,`<p>${b.id===811?'The Andar and Apega II recordings confirm this Sniper bullet.':b.id===433?'The Communion +30 recording confirms this Sniper bullet.':b.id===443?'The Apega II recording confirms this Sniper bullet.':named?'The filename identifies this gun.':'Gun inferred from the bullet’s name, pattern and related files.'} ${ar.pattern[i]?'Pattern · '+esc(ar.pattern[i])+(ar.inferredPattern?' (inferred)':''):''}</p>
 <section id="bulletComparison">${bulletComparison(bulletContext)}</section>
 ${intervalDetails(b)}
 <h3>Extracted components</h3><div class="table-wrap"><table><thead><tr><th>Chip</th><th>Crush</th><th>Pierce</th><th>Element</th><th>Status</th><th>References</th></tr></thead><tbody>
 ${b.parts.map(p=>`<tr><td>${p.id}</td><td>${p.crush}</td><td>${p.pierce}</td><td>${esc(p.element||'—')}</td><td>${esc(p.status||'—')}</td><td>${p.refs}</td></tr>`).join('')}</tbody></table></div>
 <p>References count direct entries in this bullet. Copies, alternative triggers and missed contacts can change the number of hits. Status amounts apply to their component.</p>
 <p class="compact-note">Bullet #${b.id} · ${esc(ar.asset+' / '+b.file)}${ar.asset!==ar.model?' · Shared file set':''}</p>
 <h3>Guide comparison</h3><p>${shot?esc([shot.crush+' Crush',shot.pierce+' Pierce',shot.element,shot.status].filter(Boolean).join(' · ')):'No guide power recorded.'} ${esc(alt)}${shot?.altElement?'Index element · '+esc(shot.altElement):''}</p>
 <p>Guide figures may combine components or use different versions. Guide O and OO labels are reported separately from the gun grades above. ${links}</p>`);
 $('#detail').scrollTop=0;
}
function bulletView(data){
 const s=state(),all=bulletRows(data,guns,speciesName,s);
 const choices=data.map(a=>[a.id,speciesName(a.id)]).sort((a,b)=>a[1].localeCompare(b[1]));
 const rows=all.map(({ar,gun,i,type,name,pattern,bullet:b,parts})=>{
  const hint=b.id===755?'403 · torso':b.id===754?'504 · head':'';
  const label=timingLabel(b),element=unique(parts.map(p=>p.element||'—')).join(' / '),status=unique(parts.map(p=>p.status).filter(Boolean)).join(' / ')||'—';
  const power=key=>parts.some(p=>p[key])?parts.map(p=>p[key]||'–').join(' / '):'—';
  const button=`<button class="table-link" data-action="bullet" data-id="${ar.id}" data-gun="${i}">${esc(b.name)}</button>`;
  const note=b.timing.chain?'1 + up to 3 per shot':pattern!=='—'&&ar.inferredPattern?pattern+' (inferred)':pattern;
  const named=b.file.toLowerCase().endsWith('_'+gun.toLowerCase());
  const gunNote=named?'File label':(b.id===811||observedChains[b.id])?'Recorded':'Inferred';
  return row([c(name),c(gun+' · '+gunNote,esc(gun)+(named?'':'<span class="secondary">'+gunNote+'</span>')),
   c(b.name,button+(note!=='—'?'<span class="secondary">'+esc(note)+'</span>':'')+(hint?'<span class="secondary">Butchery · '+hint+'</span>':'')),
   c(power('crush'),null,parts.find(p=>p.crush)?.crush||0),c(power('pierce'),null,parts.find(p=>p.pierce)?.pierce||0),c(element),b.id===794?c(status,esc(status)+'<span class="secondary"><a href="#aragami/kongou-status">119 per contact with Debuff Stacking · recorded</a></span>'):c(status),c(label)],
   [name,gun,b.name,b.file,gunNote,type,pattern,power('crush'),power('pierce'),element,status,label,hint,hint?'Butchery':'',b.id===754?'Spit Bolt':''].join(' '));
 });
 return subtabs([['','All guns'],...guns.map(g=>[g,g])],'agGun',s.agGun??'')+
 controls(select('agSpecies','Aragami',[['','All Aragami'],...choices],s.agSpecies??'')+
 select('agDamage','Damage type',[['','All types'],['Crush','Crush'],['Pierce','Pierce']],s.agDamage??'')+
 select('agTiming','Bullet features',[['','All features'],['chain','Piercing follow-ups'],['volley','Staggered volleys'],['observed','Recorded hits'],['dual','Dual element'],['other','Other delays']],s.agTiming??'')+
 select('agEvidence','Guide comparison',[['','All records'],['reported','Guide available'],['conflict','Guides disagree'],['missing','No guide power']],s.agEvidence??'')+search('Search bullets, Aragami, elements or status…'))+
 `<p class="legend">Select a bullet name to compare gun grades and target parts or inspect hit intervals. <a href="#motions/aragami-bullets/crimson-torrent">Crimson Torrent test</a> · <a href="#motions/aragami-bullets/black-rage">Black Rage test</a> · <a href="#motions/aragami-bullets/hannibal">Prominence Rage test</a>. Slash-separated powers follow the order of distinct damage components in the file. They do not add up to guaranteed damage. Piercing estimates use the measured Hannibal interval. Volley estimates assume 30 units per second.</p>`+
 butcheryCheck()+
 `<details class="panel" id="bulletExport" ${preparedBulletFile?'open':''}><summary>Sources and local bullet export</summary>
 <p>212 English bullet records link to 298 distinct chips in the Resurrection data. Balfa Mata shares Prithvi Mata’s files and Amor uses Boxfish files. Gun labels marked Inferred use the names and patterns in each four-file set. Guide figures appear separately in the details.</p>
 <p>18 files share the piercing sequence. A volley interval describes separate launches. Prominence Rage, Black Rage, Crimson Torrent and SpitBolt have measured damage counter intervals from 60 fps recordings. The 16 other piercing sequences use the 100 ms interval shared by both Hannibal recordings as an estimate.</p>
 <p><a href="https://steamcommunity.com/sharedfiles/filedetails/?id=769461888" target="_blank" rel="noopener">Butchery</a> automatically fires the acquired <a href="https://wikiwiki.jp/ger/プレデタースタイル/一覧" target="_blank" rel="noopener">concentrated bullet</a>.</p>
 <h3>Export English bullet records</h3>
 <p>Select the matching <strong>bin.qpck</strong> from your Resurrection installation. This browser reads the index and 212 small bullet records locally. Nothing is uploaded or changed. The JSON download can be shared for decoding.</p>
 <label for="bulletArchive"><strong>Select bin.qpck</strong></label> <input id="bulletArchive" type="file" accept=".qpck"> <span id="bulletResult" role="status"></span><div id="bulletOutput">${bulletOutput()}</div></details>`+
 sectionTitle('Aragami bullets',searchRows(rows,s.q).length+' combinations')+
 table('aragamiBullets',['Aragami','Gun','Bullet','Crush','Pierce','Element','Status','Interval'],rows,{size:40});
}
const exportName='GER_Aragami_Bullets.json';
let preparedBulletFile=null;
function bulletOutput(){
 if(!preparedBulletFile)return '';
 const {url,json,count}=preparedBulletFile;
 return `<section class="panel"><h3>${count} records ready · ${n(json.length)} characters</h3>
 <p>Save the JSON file and attach it to the chat. The result stays here until you reload or leave the page.</p>
 <div class="toolbar">
 <a class="button" href="${esc(url)}" download="${exportName}">Download JSON</a>
 ${typeof window.showSaveFilePicker==='function'?'<button class="button" data-action="save-bullets">Save as…</button>':''}
 <button class="button" data-action="copy-bullets">Copy JSON</button></div>
 <p id="bulletFeedback" role="status"></p>
 <details id="bulletManual"><summary>Select JSON manually</summary>
 <p>Click the text, press Ctrl+A and Ctrl+C, then paste it into a text editor and save as ${exportName}.</p>
 <textarea aria-label="Bullet JSON" id="bulletText" readonly rows="6" style="width:100%" spellcheck="false">${esc(json)}</textarea></details></section>`;
}
function manualBulletCopy(message){
 const details=$('#bulletManual'),field=$('#bulletText');
 if(!field||!details)return;
 details.open=true;field.focus();field.select();
 $('#bulletFeedback').textContent=message;
}
async function saveBullets(copy){
 const record=preparedBulletFile,feedback=$('#bulletFeedback');
 if(!record||!feedback)return;
 if(copy){
  try{
   await navigator.clipboard.writeText(record.json);
   feedback.textContent='Copied. Paste into a text editor and save as '+exportName+'.';
  }catch{manualBulletCopy('Clipboard access was blocked. Press Ctrl+C to copy the selected text.');}
  return;
 }
 try{
  const handle=await window.showSaveFilePicker({suggestedName:exportName,types:[{description:'JSON',accept:{'application/json':['.json']}}]});
  const stream=await handle.createWritable();
  await stream.write(record.json);await stream.close();
  feedback.textContent='Saved '+handle.name+'.';
 }catch(e){
  if(e.name==='AbortError')feedback.textContent='Save cancelled. Your records are still available.';
  else manualBulletCopy('The browser could not save this file. Press Ctrl+C to copy the selected text.');
 }
}
let hitData=null,hitResults=null,hitRead=0;
async function exportScythe(input){
 const file=input.files?.[0];if(!file)return;
 const serial=++hitRead,status=$('#scytheStatus');
 input.disabled=true;status.textContent='Checking archive…';
 try{
  const data=await readScythe(file,await load('bullet-index'));
  let rows=null;
  try{
   const source=await fetch('GER_Hart_Haken_P.csv');
   if(source.ok)rows=replayScythe(await source.text(),data.tables);
  }catch{/* Retain the verified game data even if the comparison is offline. */}
  if(serial!==hitRead)return;
  hitData=data;hitResults=rows;
  if($('#scytheResult')){
   await render();
   const output=$('#scytheResult');
   if(output){$('#scytheStatus').textContent='Ready to save below.';output.scrollIntoView?.({block:'start'});}
  }
 }catch(error){
  if(serial===hitRead&&$('#scytheStatus'))$('#scytheStatus').textContent=error.message+(hitData?' The previous result is still shown.':'');
 }finally{input.value='';input.disabled=false;}
}
async function copyScythe(){
 const field=$('#scytheText'),feedback=$('#scytheCopyResult');
 if(!field||!feedback)return;
 try{await navigator.clipboard.writeText(field.value);feedback.textContent='Copied JSON.';}
 catch{$('#scytheManual').open=true;field.focus();field.select();feedback.textContent='Press Ctrl+C to copy the selected JSON.';}
}

async function exportBulletData(input){
 const file=input.files?.[0];if(!file)return;
 const status=$('#bulletResult');
 input.disabled=true;status.textContent='Checking archive…';
 try{
  const selected=await collectBullets(file,await load('bullet-index'));
  const json=JSON.stringify(selected),url=URL.createObjectURL(new Blob([json],{type:'application/json'}));
  if(preparedBulletFile)URL.revokeObjectURL(preparedBulletFile.url);
  preparedBulletFile={json,url,count:selected.records.length};
  const target=$('#bulletOutput');
  if(target){target.innerHTML=bulletOutput();$('#bulletExport').open=true;}
  status.textContent='Ready to save below.';
 }catch(error){status.textContent=error.message+(preparedBulletFile?' The previous result is still available.':'');}
 finally{input.value='';input.disabled=false;}
}

function devourFollowups(){
 const cases=dionaeaComparison();
 const hits=[
  ['Butchery','Bite','Torso','Off','120','26'],
  ['Butchery','Concentrated shot','Torso','1','Unknown','403'],
  ['Mobius','Chain','Head','1','10 per hit','22 × 10 = 220'],
  ['Mobius','Separate use','Head','1','10','10'],
  ['Dionaea','After guard','Legs','Off','200','431'],
  ['Dionaea','Ordinary','Belly','1','60','216']
 ];
 return '<details class="panel"><summary>Butchery, Mobius and Dionaea · 27 contacts</summary>'+
 table('followups',['Style','Action','Part','Burst before','MV','Damage'],hits.map(r=>row(r.map(v=>c(v)),'')),{query:false})+
 `<h3>Training Vajra · Hammer P and Apega II</h3>
 <p>No offensive skills. With base Hammer P (109 Crush), Butchery’s 120 MV bite gives 131 attack. The torso passes 20%, giving 26. The shot landed separately during Burst 1 for 403, bringing the total to <strong>429</strong>. See the Butchery comparison above for the Assault trial.</p>
 <p>At Burst 1, Mobius scales 10 MV to 11%. That gives 12 Crush, then 10 damage after 15 head defense. All 23 head contacts dealt 10 each. The repeated 10s in the data refer to the same function. The observed 22-hit chain establishes a lower bound on possible contacts. Vajra lost 659 HP overall, from 75,000 to 74,341.</p>
 <h3>Blitz Hannibal · Dionaea with Overmetal +30</h3>
 <p>The guard against the charge preceded 431 damage at full HP. After losing nearly all HP, the player dealt 216 with Burst 1 and Red Mist + visible. Each hit reduced one part counter by exactly the HP loss. Both parts have 75 Crush defense. Dionaea starts at 60 MV. When the guard registers the counter, it switches to the 200 MV attack. Pick one branch for each contact. The two later function slots control follow-ups. The recorded hits differ in HP and Burst, so the final damage comparison below is an estimate.</p>
 <p>With 1,298 Crush assumed and Sword Master halving damage, fitting the first hit gives a ${cases[0].fitted}% attack scale. For the second, add 10 points for Burst 1, 10 for 【B】Melee ATK and 25 for Red Mist +. The table tests the usual low-HP bonuses on top of those 45 points.</p>`+
 table('instincts',['Survival Instinct','Wild Instinct','Attack scale','Estimate','Observed'],cases.map(r=>row([c(r.survival?'+15':'Off'),c(r.wild?'+30':'Off'),c((r.fitted+r.points)+'%'),c(r.damage),c(216)],'')),{query:false})+
 '<p>Both skills together give the closest result. This comparison assumes ordinary blade rounding and unchanged background bonuses. A matched pair of ordinary bites at full and low HP with the same Burst and Predator effects would isolate the HP change.</p>'+
 '<a href="GER_Devour_Followups.csv" download>Download all 27 contacts (CSV)</a></details>';
}
function vajraDevourTrials(data,d){
 const trialRows=vajraBites.map((t,i)=>{
  const hammer=t.run===4,base=hammer?[0,109,0]:[55,0,24];
  const defense={Head:[65,15,65],Torso:[60,80,20],Cape:[95,95,95]}[t.part];
  const type=hammer?'Boost Hammer':'Short Blade';
  const move=devourMoves(data.styles,type).find(m=>m.styleId===t.id);
  const result=estimate(d.elements,{type,stats:[...base,0,0,0,0]},move,[...defense,2,2,2,2,0,0],{burstLevel:t.burst,swordMaster:!hammer});
  const predicted=result.baseline,scale=result.movePct;
  const name=data.styles.find(x=>x.id===t.id).name;
  return row([c(t.run),c(hammer?'Hammer P':'Knife P'),c(name),c(t.burst?'Level 1':'Off'),c(t.part),c(scale+'%'),c(predicted),c(t.damage),
   c('Replay',`<button class="table-link" data-action="bite-trial" data-id="${i}" aria-label="Replay ${esc(name)} run ${t.run} on the ${t.part.toLowerCase()}">Replay</button>`)],'');
 });
 return `<details class="panel"><summary>Training Vajra · 13 hits across 8 styles</summary>
 <p>All 13 damage values match 100 MV with one extra percentage point applied before MV scaling. Replay a hit to open its loadout and target in the calculator.</p>
 <p>Hammer P +0 has 109 Crush. With no damage skills, Type Two dealt 22 on the torso before Burst. Hell’s Claws and Hawk’s Flight each dealt 24 on the torso at Burst 1. Driving Jaw hit the head for 103. HP fell from 75,000 to 74,827.</p>
 <p>At Burst 1 the scale is 111%. Driving Jaw gives 109 × 1.11 → 121 Crush, then 121 × 0.85 → 103. Omitting the extra point predicts 102. Torso hits alone cannot distinguish these calculations.</p>
 ${table('devourTrials',['Run','Blade','Style','Burst before','Part','Scale','Predicted','Observed','Calculator'],trialRows,{query:false})}
 <p>Runs 1–3 use Knife P +0 with 55 Slash, 24 Pierce and Sword Master. This assumes the same setup for Flying Swallow. The revised formula also accounts for the previously unexplained 14 on the head and 46 on the torso. Cape contacts give little precision because only 5% passes.</p>
 <a href="GER_Devour_Hammer.csv" download>Hammer P log (CSV)</a> · <a href="GER_Devour_Vajra.csv" download>Knife P logs (CSV)</a></details>`;
}

function devourView(data,d){
 const s=state(),modes=unique(data.styles.map(x=>x.mode));
 if(s.devourTest==='Contact')s.devourTest='Contact observed';
 const styles=data.styles.filter(x=>(!s.devourMode||x.mode===s.devourMode)&&(!s.devourTest||devourTest(x)[0]===s.devourTest));
 const rows=styles.map(x=>{
  const {values,explicit}=devourSlots(x),uniqueValues=unique(values);
  const mv=x.id===221?'60 ordinary / 200 counter':x.id===205?'10 per hit':explicit?uniqueValues.join(' / '):'100 (default)',factor=explicit?uniqueValues.map(n=>'×'+(n/100).toFixed(2)).join(' / '):'—';
  const [label,test]=devourTest(x),observed=label==='Contact observed';
  const evidence=label==='Bite matched'?{...x,observations:typeOneBites(x.id)}:observed?{...x,observations:vajraBites.filter(t=>t.id===x.id),defaultMV:100,adjustmentPoints:1,evidence:'Matches recorded contacts. Precision varies by hitzone.'}:x;
  const name=c(x.name,`<strong>${esc(x.name)}</strong><span class="secondary">Style #${x.id}</span>`);
  return row([name,c(x.mode),c(x.rank),c(mv,null,values[0]),c(observed?'×1.00':factor),c(test,`<strong>${label}</strong><span class="secondary">${test}</span>`),c('Records',evidenceButton(evidence))],`${x.name} ${x.id} ${x.mode} ${label} ${test} ${mv}`);
 });
 return controls(select('devourMode','Devour type',[['','All types'],...modes.map(m=>[m,m])],s.devourMode)+
 select('devourTest','Test status',[['','All tests'],['Contact observed','Contact observed (8)'],['Follow-up','Follow-ups recorded (3)'],['Bite matched','Type One bites matched (3)'],['Single value','Verify damage (18)']],s.devourTest)+search('Search Predator Styles…'))+
 sectionTitle('Predator Styles',styles.length+' styles')+
 '<p class="legend">After a successful Type One devour, Fuchsia adds Blaze, Azure adds Freeze, Gilt adds Spark and Azalea adds Divine to party attacks. <a href="#calculator/elements">Replay four bites and 36 strikes on Training Vajra</a>.</p>'+
 notice('Eight styles use the default 100 MV. All 13 recorded hits match when the attack scale includes the extra devour point. The values below exclude bonuses. Separate slots can represent follow-ups.',true)+
 vajraDevourTrials(data,d)+butcheryCheck()+devourFollowups()+
 '<details class="panel"><summary>How to test</summary><p>Use the same neutral blade and target part on the training Vajra, solo with damage skills off. Start each attempt outside Burst. Record HP before and after, part counters, damage numbers and Burst changes. Repeat three times. For Quick, combo and step inputs, keep the opener separate. For a follow-up, record one attempt with the trigger and one without.</p></details>'+
 table('devour',['Predator Style','Type','Rank','Stored MV','Attack scale','Evidence & testing','Records'],rows,{size:40});
}
const moduleEffect=m=>m.crush&&m.pierce?'Crush + Pierce':m.crush?'Crush':m.pierce?'Pierce':m.kind==='Heal'?'Recovery':m.kind==='Control'?'Control':'Decorative';
const moduleVariants=m=>m.variants.length===4&&m.variants.every((v,i)=>v===i)?'All four elements':m.variants.map(variantName).join(' / ');
function moduleView(data){
 const s=state(),range=s.type==='Distance effects';
 const filter=range?'':s.moduleStatus||'';
 const all=modulesFor(data,s.moduleGun).filter(m=>range?distanceKey(m):!filter||(m.buildup&&(filter==='all'||m.variants.includes(Number(filter)))));
 const kinds=unique(all.map(m=>m.kind));
 if(!kinds.includes(s.moduleKind))s.moduleKind='';
 const list=all.filter(m=>(!s.moduleKind||s.moduleKind===m.kind)&&(!s.moduleSize||s.moduleSize===m.size));
 const rows=list.map(m=>{
  const effect=moduleEffect(m),variants=m.buildup&&filter&&filter!=='all'?variantName(+filter):moduleVariants(m),key=distanceKey(m),curve=curveName[key]??'';
  const name=m.name.replace(': ',' · '),gunLabel=m.guns.length===guns.length?'All four':m.guns.join(' / ');
  const link=key?`<button class="table-link range-link" data-action="range-info" data-id="${m.id}" aria-haspopup="dialog">${range?esc(curve):'View distance effect'}</button>`:'';
  const action=m.crush||m.pierce?`<button class="table-link" data-action="model-module" data-id="${m.id}">Calculate</button>`:'';
  const cells=[c(name,`<strong>${esc(name)}</strong>`),c(m.size),c(gunLabel),c(variants),c(effect),c(m.crush),c(m.pierce)];
  if(range)cells.push(c(curve,link));
  else cells.push(c(m.buildup?String(m.buildup):'—',null,m.buildup));
  cells.push(c(!range&&curve?curve:'Source',`<div class="row-stack">${range?'':link}${action}${evidenceButton(m,'Records')}</div>`));
  return row(cells,`${name} ${effect} ${curve} ${m.size} ${variants} ${m.buildup?'status buildup '+m.buildup+' venom poison hold bind':''} ${gunLabel} ${m.guns.join(' ')} ${m.variants.map(variantName).join(' ')} ${m.records.map(r=>r.id+' '+r.chip).join(' ')}`);
 });
 return controls(select('moduleGun','Compatible gun',[['','All guns'],...guns.map(g=>[g,g])],s.moduleGun)+(range?'':select('moduleStatus','Status',[['','All modules'],['all','Status only'],['6','Venom'],['5','Hold'],['4','Bind']],filter))+select('moduleKind','Module family',[['','All families'],...kinds.map(k=>[k,k])],s.moduleKind)+select('moduleSize','Size',[['','All sizes'],...sizeOrder.map(k=>[k,k])],s.moduleSize)+search('Search modules, status, damage type or ID…'))+
 sectionTitle(s.type,searchRows(rows,s.q).length+' entries')+
 `<p class="legend">${range?'Distance effects can scale status buildup when applied to a status hit. The seven stock status rows have no built-in distance curve. Open a curve for a separate buildup example.':'Crush and Pierce show base MV. Buildup is per hit for one selected status. Venom, Hold and Bind have the same value for each size and family.'}</p>`+
 table(range?'distanceEffects':'gunModules',['Module','Size','Guns','Variant','Damage type','Crush MV','Pierce MV',...(range?['Distance effect']:['Buildup / hit']),'Details'],rows)+
 `<p class="compact-note">Gun compatibility flags can include locked or special modules. ${range?'Special module curve assignments are provisional.':'Control, decorative and recovery modules deal no direct damage. Status buildup is separate from HP damage and the target’s threshold. The Debuff/Point-blank name describes a short shot with no built-in distance multiplier. <a href="#calculator/kongou-status">Compare M Debuff with the recorded stacking bonus</a>.'}</p>`;
}
const rangeNotes={
 spread:'Up close, the module retains its base power. At 450 units it deals 90% of base power, falling to 40% at 800 units.',
 mastery:'At point-blank range, the module starts at 150% of base power. It drops from 120% at 200 units to 70% at 250 units.',
 long:'The module starts at 80% of base power, reaches 100% at 1,200 units and rises to 150% at 5,000 units.'
};
function rangeInfo(data,m){
 const key=distanceKey(m),points=data.curves[key],maximum=points.at(-1)[0];
 const rate=x=>rateAt(points,key,x);
 const peak=Math.max(...points.map(([x])=>rate(x)));
 const line=x=>`<div><span>${n(x)}</span><b>${rate(x)}%</b><div class="bar"><div style="width:${rate(x)*100/peak}%"></div></div><b>${n(rate(x)*10)}</b></div>`;
 modal(curveName[key],`<p class="range-module"><strong>${esc(m.size+' · '+m.name)}</strong> · ${esc(moduleVariants(m))}</p>
 <p>${rangeNotes[key]}</p>
 <p class="compact-note">Example with 1,000 base damage before defense and elemental effects.</p>
 <div class="distance-bars range-samples"><div><b>Units</b><b>Rate</b><span></span><b>Damage</b></div>${points.map(([x])=>line(x)).join('')}</div>
 <div class="range-pick"><label for="range-pick">Distance in game units</label><output for="range-pick" id="range-output"></output>
 <input type="range" min="0" max="${maximum}" step="1" value="0" id="range-pick"></div>
 <details><summary>Status buildup example</summary>
 <p>This module has no status. This example applies its curve to a hypothetical status hit. The game multiplies buildup by the distance factor and drops the fraction.</p>
 <label for="range-base">Base buildup per hit</label>
 <select id="range-base">${[...new Set(data.modules.map(v=>v.buildup).filter(Boolean))].sort((a,b)=>a-b).map(v=>`<option value="${v}" ${v===25?'selected':''}>${v}</option>`).join('')}</select>
 <output id="range-status" for="range-pick range-base" aria-live="polite"></output></details>
 <p class="compact-note">Actual reach depends on the bullet. The example isolates distance and excludes special effects such as defense bypass.${key==='spread'?'':' The link between this module and the extracted curve is provisional.'}</p>
 <button class="button" data-action="model-module" data-id="${m.id}" id="range-calc">Calculate at this distance</button>`);
 const slider=$('#range-pick'),base=$('#range-base');
 slider.oninput=()=>{
  const x=Number(slider.value),pct=rate(x);
  $('#range-output').textContent=`${n(x)} units · ${pct}% · ${n(pct*10)} damage`;
  $('#range-status').textContent=` → ${statusAt(Number(base.value),points,key,x)} buildup at ${n(x)} units`;
  $('#range-calc').dataset.distance=slider.value;
 };
 base.onchange=slider.oninput;
 slider.oninput();
 $('#detail').scrollTop=0;
}
function distanceComparison(curve,key,hit,current){
 const max=curve.at(-1)[0],points=unique([...curve.map(p=>p[0]),current]).sort((a,b)=>a-b);
 const hits=points.map(x=>hit(x)),peak=Math.max(1,...hits.map(r=>r.estimate));
 return sectionTitle('Damage over distance',curveName[key])+`<section class="panel"><div class="distance-bars" aria-label="Estimated damage at sample distances">
 <div><b>Distance</b><b>Rate</b><b>Estimated damage</b><span></span></div>${hits.map(r=>`<div class="${r.distance===current?'chosen':''}"><button class="table-link" data-set="gunDistance" data-value="${r.distance}" aria-label="Set distance ${r.distance}">${n(r.distance)}</button><span>${r.pct}%</span><div class="bar"><div style="width:${Math.min(100,100*r.estimate/peak)}%"></div></div><b>${n(r.estimate)}</b></div>`).join('')}</div>
 <p class="compact-note">Select a distance above or enter any value up to ${n(max)} game units. The game interpolates between samples. Actual reach depends on the bullet’s trajectory and lifetime.</p></section>`;
}
function gunStatusInfo(status,plans,rate){
 const note=rate===120?'At Lv. 10, the PC multiplier is slightly below 1.2. The game drops the fraction, giving 29 from 25 and 119 from 100.':rate===100?'No stacking adjustment.':'The game uses single precision and drops fractional buildup.';
 const rows=plans.map(p=>p.hits.length?`<p><strong>Hits needed per application</strong>${plans.length>1?' · '+p.profiles+' profile(s)':''}<br>${p.hits.join(' → ')}<br>Minimum buildup · ${p.minimum.join(' → ')}</p>`:`<p><strong>Immune to normal ${status.name} buildup</strong> · ${p.profiles} profile(s)</p>`).join('');
 return `<p><strong>${status.name} · ${status.buildup} buildup per hit</strong><br>Base ${status.base} · nominal ${rate}% · ${note}</p>${rows}<p class="compact-note">Each number starts from zero after the previous effect expires. Count successful contacts with the same buildup. Perilous affects duration. Special modifiers and temporary immunity can change the result. <a href="#aragami/kongou-status">See the Kongou recording</a></p>`;
}
function gunCalculator(data,d,context){
 const s=state(),{weapon,weapons,ps,parts,key,targetName,hit,canBreak,target}=context;
 const modules=modulesFor(data,s.type).filter(m=>m.crush||m.pierce);
 const featured={Sniper:113,Shotgun:68,Assault:67,Blast:65}[s.type];
 const m=modules.find(r=>String(r.id)===s.module)??modules.find(r=>r.nameId===featured&&r.size==='M')??modules.find(r=>r.nameId===featured)??modules[0];
 s.module=String(m.id);
 const variant=m.variants.find(v=>String(v)===s.variant)??m.variants[0];s.variant=String(variant);
 const curveKey=distanceKey(m),curve=data.curves[curveKey],max=curve?.at(-1)[0]??0;
 const distance=Math.min(max,Math.max(0,Math.round(Number(s.gunDistance)||0)));
 s.gunDistance=String(distance);
 const level=Number(s.gunLevel||0),stats=weapon?reinforced(weapon,level,new Map()).stats:null;
 const typeOne=typeOneSummary(stats,weapon?.type,s,variant);
 const model=x=>stats?gunHit(d.elements,data.curves,m,stats,hit,variant,x,s):null;
 const result=model(distance);
 const rate=100+2*stackingLevel(s);
 const statusKey=statusKeys[variant],profiles=ps.filter(p=>!s.mission||p.resource===s.mission);
 const plans=result?.status?statusPlan(statusKey,statusParameterRows(profiles).find(r=>r.key===statusKey).records,result.status.buildup):[];
 const controls=`<section class="panel"><h2>Gun & target</h2><div class="form-stack">
 ${select('type','Equipment type',types.slice(0,10).map(t=>[t,t]),s.type)}
 ${select('weapon','Weapon',weapons.map(e=>[e.id,markedName(itemName(e.id),equipmentReason(e.id))]),s.weapon)}
 ${select('gunLevel','Equipment + level',Array.from({length:31},(_,i)=>[i,'+'+i]),level)}
 ${select('module','Bullet module',modules.map(r=>[r.id,r.size+' · '+r.name+' · '+moduleVariants(r)]),s.module)}
 ${select('variant','Module variant',m.variants.map(v=>[v,variantName(v)]),variant)}
 ${m.buildup?select('debuffStacking','Debuff Stacking',Array.from({length:11},(_,i)=>[i,i?'Lv. '+i+' · +'+2*i+'%':'Off']),stackingLevel(s)):''}
 ${typeOneControls(s,typeOne,'gun')}
 ${curve?`<div class="control"><label for="gunDistance">Distance in game units (0–${max})</label><input id="gunDistance" type="number" min="0" max="${max}" step="1" data-field="gunDistance" value="${distance}"></div>`:''}
 ${speciesSelect()}${missionSelect(ps.map(p=>p.resource),'Mission / resource','Species overview')}
 ${select('part','Target part',parts.length?parts.map(p=>[key(p),targetName(p)]):[['','No matched part']],s.part)}
 ${toggle('active','Target activated',s.active)}${toggle('broken','Target part broken',s.broken??false,!canBreak)}
 </div></section>`;
 s.scenario={game:core.game,status:'single_module_estimate',...(result?.status?{debuffStacking:stackingLevel(s),nominalStatusRate:rate,statusPlans:plans}:{}),typeOne,gun:weapon?.id,level,stats,cellIds:m.records.filter(r=>r.variant===variant).map(r=>r.id),module:m.name,size:m.size,variant:variantName(variant),species:s.species,mission:s.mission,target:target?targetName(target):null,defense:hit,activated:s.active,broken:s.broken,result};
 let body=`<p>Select a gun and a part with recorded gun defenses to see the estimate.</p>`;
 if(result){
  const e=result.element;
  body=`<div class="formula"><strong>Estimated hit · ${n(result.estimate)}</strong><br>${esc(m.size+' '+m.name)} · ${result.pct}% distance scale<br>${result.physical.join(' + ')} physical × ${(e.percent/100).toFixed(2)} ${e.channel??'neutral'} → ${n(result.estimate)}</div>`+
   (result.status?gunStatusInfo(result.status,plans,rate):'')+
   table('gunBreakdown',['Channel','MV','Gun stat','Base','At range','Defense','After defense'],['Crush','Pierce'].map((name,i)=>row([c(name),c([m.crush,m.pierce][i]),c(stats[i+1]),c(result.attack[i]),c(result.scaled[i]),c(hit[i+7]),c(result.physical[i])])),{query:false})+
   `<p class="compact-note">${e.channel?esc(e.channel)+' · gun '+grade(weapon.type,typeOneGrades(stats,s)[variant])+' against part '+grade('part',hit[variant+3]):'No elemental bonus applied.'} ${curve?'Distance uses the extracted curve for this scenario.':'No distance modifier applied.'}</p>`+
   (curve?distanceComparison(curve,curveKey,model,distance):'')+
   `<button class="button" data-action="save-scenario">Download selected scenario</button>`;
 }
 return notice('Single-module estimate for a first hit. This includes checked Type One effects and excludes other skills, chained hits, charge, critical effects and special defense overrides. The distance curves are verified separately. Their assignment to special modules is provisional.',true)+
 `<div class="grid-two gun-grid">${controls}<section class="panel"><h2>Calculation breakdown</h2>${body} <button class="button" data-action="reset">Reset calculator</button></section></div>
 <p class="legend">For each channel, multiply MV by the gun stat divided by 100 and round. Apply the distance percentage and round again. Apply the corresponding gun defense, round each channel and sum. Multiply by the selected element response and discard the fractional damage.</p>`;
}
function impulseValues(ie){
 const rows=ieTypes.map(t=>{
  const p=impulseCode(ie,t.id);
  const label=t.family?t.label+' · '+t.family:t.label;
  return row([c(label),c(p.channel),c(p.heal?'—':p.powers.join(' + ')),c(p.heal?'—':p.total)],label);
 });
 return sectionTitle('Impulse Edge motion values')+table('impulseValues',['Type','Damage type','MV per hit','Total MV'],rows,{query:false});
}
function impulseCalculator(d,sk,blade,profile,loadout,targetControls,context){
 const s=state(),level=Number(s.ieLevel??0),{hit,target,targetName}=context;
 const {stats,applied}=reinforced(blade,level,new Map(sk.skills.map(k=>[k.id,k])));
 const model=impulseEstimate(profile,stats,hit,s.ieElement,s);
 const typeOne=profile.heal?[]:typeOneSummary(stats,blade.type,s,null,true);
 const elements=model?.choices.length>1?select('ieElement','Element to model',model.choices.map(e=>[e.i,e.label]),model.element.i):'';
 const buffs=check('ieMelee','Melee ATK +10%',s.ieMelee)+check('ieGun','Gun ATK +10%',s.ieGun)+check('ieSpecialist','Melee Atk Specialist +20%',s.ieSpecialist)+check('allOut','All Out Attack +20%',s.allOut)+check('swordMaster','Sword Master',s.swordMaster);
 s.scenario={game:core.game,databaseVersion:core.version,status:'impulse_edge_estimate',typeOne,weaponItemId:blade.id,level,stats,
  action:{name:'Impulse Edge · '+profile.label,channel:profile.channel,powers:profile.powers,op:profile.op,heal:!!profile.heal},
  speciesId:Number(s.species),missionResource:s.mission||null,target:target?{key:s.part,name:targetName(target),resistance:hit,resources:target.resources}:null,
  activated:s.active,broken:!!s.broken,burstLevel:0,conditions:Object.fromEntries(['ieMelee','ieGun','ieSpecialist','allOut','swordMaster'].map(k=>[k,!!s[k]])),result:model,finalDamage:null};
 let breakdown='';
 if(profile.heal)breakdown=notice('GE Chocolate fires a healing shot. Healing and enemy damage are unverified, so no damage estimate is shown.',true);
 else if(!model)breakdown=notice('Choose an Aragami with a mapped part for a damage estimate.',true);
 else {
  const {attack,defense,melee,gun,element,factor,stages,damage}=model;
  const detail=element?element.label+' '+element.blade+' → IE '+element.effective+' vs '+element.part:'No element';
  const fixed=v=>v==null?'Unknown':v.toFixed(2);
  breakdown=`<div class="formula"><strong>Estimated damage · ${damage==null?'Unknown':n(damage)}</strong><br>
   ${stages.length?stages.map(x=>x.damage).join(' + ')+' · all hits on the same part':'No reported elemental multiplier'}<br>
   ${attack} blade attack${applied.length?' including innate stats':''} × (${profile.powers.join(' + ')})% MV<br>
   Melee ×${fixed(melee)} · Gun ×${fixed(gun)}<br>
   ${profile.channel} defense ${defense} · ${Math.max(0,100-defense)}% passes through<br>
   ${detail} · ×${fixed(factor)}</div>
   ${stages.length?`<h3>Damage per contact</h3><div class="table-wrap"><table><thead><tr><th>Hit</th><th>MV</th><th>Attack</th><th>After defense</th><th>After element</th><th>Sword Master</th><th>Damage</th></tr></thead><tbody>
   ${stages.map((v,i)=>`<tr><td>${i+1}</td><td>${v.power}</td><td>${v.scaled}</td><td>${v.physical}</td><td>${v.elemental}</td><td>${!s.swordMaster?'Off':v.tier===3?'×1.20':v.tier===2?'×1.00':'×0.50'}</td><td><strong>${v.damage}</strong></td></tr>`).join('')}
   </tbody></table></div>`:''}
   ${profile.id===13?'<p>Hit 3 uses 90% of the rounded attack from hit 2. This fits the recorded torso and leg hits. The rounding order is inferred. Poison ticks are excluded.</p>':''}
   <p class="compact-note">The two neutral EX trials support these estimates. Other blades, elements and skill combinations still need testing. Specialist reportedly adds to both groups. The model lowers the original blade grade by two and adds two for a matching Type One effect. A newly added element starts at IE grade –. ${elements?'Choose one element to compare. Mixed-element priority remains unresolved.':''}</p>`;
 }
 let html=notice('Impulse Edge uses the selected Long Blade’s type and attack. This estimate assumes no Burst and includes innate flat stats and checked bonuses only.',true)+
  `<div class="grid-two gun-grid"><section class="panel"><h2>Loadout & target</h2><div class="form-stack">
   ${loadout}
   ${select('ieLevel','Equipment + level',Array.from({length:31},(_,i)=>[i,'+'+i]),level)}
   ${profile.heal?'':typeOneControls(s,typeOne,'ie')+targetControls+elements}</div>
   ${profile.heal?'':`<h3>Active bonuses · Level 10</h3><div class="bonus-grid">${buffs}</div>`}
  </section><section class="panel"><h2>Impulse Edge · ${esc(profile.label)}</h2>
   <p>${profile.channel} · ${profile.op} base OP · <a href="#motions/impulse-edge">View motion values</a></p>
   ${breakdown}
   <button class="button" data-action="save-scenario">Download selected scenario</button>
   <button class="button" data-action="reset-ie">Reset Impulse Edge</button>
  </section></div>
  <section class="panel"><h2>Replay a recorded setup</h2>
   <button class="button" data-action="ie-trial" data-id="grave">Graveblade +30 · Vajra</button>
   <button class="button" data-action="ie-trial" data-id="curse">Curse Katana +2 · Kongou</button>
   <p class="compact-note">Each setup loads the blade, reinforcement, target, part and skills from the recording.</p>
  </section>`;
 html+=`<details class="panel"><summary>Recorded damage · Graveblade and Curse Katana</summary>
 <h3>Graveblade: Shadow EX +30 · training Vajra</h3>
 <p>802 Crush, All Out Attack and Sword Master. Three casts produced seven 554 hits on the head and one 14 on the cape. The HP counter fell from 75,000 to 71,108. Eight contacts registered. The three-hit model would give 1,662 on a full head volley.</p>
 <h3>Curse Katana EX +2 · Kongou 02</h3>
 <p>854 Slash with Sunder Up X and reinforcement, Sword Master enabled. The capture file followed Kongou 01. The video overlay for Kongou 02 shows 5,571 → 4,595 → 3,619 HP. The visible 430, 287 and 259 add to 976 per volley. Each volley has a 717 loss followed by 259. The torso retains 30 Gun Pierce defense after breaking.</p>
 <p>Other contacts include 25, 17 and 15 on the tail, 461 and 277 on the legs, and 205, 137 and 123 on the face. After the two torso volleys, seven losses of 17 HP fit the poison model. Other actions and these ticks are excluded from projectile totals.</p>
 <a href="GER_Impulse_Edge.csv" download>Download contact and HP evidence (CSV)</a></details>`;
 return html+`<details class="panel"><summary>OP costs and evidence</summary><p> Bullet appears to cost 4 OP per hit. The videos show about 10.4% of a full bar per Curse Katana shot and 26.1% per Graveblade shot outside Burst. At 115 maximum OP this fits 12 and 30 OP respectively. The second devour video shows 115 OP. The maximum in the Impulse Edge clips is inferred. Curse Katana’s first chip alone suggests 10 OP.</p>
 <h3>How the records match · ${evidenceButton({bladeId:blade.id,typeByte:profile.code,candidateChip:profile.chipId,raw:profile.chip,actions:d.attacks.filter(x=>[80,85].includes(x.actionId))},'Selected blade')}</h3>
 <p>All 252 standard Long Blade descriptions agree with the type byte at offset 60. Adding 3800 to that byte gives a candidate chip whose first physical value agrees with the reported attack for each damaging type. This link is inferred. The two Oracle tables agree across all 15 chips.</p>
 <p>The 100 fields on actions #80 and #85 do not give the projectile power. Follow-up powers, base OP costs and the skill and element model come from <a href="https://note.com/slv8245/n/nce1647180890" target="_blank" rel="noopener">ひのえ’s Resurrection tests</a>. The two recorded EX setups now provide local checks. The rounding order and other types remain provisional.</p></details>`;
}
function motionsView(d,projectiles,extra){
 const s=state(),tabs=[...types.slice(0,6),'Gun modules','Distance effects','Aragami bullets','Devour attacks'];
 if(guns.includes(s.type)){
  s.moduleGun=s.type;
  s.type=s.distanceOnly?'Distance effects':'Gun modules';
  delete s.distanceOnly;
 }
 if(!tabs.includes(s.type))s.type=tabs[0];
 let html=subtabs(tabs.map(t=>[t,t]),'type',s.type);
 if(s.type==='Aragami bullets')return html+bulletView(extra);
 if(s.type==='Devour attacks')return html+devourView(projectiles,d);
 if(['Gun modules','Distance effects'].includes(s.type))return html+moduleView(projectiles);
 if(s.type==='Long Blade'){
  html+=subtabs([['blade','Blade attacks'],['impulse','Impulse Edge']],'longPage',s.longPage??'blade');
  if(s.longPage==='impulse')return html+impulseValues(extra);
 }
 const selected=d.attacks.filter(r=>r.category===s.type),moves=motionRows(selected);
 html+=controls(search('Search attack or action ID…'))+sectionTitle('Base motion values',moves.length+' rows');
 html+='<p class="legend">100 MV scales attack by ×1.00. All six blades have a <a href="https://wikiwiki.jp/ger/各武器の詳細" target="_blank" rel="noopener">Switch attack</a>, a rising slash into gun mode from a grounded combo. Choose the rising slash in the control options. A plain mode change has no attack. Multiple action IDs can belong to one move.</p>';
 if(s.type==='Buster Blade')html+=notice('Parrying Upper has one input. The executable can transition from #110 to #116 during the same move. Both store 100 MV. The transition requires an incoming hit reaction that the move suppresses during its active window. The two records alone do not establish a second damage hit. Charge Crush has two 400 MV releases. Holding the charge through its threshold selects #109, which qualifies for Melee Atk Specialist. The alternate #115 requires a third charge state. No ordinary local input was found for it.',true);
 if(s.type==='Boost Hammer')html+=hammerIntro;
 if(s.type==='Charge Spear'){
  html+=spearIntro;
  html+='<p class="legend"><strong>Backflip</strong> · Mobility only. The guide explicitly describes Backflip as having no attack hitbox. The 100 field on #178 does not produce damage. '+evidenceButton(selected.find(r=>r.actionId===178),'Inspect #178')+'</p>';
 }
 const scythe=s.type==='Variant Scythe';
 const reference=scythe?unpackScythe(d.scythe):null;
 if(scythe)html+=scythePanel(hitData,hitResults,reference,extra?replayScythe(extra,reference.tables):null);
 const rows=moves.map(({r,all,name,ids})=>{
  const multiHit=r.scope==='multi-hit',branch=r.actionId===110,group=all.length>1;
  const basis=r.actionId===144?'140 MV · 3/3 Vajra slams matched':r.actionId===172?'130 MV · 11 Vajra contacts matched':[170,171].includes(r.actionId)?'Serpent Spear EX · Vajra tested':multiHit?'No linked table':branch?'Conditional branch':group?'First record · provisional':'Single-contact estimate';
  const local=scythe&&linkedValues(hitData??reference,all);
  const extra=scythe?scytheHits(r.actionId):'',split=local;
  return row([c(name),c(ids,null,r.actionId),c(split||(multiHit?'—':r.baseMV)),c(multiHit?'—':'×'+(r.baseMV/100).toFixed(2),null,multiHit?null:r.baseMV),c(r.specialist?'Eligible':'—'),c(local?(hitData?'Local file · per hitbox':'Extracted per hitbox'):basis),...(scythe?[c(extra)]:[]),c('Source',evidenceButton(branch?{records:all,transition:'GER.exe 0x01F15489–0x01F15498 checks #110 and conditionally requests #116. The guard trigger is inferred.'}:group?all:r))],[name,ids,...all.map(t=>t.internalName),extra].join(' '));
 });
 return html+table('motionValues',['Attack','Action ID',scythe?'MV per contact':'Base MV','Base scale','Melee Atk Specialist','Calculation',...(scythe?['Hit behavior']:[]),'Evidence'],rows,{size:40})+(scythe?'<details class="panel hit-guide"><summary>Training Vajra · recording details</summary>'+scytheIntro+'</details>':'<p class="compact-note"><a href="data/motion-values.json" download>Download action and elemental data</a></p>');
}
import {trials as typeOneTrials,trialSetup,typeOneBites} from './type-one-trials.js';
function typeOneEvidence(){
 const labels={101:'Type One',121:'Fuchsia',124:'Azalea'};
 const rows=typeOneTrials.map(t=>{
  const name=itemName(t.weapon),style=labels[t.style]??'No devour';
  const cell=p=>t[p]?`<button class="table-link" data-action="type-one-trial" data-id="${t.key}" data-part="${p}" aria-label="Load ${esc(name)} · ${style} · ${p} · ${t[p]} damage">${t[p]}</button>`:'—';
  return `<tr><td>${esc(name)}</td><td>${style}</td><td>${t.style?1:0}</td><td>${cell('Head')}</td><td>${cell('Torso')}</td><td>${cell('Tail')}</td><td>${cell('bite')}</td></tr>`;
 }).join('');
 return sectionTitle('Training Vajra · Type One tests','36 strikes and 4 bites matched')+`<section class="panel">
 <p>Each Light Ground 1 value repeated three times. Each bite hit the torso once, before Burst. Select a damage number to replace the calculator setup with that hit. A dash means no sample.</p>
 <div class="table-wrap"><table><thead><tr><th>Short Blade</th><th>Devour</th><th>Burst on strike</th><th>Head</th><th>Torso</th><th>Tail</th><th>Bite</th></tr></thead><tbody>${rows}</tbody></table></div>
 <p><strong>Serpent Dagger EX</strong> · Fuchsia raised Blaze OO to OOO. Torso damage rose from 460 to 511. Azalea added Divine, raising head damage to 220. The torso still used Blaze for 460. Divine alone would give 426.</p>
 <p><strong>Black Tortoise Blade EX</strong> · Both runs fit All Out Attack with no extra bonus from Adrenaline Rush or Melee Atk Specialist. Burst and Azalea changed together. At Burst 1 without Azalea, the model predicts 284 head, 324 torso and 607 tail. With Azalea, Divine OOO gives ×1.55 on all three parts.</p>
 <p class="compact-note">The replay uses the EX base stats. Damage comes from HP loss and matching part counters. These trials cover melee hits. Gun, Impulse Edge and repeated same-color effects still need separate checks.</p></section>`;
}
function engineElements(d){
 let html=sectionTitle('Elemental response','Extracted from GER.exe')+'<p class="legend">Match the attack grade on the left with the part’s defense across the top. A Type One effect raises its element one grade, including OO → OOO. Repeating a color refreshes the timer. For guns, use the effective grade of the matching projectile element. When several elements apply, the game selects one response by priority. Aragami bullets use the gun’s grade for each enabled element and treat resistant part grades as neutral. For example, Andar’s neutral Blaze against XX gives ×1.10, while its Divine O against X gives ×1.15. The <a href="#motions/aragami-bullets/crimson-torrent">Crimson Torrent tests</a> on Prithvi Mata’s tail matched Divine ×1.15 with Andar and Blaze ×1.10 with Apega II. Both components used the higher multiplier in each test.</p>'+gradeKey('part');
 for(const [kind,names] of [['blade',['-','O','OO','OOO (temporary)']],['gun',['No element',...defenseGrades,'OOO (temporary)']]]){
  const rows=names.map((name,i)=>row([c(name),...d.elements.ids[kind][i].map(id=>{
   const pct=d.elements.percent[id],label='×'+(pct/100).toFixed(2);
   return c(label,`<span class="response-${pct>100?'high':pct<100?'low':'base'}">${label}</span>`,pct);
  })],name));
  html+=sectionTitle(kind==='blade'?'Blade':'Gun')+table('elements_'+kind,['Attack grade',...defenseGrades.map(x=>'Part '+x)],rows,{query:false,size:10});
 }
 return html;
}
function elementResearchView(){
 const s=state();if(!elementReferences[s.elementReference])s.elementReference='guidebook-melee';
 const ref=elementReferences[s.elementReference],grades=defenseGrades.filter(g=>Object.hasOwn(ref.rows,g));
 if(!grades.includes(s.attackGrade))s.attackGrade=grades.includes('OO')?'OO':grades[0];
 if(!defenseGrades.includes(s.defenseGrade))s.defenseGrade='XX';
 const multiplier=referenceMultiplier(s.elementReference,s.attackGrade,s.defenseGrade);
 let html=sectionTitle('Elemental multiplier research','Reference lookup · separate from damage totals');
 html+=`<section class="panel"><p>The multiplier depends on the attacking grade, the part’s resistance grade and the attack class. XX and X on the defending side denote weakness; O and OO denote resistance.</p><div class="toolbar">${select('elementReference','Reference table',Object.entries(elementReferences).map(([id,r])=>[id,r.label]),s.elementReference,true)}${select('attackGrade',ref.attackLabel,grades.map(g=>[g,g]),s.attackGrade)}${select('defenseGrade','Part resistance grade',defenseGrades.map(g=>[g,g]),s.defenseGrade)}</div><p><strong>Reference multiplier: ${multiplier===null?'Unreported':'×'+multiplier.toFixed(2)}</strong></p><p>${esc(ref.note)}</p><p class="compact-note">${esc(ref.source.status)} <a href="${ref.source.url}" target="_blank" rel="noopener">${esc(ref.source.title)}</a></p></section>`;
 html+=table('elementReference',[ref.attackLabel,...defenseGrades.map(g=>'Part '+g)],grades.map(g=>row([c(g),...ref.rows[g].map(v=>c(v===null?'Unreported':'×'+v.toFixed(2),null,v))],g)),{query:false,size:10});
 return html;
}
function damageValidationView(v,d){
 if(!v?.analysis)return '';
 const cases=['single','wide'].flatMap(mode=>chargeScenarios(d,v,109,false,mode).map(x=>({...x,mode}))),gauntlet=v.observations.findIndex(x=>x.id==='gauntlet-broken-1');
 const scenarios=table('chargeStages',['Product precision','Combo Master','Attack scale','Crush before defense','Broken gauntlet · no Hidden Attack','Exact matches'],cases.map(x=>row([
  c(x.mode==='single'?'Single':'Wider'),c('+'+(x.comboStage-1),null,x.comboStage),c(x.percent+'%',null,x.percent),c(n(x.attack),null,x.attack),c(n(x.damage[gauntlet]),null,x.damage[gauntlet]),c(x.matches+' / '+v.observations.length,null,x.matches)
 ],'')),{query:false});
 const rows=replay(v),matches=rows.filter(r=>r.delta===0).length;
 return sectionTitle('Blitz Hannibal · Charge Crush',matches+' of '+rows.length+' matched · fitted example')+`<section class="panel"><p>Overmetal +30 · HP 1 · Burst 3 · positive skills Lv.10 · all four devour skills active.</p>
 <p>The 8,754 intact-head hit implies a working Crush input of 14,590 before defense (8,754 ÷ 0.60). This uses one of the measurements to set the input. The other rows test the order of the remaining steps, assuming pure Crush and neutral element.</p>
 <p>On the broken gauntlet with Hidden Attack, 11,672 becomes 35,016, then 38,518 with the weak-point boost, then 46,222 with Sword Master. The 15,461 repeat is 54 higher than the same-input estimate. A change in combo stage is one possibility. Contact position was unrecorded.</p>
 <details><summary>Can the reported skills account for both gauntlet hits?</summary>
 <p>Assume 1,298 pure Crush, neutral element, 400 MV, release #109 and stamina of at least 25. Before Combo Master, the two precision settings give 280% and 278%. Each row applies one setting to all seven hits. The gauntlet column uses Hidden Attack off.</p>
 ${scenarios}
 <p>At single precision, Combo Master +1 fits six hits and +2 fits the 15,461 repeat. With a wider product the same results require +3 and +4. Neither setting explains both gauntlet readings at a fixed combo.</p>
 <p>The base and active skills give 225 points before Predator effects. At single precision, Melee Specialist adds 15 and the combined Red Mists add 40. A wider intermediate gives 14 and 39 after truncation. The PC executable starts Direct3D without the <a href="https://learn.microsoft.com/en-us/windows/win32/direct3d9/d3dcreate" target="_blank" rel="noopener">precision preservation flag</a>. This favors single precision on the device thread. The gameplay thread’s actual precision at impact was not recorded.</p>
 <p>Normal full charge selects #109. If the windup advances the counter from zero, the release gets +1. In that case six readings fit without earlier strikes under single precision. The seventh could reflect an extra combo step. The original attack stat, counter and stamina at impact remain unverified.</p></details>
 <a href="data/damage-validation.json" download>Measurements and earlier unrounded fit</a></section>`+table('damageValidation',['Part','Hidden Attack','After defense','After Hidden','After booster','After Sword Master','Observed','Observed − fit'],rows.map(r=>row([c(r.part+(r.broken?' (broken)':'')),c(r.hidden?'Yes':'No'),...[r.afterElement,r.afterHidden,r.boosted,r.baseline,r.damage,r.delta].map(x=>c(n(x),null,x))],r.part)),{query:false,size:10});
}
function buildupView(a,d){
 const s=state();
 const blades=types.slice(0,6);
 s.buildBlade??=blades.includes(s.type)&&s.move&&s.move!=='impulse'?s.type:'Long Blade';
 const moves=d.attacks.filter(r=>r.category===s.buildBlade&&usableMove(r));
 const move=moves.find(r=>r.actionId===Number(s.buildMove??s.move))??moves.find(r=>moveName(r)==='Light Ground 1')??moves[0];
 s.buildMove=String(move.actionId);
 const slots=move.contactMVs;
 const mv=slots?slots.reduce((total,v,i)=>total+((s['queue'+i]??true)?v:0),0):move.baseMV;
 const ps=a.profiles.filter(p=>p.family===Number(s.species)&&knownRes(p.resource));
 if(s.mission&&!ps.some(p=>p.resource===s.mission))s.mission='';
 const selected=ps.filter(p=>!s.mission||p.resource===s.mission);
 const stats=statusParameterRows(selected);
 const effects=[['poison','Venom'],['vsgod','Bind'],['hold','Hold']];
 const levels=Array.from({length:11},(_,i)=>[i,i?'Lv. '+i:'Off']);
 const pc=Number(s.buildPC??0);
 const level=key=>Number(s['skill_'+key]??10);
 const power=lv=>meleeBuildup(mv,lv,Number(s.meleeStack??0),s.buildBurst?Number(s.burstStack??0):0,s.buildBurst&&s.debuffUp);
 const summary=[],repeats=[];
 for(const [key,name] of effects){
  const lv=level(key),amount=power(lv);
  const groups=new Map();
  for(const r of stats.find(x=>x.key===key).records){
   const id=[r.threshold,r.increment,r.duration].join('/');
   if(!groups.has(id))groups.set(id,[]);
   groups.get(id).push(r);
  }
  if(!groups.size)groups.set('',[]);
  for(const records of groups.values()){
   const rec=records[0],mins=rec?applications(key,rec):null;
   const immune=mins?.length===0;
   const first=!mins?'Unknown':immune?'Immune':!lv?'Off':!amount?'No buildup':Math.ceil(mins[0]/amount);
   const label=groups.size>1?name+' · '+records.length+' profile'+(records.length===1?'':'s'):name;
   const profile=groups.size>1?c(label,evidenceButton(records,label)):c(label);
   const seconds=Number.isFinite(rec?.duration)&&!immune?Number((challengeValue(rec.duration,pc,'duration')/60).toFixed(3)):'—';
   summary.push(row([profile,c(lv||'Off'),c(amount),c(mins?.[0]??'—'),c(first),c(seconds)],name));
   if(mins?.length)repeats.push(row([profile,c(rec.threshold),c('+'+rec.increment),c(mins.length),c(mins.join(' → ')),c(amount?mins.map(m=>Math.ceil(m/amount)).join(' → '):'—')],name));
  }
 }
 const reference=levels.slice(1).map(([lv])=>row([c(lv),c(5*lv),c(meleeBuildup(mv,lv)),c(power(lv))],String(lv)));
 return `<section class="panel">${sectionTitle('Melee status buildup',mv+' MV · '+esc(moveName(move)))}
 <div class="toolbar">${speciesSelect()}${missionSelect(ps.map(p=>p.resource),'Mission','Species overview')}${select('buildPC','Perilous Challenge',Array.from({length:100},(_,i)=>[i,'+'+i]),pc)}</div>
 <div class="toolbar">${select('buildBlade','Blade type',blades.map(t=>[t,t]),s.buildBlade)}${select('buildMove','Move',moves.map(r=>[r.actionId,movesLabel(r)]),s.buildMove,true)}</div>
 ${slots?`<p>Check only the contacts that hit the same part in one group. The game adds their MVs before applying the skill. Treat separate groups as separate events.</p><div class="toolbar">${slots.map((v,i)=>check('queue'+i,(i?'Contact '+(i+1):'Main')+' · '+v+' MV',s['queue'+i]??true)).join('')}</div><p>${mv?'All checked contacts form one hypothetical event. Actual grouping depends on the hit.':'Select a contact to calculate buildup.'}</p>`:''}
 <div class="toolbar">${effects.map(([key,label])=>select('skill_'+key,label,levels,level(key))).join('')}${select('meleeStack','Debuff Stacking',levels,s.meleeStack??0)}</div>
 <div class="toolbar">${check('buildBurst','Burst active',s.buildBurst)}${select('burstStack','【B】Debuff Stacking',levels,s.buildBurst?s.burstStack??0:0,false,!s.buildBurst)}${check('debuffUp','Debuff Up active (+40%)',s.buildBurst&&s.debuffUp,!s.buildBurst)}</div></section>
 ${sectionTitle('First application',esc(speciesName(Number(s.species)))+' · Perilous +'+pc)}
 ${table('meleeFirst',['Skill','Level','Buildup / event','Minimum buildup','Events to trigger','Duration (s)'],summary,{query:false})}
 <p>Each skill has its own counter. The total must exceed the threshold. At 50 buildup per event, a threshold of 400 takes nine events. Perilous adjusts the duration shown here. Times assume 60 timer units per second.</p>
 ${repeats.length?sectionTitle('Repeat applications','First → last, starting from zero each time')+table('meleeRepeats',['Skill','Base threshold','Increase','Max uses','Minimum buildup each time','Events each time'],repeats,{query:false})+'<p>Count successful events while the effect is inactive. Each number is for that application alone. If there are several profiles, click a skill label to see its mission records.</p>':''}
 ${sectionTitle('Buildup by skill level','Venom · Bind · Hold')}
 ${table('meleeLevels',['Level','Base at 100 MV','At '+mv+' MV without buffs','With selected buffs'],reference,{query:false})}
 <section class="panel hit-guide"><h2>Kongou presets · Whirlwind</h2>
 <p>Difficulty 2 · Wailing Plains · Perilous +0. Choose a blade to load Light Ground 1 and its status settings.</p>
 <div class="table-wrap"><table><thead><tr><th>Load preset</th><th>Skill</th><th>Debuff Stacking</th><th>Buildup / hit</th><th>Threshold</th><th>Trigger hit</th></tr></thead><tbody>
 <tr><td><a href="#calculator/buildup/pickaxe">Poison Pickaxe</a></td><td>Venom 5</td><td>Lv. 10</td><td>26</td><td>350</td><td>14</td></tr>
 <tr><td><a href="#calculator/buildup/yang">Wild Sword: Yang</a></td><td>Hold 5</td><td>Off</td><td>22</td><td>400</td><td>19</td></tr>
 <tr><td><a href="#calculator/buildup/maiden">Iron Maiden II</a></td><td>Bind 5</td><td>Off</td><td>22</td><td>400</td><td>19</td></tr>
 </tbody></table></div>
 <p>All three recordings used Short Blade attacks at 90 MV. The counter carried over between parts. For a 100 MV comparison, load the <a href="#calculator/buildup/kongou">Long Blade Hold Lv. 10 prediction</a>.</p>
 <details><summary>Iron Maiden II · Bind log</summary>
 <p>Each hit added 22 across all five parts despite dealing 41 to 53 HP damage. After 18 contacts the counter was 396. Hit 19 on the legs triggered Bind at 41.578 s. The video showed the weakening message. The timer remained active at 56.140 s and cleared by 56.687 s, consistent with 15 seconds.</p>
 <a href="GER_Whirlwind_Bind.csv" download>Download all 19 Bind contacts (CSV)</a></details>
 <details><summary>Wild Sword: Yang · 22 per contact · Hold on hit 19</summary>
 <p>With Hold Lv. 5 and Debuff Stacking off, each 90 MV contact gave 22 points. The first 18 hits accumulated 396 across the torso, arms, face and legs. The counter stayed on course even across a five-second gap and damage ranging from 45 to 52 HP.</p>
 <p>Hit 19 landed on the arms. Hold triggered, the counter cleared and the video showed the paralysis message. The timer was active at 40.812 s and expired by 41.359 s on the Watch clock, consistent with 3.5 seconds from the 37.594 s hit.</p>
 <a href="GER_Whirlwind_Hold.csv" download>Download all 19 Hold contacts (CSV)</a></details>
 <details><summary>Poison Pickaxe · 26 per contact · Venom on hit 14</summary>
 <p>Short Blade Light Ground 1 and 2 both use 90 MV. Venom Lv. 5 supplies 25 base points. With Debuff Stacking Lv. 10, the PC calculation gives just under 27 and truncates to 26. Each of the first 13 contacts added 26, even as HP damage varied from 30 to 50.</p>
 <p>Hit 13 left 338 points. The torso hit crossed 350 and the counter reset. The next face hit added nothing while Venom was active. Three recorded poison ticks each removed 19 HP.</p>
 <a href="GER_Whirlwind_Venom.csv" download>Download the 15 contacts and 3 poison ticks (CSV)</a></details></section>
 <details class="panel hit-guide"><summary>How the game calculates buildup</summary>
 <p>Each level gives 5 points. Multiply by the move’s MV divided by 100, Debuff Stacking (+2% per level), 【B】Debuff Stacking (+3% per level during Burst) and Debuff Up (×1.4 while active). The PC game uses single precision and drops the fractional part at the end. At 100 MV, skill Lv. 10 and Debuff Stacking Lv. 10 give 59 points.</p>
 <p>The model comes from the melee code. At 90 MV, the recordings check Hold and Bind without Debuff Stacking and Venom with Debuff Stacking Lv. 10. The calculation uses the move’s MV independently of HP damage, weapon attack and hitzone. It excludes devours, Impulse Edge shots and <a href="#motions/gun-modules/status">status bullets</a>.</p></details>`;
}
function calculatorView(eq,sk,a,validation,d,projectiles,ie){
 const s=state(),selected=['elements','formula','buildup','poison'].includes(s.calcTab)?s.calcTab:'calculator';
 s.predatorPrecision??='single';
 const tabs=subtabs([['calculator','Calculator'],['formula','Damage formula'],['elements','Elemental response'],['buildup','Status buildup'],['poison','+99 poison bug']],'calcTab',selected);
 if(selected==='buildup')return tabs+buildupView(a,d);
 if(selected==='poison')return tabs+poisonGuide(a.profiles.filter(p=>knownRes(p.resource)),s.poisonLevel,select,metric);
 if(selected==='elements')return tabs+typeOneEvidence()+engineElements(d)+'<details class="panel"><summary>Earlier guidebook and Impulse Edge comparisons</summary>'+elementResearchView()+'</details>';
 const calculator=damageView(eq,sk,a,validation,d,projectiles,ie);
 return tabs+(selected==='formula'?typeOneNote(s.scenario?.typeOne)+formulaView(s.scenario,esc,itemName,speciesName):calculator);
}
function targetParts(a,s){
 const ps=a.profiles.filter(p=>p.family===Number(s.species)&&knownRes(p.resource));
 if(s.mission&&!ps.some(p=>p.resource===s.mission))s.mission='';
 const profiles=ps.filter(p=>!s.mission||p.resource===s.mission);
 const zones=speciesHitzones(a,profiles);
 const parts=[...zones.shared,...zones.variants].filter(r=>r.partBinding?.partName);
 const key=r=>r.recordKey+'|'+r.variantIndex;
 if(!parts.some(r=>key(r)===s.part))s.part=keyOrEmpty(parts.find(r=>r.partBinding.partName==='Head')??parts[0]);
 function keyOrEmpty(r){return r?key(r):'';}
 const target=parts.find(r=>key(r)===s.part);
 const canBreak=target?.bondStatus==='present'&&defenseValues(target,s.active,true).length===9;
 if(!canBreak)s.broken=false;
 const hit=target?defenseValues(target,s.active,s.broken):[];
 const targetName=r=>r.partBinding.partName+(r.partBinding.state?' · '+r.partBinding.state:'')+(r.variantIndex?' · variant '+(r.variantIndex+1):'');
 return {ps,parts,key,targetName,hit,canBreak,target};
}
function scytheContacts(d,weapon,move,context,s){
 const {parts,key,targetName,target,hit}=context;
 const table=unpackScythe(d.scythe).tables.find(t=>t.id===move.hitTable);
 const options=[['','Selected part'],['miss','Miss']];
 const targets=new Map([['',{part:target,name:target&&targetName(target),def:hit,broken:!!s.broken}]]);
 for(const p of parts){
  for(const broken of [false,true]){
   if(broken&&p.bondStatus!=='present')continue;
   const def=defenseValues(p,s.active,broken);
   if(def.length!==9)continue;
   const id=(broken?'broken:':'')+key(p),name=targetName(p)+(broken?' (broken)':'');
   options.push([id,name]);targets.set(id,{part:p,name,def,broken});
  }
 }
 const hits=table.slots.map(slot=>{
  const field='slotPart'+slot.slot;
  const choice=s[field]==='miss'||targets.has(s[field])?s[field]:'';
  const t=targets.get(choice),miss=choice==='miss';
  const name=slot.shape===2?'Main':'Offset +'+slot.offsetA[2];
  const result=miss?null:estimate(d.elements,weapon,{...move,scope:'base',baseMV:slot.mv,hitbox:true},t.def,s);
  return {field,choice,name,targetKey:t?.part?key(t.part)+String(t.broken):null,slot:slot.slot,mv:slot.mv,miss,part:t?.name,broken:t?.broken,defense:t?.def,result};
 });
 const landed=hits.filter(h=>!h.miss);
 const mode=s.scytheMode??'separate',order=s.scytheOrder??hits.map(h=>h.slot).join(' ');
 const split=scytheGroups(hits,s),total=split?.total??null;
 const contactRows=hits.map(h=>`<tr><td>${h.slot} · ${h.name}</td><td>${h.mv}</td><td>${h.miss?'Miss':esc((h.part||'—')+(h.broken&&!h.choice?' (broken)':''))}</td><td>${h.miss?'0':split?.damage[h.slot]??'—'}</td></tr>`).join('');
 const controls=`<h3>Hitbox targets</h3><p class="compact-note">Select a part or Miss for each hitbox. Group contacts only when they enter the same damage calculation. Different parts always resolve separately.</p>${hits.map(h=>select(h.field,h.slot+' · '+h.name+' · '+h.mv+' MV',options,h.choice)).join('')}
 ${select('scytheMode','Contact grouping',[['separate','Separate hits'],['together','Together by part'],['custom','Custom order and groups']],mode)}
 ${mode==='custom'?`<div class="control wide"><label for="scytheOrder">Hitbox order · separate groups with /</label><input id="scytheOrder" data-field="scytheOrder" value="${esc(order)}"></div><p class="compact-note">Enter every hitbox number once, including misses. Use spaces between numbers. The last hit on each part gets the remainder. Misses are skipped.</p>`:''}
 <button class="button" data-action="reset-contacts">Reset targets and grouping</button>`;
 const output=`<div class="formula"><strong>${total===null?(landed.every(h=>h.result)?'Check the hitbox order. Include each number once.':'Choose a valid part and attack stats'):'Estimated damage · '+n(total)}</strong><br>${landed.length} of ${hits.length} hitboxes · ${landed.reduce((sum,h)=>sum+h.mv,0)} MV</div>
 <div class="table-wrap"><table><thead><tr><th>Hitbox</th><th>MV</th><th>Part</th><th>Damage</th></tr></thead><tbody>${contactRows}</tbody></table></div>
 ${split?groupedNote(split):''}
 <p class="compact-note">Grouping and order depend on contact. Separate hits are the default. Together by part uses the listed order. Replays use a grouping consistent with the recording. Reach and mid-swing state changes are unmodeled.</p>
 <button class="button" data-set="calcTab" data-value="formula">Show calculation</button>
 ${move.actionId===206?'<h3>Replay Training Vajra</h3><p class="compact-note">Load Hart Haken P +0 with 93 Slash and no bonuses. This replaces the current setup.</p><div class="toolbar"><button class="button" data-action="scythe-trial" data-id="1">First pull · 205</button><button class="button" data-action="scythe-trial" data-id="2">Second pull · 216</button><button class="button" data-action="scythe-trial" data-id="torso">All torso · recorded 192</button><button class="button" data-action="scythe-trial" data-id="cape">Heavy Aerial · recorded 8</button></div>':''}`;
 return {controls,output,hits,total,split};
}
function resetContactTargets(s){delete s.scytheOrder;delete s.scytheMode;for(let i=1;i<=6;i++)delete s['slotPart'+i];}
function scytheTrial(trial){
 const order=trial==='1'?['Body','Head','Body','Body','Hindfoot','Tail']:['Hindfoot','Head','Body','Body','Tail','Tail'];
 delete states.calculator;
 const s=state();
 Object.assign(s,{type:'Variant Scythe',calcTab:'calculator',move:'206',weapon:'11818',species:'1',mission:'156_Training_NormalRank02',part:'Tiger_Body_Default|0'});
 if(trial==='torso'||trial==='cape'){
  Object.assign(s,{scytheMode:'custom',scytheOrder:trial==='cape'?'2 1':'2 / 1 3 4 5 6'});
  if(trial==='cape')Object.assign(s,{move:'210',part:'Tiger_Cloack_Default|0'});
  return;
 }
 order.forEach((name,i)=>s['slotPart'+(i+1)]='Tiger_'+name+'_Default|0');
}

function damageView(eq,sk,a,validation,d,projectiles,ie){
 const s=state(),weapons=eq.filter(e=>e.type===s.type);
 if(!weapons.some(e=>String(e.id)===s.weapon))s.weapon=String(weapons.find(e=>!equipmentReason(e.id))?.id??weapons[0]?.id??'');
 const weapon=weapons.find(e=>String(e.id)===s.weapon);
 const context=targetParts(a,s);
 const {ps,parts,key,targetName,hit,canBreak,target}=context;
 if(types.slice(6,10).includes(s.type))return gunCalculator(projectiles,d,{weapon,weapons,ps,parts,key,targetName,hit,canBreak,target});
 const moves=[...d.attacks.filter(r=>r.category===s.type&&usableMove(r)),...devourMoves(projectiles.styles,s.type)];
 const edge=s.type==='Long Blade'&&weapon?impulse(ie,weapon.id):null;
 const usingIE=!!edge&&s.move==='impulse';
 if(!usingIE&&!moves.some(m=>String(m.actionId)===s.move))s.move=String((moves.find(m=>m.actionId===109)??moves[0])?.actionId??'');
 const move=moves.find(m=>String(m.actionId)===s.move);
 const options=moves.map(m=>[m.actionId,m.devour?'Devour · '+m.name+' · '+m.baseMV+' MV':movesLabel(m)]);
 if(edge)options.push(['impulse','Impulse Edge · '+edge.label]);
 const loadout=select('type','Equipment type',types.slice(0,10).map(t=>[t,t]),s.type)+
  select('weapon','Weapon',weapons.map(e=>[e.id,markedName(itemName(e.id),equipmentReason(e.id))+(usingIE?' · '+(impulse(ie,e.id)?.label??'Unknown'):'')]),s.weapon)+
  select('move','Attack',options,s.move);
 const targetControls=`${speciesSelect()}${missionSelect(ps.map(p=>p.resource),'Mission / resource','Species overview')}
 ${select('part','Target part',parts.length?parts.map(p=>[key(p),targetName(p)]):[['','No matched part']],s.part)}
 ${toggle('active','Target activated',s.active)}${toggle('broken','Target part broken',s.broken??false,!canBreak)}`;
 if(usingIE)return impulseCalculator(d,sk,weapon,edge,loadout,targetControls,context);
 const flatCrush=({11247:800,11248:896,11249:999})[weapon?.id];
 const useCrush=!!(move&&flatCrush&&s.innateCrush&&!s.manualBasis);
 if(!move?.specialist)delete s.specialist;
 if(!move?.aerialFlag)delete s.airAtk;
 const multi=move?.scope==='multi-hit'?scytheContacts(d,weapon,move,context,s):null;
 const result=multi?null:estimate(d.elements,weapon,move,hit,useCrush?{...s,manualBasis:true,basis0:0,basis1:flatCrush,basis2:0}:s);
 const skill=sk.skills.find(k=>String(k.id)===s.skill&&!sk.npc.packages.includes(k.id));

 const profile=s.mission||null;
 const typeOne=typeOneSummary(weapon?.stats,weapon?.type,s);
 s.scenario={game:core.game,databaseVersion:core.version,typeOne,status:move?.devour?'devour_contact':'ordinary_blade_baseline',weaponItemId:weapon?.id,speciesId:Number(s.species),missionResource:profile,target:target?{key:s.part,name:targetName(target),resistance:hit,resources:target.resources}:null,activated:s.active,broken:!!s.broken,action:move?{...move,name:moveName(move)}:null,inspectedSkill:skill?.name??null,manualBasis:!!s.manualBasis,innateCrush:useCrush,conditions:Object.fromEntries([...boosts.map(b=>b[0]),'swordMaster','hidden','weakBooster','meleePredator','mist','mistPlus'].map(k=>[k,!!s[k]])),burstLevel:Number(s.burstLevel||0),comboStage:Number(s.comboStage||1),predatorPrecision:s.predatorPrecision??'single',result,finalDamage:null};
 if(multi)Object.assign(s.scenario,{status:'scythe_contacts',contacts:multi.hits,estimatedDamage:multi.total,split:multi.split});
 let html=multi?notice('Choose the parts struck by each hitbox. The total assumes every selected hit lands once. <a href="#motions/scythe">See hitbox positions</a>',true):notice('Single-hit blade estimate. The default uses raw equipment stats with no upgrades or automatic skill effects. Select active bonuses below. Final in-game damage can differ.',true);
 if(move?.devour)html+=`<p class="legend">${move.styleId===221?'Dionaea uses 60 MV for an ordinary bite and 200 MV on a qualifying guard counter. ':''}One devour hit with the extra point applied before MV scaling. Use the Burst level and effects active before contact. Apply a new Type One effect to subsequent attacks. Separate shots and extra hits are excluded. Other skill combinations remain estimates. <a href="#motions/devour">Recorded hits</a></p>`;
 if(s.type==='Long Blade')html+='<p class="legend"><a href="#calculator/impulse-edge">Use Impulse Edge for this blade</a></p>';
 html+=`<div class="grid-two"><section class="panel"><h2>Loadout & target</h2><div class="form-stack">
 ${loadout}${typeOneControls(s,typeOne)}${targetControls}${multi?.controls??''}
 ${move&&flatCrush?check('innateCrush','Use innate Lv.10 Crush only ('+flatCrush+', before upgrades)',useCrush,!!s.manualBasis):''}
 ${move?check('manualBasis','Enter physical attack manually',!!s.manualBasis):''}
 ${move&&s.manualBasis?statNames.slice(0,3).map((name,i)=>`<div class="control"><label for="basis${i}">${name} before bonuses</label><input type="number" id="basis${i}" data-field="basis${i}" min="0" max="32767" step="1" value="${esc(s['basis'+i]??'')}"></div>`).join(''):''}
 </div></section><section class="panel"><h2>Calculation breakdown</h2>
 ${multi?multi.output:result?`<div class="formula"><strong>Estimated hit · ${n(result.baseline)}</strong><br>${esc(moveName(move))} · ${move.baseMV} MV × ${result.bonus.percent}% → ${result.movePct}%<br>${result.subtotal} physical × ${(result.element.percent/100).toFixed(2)} ${result.element.channel??'neutral'} → ${n(result.afterElement)}<br>Physical class ${result.tier} ${['(hard)','(resistant)','(normal)','(weak point)'][result.tier]} · score ${result.score??'—'}<br>After Hidden Attack ${n(result.afterHidden)} · after booster ${n(result.boosted)} · after Sword Master ${n(result.baseline)}</div>
 <p>${result.bonus.applied.map(([label,v])=>esc(label)+' +'+v+'%').join(' · ')||'No attack percentage bonuses'}</p>`:notice(!move?'Bullet module damage is unresolved. The elemental lookup is available below.':!target?'Choose a matched part.':'Enter all three physical values between 0 and 32767, with at least one positive value. For Overmetal, select its innate Crush or enter the upgraded physical stats manually.')}
 ${!multi&&weapon&&hit.length?table('breakdown',['Channel','Weapon','Part','Scaled','After defense'],statNames.map((name,i)=>!move&&i<3?null:row([c(name),i<3?c(result?.basis[i]??weapon.stats[i]):s[typeOnes[i-3].field]?c(grade(weapon.type,weapon.stats[i])+' → '+grade(weapon.type,weapon.stats[i]+1)):statCell(weapon.type,weapon.stats[i],i),statCell('part',hit[i],i),c(result?.attack[i]??'—'),c(result?.physical[i]??'—')],name)).filter(Boolean),{query:false}):''}
 <p class="compact-note">Part grades run from XX (very weak) to OO (very resistant). Only the selected elemental response applies to the physical sum.</p>
 <button class="button" data-action="save-scenario">Download selected scenario</button> <button class="button" data-action="reset">Reset calculator</button></section></div>`;
 if(move){
  html+=sectionTitle('Active bonuses','Level 10 · enable only when triggered')+`<section class="panel"><div class="toolbar">${select('burstLevel','Burst level',[0,1,2,3].map(v=>[v,String(v)]),s.burstLevel??'0')}${select('comboStage','Combo stage',[1,2,3,4,5].map(v=>[v,String(v)]),s.comboStage??'1')}</div><div class="bonus-grid">${boosts.map(([k,label,pct])=>{
   const disabled=(!Number(s.burstLevel)&&['burstAtk','airAtk','burstCombo'].includes(k))||(k==='specialist'&&!move.specialist)||(k==='airAtk'&&!move.aerialFlag);
   return check(k,label+(pct?' (+'+pct+'%)':''),!disabled&&!!s[k],disabled);
  }).join('')}</div>
  ${weapon?.id===11820?'<p class="compact-note"><strong>Hart Haken II</strong> includes Combo Master Lv. 10 through Reaper III. Check Combo Master and select the current combo stage to include it. <a href="#motions/scythe">See the Vajra test</a></p>':''}
  <h3>Active devour skills</h3><div class="bonus-grid">${[['mist','Red Mist'],['mistPlus','Red Mist +'],['meleePredator','Melee Specialist'],['weakBooster','Vs. Weak Point Booster']].map(([k,label])=>check(k,label,!!Number(s.burstLevel)&&!!s[k],!Number(s.burstLevel))).join('')}</div>
  ${Number(s.burstLevel)&&(s.mist||s.meleePredator||s.mistPlus)?'<div class="toolbar">'+select('predatorPrecision','Predator rounding assumption',[['single','Single precision · 15 → 15'],['wide','Wider product · 15 → 14']],s.predatorPrecision??'single')+'</div>':''}
  <h3>Conditional damage</h3><div class="bonus-grid">${check('hidden','Hidden Attack triggered',!!s.hidden)}${check('swordMaster','Sword Master',!!s.swordMaster)}</div>
  <p class="compact-note">Burst adds 10, 15 or 20 percentage points. Each Combo Master adds 1–4 points from stages 2–5. Specialist uses the ordinary action check. Aerial eligibility uses the move flag. The game can also check airborne state. Red Mist effects combine before conversion. With extended precision, 15 and 40 can truncate to 14 and 39. Single precision retains 15 and 40. The recordings do not establish which setting was active. These contributions assume the selected effects are active.</p>
  ${[170,171].includes(move.actionId)?'<p class="compact-note">Serpent Spear EX gave 21 then 23 on the cape. <a href="#motions/spear">See the Vajra test</a></p>':''}
  ${move.actionId===172?'<p class="compact-note">The same 130 MV contact landed alone and after one or two Light Aerial attacks. <a href="#motions/spear">See the Vajra test</a></p>':''}
  ${move.actionId===144?'<p class="compact-note">Hammer P matched 140 MV with zero, one and two Light Aerial swings before the slam. <a href="#motions/hammer">See the Vajra test</a></p>':''}
  ${move.name==='Charge Crush'?'<p>Both release records have 400 base MV. #109 qualifies for Melee Atk Specialist in the ordinary check. #115 skips that check. Use #109 for a normal full charge. The zero-damage windup can advance Combo Master by one before release. For a fresh charge, compare stage 2 with stage 1. The PC charge routine advances to state 2 and stays there while held. #115 requires state 3, which has no identified local combat input.</p>':''}
  <details ${skill?"open":""}><summary>Equipment skills & reference descriptions</summary><p>These selections are for inspection only. Only checked bonuses above affect the estimate.</p>${weapon?.skills.map(([id,l])=>`<button class="table-link" data-action="skill" data-id="${id}">${esc(sk.skills.find(k=>k.id===id)?.name??id)} · Lv.${l}</button>`).join(' ')||'No linked skills'}${select('skill','Inspect a skill',[['','None'],...sk.skills.filter(k=>!sk.npc.packages.includes(k.id)).map(k=>[k.id,markedName(k.name,reason('skill',k.id))])],s.skill??'')}${skill?'<p>'+esc(skill.description)+' '+esc(componentText(skill,sk))+'</p>':''}</details></section>`;
 }
 return html+damageValidationView(validation,d);
}
async function render(){const serial=++renderSerial;const focused=document.activeElement?.id;const selection=focused==='search'?[$('#search').selectionStart,$('#search').selectionEnd]:null;const s=state();let html;
 try{
  const needs={aragami:['aragami','activation-flags','defense-actions','defense-states'],drops:['loot','arc-rates','material-rates'],materials:['loot','arc-rates','material-rates','maps'],crafting:['crafting'],arcs:['arcs','skills','arc-rates'],skills:s.mode==='rewards'?['loot','material-rates']:['skills','crafting'],equipment:['equipment','skills','crafting'],motions:s.type==='Variant Scythe'?['motion-values','projectiles','scythe-replay']:s.type==='Aragami bullets'?['motion-values','projectiles','aragami-bullets']:s.type==='Long Blade'&&s.longPage==='impulse'?['motion-values','projectiles','impulse-edge']:['motion-values','projectiles'],calculator:['equipment','skills','aragami','damage-validation','motion-values','projectiles','impulse-edge']}[tab];const datasets=await Promise.all(needs.map(load));if(serial!==renderSerial)return;evidences={};nextEvidence=0;for(const k of Object.keys(tables))delete tables[k];
  html=({aragami:aragamiView,drops:dropsView,materials:materialsView,crafting:craftingView,arcs:arcsView,skills:skillsView,equipment:equipmentView,motions:motionsView,calculator:calculatorView}[tab])(...datasets);
  $('#main').innerHTML=title()+html;document.title=`${sections.find(x=>x[0]===tab)[1]} · Resurrection Database`;
  if(rewardFocus&&tab==='skills'&&s.mode==='rewards'){
   if(/^[a-z-]+$/.test(rewardFocus)){
    const group=$('#reward-'+rewardFocus);
    (group?.querySelector?.('.rate-notes[open]')||group)?.scrollIntoView?.({block:'start'});
   }
   rewardFocus='';
  }
  if(scrollHitzones&&tab==='aragami'){scrollHitzones=false;$('.hz-section')?.scrollIntoView({block:'start'});}
  if(focused==='search'&&$('#search')){$('#search').focus({preventScroll:true});$('#search').setSelectionRange(...selection);}
  try{localStorage.setItem('ger-browser-filters',JSON.stringify(states));}catch{}
 }catch(error){if(serial===renderSerial)$('#main').innerHTML=title()+notice(esc(error.message))+`<button class="button" data-action="retry">Retry loading</button>`;console.error(error);}
}
let scrollHitzones=false;
let rewardFocus='';
function navigate(name){
 const guide=name.replace(/^(drops|materials)\/ignore-bond$/,'skills/rewards/ignore-bond')
  .replace(/^drops\/(whirlwind|bandersnatch|live-prey)$/,'skills/rewards/bonds/$1')
  .replace(/^materials\/rewards\/(whirlwind|bandersnatch|live-prey|live-prey-card)$/,'skills/rewards/consumables/$1');
 if(guide!==name)history.replaceState(null,'','#'+guide);
 rewardFocus='';
 if(/^skills\/rewards(?:\/|$)/.test(guide)){
  tab=name='skills';
  Object.assign(state(),{mode:'rewards',q:'',pages:{}});
  rewardFocus=guide.split('/')[2]||'';
 }
 const hz=name.match(/^aragami\/hitzones\/(\d+)\/([a-z]+)(\/active)?$/);
 scrollHitzones=!!hz;
 if(hz&&core.species.some(p=>p.id===Number(hz[1]))&&(showUnused||!reason('species',+hz[1]))){
  tab=name='aragami';Object.assign(state(),{species:hz[1],hitzoneState:hz[2],active:!!hz[3],mission:'',spawn:'',q:'',pages:{}});
 }
 if(name==='aragami/kongou-status'){tab=name='aragami';Object.assign(state(),{species:'6',mission:ocean,spawn:'2',slot:'0',active:false,perilous:'99',q:'',pages:{}});}
 if(name==='calculator/kongou-status'){
  tab=name='calculator';delete states.calculator;
  Object.assign(state(),{type:'Assault',module:'208',variant:'4',debuffStacking:'10',species:'6',mission:ocean,calcTab:'calculator'});
 }
 if(name==='aragami/kongou-99'){tab=name='aragami';Object.assign(state(),{species:'6',mission:'032_Step_NormalRank02',spawn:'3',slot:'0',perilous:'99',q:'',pages:{}});}
 if(name==='aragami/balfa-99'){tab=name='aragami';Object.assign(state(),{species:'148',mission:'437_Ship_DLCMission12',spawn:'2',slot:'0',perilous:'99',q:'',pages:{}});}
 if(name==='motions/impulse-edge'||name==='motions/long-blade'){
  const longPage=name==='motions/impulse-edge'?'impulse':'blade';
  tab=name='motions';Object.assign(state(),{type:'Long Blade',longPage,q:'',pages:{}});
 }
 if(name==='skills/compound'){tab=name='skills';Object.assign(state(),{mode:'compound',q:'',pages:{}});}
 if(['motions/aragami-bullets','motions/aragami-bullets/hannibal','motions/aragami-bullets/black-rage','motions/aragami-bullets/crimson-torrent'].includes(name)){
  const source=name.endsWith('/crimson-torrent')?'30':name.endsWith('/hannibal')?'48':name.endsWith('/black-rage')?'2':'';
  tab=name='motions';Object.assign(state(),{type:'Aragami bullets',agSpecies:source,agGun:source?'Sniper':'',agDamage:'',agTiming:'',agEvidence:'',q:'',pages:{}});
 }
 if(name==='motions/devour'){tab=name='motions';Object.assign(state(),{type:'Devour attacks',devourTest:'',devourMode:'',q:'',pages:{}});}
 if(name==='motions/spear'){tab=name='motions';Object.assign(state(),{type:'Charge Spear',q:'',pages:{}});}
 if(name==='motions/hammer'){tab=name='motions';Object.assign(state(),{type:'Boost Hammer',q:'',pages:{}});}
 if(['motions/gun-modules','motions/gun-modules/status','motions/distance-effects'].includes(name)){
  const type=name.endsWith('distance-effects')?'Distance effects':'Gun modules',moduleStatus=name.endsWith('/status')?'all':'';
  tab=name='motions';Object.assign(state(),{type,moduleStatus,moduleKind:'',moduleSize:'',moduleGun:'',q:'',pages:{}});
 }
 if(name==='motions/scythe'){tab=name='motions';Object.assign(state(),{type:'Variant Scythe',q:'',pages:{}});}
 if(['calculator/scythe-cape','calculator/scythe-torso'].includes(name)){const trial=name.split('-').at(-1);tab=name='calculator';scytheTrial(trial);}
 if(name==='calculator/scythe'){tab=name='calculator';scytheTrial('1');}
 if(name==='calculator/impulse-edge'){tab=name='calculator';Object.assign(state(),{type:'Long Blade',move:'impulse',calcTab:'calculator'});}
 if(['kongou','pickaxe','yang','maiden'].some(key=>name==='calculator/buildup/'+key)){
  const setup=name.split('/').at(-1),long=setup==='kongou';
  tab=name='calculator';
  Object.assign(state(),{calcTab:'buildup',species:'6',mission:'032_Step_NormalRank02',spawn:'',part:'',buildBlade:long?'Long Blade':'Short Blade',buildMove:long?'64':'32',buildPC:'0',skill_poison:setup==='pickaxe'?'5':'0',skill_hold:long?'10':setup==='yang'?'5':'0',skill_vsgod:setup==='maiden'?'5':'0',meleeStack:setup==='pickaxe'?'10':'0',burstStack:'0',buildBurst:false,debuffUp:false,pages:{}});
 }
 if(name==='calculator/buildup'){tab=name='calculator';state().calcTab='buildup';}
 if(name==='calculator/poison'){tab=name='calculator';state().calcTab='poison';}
 if(name==='calculator/elements'){tab=name='calculator';state().calcTab='elements';}
 if(name==='calculator/formula'){tab=name='calculator';state().calcTab='formula';}
 if(name==='arcs/plus'){tab=name='arcs';state().mode='plus';}
 else if(name==='arcs'){tab=name;if(state().mode==='plus')state().mode='default';}
 if(name==='drops/live-prey-pool'){
  tab=name='drops';
  Object.assign(state(),{mode:'default',species:'142',dropDifficulty:'14',mission:'266_EDEN_after_NormalRank11',method:'Bond-break pool',bondUp:'2+2',rewardDefinition:'',q:'',pages:{},sorts:{},entered_266_EDEN_after_NormalRank11_2:true});
 }
 if(name==='drops/bandersnatch-pool'){
  tab=name='drops';
  Object.assign(state(),{mode:'default',species:'148',dropDifficulty:'14',mission:'437_Ship_DLCMission12',method:'Bond-break pool',bondUp:'2+2',rewardDefinition:'',q:'',pages:{},sorts:{}});
 }
 if(name==='drops/whirlwind-pool'||name==='drops/whirlwind-pair'){
  const pair=name==='drops/whirlwind-pair';
  tab=name='drops';
  Object.assign(state(),{mode:'default',species:'6',dropDifficulty:'2',mission:'032_Step_NormalRank02',method:'Bond-break pool',bondUp:pair?'2+2':'2',rewardDefinition:'',q:'',pages:{},sorts:{},entered_032_Step_NormalRank02_3:true});
 }
 if(name==='drops/devour'){
  tab=name='drops';
  Object.assign(state(),{mode:'default',method:'Devour pool · candidate',q:'',pages:{}});
 }
 if(name==='materials/credits'){tab=name='materials';state().mode='credits';}
 else if(/^(drops|materials)\/(rewards)$/.test(name)){
  const [section,mode]=name.split('/');
  tab=name=section;
  state().mode=mode;
 }else if(name==='drops'||name==='materials'){
  tab=name;
  if(state().mode==='ignore-bond')state().mode='default';
 }
 if(name==='materials/maps'){
  tab=name='materials';Object.assign(state(),{mode:'default',salvagePage:'maps',q:'',pages:{}});
 }if(name==='skills/japanese'){name='skills';tab=name;Object.assign(state(),{mode:'npc',npcPage:'japanese',q:'',jpGroup:'',jpStatus:'',jpType:'',pages:{}});}if(!sections.some(s=>s[0]===name))name='aragami';tab=name;$('#navigation').innerHTML=sections.map(([id,label],i)=>`<button class="nav-item ${id===tab?'active':''}" data-nav="${id}" ${id===tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${icons[i]}</svg><span>${label}</span></button>`).join('');$('.sidebar').classList.remove('open');$('#main').innerHTML='<div class="loading" role="status">Loading records…</div>';render();}
function modal(title,body){$('#detail-title').textContent=title;$('#detail-body').innerHTML=body;if(!$('#detail').open)$('#detail').showModal();}
function toast(s){$('#toast').textContent=s;$('#toast').style.display='block';setTimeout(()=>$('#toast').style.display='none',3200);}
function download(name,content,type='text/plain'){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
function gearDetails(d,effect){
 const {links,count,levels}=sourceSummary(d,effect.id);
 if(!count)return '';
 const byType=new Map();
 for(const entry of links){
  if(!byType.has(entry.item.type))byType.set(entry.item.type,[]);
  byType.get(entry.item.type).push(entry);
 }
 const groups=[...byType].map(([type,entries])=>{
  const rows=entries.map(({item,skill,level,value})=>`<tr><td><button class="table-link" data-action="item" data-id="${item.id}">${esc(itemName(item.id))}</button></td><td><button class="table-link" data-action="skill" data-id="${skill.id}">${esc(skill.name)}</button> Lv.${level}</td><td><strong>${signed(value)}</strong></td></tr>`).join('');
  return `<details class="gear-source" ${type==='Upgrade Part'||entries[0]===links[0]?'open':''}><summary>${esc(type)} · ${new Set(entries.map(v=>v.item.id)).size}</summary><div class="table-wrap"><table><thead><tr><th>Equipment</th><th>Granted skill</th><th>Effect levels</th></tr></thead><tbody>${rows}</tbody></table></div></details>`;
 }).join('');
 return `<h3>Player equipment (${count})</h3><p class="legend">${levels.every(v=>v<0)?'Only penalties were found on equipment. ':''}Each upgrade stage counts separately. Contributions are shown before stacking or skill caps.</p>${groups}`;
}
async function effectDetails(id){
 const d=await load('skills'),e=d.effectIndex.get(Number(id));
 if(!e)return;
 const use=d.usage.get(e.id);
 let html=`<p>${esc(e.description)}</p><p>${usagePill(reason('effect',e.id)||use.label)} · Effect #${e.id}</p>`;
 if(e.id===64)html+='<p>For bullets, each level adds two percentage points. The game truncates after multiplying in single precision. At Lv. 10, an M Debuff shot gives 29 buildup and a 100 Bind Gale Wave contact gives 119. These values match the Ocean Wall recording.</p>';
 if(use.label==='No linked package')html+=notice(reason('effect',e.id)||unlinkedNote(e.id),true);
 html+=guideDetails(d.guide,e.id,'effects')+gearDetails(d,e);
 if(use.npc.length&&use.other.length&&!use.player.length)html+=notice('An NPC ability grants this effect. Another package lists it, but no player equipment or Abandoned God Arc source was found.',true);
 for(const [side,title] of [['player','Player sources'],['npc','NPC abilities'],['other','Other records without a confirmed source']]){
  if(!use[side].length)continue;
  const entries=use[side].map(({skill:k,slot})=>`<tr><td><button class="table-link" data-action="skill" data-id="${k.id}">${esc(k.name)}</button><span class="secondary">Package #${k.id}</span></td><td>${esc(skillSource(k,d))}</td><td>${esc(componentRule(k,d,slot))}</td></tr>`).join('');
  html+=`<h3>${title} (${use[side].length})</h3><div class="table-wrap"><table><thead><tr><th>Skill package</th><th>Source</th><th>Effect levels</th></tr></thead><tbody>${entries}</tbody></table></div>`;
 }
 modal(e.name,html);
 $('#detail').scrollTop=0;
}
async function skillDetails(id){
 const sk=await load('skills'),k=sk.skills.find(x=>x.id===Number(id));if(!k)return;
 const rows=k.components.map(([id,p],i)=>`<tr><td>${effectLink(id,sk)}<span class="secondary">Effect #${id}</span></td><td>${usagePill(sk.usage.get(id).label)}</td><td>${esc(sk.guide.effects.get(id)?.fn??sk.effectIndex.get(id)?.description)}</td><td>${esc(componentRule(k,sk,i))}</td><td>${p}</td></tr>`).join('');
 const gear=sk.gearBySkill.get(k.id)??[];
 const grants=gear.map(({item,level})=>`<li><button class="table-link" data-action="item" data-id="${item.id}">${esc(itemName(item.id))}</button> · ${esc(item.type)} · Lv.${level}</li>`).join('');
 const note=skillSource(k,sk)==='Standalone source unconfirmed'?notice('This specific package has no confirmed source. Select the effect below to see the other skills and equipment that grant it.',true):'';
 modal(k.name,`${guideDetails(sk.guide,k.id,'packages')}<p>${esc(k.description)}</p><p>${pill(skillSource(k,sk))} · Package #${k.id}</p>${note}${compoundDetails(k,sk)}${gear.length?`<details class="gear-source" ${gear.length<5?'open':''}><summary>Equipment granting this skill (${gear.length})</summary><ul>${grants}</ul></details>`:''}${rows?`<h3>Individual components</h3><div class="table-wrap"><table><thead><tr><th>Effect</th><th>Used by</th><th>In-game description</th><th>Effect levels</th><th>Raw value</th></tr></thead><tbody>${rows}</tbody></table></div>${notice('Select an effect to compare its sources. Divide the signed raw value by 100 to get its level contribution. Per-level values scale with the package level. Fixed values apply once.',true)}`:'<p>No listed effects.</p>'}<p class="source">Source ${k.source}</p>`);
 $('#detail').scrollTop=0;
}
async function burstDetails(id){const [skills,craft]=await Promise.all(['skills','crafting'].map(load));const k=skills.burst.find(k=>k.id===Number(id));if(!k)return;const recipes=craft.filter(r=>r.outputKind==='burst_skill'&&r.output===k.id);const v=predatorAmount(k);modal(k.name,`${archiveTag(unitNote(k.id))}<p>${esc(k.description)}</p><p>Control Unit · Rank ${k.cost} · ${unitTypes[k.type]}</p><h3>Amount when active</h3><p><strong>${esc(v.amount)}</strong> · ${esc(v.basis)}</p>${v.note?`<p>${esc(v.note)}</p>`:''}<p class="compact-note">PC parameters · ${esc(v.raw)}. Units depend on the effect.</p>${v.basis.toLowerCase().includes('guide')?'<p>Community references · <a href="https://wikiwiki.jp/ger/制御ユニット" target="_blank" rel="noopener">GER Wiki</a> · <a href="https://godeater.fandom.com/wiki/Control_Units/God_Eater_Resurrection" target="_blank" rel="noopener">God Eater Wiki</a>. Reported totals may differ by version.</p>':''}<h3>Crafting requirements</h3>${recipes.map(r=>`<p><button class="table-link" data-action="recipe" data-id="${r.kind}|${r.id}">Recipe · ${n(r.cost)} FC</button><span class="secondary">${esc(r.inputs.map(([id,q])=>`${itemName(id)} ×${q}`).join(' · '))}</span></p>`).join('')}<details><summary>Effect parameters & source</summary><pre>${esc(JSON.stringify(k,null,2))}</pre></details>`);}
async function recipeDetails(key){const data=await load('crafting'),r=data.find(r=>r.kind+'|'+r.id===key);if(!r)return;modal(outputName(r),`${r.outputKind==='burst_skill'?archiveTag(unitNote(r.output)):''}<p>${pill(kindLabel(r))} · Output ×${r.quantity} · Cost ${n(r.cost)}</p>${predecessor(r)}<h3>Materials</h3><ul>${r.inputs.map(([id,q])=>`<li>${esc(itemName(id))} ×${q}</li>`).join('')}</ul><details><summary>Unlock fields & source record</summary><pre>${esc(JSON.stringify(r.conditions,null,2))}</pre><p class="source">${r.source}</p></details>`);}
function predecessor(r){
 if(r.kind!=='equipment_enhancement')return '';
 const from=core.items[r.base]?`<button class="table-link" data-action="equipment" data-id="${r.base}">${esc(itemName(r.base))}</button>`:`<span class="unknown">Unknown equipment #${esc(r.base)}</span>`;
 return `<div class="upgrade-from">Upgraded from ${from}</div>`;
}
async function acquisitionDetails(id){
 const [d,craft,defs,rates]=await Promise.all(['loot','crafting','arc-rates','material-rates'].map(load));
 linkDifficulties(defs);
 const methods=new Map();
 const add=(how,what,detail)=>{
  if(!methods.has(how))methods.set(how,[]);
  methods.get(how).push(`<div class="source-option"><strong>${what}</strong><div class="secondary">${detail}</div></div>`);
 };
 for(const r of itemRecipes(craft,'').filter(r=>r.output===id)){
  const inputs=r.inputs.map(([i,q])=>`<button class="table-link" data-action="item" data-id="${i}">${esc(itemName(i))}</button> ×${q}`).join(' · ');
  add(kindLabel(r),`${r.quantity} × ${esc(itemName(id))} · ${n(r.cost)} FC`,inputs);
 }
 for(const r of d.shops.filter(r=>r.item===id))add('Shop purchase',n(r.cost)+' FC','Unlock progress '+esc(r.progress??'unknown')+' (raw)');
 const idx=pickupIndex(weightedRows(d.pickups,rates.counts),resource=>{
  const m=mission(resource);
  return m&&knownRes(resource)?{map:m.mapLabel??pickupMap(resource),tier:m.tier,archive:!!m.archive}:null;
 });
 const points=idx.byItem.get(id)??[];
 for(const {row:r,point,layout,general} of points){
  add('Map pickups',esc(layout.map+' · '+missionDifficulty(r.resource)+(general?'':' · '+missionName(r.resource))),
      'Point '+esc(point.number)+' · '+pctRange([r.chance])+' per pickup');
 }
 const enemies=[...weightedRows(d.drops,rates.counts),...d.defeats].filter(r=>r.item===id&&knownRes(r.resource)).map(r=>({...r,resources:[r.resource]}));
 for(const group of groupDrops(enemies,res=>mission(res)?.tier)){
  const r=group[0];
  const names=unique(group.map(x=>missionName(x.resource))).sort().map(esc);
  const method=r.kind==='devour'?'Corpse devour':r.kind==='defeat'?'Defeat':'Bond break';
  add(method,esc(speciesName(r.family)+(r.kind==='break'?' · '+r.part:'')+' · '+missionDifficulty(r.resource)+' · '+(r.kind==='defeat'?pctRange([defeatOdds(r.chance)])+' per defeat':pctRange([r.chance]))),
   (r.kind==='devour'?'Per draw · ':'')+names.join(' · '));
 }
 for(const {source:r,mission:m,chance} of rewardEntries(d.rewards,core.missions.filter(m=>knownRes(m.resource)),missionKeys,r=>r.item===id)){
  add('Mission rewards',esc(missionName(m.resource)+' · '+missionDifficulty(m.resource)+' · '+pctRange([chance])),
  esc(rewardLabel(r,rates.conditions)+' · record '+r.mission));
 }
 const html=[...methods].map(([title,items])=>`<details class="source-list" ${items.length<=4?'open':''}><summary>${esc(title)} (${items.length})</summary>
 ${title==='Map pickups'?`<button class="table-link" data-action="find-pickups" data-id="${id}">View pickup locations</button>`:''}
 ${items.join('')}</details>`).join('');
 modal(itemName(id)+' · All sources',`<p class="compact-note">Recorded ways to obtain this item. Rates are before bonuses. Ticket exchanges are inferred from ingredients. Unlock requirements may apply.</p>${html||'No linked source records.'}`);
 $('#detail').scrollTop=0;
}
async function itemDetails(id){
 const [eq,craft,sk,catalog]=await Promise.all(['equipment','crafting','skills','catalog'].map(load));
 const num=Number(id),e=eq.find(x=>x.id===num)??sk.upgrades.find(x=>x.id===num),recipes=craft.filter(x=>x.outputKind!=='burst_skill'&&x.output===num);
 let html=`${archiveTag(e?equipmentReason(num):reason('item',num))}<p class="muted">Item #${num}${e?' · '+esc(e.type)+(e.rank?' · Rank '+e.rank:''):''}</p><p>${esc(catalog.descriptions[num]??'No extracted description.')}</p>`;
 const shops=catalog.shops.filter(r=>r.item===num);
 if(shops.length)html+=`<h3>Shop purchase</h3>${shops.map(r=>`<p>${n(r.cost)} FC · unlock progress ${r.progress??'unknown'} (raw)</p>`).join('')}`;
 if(e)html+=`<h3>${e.type==='Upgrade Part'?'Granted skills':'Innate skills'}</h3>${e.skills.map(([id,l])=>{const k=sk.skills.find(k=>k.id===id);return `<p><button class="table-link" data-action="skill" data-id="${id}">${esc(k?.name??id)}</button> Lv.${l}<span class="secondary">${esc(k?componentText(k,sk):'Unresolved components')}</span></p>`;}).join('')||'<p>No linked skills.</p>'}`;
 if(e||recipes.length)html+=`<h3>${e?.type==='Upgrade Part'?'Crafting':e?'Crafting & upgrades':'Crafting & exchanges'} (${recipes.length})</h3>${recipes.length?recipes.map(r=>`<div class="recipe-line"><button class="table-link" data-action="recipe" data-id="${r.kind}|${r.id}">${esc(kindLabel(r))} · ${n(r.cost)} FC</button>${predecessor(r)}<div class="secondary">${r.inputs.map(([i,q])=>`<button class="table-link" data-action="item" data-id="${i}">${esc(itemName(i))}</button> ×${q}`).join(' · ')}</div></div>`).join(''):'<p>No decoded recipe.</p>'}`;
 if(!e){
  const [drops,materials]=await Promise.all(['drops','materials'].map(load));
  const {rewards,pickups,enemies}=itemSources(num,drops,materials,knownRes);
  const pools=materialPools(materials,drops,knownRes);
  const both=pools.aragami.has(num)&&pools.other.has(num);
  const sources=[];
  if(enemies.length){
   const groups=new Map();
   for(const r of enemies){
    const label=r.family==null?'Unidentified Aragami':speciesName(r.family);
    if(!groups.has(label))groups.set(label,new Set());
    groups.get(label).add(r.method==='Defeat'?'Defeat':r.method==='Bond-break pool'?'Bond break · '+r.part:'Corpse devour');
   }
   sources.push(`<p><strong>Aragami drops</strong></p><ul>${[...groups].map(([name,how])=>`<li>${esc(name)} · ${esc([...how].join(' / '))}</li>`).join('')}</ul>`);
  }
  if(pickups.length){
   const maps=unique(pickups.map(r=>mission(r.resource)?.mapLabel||pickupMap(r.resource))).sort();
   sources.push(`<p><strong>Map pickups</strong> · ${esc(maps.join(', '))}</p><button class="button" data-action="find-pickups" data-id="${num}">View pickups</button>`);
  }
  if(rewards.length){
   const keys=unique(rewards.map(r=>r.mission));
   sources.push(`<details><summary>Mission rewards (${keys.length} definitions)</summary><ul>${keys.map(k=>`<li>${esc(core.missionTitles[k]??'Unnamed mission')} · #${k}</li>`).join('')}</ul></details>`);
   if(pools.other.has(num))sources.push(`<button class="button" data-action="find-rewards" data-id="${num}">View mission rewards</button>`);
  }
  if(sources.length)html+=`<h3>Other recorded sources</h3>${both?pill('Aragami drops + Other materials'):''}${sources.join('')}`;
 }
 modal(itemName(num),html);
 $('#detail').scrollTop=0;$('#detail-body').scrollTop=0;
}
function archiveInfo(){
 modal('What counts as unused?',`<p>Show unused records restores the entries below across all tabs, including search, details, calculator choices and filtered CSVs. This browser remembers your choice.</p>
 <ul class="archive-summary">
 <li><strong>Skills</strong> · 8 test packages, 6 legacy Control Unit packages, 4 Blood Rage pledge effects and 28 compounds with no identified player source. Of these 28, 11 refer to Upgrade Parts. No corresponding part appears in Resurrection. The remaining 17 lack a source in the checked data. Open Unlinked effects to review records without a granting package. Their ordinary component effects remain available.</li>
 <li><strong>Predator skills</strong> · 9 Control Units and their recipes require progress 200. They fall outside the 43 released units. <a href="https://www.cheatbook.de/files/god-eater-resurrection.htm" target="_blank" rel="noopener">Compare the released list</a>.</li>
 <li><strong>Equipment</strong> · 6 debug entries, 6 table terminators and 27 R: reference entries. The expanded view also restores 230 NPC or internal entries outside the player equipment list. NPC gear may be used by allies.</li>
 <li><strong>Missions</strong> · 128 tests and 17 demos with enemy profiles, their drops and pickups, and the Santa Dyaus Pita test variant. Empty folders have no playable profiles.</li>
 </ul><p>No player source means the package was absent from obtainable equipment, Upgrade Parts and all checked Arc pools. Other event or scripted grants remain unverified. These classifications describe the extracted Resurrection data. Drop chances always use the original pool weights.</p>`);
}
function initArchive(){
 const box=$('#show-unused');
 try{showUnused=localStorage.getItem(archiveKey)==='1';}catch{}
 box.checked=showUnused;
 box.disabled=false;
 resetArchiveSelections(states,missionMap,showUnused,false);
 box.onchange=()=>{
  showUnused=box.checked;
  try{localStorage.setItem(archiveKey,showUnused?'1':'0');}catch{}
  resetArchiveSelections(states,missionMap,showUnused);
  delete resultCache.drops;delete resultCache.aragamiRewards;delete resultCache.materialRewards;delete resultCache.materials;
  materialsSource=null;
  render();
 };
 $('#archive-info').onclick=archiveInfo;
}
function coverage(){modal('Data coverage & sources',`<p>This browser uses the compiled Resurrection v0.4 research data, with decoded mission labels, item descriptions, shops and Predator/Burst skills from your game extraction. Counts below include archived records. Use Show unused records to inspect those entries.</p><div class="coverage-list">${[['55','Aragami family IDs'],['542','Mission resources'],['5,179','Part-threshold records'],['3,294','Defeat reward entries'],['5,916','Defense records'],['4,136','Recipes, upgrades and Burst skills'],['2,455','Combat equipment records'],['88','Craftable Upgrade Parts'],['334 + 52','Individual effects + Burst skills'],['9,364','Arc seed entries after repeated slots'],['1,400','Named module variants'],['32','Predator Styles']].map(([n,t])=>`<div><strong>${n}</strong><br>${t}</div>`).join('')}</div>${notice('Records can include unused or NPC/test content. 384 of 542 resources have mission titles. The remaining entries include 140 test or placeholder resources, seven TGS demos, ten trials and the Tr2 folder. All 34 phases across 13 consecutive missions now have linked mission resources. Namespace associations are structural links, not runtime availability checks. Unknown values and raw fields are not final gameplay statistics.')}<h3>PC findings · 0.68</h3>
 <details><summary>Ignore Bond and mission tickets</summary><p>${ignoreBondTrial}</p><p>See Skills → Drop &amp; Reward Skills for examples. Bond Break Reward Up draws extra part rewards separately.</p></details>
 <details><summary>Abandoned Arc Parts Up</summary><p>${partsUpTrial}</p><p>Only the pair of two-diamond cards has been verified in play. The other pairings use the extracted bonus values.</p></details>
 <details><summary>What can trigger activation?</summary><p>The loader reads a byte even for an empty flag. Across 2,076 breakable part records, 1,680 allow a direct trigger and 396 do not. Select a mission to narrow the result. A pending state can still delay activation.</p><p>There is also a Forced Anger Mode effect that can trigger activation and prevent ordinary expiry. None of the 1,366 linked profiles or 5,179 linked parts assign it. The 35 assignments in the larger extraction belong to Marduk and Carnival records outside this mission set.</p></details>
 <details><summary>Extra bond rewards and defeat pools</summary><p>In Aragami drops, enable Bond Break Reward Up and select a mission. Check the classes that appeared. Each draw chooses a class, a breakable part and then an item. The ordinary break is separate. Whirlwind’s Simian Larynx has an 18% chance on a tail break and a 6% chance per bonus draw.</p><p>Defeat rewards use the first loaded profile for the family in ascending class order. This resolves Jewel Hoard and removes 93 repeated pool entries. Two-card estimates depend on receiving and selecting both offers.</p></details>
 <details><summary>What still depends on the fight?</summary><p>The game dispatches the ordinary 60 MV Dionaea bite and the 200 MV counter separately. Normal full Charge Crush reaches #109. Holding longer does not select #115 on that path. The two gauntlet readings still need the attack stat and combo at impact.</p><p>Scythe contacts depend on the moving blade and target. The last hitbox field sets hitstop. The game can check several points along the same sweep without awarding an extra hit.</p></details>
 <h3>Working now</h3><p>Browse, filter, sort and export records; inspect skill components and Burst skill recipes; read item descriptions and shop prices; compare equipment from +0 through +30 and review upgrade paths; inspect species hitzones without choosing a mission; switch activation state arrays; adjust reward odds and compare defeat rewards, pickups and mission slots, compare Abandoned God Arc rates by difficulty and activated support effect. The gun calculator estimates single hits and compares damage over distance. The devour table distinguishes stored attack scales from fallback values. The melee status calculator covers 100 selectable action records. Downed timers are linked to 93 part and form combinations, with a separate Perilous multiplier.</p><h3>Still being decoded</h3><p>Special party compositions, which classes actually spawn, support card offers, chained projectile hits, special module effects, devour hit sequences and final damage rounding.</p><h3>Hitzone states</h3><p>Non-breakable parts use normal and activated values only. Their destroyed values are excluded from tables, exports and comparisons.</p><p><a href="data/hitzone-review.json" download>Download mission exceptions (JSON)</a></p><h3>AragamiWatch test priorities</h3><ol><li>Fresh mission on another species: names, maxima and counters.</li><li>Non-bond part through a marked stagger/topple.</li><li>Mission/target transitions and simultaneous enemies.</li><li>Known part breaks; check counters before and after.</li><li>Different mission scaling on the same species.</li></ol><p>Record before the first hit where possible. Label uncertainty and NPC interference; export before starting a new capture.</p><h3>Research links</h3><ul><li><a href="https://note.com/slv8245/n/nce1647180890" target="_blank" rel="noopener">Original Impulse Edge experiments</a></li><li><a href="https://note.com/slv8245/n/na04a9593e475" target="_blank" rel="noopener">HP and difficulty-plus experiments</a></li><li><a href="https://note.com/slv8245/n/n5f1579e7a6b7" target="_blank" rel="noopener">Activation experiments (Fierce Kongou)</a></li></ul><p class="source">Source: ${esc(core.source)}<br>Build: 7AF658FE078ED60803F6AADC4B6A5FAE9C8427868438E4951096D87346A50596</p>`);}
async function action(button){const name=button.dataset.action,id=button.dataset.id;try{
 if(name==='reset-plus'){for(const k of ['plusExtra','plusTarget','plusRuns'])delete state()[k];return render();}
 if(name==='bullet')return bulletDetails(id,button.dataset.gun);
 if(name==='save-bullets'||name==='copy-bullets')return saveBullets(name==='copy-bullets');
 if(name==='skill-odds'){
  $('#detail').close();
  states.arcs={...states.arcs,arcSkill:id,q:'',arcMission:'',mode:'compare',min:'1',max:'10',pool:'',arcFamily:'',pages:{},sorts:{}};
  if(tab==='arcs')return render();
  location.hash='#arcs';return;
 }
 if(name==='spear-trial'&&tab==='motions'&&['Head','Forefoot','light1','light2','torso'].includes(id)){
  const light=['light1','light2','torso'].includes(id),zone=light?(id==='torso'?'Body':'Cloack'):id;
  delete states.calculator;
  tab='calculator';
  Object.assign(state(),{type:'Charge Spear',calcTab:'calculator',weapon:light?'11759':'11607',move:light?(id==='light2'?'171':'170'):'172',burstLevel:'0',species:'1',mission:'156_Training_NormalRank02',part:'Tiger_'+zone+'_Default|0'});
  history.replaceState(null,'','#calculator');
  return navigate('calculator');
 }
 if(name==='type-one-trial'&&tab==='calculator'){
  const setup=trialSetup(id,button.dataset.part);
  if(!setup)return;
  delete states.calculator;
  Object.assign(state(),setup);
  history.replaceState(null,'','#calculator');
  return render();
 }
 if(name==='scythe-trial'&&(tab==='calculator'||tab==='motions')){
  tab='calculator';scytheTrial(id);history.replaceState(null,'','#calculator');return navigate('calculator');
 }
 if(name==='reset-contacts'&&tab==='calculator'){resetContactTargets(state());return render();}
 if(name==='reset-ie'&&tab==='calculator'){delete states.calculator;Object.assign(state(),{type:'Long Blade',move:'impulse'});return render();}
 if(name==='bite-trial'&&tab==='motions'){
  const contact=vajraBites[Number(id)];
  if(!contact)return;
  delete states.calculator;
  tab='calculator';
  Object.assign(state(),vajraLoadout(contact));
  history.replaceState(null,'','#calculator');
  return navigate('calculator');
 }
 if(name==='ie-trial'&&tab==='calculator'){delete states.calculator;Object.assign(state(),trialSelection(id));return render();}
 if(name==='open-field'){
  const {resource,volume}=button.dataset;
  const layout=mapIndex.layouts.get(resource);
  $('#detail').close();
  Object.assign(state(),{mode:'default',salvagePage:'maps',mapPick:layout.map,fieldScenario:resource,fieldPoint:volume,mapItem:id,mapCompare:'',fieldChanges:false,q:'',pages:{},sorts:{}});
  history.replaceState(null,'','#materials/maps');
  await render();$('.tier-picker')?.scrollIntoView({block:'start'});return;
 }
 if(name==='scenario'){
  const s=state();
  if(s.mapCompare===button.dataset.resource)s.mapCompare=s.fieldScenario;
  s.fieldScenario=button.dataset.resource;s.pages={};s.sorts.fieldRates=null;
  await render();return;
 }
 if(name==='field-point')return selectPoint(button.dataset.volume,button.dataset.reveal);
 if(name==='drop-list')return showDropMissions(button);
 if(name==='drop-tier'||name==='drop-mission'){
  const resource=button.dataset.resource??'';
  const tier=resource?String(mission(resource)?.tier??'unknown'):id;
  if($('#detail').open)$('#detail').close();
  Object.assign(state(),{dropDifficulty:tier,mission:resource,rewardDefinition:'',pages:{}});
  await render();
  if(resource)$('#main .tier-picker')?.scrollIntoView({block:'start'});
  return;
 }
 if(name==='reset'){if(tab==='aragami'&&location.hash.startsWith('#aragami/hitzones/'))history.replaceState(null,'','#aragami');if(['drops','materials'].includes(tab)&&['rewards','credits'].includes(state().mode)){for(const t of ['drops','materials'])if(states[t])for(const k of missionFields)delete states[t][k];}if(location.hash==='#motions/gun-modules/status')history.replaceState(null,'','#motions/gun-modules');if(location.hash.startsWith('#motions/aragami-bullets/'))history.replaceState(null,'','#motions/aragami-bullets');const {type:current,mode,npcPage,salvagePage,longPage}=state();
 const keep=tab==='arcs'&&mode!=='default'?Object.fromEntries((mode==='pools'?['arcMission','missionClass','rank','arcFamily','rare','rareCard','partsCard','arcPair']:['arcMission','missionClass','rank','poolRank','pool']).filter(k=>state()[k]!==undefined).map(k=>[k,state()[k]])):{};
 delete states[tab];if(tab==='arcs')Object.assign(state(),keep);if(tab==='motions')state().longPage=longPage;if(tab==='materials')state().salvagePage=salvagePage;if(tab==='drops')state().mode=mode;if(tab==='skills')state().npcPage=npcPage;if(['skills','materials','arcs'].includes(tab))state().mode=mode;if(['motions','equipment'].includes(tab))state().type=current;render();}if(name==='retry'){delete resultCache.drops;delete resultCache.aragamiRewards;delete resultCache.materialRewards;delete resultCache.materials;for(const k of Object.keys(cache))delete cache[k];render();}
 if(name==='upgrades'){
  const s=states.equipment??={pages:{},sorts:{},q:''};
  Object.assign(s,{type:'Upgrade Parts',upgradeRank:'',q:'Speed',pages:{}});
  if(tab==='equipment')render();else location.hash='equipment';
 }
 if(name==='locate')pickupModal(button.dataset.resource,button.dataset.volume,Number(id));
 if(name==='export'){const t=tables[button.dataset.key];download(`GER_${tab}_${button.dataset.key}.csv`,csvText(t.headers,t.rows.map(r=>r.cells.map(c=>c.text??c))),'text/csv');toast('Exported all filtered rows.');}
 if(name==='evidence')modal('Source record',`<p>Raw values are retained for traceability. Unknown semantics have not been filled with guessed values.</p><pre>${esc(JSON.stringify(evidences[id],null,2))}</pre>`);
 if(name==='obtain')return acquisitionDetails(Number(id));
 if(name==='burst')await burstDetails(id);if(name==='skill')await skillDetails(id);if(name==='effect')await effectDetails(id);if(name==='recipe')await recipeDetails(id);if(name==='item'||name==='equipment')await itemDetails(id);
 if(name==='find-rewards'||name==='find-pickups'){
  if(tab==='materials')history.replaceState(null,'','#materials');
  $('#detail').close();
  states.materials={...states.materials,mode:name==='find-rewards'?'rewards':'default',salvagePage:'items',item:id,q:'',pages:{},sorts:{}};
  if(tab==='materials')render();else location.hash='materials';
 }
 if(name==='model-module'||name==='range-info'){
  const data=await load('projectiles'),m=modulesFor(data).find(r=>String(r.id)===id);
  if(!m)return toast('Module unavailable.');
  if(name==='range-info')return rangeInfo(data,m);
  const gun=defaultGun(m,state().moduleGun,states.calculator?.type);
  $('#detail').close();
  states.calculator={...(states.calculator??{q:'',species:'48',mission:'',active:false}),type:gun,calcTab:'calculator',module:id,variant:m.buildup&&m.variants.includes(Number(state().moduleStatus))?state().moduleStatus:'',gunDistance:button.dataset.distance??'0',sorts:{},pages:{}};
  location.hash='calculator';
 }
 if(name==='scythe-download'&&hitData)return download('GER_Scythe_Hitboxes.json',JSON.stringify(hitData),'application/json');
 if(name==='scythe-copy')return copyScythe();
 if(name==='save-scenario'){download('GER_damage_scenario.json',JSON.stringify(state().scenario,null,2),'application/json');toast('Scenario saved.');}
 }catch(e){toast(e.message);console.error(e);}}
async function selectPoint(volume,reveal,focus=false){
 state().fieldPoint=volume;
 await render();
 if(reveal)$('.atlas')?.scrollIntoView({block:'start'});
 if(focus)$('.atlas .pin.picked')?.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{
 const pin=e.target.closest('.atlas .pin');
 if(pin&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectPoint(pin.dataset.volume,false,true);}
});
document.addEventListener('click',e=>{
 const pin=e.target.closest('.atlas .pin');
 if(pin)return selectPoint(pin.dataset.volume,false);
 const b=e.target.closest('button');if(!b)return;if(b.dataset.nav){location.hash=b.dataset.nav;if(tab===b.dataset.nav)navigate(tab);}if(b.dataset.set){
 if(tab==='aragami'&&b.dataset.set==='hitzoneState'&&location.hash.startsWith('#aragami/hitzones/'))history.replaceState(null,'','#aragami/hitzones/'+state().species+'/'+b.dataset.value+(state().active?'/active':''));
 if(tab==='arcs'&&b.dataset.set==='mode')history.replaceState(null,'',b.dataset.value==='plus'?'#arcs/plus':'#arcs');
 if(tab==='drops'&&b.dataset.set==='mode')history.replaceState(null,'',b.dataset.value==='rewards'?'#drops/'+b.dataset.value:'#drops');
 if(tab==='calculator'&&b.dataset.set==='calcTab')history.replaceState(null,'',['formula','poison','elements','buildup'].includes(b.dataset.value)?'#calculator/'+b.dataset.value:b.dataset.value==='calculator'&&state().move==='impulse'?'#calculator/impulse-edge':'#calculator');
 if(tab==='materials'){
  const s=state(),maps=b.dataset.set==='salvagePage'?b.dataset.value==='maps':b.dataset.value==='default'&&s.salvagePage==='maps';
  if(maps||s.mode==='default'&&s.salvagePage==='maps')s.q='';
  history.replaceState(null,'',maps?'#materials/maps':['rewards','credits'].includes(b.dataset.value)?'#materials/'+b.dataset.value:'#materials');
 }
 if(tab==='skills'&&['npcPage','mode'].includes(b.dataset.set)){
 if(b.dataset.set==='npcPage'||[state().mode,b.dataset.value].includes('npc'))state().q='';
 const jp=b.dataset.set==='npcPage'?b.dataset.value==='japanese':b.dataset.value==='npc'&&state().npcPage==='japanese';
 history.replaceState(null,'',jp?'#skills/japanese':['compound','rewards'].includes(b.dataset.value)?'#skills/'+b.dataset.value:'#skills');
}if(tab==='equipment'&&b.dataset.set==='type'&&[state().type,b.dataset.value].some(t=>['Control Units','Upgrade Parts'].includes(t)))state().q='';if(tab==='skills'&&b.dataset.set==='mode'&&[state().mode,b.dataset.value].some(t=>['burst','unlinked','rewards'].includes(t)))state().q='';if(tab==='motions'&&['type','longPage'].includes(b.dataset.set)){
 const type=b.dataset.set==='type'?b.dataset.value:state().type;
 const longPage=b.dataset.set==='longPage'?b.dataset.value:state().longPage;
 const route={'Charge Spear':'spear','Boost Hammer':'hammer','Variant Scythe':'scythe','Devour attacks':'devour','Gun modules':'gun-modules','Distance effects':'distance-effects','Aragami bullets':'aragami-bullets','Long Blade':longPage==='impulse'?'impulse-edge':'long-blade'}[type];
 history.replaceState(null,'',route?'#motions/'+route:'#motions');Object.assign(state(),{q:'',moduleKind:'',moduleSize:'',moduleGun:'',moduleStatus:''});}if(b.dataset.set==='agGun'&&location.hash.startsWith('#motions/aragami-bullets/'))history.replaceState(null,'','#motions/aragami-bullets');state()[b.dataset.set]=b.dataset.value;state().pages={};render();}if(b.dataset.sort){const s=state(),key=b.dataset.sort,index=Number(b.dataset.index);s.sorts[key]={index,dir:s.sorts[key]?.index===index?-s.sorts[key].dir:1};render();}if(b.dataset.page){const s=state(),key=b.dataset.page;s.pages[key]=(s.pages[key]??0)+Number(b.dataset.delta);render();}if(b.dataset.action)action(b);});
document.addEventListener('change',e=>{if(e.target.id==='scytheArchive')return exportScythe(e.target);if(e.target.id==='bulletArchive')return exportBulletData(e.target);const field=e.target.dataset.field;if(!field)return;if(field.startsWith('typeOne')&&e.target.closest?.('#bulletComparison'))return changeBulletComparison(field,e.target);if(['bulletWeapon','bulletTarget','bulletZone','bulletActive'].includes(field))return changeBulletComparison(field,e.target);if(field.startsWith('typeOne'))delete state().ieElement;if(field==='moduleStatus')history.replaceState(null,'',e.target.value==='all'?'#motions/gun-modules/status':'#motions/gun-modules');if(field==='agSpecies'&&location.hash.startsWith('#motions/aragami-bullets/'))history.replaceState(null,'','#motions/aragami-bullets');const s=state();s[field]=e.target.type==='checkbox'?e.target.checked:e.target.value;s.pages={};

 if(tab==='aragami'&&location.hash.startsWith('#aragami/hitzones/')){
  if(field==='active')history.replaceState(null,'','#aragami/hitzones/'+s.species+'/'+s.hitzoneState+(s.active?'/active':''));
  if(['species','mission'].includes(field))history.replaceState(null,'','#aragami');
 }
 if(tab==='arcs'&&field==='compareRare')s.rareCard=s[field];
 if(tab==='arcs'&&field==='compareParts')s.partsCard=s[field];
 if(missionFields.includes(field)&&['drops','materials'].includes(tab)){
  const other=tab==='drops'?'materials':'drops';
  if(states[other]){states[other][field]=s[field];states[other].pages={};}
 }
 if(field==='mapPick')Object.assign(s,{fieldScenario:'',mapCompare:'',fieldPoint:'',mapItem:'',fieldChanges:false,q:''});
 if(tab==='calculator'&&s.calcTab==='buildup'&&location.hash.startsWith('#calculator/buildup/'))history.replaceState(null,'','#calculator/buildup');
 if(field==='buildBlade'||field==='buildMove'){
  if(field==='buildBlade')s.buildMove='';
  for(const k of Object.keys(s))if(/^queue\d+$/.test(k))delete s[k];
 }
 if(tab==='calculator'&&['move','type','species','mission'].includes(field))resetContactTargets(s);
 if(field==='scenarioJump'&&s.scenarioJump){
  const entry=[...fields.values()].flat().find(x=>x.resource===s.scenarioJump);
  if(entry){
   if(s.mapPick!==entry.map)Object.assign(s,{mapPick:entry.map,mapCompare:'',fieldPoint:'',mapItem:'',fieldChanges:false,q:''});
   if(s.mapCompare===entry.resource)s.mapCompare=s.fieldScenario;
   s.fieldScenario=entry.resource;
  }
 }
 if(['mapPick','mapCompare','scenarioJump'].includes(field))s.sorts.fieldRates=null;
 if(field==='mapCompare'&&!s.mapCompare)s.fieldChanges=false;
 if(field==='mapItem'&&s.mapItem){
  const x=fields.get(s.mapPick)?.find(x=>x.resource===s.fieldScenario);
  const first=x?.points.find(p=>p.rows.some(r=>r.item===+s.mapItem));
  if(first)s.fieldPoint=first.volume;
 }
 if(tab==='arcs'&&field==='arcSkill'&&s.arcSkill)s.q='';if(field==='burstLevel'&&!Number(s.burstLevel)){for(const k of ['mist','mistPlus','meleePredator','weakBooster','burstAtk','airAtk','burstCombo'])delete s[k];}if(tab==='arcs'&&['missionClass','rank'].includes(field))s.arcMission='';if(field==='includeTests'&&!showUnused&&s.species==='147'){s.species='48';s.mission='';}if(field==='type'){s.module='';s.variant='';s.gunDistance='0';}if(tab==='calculator'&&['type','move','weapon'].includes(field)){
  if(field==='type')s.move='';
  if(field==='weapon'||field==='type')delete s.ieElement;
  history.replaceState(null,'',s.type==='Long Blade'&&s.move==='impulse'?'#calculator/impulse-edge':'#calculator');
 }if(field==='species'){if(tab==='aragami')s.hitzoneState='normal';if(tab==='drops'){s.dropDifficulty='';s.rewardDefinition='';}s.mission='';s.spawn='';s.part='';}if(['type','weapon'].includes(field)){for(const k of ['innateCrush','manualBasis','basis0','basis1','basis2'])delete s[k];}if(field==='mission'){s.spawn='';s.part='';}render();});
let debounce;document.addEventListener('input',e=>{if(e.target.id!=='search')return;state().q=e.target.value;state().pages={};clearTimeout(debounce);debounce=setTimeout(render,130);});
$('#close-detail').onclick=()=>$('#detail').close();$('#detail').addEventListener('click',e=>{if(e.target===$('#detail'))$('#detail').close();});$('#coverage-button').onclick=coverage;$('#menu-button').onclick=()=>$('.sidebar').classList.toggle('open');window.addEventListener('hashchange',()=>navigate(location.hash.slice(1)));
try{Object.assign(states,JSON.parse(localStorage.getItem('ger-browser-filters')??'{}'));}catch{}
try{core=await load('core');pickupMap=pickupMaps(core.missions);labelArchive();missionMap=new Map(core.missions.map(m=>[m.resource,m]));initArchive();navigate(location.hash.slice(1)||'aragami');}catch(e){$('#main').innerHTML=notice('Could not load the database. Please reload the page.');console.error(e);}
