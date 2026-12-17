// Resurrection PC, bin.qpck record 6281. Keep this layout tied to the verified index.
export const recordStart=463927712, prefixLength=15680;
// [group 5 entry, relative address, count of 32-bit integers, resource name, display name]
export const layout=[
 [1, 9568, 75, "Motion_tbl"],
 [25, 11328, 16, "Scythe_Hit_tbl"],
 [26, 11424, 16, "Scythe_SubHit_tbl"],
 [29, 11568, 24, "Scythe_MultiHit_tbl"],
 [30, 11696, 26, "Scythe_MultiHit_Combo_Scythe_B_01_tbl", "Heavy Ground 1"],
 [31, 11856, 26, "Scythe_MultiHit_Combo_Scythe_B_02_tbl", "Heavy Ground 2"],
 [32, 12016, 26, "Scythe_MultiHit_Combo_Scythe_B_03_tbl", "Heavy Ground 3"],
 [33, 12176, 26, "Scythe_MultiHit_Combo_Scythe_B_04_tbl", "Heavy Ground 4"],
 [34, 12336, 26, "Scythe_MultiHit_AirCombo_Scythe_B_02_tbl", "Heavy Aerial"],
 [35, 12496, 26, "Scythe_MultiHit_Step_Scythe_B_tbl", "Heavy Step"],
 [36, 12656, 65, "Scythe_MultiHit_Combo_Extend_Start_tbl", "Round Fang · start"],
 [37, 12976, 65, "Scythe_MultiHit_Combo_Extend_Loop_01_tbl", "Round Fang · loop 1"],
 [38, 13296, 65, "Scythe_MultiHit_Combo_Extend_Loop_02_tbl", "Round Fang · loop 2"],
 [39, 13616, 65, "Scythe_MultiHit_Combo_Extend_Attack_tbl", "Vertical Fang"],
 [40, 13936, 78, "Scythe_MultiHit_Combo_Extend_Pull_tbl", "Cleave Fang"],
];

