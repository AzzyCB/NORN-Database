import {poisonLimit} from './poison.js';
// GER PC 0x1DE9F5F–0x1DE9FC6 and 0x1EEE783. Limits apply to the threshold.
export const limits={poison:poisonLimit,hold:1300,vsgod:950};
export const statusKeys={4:'vsgod',5:'hold',6:'poison'};
export const ocean='038_Ship_NormalRank02';
export function applications(key,{threshold,increment}){
 const limit=limits[key];
 if(!limit||!Number.isInteger(threshold)||!Number.isInteger(increment)||threshold<0||increment<0)return null;
 const result=[];
 for(let n=0;n<15;n++){
  const cutoff=threshold+increment*n;
  if(cutoff>=limit)break;
  result.push(cutoff+1);
 }
 return result;
}
export function statusPlan(key,records,power){
 if(!(power>0))return [];
 const plans=new Map();
 for(const rec of records){
  const minimum=applications(key,rec);
  if(!minimum)continue;
  const id=minimum.join(',');
  if(!plans.has(id))plans.set(id,{minimum,hits:minimum.map(n=>Math.ceil(n/power)),profiles:0});
  plans.get(id).profiles++;
 }
 return [...plans.values()];
}
export function statusReport(key,records){
 const plans=statusPlan(key,records,1);
 if(!plans.length)return '—';
 const counts=plans.map(p=>p.minimum.length),max=Math.max(...counts),min=Math.min(...counts);
 return max===0?'Immune':min===max?String(max):min+' – '+max;
}
export const oceanStudy=`<details class="panel hit-guide" open><summary>Ocean Wall · Kongou +99 · recorded status buildup</summary>
 <p>The M Debuff shot with Debuff Stacking added <strong>29 per contact</strong> to Hold or Bind. Gale Wave added <strong>119 Bind per contact</strong>. Both readings match Debuff Stacking Lv. 10, inferred from the results. The nominal 120% multiplier becomes 1.19999993 in the PC calculation. After truncation, 25 becomes 29 and 100 becomes 119.</p>
 <div class="table-wrap"><table><thead><tr><th>Application</th><th>Threshold</th><th>How the counter crossed it</th><th>Timer</th></tr></thead><tbody>
 <tr><td>Bind 1</td><td>400</td><td>14 × 29 = 406</td><td>113 units · 1.883 s</td></tr>
 <tr><td>Hold 1</td><td>400</td><td>14 × 29 = 406</td><td>26 units · 0.433 s</td></tr>
 <tr><td>Bind 2</td><td>500</td><td>3 × 119 + 5 × 29 = 502</td><td>113 units · 1.883 s</td></tr>
 <tr><td>Hold 2</td><td>800</td><td>232 retained + 20 × 29 = 812</td><td>26 units · 0.433 s</td></tr>
 </tbody></table></div>
 <p>These are minimum contributing contacts reconstructed from the counters. Hits during an active effect do not stack that effect. The recording shows no loss of the 357 Bind or 232 Hold between volleys. The two counters advance independently.</p>
 <p><a href="#calculator/kongou-status">Load M Debuff · example gun, buildup only</a> · <a href="GER_Ocean_Wall_Status.csv" download>Download counter changes</a></p></details>`;

// PC 0x1BE8023 → 0x1A0B708. Preserve the order of scalar float operations.
export function meleeBuildup(mv,level,normal=0,burst=0,up=false){
 const f=Math.fround;
 const buff=(lv,pct)=>lv?f((100+lv*pct)*f(.01)):1;
 let factor=f(f(f(buff(normal,2)*buff(burst,3))*mv)/100);
 if(up)factor=f(factor*f(140/100));
 return Math.trunc(f(5*level*factor));
}
