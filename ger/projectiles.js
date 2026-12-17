import {guns,response,typeOneGrades} from './combat.js';
const f=Math.fround;
export const elementNames=['Blaze','Freeze','Spark','Divine'];
export const sizeOrder=['SS','S','M','L','LL'];
export const curveName={spread:'Spread',mastery:'Point-blank mastery',long:'Strengthens over distance'};
export const distanceKey=m=>m.nameId===113?'long':m.nameId===122?'mastery':m.spread===1?'spread':null;
export const variantName=id=>elementNames[id]??({4:'Bind',5:'Hold',6:'Venom',7:'Healing',10:'No element'})[id];
export function defaultGun(m,filter,previous){
 const preferred=m.kind==='Spread'?'Shotgun':m.kind;
 return [filter,previous,preferred,...guns].find(g=>m.guns.includes(g));
}
export function modulesFor(data,type=''){
 const mask=type?1<<guns.indexOf(type):15,groups=new Map();
 if(type&&!guns.includes(type))return [];
 for(const m of data.modules){
  if(!(m.mask&mask))continue;
  const key=[m.nameId,m.size,m.crush,m.pierce,m.spread,m.mask,m.buildup||0].join('/');
  if(!groups.has(key))groups.set(key,{id:m.id,nameId:m.nameId,name:m.name,size:m.size,kind:m.kind,crush:m.crush,pierce:m.pierce,spread:m.spread,buildup:m.buildup||0,guns:guns.filter((g,i)=>m.mask&(1<<i)),variants:[],records:[]});
  const group=groups.get(key);
  if(!group.variants.includes(m.variant))group.variants.push(m.variant);
  group.records.push(m);
 }
 return [...groups.values()].map(m=>({...m,variants:m.variants.sort((a,b)=>a-b)})).sort((a,b)=>a.nameId-b.nameId||sizeOrder.indexOf(a.size)-sizeOrder.indexOf(b.size)||a.id-b.id);
}
// GER 0x1CD9748, cubic Bezier interpolation with neighboring slopes and flat endpoints.
// Preserve single precision and operation order before converting the rate to a percentage.
export function curveAt(points,distance){
 const x=f(distance);
 if(x<=points[0][0])return points[0][1];
 if(x>=points.at(-1)[0])return points.at(-1)[1];
 const i=points.findIndex(p=>p[0]>x)-1;
 const [a,y]=points[i],[b,z]=points[i+1],w=f(b-a),third=f(w/3);
 const left=i===0?y:f(y+f(third*f(f(z-points[i-1][1])/f(b-points[i-1][0]))));
 const right=i+2>=points.length?z:f(z-f(third*f(f(points[i+2][1]-y)/f(points[i+2][0]-a))));
 const t=f(f(x-a)/w),u=f(1-t),u3=f(u*3);
 const s0=f(f(f(u*u)*u)*y),s1=f(f(f(u3*u)*t)*left);
 const s2=f(f(f(u3*t)*t)*right),s3=f(f(f(t*t)*t)*z);
 return f(f(f(s1+s0)+s2)+s3);
}
export function rateAt(points,key,x){
 if(!points)return 100;
 const v=curveAt(points,x);
 if(key!=='long')return Math.trunc(f(v*100));
 const pct=f(Math.max(0.01,f(1+f(v-1)))*100);
 return Math.trunc(f(pct+0.5))===100?100:Math.trunc(pct);
}
// Isolate a single distance effect. Buildup uses the floating factor directly.
export function statusAt(base,points,key,distance){
 if(!points||!base)return base;
 const factor=curveAt(points,distance);
 const adjusted=key==='long'?f(Math.max(0.01,f(1+f(factor-1)))):factor;
 if(key==='long'&&Math.trunc(f(f(adjusted*100)+0.5))===100)return base;
 return Math.trunc(f(base*adjusted));
}
function scale(n,p){return Math.max(0,Math.min(32767,Math.round(f(n*f(p/100)))));}
export function stackingLevel(s){
 const level=Number(s.debuffStacking);
 return Number.isInteger(level)&&level>=0&&level<=10?level:0;
}
// GER 0x1A03867 and 0x1A0B72B. Multiplying by the stored 0.01f is significant.
export function stackedBuildup(base,level){
 return Math.trunc(f(base*f((100+2*level)*f(.01))));
}
export function gunHit(tables,curves,m,stats,part,variant,distance,s={}){
 if(!m||!m.variants.includes(variant)||!part||part.length!==9||!(m.crush||m.pierce)||!Number.isFinite(distance)||distance<0)return null;
 const key=distanceKey(m),pct=rateAt(curves[key],key,distance);
 const attack=[m.crush,m.pierce].map((v,i)=>scale(v,stats[1+i]));
 const scaled=attack.map(v=>scale(v,pct));
 const physical=scaled.map((v,i)=>Math.max(0,Math.round(f(f((100-Math.min(100,part[7+i]))*v)/100))));
 const element=response(tables,'gun',typeOneGrades(stats,s).map((v,i)=>variant===i?v:0),part.slice(3,7));
 if(!element)return null;
 const estimate=Math.floor((physical[0]+physical[1])*element.percent/100);
 const record=m.records?.find(r=>r.variant===variant&&r.statusId);
 const status=record?{name:variantName(variant),base:record.buildup,buildup:stackedBuildup(statusAt(record.buildup,curves[key],key,distance),stackingLevel(s))}:null;
 return {key,distance,pct,attack,scaled,physical,element,estimate,status};
}
export function devourSlots(s){
 // Negative fields resolve to 100 only if the corresponding slot runs the attack routine.
 // Leave secondary, recovery and utility slots out of the list of explicit settings.
 const explicit=s.slots.filter(x=>x.raw>=0);
 return {explicit:explicit.length>0,values:explicit.length?explicit.map(x=>x.raw):[100]};
}
