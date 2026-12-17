// Each Light Ground 1 cell is three identical HP losses. Each bite was recorded once.
export const trials=[
 {"key":"serpent-regular","weapon":10911,"style":101,"bite":940,"Head":176,"Torso":460},
 {"key":"serpent-fuchsia","weapon":10911,"style":121,"bite":564,"Head":176,"Torso":511},
 {"key":"serpent-azalea","weapon":10911,"style":124,"bite":564,"Head":220,"Torso":460},
 {"key":"tortoise-none","weapon":10819,"style":null,"bite":null,"Head":261,"Torso":299,"Tail":561},
 {"key":"tortoise-azalea","weapon":10819,"style":124,"bite":401,"Head":314,"Torso":359,"Tail":672}
];
export function trialSetup(key,part){
 const run=trials.find(t=>t.key===key);
 if(!run||!['Head','Torso','Tail','bite'].includes(part)||!run[part])return null;
 const bite=part==='bite',zone=part==='Torso'||bite?'Body':part;
 return {type:'Short Blade',weapon:String(run.weapon),move:bite?'devour-'+run.style:'32',
  species:'1',mission:'156_Training_NormalRank02',part:'Tiger_'+zone+'_Default|0',active:false,broken:false,
  burstLevel:!bite&&run.style?'1':'0',allOut:run.weapon===10819,adrenaline:false,specialist:false,
  typeOneBlaze:!bite&&run.style===121,typeOneDivine:!bite&&run.style===124,calcTab:'calculator'};
}
export function typeOneBites(id){
 return trials.filter(t=>t.style===id&&t.bite).map(t=>({
  blade:t.weapon===10911?'Serpent Dagger EX':'Black Tortoise Blade EX',part:'Torso',damage:t.bite,
  burst:0,allOut:t.weapon===10819
 }));
}
