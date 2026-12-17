// Reference tables are not a validated Resurrection damage engine.
export const defenseGrades=['XX','X','-','O','OO'];
const guidebook={url:'https://imgur.com/2C6AmhH',title:'User-supplied guidebook crop',status:'Game and guidebook edition unconfirmed. Imgur upload: 2 May 2015.'};
const experiments={url:'https://note.com/slv8245/n/nce1647180890',title:'Resurrection Impulse Edge experiments · ひのえ',status:'Published experimental findings; not independently reproduced on this installation.'};
export const elementReferences={
 'guidebook-melee':{label:'Guidebook · melee (edition unconfirmed)',source:guidebook,attackLabel:'Weapon elemental rating',note:'These are the printed guidebook values. They are not selected automatically for Resurrection.',rows:{'-':[1,1,1,1,1],O:[1.5,1.25,1,.8,.2],OO:[1.75,1.5,1,.8,.2]}},
 'guidebook-gun':{label:'Guidebook · gun (edition unconfirmed)',source:guidebook,attackLabel:'Gun elemental rating',note:'Gun rows differ from melee. Preserve the printed 1.13 rather than assuming a hidden precision.',rows:{XX:[1,1,1,.8,.2],X:[1.25,1.13,1,.8,.2],'-':[1.5,1.25,1,.8,.2],O:[2,1.5,1,.8,.2],OO:[2.5,1.75,1,.8,.2]}},
 'ger-ie':{label:'Resurrection · Impulse Edge experiments',source:experiments,attackLabel:'Effective IE elemental grade',note:'Effective IE grade is not the blade’s displayed rating. The tester reports a two-grade reduction and special buff behavior. Blank cells mean unreported, not zero damage.',rows:{XX:[null,null,1,null,null],X:[1,1,1,.85,.7],'-':[1.05,1,1,.85,.7],O:[1.1,1.05,1,.85,.7],OO:[1.2,1.15,1,.85,.7],OOO:[1.3,1.25,1,.85,.7],OOOO:[1.65,1.6,1,.85,.7]}}
};
export function referenceMultiplier(reference,attackGrade,defenseGrade){
 const index=defenseGrades.indexOf(defenseGrade);
 return index<0?null:elementReferences[reference]?.rows[attackGrade]?.[index]??null;
}
