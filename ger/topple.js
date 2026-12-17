// GER PC. Each entry is [one-based position in the spawn's parts, required resets, compare VA, zero-based Downed timer selector].
// The global file record id is not a local part number.
const rules=new Map();
function add(ids,...tests){
 const checks=tests.map(([position,staggers,address,timer])=>({position,staggers,timer,compare:'0x'+address.toString(16).toUpperCase()}));
 for(const id of ids)rules.set(id,checks);
}
add([1,13,31,148],[1,2,0x19d9f88,0],[2,3,0x19d9fe5,1]);
add([51],[2,3,0x1915ff2,0],[4,2,0x191604f,1]);
add([2,48,124],[3,2,0x1a199ed,0],[7,2,0x1a19a4a,1]);
add([50],[3,2,0x1ee81d4,0],[7,2,0x1ee8231,1]);
add([3,14,15,18],[1,2,0x1e9e060,0]);
add([4,22,23,24],[1,2,0x1ece4db,0]);
add([5,19,20,21],[1,2,0x20636ea,0]);
add([6,27,28],[1,3,0x1d48706,0],[2,2,0x1d48763,1]);
add([7,25,26,45],[4,2,0x1e8031f,0],[2,2,0x1e80382,1]);
add([8,29,30],[5,3,0x1e77e33,0],[3,2,0x1e77e96,1]);
add([9,34,35],[5,2,0x1cf7b61,0],[3,2,0x1cf7bc4,1]);
add([10,32,33,41],[4,2,0x1b7411e,0],[5,2,0x1b74181,1]);
add([11,36,37],[1,2,0x1b4f9b6,0],[2,2,0x1b4fa13,1]);
add([12,38,46],[3,4,0x1f83495,0],[5,3,0x1f834f2,1]);
add([47],[4,3,0x203907c,0],[5,3,0x20390df,1]);
add([49],[3,3,0x1d7d565,0],[8,2,0x1d7d5c2,1],[9,2,0x1d7d5fa,1]);
add([52,53],[5,2,0x1edb993,0]);
add([141,143],[5,2,0x1fb6263,0]);
add([142,144,145,147],[4,2,0x203c1ab,0],[5,2,0x203c20e,1]);
// BoxFish (Amor) returns false at 0x1FF1206. No stagger-based rule here.
export function toppleParts(id,parts){
 const positions=new Map(),matches=new Map();
 for(const p of parts){
  const owner=p.resource+'|'+p.owner;
  const pos=(positions.get(owner)??0)+1;
  positions.set(owner,pos);
  const rule=rules.get(Number(id))?.find(r=>r.position===pos);
  if(!matches.has(p.name))matches.set(p.name,rule);
  if(matches.get(p.name)!==rule)matches.set(p.name,null);
 }
 return matches;
}
