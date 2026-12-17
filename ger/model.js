export function unique(xs){return [...new Set(xs)];}
export function missionKeys(mission){return mission?.definitionKeys??(mission?.key===undefined?[]:[mission.key]);}
export function searchRows(rows,q){const words=q.trim().toLowerCase().split(/\s+/).filter(Boolean);return rows.filter(r=>words.every(w=>String(r.search??r.cells.map(c=>c.text??c).join(' ')).toLowerCase().includes(w)));}
export function sortRows(rows,index,dir=1){return [...rows].sort((a,b)=>{const x=a.cells[index]?.value??a.cells[index]?.text??a.cells[index]??'',y=b.cells[index]?.value??b.cells[index]?.text??b.cells[index]??'';return dir*(typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),undefined,{numeric:true}));});}
export function pageRows(rows,page,size=30){const pages=Math.max(1,Math.ceil(rows.length/size));page=Math.min(Math.max(0,page),pages-1);return {rows:rows.slice(page*size,(page+1)*size),page,pages,total:rows.length};}
export function csvText(headers,rows){const cell=x=>{let s=String(x??'');if(s!=='-'&&/^[=+@\-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};return '\ufeff'+[headers,...rows].map(r=>r.map(cell).join(',')).join('\r\n');}
export function range(xs){const v=xs.filter(Number.isFinite);return !v.length?'Unknown':Math.min(...v)===Math.max(...v)?Math.min(...v).toLocaleString():Math.min(...v).toLocaleString()+' – '+Math.max(...v).toLocaleString();}
const f32=Math.fround;
export function challengeRates(level){
 if(!Number.isInteger(level)||level<0||level>99)return null;
 const tier=[10,30,50,80,99].filter(t=>level>=t).length;
 const scale=(base,slope,n)=>f32(f32(base)+f32(f32(slope)*n));
 return {
  hp:level<=10?scale(1,.03,level):scale(1.3,.03,level-10),
  part:level<=10?scale(1,.1,level):scale(2,.12,level-10),
  bond:f32([1,1.67,2,2.34,2.67,3][tier]),
  down:f32([1,.857,.571,.428,.285,.142][tier]),
  duration:f32([1,.937,.625,.375,.25,.125][tier])
 };
}
export function challengeValue(base,level,field){
 const rate=challengeRates(level)?.[field];
 return Number.isFinite(rate)&&Number.isSafeInteger(base)&&base>=0?Math.round(f32(f32(base)*rate)):null;
}
export const perilousHp=(hp,level)=>challengeValue(hp,level,'hp');
export const perilousDurationFactor=level=>challengeRates(level)?.duration??null;
export const statusFields=[['poison','Venom / Poison'],['hold','Hold'],['vsgod','Bind'],['defense_worse','Defense Down'],['attack_better','Attack Up (internal field)']];
export function statusParameterRows(profiles){return statusFields.map(([key,label])=>({key,label,records:profiles.map(p=>({resource:p.resource,owner:p.id,family:p.family,source:p.source,threshold:p.status['badstatus_'+key+'_value']?.[0]??null,increment:p.status['badstatus_'+key+'_add_value']?.[0]??null,duration:p.status['badstatus_'+key+'_time']?.[0]??null}))}));}
export const hitzoneHeaders=['Melee Slash*','Melee Crush*','Melee Pierce*','Blaze*','Freeze*','Spark*','Divine*','Gun Crush*','Gun Pierce*'];
export function defenseValues(row,active,broken){if(broken&&row.bondStatus==='absent')return [];return row[active?(broken?'activeBroken':'active'):(broken?'broken':'normal')]??[];}
export function hasDifferentBreakState(record){return ['normal','active'].some((key,i)=>JSON.stringify(record[key]??[])!==JSON.stringify(record[i?'activeBroken':'broken']??[]));}

// Species records are shared across missions. Retain exact file variants;
// select the most widely repeated record for the shared view, never average.
export function speciesHitzones(data,profiles){
 const ids=new Set(profiles.map(p=>p.resource+'|'+p.id)),groups=new Map();
 const parts=new Map(data.parts.map(p=>[p.resource+'|'+p.owner+'|'+p.id,p]));
 for(const r of data.defenses){
  if(!ids.has(r.resource+'|'+r.owner))continue;
  const bond=parts.get(r.resource+'|'+r.owner+'|'+r.partBinding?.partId)?.b;
  const absent=Array.isArray(bond)&&bond.length&&bond.every(v=>Number.isFinite(v)&&v===0);
  const key=r.name.replace(/^\d+_/,''),signature=JSON.stringify([r.normal,r.active,...(absent?[]:[r.broken,r.activeBroken])]);
  if(!groups.has(key))groups.set(key,new Map());const group=groups.get(key);
  if(!group.has(signature))group.set(signature,[]);group.get(signature).push(r);
 }
 const shared=[],variants=[];
 for(const [key,values] of groups){
  const versions=[...values.values()].sort((a,b)=>new Set(b.map(r=>r.resource)).size-new Set(a.map(r=>r.resource)).size||a[0].resource.localeCompare(b[0].resource));
  versions.forEach((records,index)=>{
   const flags=records.map(r=>parts.get(r.resource+'|'+r.owner+'|'+r.partBinding?.partId)?.b).map(b=>Array.isArray(b)&&b.length&&b.every(Number.isFinite)?b.some(v=>v>0):null);
   const bondStatus=flags.every(f=>f===true)?'present':flags.every(f=>f===false)?'absent':flags.every(f=>f===null)?'unknown':'mixed';
   const clean=records.map(r=>bondStatus==='absent'?{...r,broken:null,activeBroken:null}:r);
   const entry={...clean[0],recordKey:key,sourceRecords:clean,resources:unique(records.map(r=>r.resource)),bondStatus,variantCount:versions.length,variantIndex:index};
   (index?variants:shared).push(entry);
  });
 }
 return {shared,variants};
}

export function displayHitzones(grouped,active=false){
 const primary=[],additional=[];
 for(const r of [...grouped.shared,...grouped.variants]){
  const b=r.partBinding??{},matched=!!b.partName;
  const base=b.partName??b.unmatchedLabel??r.name.replace(/^\d+_/,'').replaceAll('_',' ');
  const qualifiers=[b.state,r.variantIndex?`file variant ${r.variantIndex+1}`:''].filter(Boolean);
  const label=base+(qualifiers.length?` · ${qualifiers.join(' · ')}`:'');
  const extra=!matched||!!b.state||r.variantIndex>0;
  const entry={record:r,label,values:defenseValues(r,active,false),broken:false};
  if(entry.values.length)(extra?additional:primary).push(entry);
  if(r.bondStatus!=='present'||!hasDifferentBreakState(r))continue;
  const broken={record:r,label:label+' (broken)',values:defenseValues(r,active,true),broken:true};
  if(broken.values.length)(extra?additional:primary).push(broken);
 }
 return {primary,additional};
}
export function filterArcs(rows,{rank='',pool='',min=1,max=10}){return rows.filter(r=>(!rank||r.rank===Number(rank))&&(pool===''||r.pool===Number(pool))&&r.level>=Number(min)&&r.level<=Number(max));}