// Local motion slots derived from this build's action and motion reference tables.
const actions={5:196,6:197,7:198,8:199,12:210,13:211,14:212,16:201,17:202,18:203,19:204,20:218,21:205,22:206};
const check=(v,msg)=>{if(!v)throw Error(msg);};
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const signed16=v=>(v<<16)>>16;
const chunks=(a,n)=>Array.from({length:a.length/n},(_,i)=>a.slice(i*n,i*n+n));
function nodeNames(bytes){
 // The exported PC string resource is space-delimited. In-memory lookups use ordinals.
 const text=String.fromCharCode(...bytes);
 if(/^[A-Za-z0-9_]+(?: [A-Za-z0-9_]+)*\x00$/.test(text))return text.slice(0,-1).split(' ');
 // Also accept a validated offset array.
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length),count=view.getUint32(0,true);
 const start=4+4*count;
 if(!count||start>=bytes.length)return [];
 const names=[];
 for(let i=0;i<count;i++){
  const pos=view.getUint32(4+4*i,true),end=bytes.indexOf(0,pos);
  if(pos<start||end<pos)return [];
  const name=String.fromCharCode(...bytes.subarray(pos,end));
  if(!/^[a-zA-Z0-9_ .:-]*$/.test(name))return [];
  names.push(name);
 }
 return names;
}
export function decodeScythe(buffer){
 check(buffer.byteLength===prefixLength,'Incomplete Scythe data. Select the original bin.qpck again.');
 const v=new DataView(buffer),u=p=>v.getUint32(p,true);
 check(u(0)===0x73657250&&v.getUint16(8,true)===0x308&&u(28)===1&&u(72)===1600&&u(76)===56&&u(80)===3392&&u(84)===1,'The Scythe resource directory differs from the recorded PC build.');
 function verify(p,addr,n,name){
  const msg='Unrecognized Scythe entry · '+name;
  check(u(p)===0xf0000000+addr&&u(p+4)===n&&u(p+12)===1&&u(p+8)<=prefixLength-4,msg);
  const pos=u(u(p+8));
  check(pos+name.length<prefixLength&&v.getUint8(pos+name.length)===0&&
    String.fromCharCode(...new Uint8Array(buffer,pos,name.length))===name,msg);
 }
 verify(3392,15584,59,'ScytheNode_str');
 const nodes=new Uint8Array(buffer,15584,59);
 const raw={};
 for(const [id,addr,n,name,label] of layout){
  verify(1600+id*32,addr,n,name);
  const words=Array.from({length:n},(_,i)=>v.getInt32(addr+i*4,true));
  raw[id]=words;
 }
 return unpackScythe({raw,nodeHex:hex(nodes)});
}
export function unpackScythe({raw,nodeHex}){
 check(/^[a-f0-9]{118}$/.test(nodeHex),'Invalid Scythe node text.');
 const names=nodeNames(Uint8Array.from(nodeHex.match(/../g),pair=>parseInt(pair,16))),tables=[];
 for(const [id,,n,,label] of layout){
  const words=raw[id];
  check(words?.length===n&&words.every(Number.isInteger),'Invalid table '+id);
  if(!label)continue;
  const slots=chunks(words,13).map((w,i)=>({
    slot:i+1,mv:signed16(w[0]),effect:signed16(w[1]),shape:w[2]&255,size:signed16(w[3]),
    nodeA:w[4],offsetA:w.slice(5,8).map(signed16),nodeB:w[8],offsetB:w.slice(9,12).map(signed16),field13:signed16(w[12])
  }));
  tables.push({id,label,slots});
 }
 const links=chunks(raw[29],2).map(([motion,table])=>({motion,action:actions[motion]??null,table}));
 return {schema:'GER-scythe-1',resource:'1131331F2A3A2FEA',links,tables,names,raw,nodeHex};
}
export async function readScythe(file,index){
 check(file.size===index.size,'Select the original Resurrection PC bin.qpck. This file has a different size.');
 const toc=await file.slice(0,index.indexLength).arrayBuffer();
 check(hex(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',toc)))===index.indexSha256,
  'This archive index differs from the supported Resurrection PC build. No tables were read.');
 return decodeScythe(await file.slice(recordStart,recordStart+prefixLength).arrayBuffer());
}
// One unique slot per observed contact on a single target. Never force sample order.
// Return every viable slot for each hit across complete assignments (at most 6!).
export function fitContacts(hits,slots,attack=93){
 const options=hits.map(h=>slots.filter(s=>Math.round(Math.round(attack*s.mv/100)*(100-h.def)/100)===h.damage));
 const possible=hits.map(()=>new Set()),used=new Set();
 let fits=0;
 function assign(i){
  if(i===hits.length){fits++;[...used].forEach((slot,j)=>possible[j].add(slot));return;}
  for(const s of options[i]){
   if(used.has(s.slot))continue;
   used.add(s.slot);assign(i+1);used.delete(s.slot);
  }
 }
 if(hits.length)assign(0);
 return {fits,possible:possible.map(s=>[...s].sort((a,b)=>a-b))};
}
export function replay(csv,tables){
 const trials=new Map();
 for(const line of csv.trim().split(/\r?\n/).slice(1)){
  const [,,,,,,pattern,n,part,def,damage,evidence,lo]=line.split(',');
  check(/^[A-Za-z ]+$/.test(part)&&/^\d+$/.test(n)&&Number.isFinite(+damage)&&Number.isFinite(+def),'Invalid recording row');
  const key=pattern+' '+n;
  if(!trials.has(key))trials.set(key,{pattern,trial:+n,hits:[]});
  trials.get(key).hits.push({part,def:+def,damage:+damage,evidence,known:Boolean(lo)});
 }
 const rows=[];
 function add(label,ids,hits){
  const valid=hits.filter(h=>h.known),partial=valid.length<hits.length||hits.some(h=>h.evidence==='Tail counter only');
  const fits=tables.filter(t=>ids.includes(t.id)).map(t=>({id:t.id,...fitContacts(valid,t.slots)})).filter(x=>x.fits);
  rows.push({label,valid,partial,fits});
 }
 for(const {pattern,trial,hits} of trials.values()){
  const label=pattern+' · '+trial;
  if(pattern==='Heavy Ground'){
   for(let i=0;i<4;i++)add('Ground '+(i+1)+' · string '+trial,[30+i],hits.slice(2*i,2*i+2));
  }else if(pattern==='Standing opener')add(label,[30],hits);
  else if(pattern==='Step sequence')add(label,[35],hits);
  else if(pattern==='Heavy Aerial')add(label,[34],hits);
  else if(pattern==='Light into Heavy Aerial')add(label,[34],hits.filter(h=>h.part!=='Cape'||h.damage!==4));
  else if(pattern==='Round Fang')add(label,[36,37,38],hits);
  else if(pattern==='Vertical Fang')add(label,[39],hits);
  else if(pattern==='Cleave Fang')add(label,[40],hits);
 }
 return rows;
}


// Display only trusted labels, validated node names and numeric file fields.
const grid=(heads,rows)=>`<div class="table-wrap"><table><thead><tr>${heads.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
function comparison(rows){
 if(!rows?.length)return '<p>Could not load the recording CSV. The extracted values remain available.</p>';
 const full=rows.filter(r=>!r.partial),passed=full.filter(r=>r.fits.length).length;
 return `<details><summary>Hart Haken P +0 · ${passed} of ${full.length} complete comparisons fit</summary>
 <p>Each recorded hit needs its own hitbox within a swing. The check rounds 93 × MV ÷ 100, then rounds again after Slash defense. It allows misses and any hit order. A fit shows compatibility with the damage, without proving which geometry connected.</p>
 <p>Round Fang checks all three candidate tables. Heavy Aerial checks action #210, excluding preceding Light hits. Partial rows omit unresolved amounts or assume the 49-point tail loss was one hit. They stay outside the score. Each bracket lists possible hitbox numbers for one contact in the order shown.</p>
 ${grid(['Trial','Part and HP lost','Table · possible hitboxes'],rows.map(r=>[
  r.label+(r.partial?' · partial':''),r.valid.map(h=>h.part+' '+h.damage).join(' · ')||'Unsplit total',
  r.fits.map(f=>'#'+f.id+' · '+f.possible.map(a=>'['+a.join('/')+']').join(' ')).join('<br>')||(r.valid.length?'No fit':'Skipped')
 ]))}</details>`;
}
export function linkedValues(data,all){
 if(!data)return '';
 const actionIds=new Set(all.map(r=>r.actionId));
 return data.links.filter(l=>actionIds.has(l.action)).map(l=>{
  const t=data.tables.find(t=>t.id===l.table);
  if(!t)return '';
  return (all.length>1?'#'+l.action+' · ':'')+t.slots.map(s=>s.mv).join(' + ');
 }).filter(Boolean).join(' / ');
}
function extracted(data,rows){
 const {tables,links,names}=data;
 const anchor=(node,xyz)=>(names[node]||'Node '+node)+' ('+xyz.join(', ')+')';
 const unresolved=links.filter(l=>!l.action||!tables.some(t=>t.id===l.table));
 return `<h3>Local result · 38 hitboxes across 11 tables</h3>
 <div class="toolbar"><button class="button" data-action="scythe-download">Download JSON</button>
 <button class="button" data-action="scythe-copy">Copy JSON</button><span id="scytheCopyResult" role="status"></span></div>
 <details id="scytheManual"><summary>Show export text</summary>
 <textarea id="scytheText" aria-label="Scythe JSON" readonly rows="5" style="width:100%" spellcheck="false">${JSON.stringify(data)}</textarea></details>
 <p>Values appear in file order. A move can miss individual hitboxes. Multiple actions can use the same table. The labels for the Fang moves follow the recorded inputs.</p>
 ${grid(['Table','Move','Linked action','MV per hitbox'],tables.map(t=>[
  '#'+t.id,t.label,links.filter(l=>l.table===t.id).map(l=>l.action?'#'+l.action:'Motion '+l.motion).join(' / ')||'Unresolved',
  t.slots.map(s=>s.mv).join(' · ')
 ]))}
 ${unresolved.length?'<p>Unresolved motion → table links · '+unresolved.map(l=>l.motion+' → '+l.table).join(', ')+'. All raw pairs are in the export.</p>':''}
 ${comparison(rows)}
 <details><summary>Hitbox positions and sizes</summary><p>These offsets are local to the named nodes. Shape 0 uses the first anchor and shape 1 uses both. Shape 2 uses separate collision geometry. Size is shown in game units. The tables alone cannot show the blade’s position at impact.</p>
 ${grid(['Move','Hitbox','MV','Shape','Size','Anchor A (X, Y, Z)','Anchor B (X, Y, Z)'],tables.flatMap(t=>t.slots.map(s=>[
  t.label,s.slot,s.mv,s.shape,s.shape===2?'—':s.size,s.shape===2?'Main':anchor(s.nodeA,s.offsetA),s.shape===1?anchor(s.nodeB,s.offsetB):'—'
 ])))}</details>`;
}
export function scythePanel(data,rows,reference,referenceRows){
 const guide=reference?`<section class="panel hit-guide">
 <h2>Variant Scythe · motion values by hitbox</h2>
 <p>Each hitbox has a fixed MV. Position changes which ones can reach the target. The main hit can land before or after the smaller hits. A missed hitbox contributes no damage.</p>
 ${grid(['Move','Main MV','Additional MVs · increasing offset','All hitboxes · MV','Most hits observed'],[30,31,32,33,35,34,36,39,40].map(id=>{
  const t=reference.tables.find(t=>t.id===id);
  const powers=t.slots.map(s=>s.mv);
  return [id===36?'Round Fang · start and all loops':t.label,powers[0],powers.slice(1).join(' + '),powers.reduce((a,b)=>a+b,0),id===40?'6 of 6':id>=36?'4 of 5':'2 of 2'];
 }))}
 <p class="compact-note">The sum assumes every hitbox connects once. Damage is rounded separately on each part. The five-hit Round and Vertical totals are theoretical. All six Cleave hitboxes connected in five recorded Hart Haken P pulls across two sessions.</p>
 <p><a href="#calculator/scythe">Load the 205-damage example in Calculator</a> · <a href="data/motion-values.json" download>Download motion values</a></p>
 <h3>Training Vajra · spacing and aerial tests</h3>
 <p>Hart Haken P +0 · 93 Slash · no damage boosts or Burst. Three six-hit Cleave Fang pulls dealt <strong>47, 162 and 192</strong> damage. At the farthest tested position, Round Fang missed, Vertical Fang dealt 48 and Cleave Fang dealt 60. No five-hit Round or Vertical was established.</p>
 <details open><summary>How the game splits damage between contacts</summary>
 ${grid(['Move','Part','Recorded','Separate hits','Grouped replay'],[
  ['Heavy Aerial','Cape','6 + 2 = 8','6 + 3 = 9','8'],
  ['Cleave Fang','Torso','192 across six hits','193','192']
 ])}
 <p>The PC game rounds each hitbox’s attack first. When contacts on the same target and part are queued together, it adds their attack values before defense. It divides the resulting damage by MV share, drops fractions and gives the leftover damage to the last contact in that group. A swing can contain several groups.</p>
 <p><strong>Heavy Aerial</strong> · 60 and 120 MV give 56 and 112 Slash. The cape passes 5%. Separately they deal 3 and 6. Together they deal 8. If 60 MV enters first, it takes 2 of the 8 and the main hit gets 6.</p>
 <p><strong>Cleave Fang</strong> · The torso lost 17, then 175. One fit has the 45 MV contact landing alone for 17. The remaining 160, 70, 70, 80 and 90 MV contacts share 175 as 59 + 26 + 26 + 29 + 35. This matches all six displayed numbers. Other orders may also fit.</p>
 <p class="compact-note">PC evidence · MultiHitDamage at 0x1FD4085 adds the matching attack channels at 0x1FD4168. It truncates shares at 0x1FD43FF and assigns the rest at 0x1FD4447. A Watch sample may span more than one group.</p>
 <p class="compact-note">Replace your current calculator setup with a recorded test.</p>
 <div class="toolbar"><button class="button" data-action="scythe-trial" data-id="cape">Heavy Aerial · cape</button><button class="button" data-action="scythe-trial" data-id="torso">Cleave Fang · torso</button></div></details>
 <details><summary>38 Fang swings and 21 Heavy Aerial attacks</summary>
 <p>Every recorded Heavy Aerial had two contacts. The 17 torso pairs dealt 45 + 22. Two torso and cape pairs dealt 45 + 3. The tail and torso gave 84 + 22. The cape pair gave 6 + 2. These attacks accounted for 1,349 HP. The remaining 180 came from Light attacks.</p>
 <p>Damage below includes landed attacks only. Each row follows the recording order. An empty entry means no registered damage for that stage.</p>
 ${grid(['Sequence','Round','Vertical','Cleave','Total'],[
  [26,5,47],[26,5,0],[33,5,155],[34,5,162],[41,47,0],[41,47,0],[34,66,185],
  [45,42,192],[16,28,123],[66,29,150],[63,51,97],[39,48,64],[39,48,64],[0,48,60]
 ].map(([r,v,c],i)=>[i+1,r||'—',v||'—',c||'—',r+v+c]))}
 <p>Pull 1 hit the cape for 21 and torso for 26. Pull 4 hit the back leg for 30 and torso for 132. Pull 8 landed entirely on the torso. Together these tests show why the number of hits alone does not predict damage.</p>
 <p>Separate rounding fits 54 of the 59 multi-hit swing totals by part. Four Cleave pulls (1, 4, 8 and 11) and the cape pair differ by one. Combining scaled hits within each recorded part change allows all 59 to fit, including swings with missed hitboxes. A Watch sample can span several frames, so this is a consistency check. Exact contact order and group boundaries cannot be read from a sample alone.</p>
 <a href="GER_Scythe_Spacing.csv" download>Fang part changes (CSV)</a> · <a href="GER_Scythe_Aerial.csv" download>Aerial part changes (CSV)</a></details>
 <details><summary>Where each hitbox connects</summary>
 <p>The main hit uses the game’s current collision geometry. Its zero size field does not mean zero reach. Each smaller hit starts at one point and is swept from its previous position on subsequent checks. A hitbox can register once per target while its hit list is retained. These hitboxes share a size of 100 and sit along the local Z axis of <code>${reference.names[0]}</code>. These offsets move with the blade. They do not measure the distance between the player and the target.</p>
 ${grid(['Move','Main','+50','+200','+300','+550','+600','+800','+900','+1,000'],[30,31,32,33,35,34,36,39,40].map(id=>{
  const t=reference.tables.find(t=>t.id===id);
  return [id===36?'Round Fang':t.label,t.slots[0].mv,...[50,200,300,550,600,800,900,1000].map(z=>t.slots.find(s=>s.offsetA[2]===z)?.mv??'—')];
 }))}
 <p>Each cell gives the MV at that offset. Each hitbox skips repeat collisions while it still remembers that target. The data do not establish a continuous distance multiplier.</p>
 <p>Round Fang start uses table 36, loops 1 and 3 share 37, and loop 2 uses 38. Their 13-integer records are identical. Heavy Aerial links to #210 through motion slot 12 despite the table name ending in 02. No separate multi-hit links appear for #211 or #212.</p></details>
 ${comparison(referenceRows)}
 <details><summary>Cleave Fang · why the first two full pulls dealt different damage</summary>
 ${grid(['Hitbox','MV','First pull','Second pull'],[
 ['Main',160,'Torso · 60','Back leg · 30'],['+50',45,'Head · 15','Head · 15'],['+300',70,'Torso · 26','Torso · 26'],['+550',70,'Torso · 26','Torso · 26'],['+800',80,'Back leg · 15','Tail · 56'],['+1,000',90,'Tail · 63','Tail · 63'],['Total',515,'205 damage','216 damage']
 ])}
 <p>The 80 MV hit gained 41 damage on the tail. The 160 MV hit lost 30 on the back leg. Both 70 MV hits are interchangeable. The third pull landed five hits for 57 damage and missed one of the 80 or 90 MV hitboxes.</p></details>
 <details><summary>Recording limits and remaining questions</summary>
 <p>Three partial Hart Haken P comparisons are excluded. Vertical Fang’s 49 on the tail fits a single 70 MV hit, and one cape hit of 2 was inferred. The unsplit Heavy Aerial cape loss of 8 fits a grouped calculation, but its individual numbers are unknown.</p>
 <p>For Hart Haken II with 216 Slash and inferred Combo Master stages 1–3, separate hits fit 22 of 27 moves. The grouped calculation fits the individual numbers in <strong>all 27</strong>, including Cleave Fang attempts 1–5. In attempt 3, 70 and 80 MV share 132 torso damage. The first gets 61 and the second gets the remaining 71. Separate hits would give 62 and 70. One Round Fang value was inferred at the edge of the screen.</p></details></section>`:'';
 return guide+`<details class="panel hit-guide" ${data?'open':''}><summary>Check a local bin.qpck</summary>
 <p>The built-in PC tables are available without selecting a file. To compare another copy, the browser reads the index and a 15,680-byte section on this device. The local result clears on reload.</p>
 <label for="scytheArchive"><strong>Select bin.qpck</strong></label> <input id="scytheArchive" type="file" accept=".qpck" style="max-width:100%">
 <span id="scytheStatus" role="status"></span>
 <div id="scytheResult">${data?(reference?'<p>'+(JSON.stringify(data.raw)===JSON.stringify(reference.raw)&&data.nodeHex===reference.nodeHex?'All exported tables match the built-in PC data.':'Local data differs. The calculator uses the built-in PC values.')+'</p>':'')+extracted(data,rows):''}</div></details>`;
}
