import {LORE} from "./lore.js";
import {
  FINAL_WARNING,HEART,RELIC_REACTIONS,ROLAND_REDEEMED_LINE,ROLAND_WITNESS_LINE,
  SACRIFICE_STAGES,STAGES
} from "./narrative.js";

export const NAMES={cassian:"Brother Cassian",maelis:"Sister Maelis",vespera:"Vespera",roland:"Sir Roland"};
export function conversation(id,s) {
  const k=Math.min(s.kills.length,7),loss=s.gates.filter(Boolean).length;
  if(id==="vespera"&&k===7)return {arrival:FINAL_WARNING,topics:[],speakerTitle:"The Empty Perch"};
  const sacrificeLine=loss===0?"":loss<4?SACRIFICE_STAGES[id].early:
    loss<7?SACRIFICE_STAGES[id].late:SACRIFICE_STAGES[id].all;
  let arrival=[STAGES[id][k],sacrificeLine].filter(Boolean).join(" ");
  if(id==="roland"&&s.rolandRedeemed){
    arrival=[STAGES.roland[k],s.witness?ROLAND_WITNESS_LINE:ROLAND_REDEEMED_LINE,sacrificeLine].filter(Boolean).join(" ");
  }
  const topics=[];
  for(const relic of ["wings","lantern"]){
    const reaction=RELIC_REACTIONS[id][relic];
    if(reaction&&s.gates.includes(relic))topics.push(reaction);
  }
  if(id==="vespera"){
    topics.push(["The seal","“A seal is a promise with something heavy laid across it. I helped choose what would hold this one down.”"]);
    if(loss>=5)topics.push(["Her trembling hands","“When you take those things off, I feel the pins come through on my side. I cannot tell which of us is shaking.”"]);
    if(s.pages.length)topics.push(["The lower road","“Did the soldier remember me? You need only nod. I have forgotten the sound of a true answer.”"]);
  }
  if(id==="cassian"&&(loss>=4||s.pages.includes(2)))topics.push(["The Vessel’s creation","“Flax for flesh. Vitriol to carry a current. The vanguard's breath to persuade the salts to move. I knew it was taken, not given. I signed the recipe anyway.”"]);
  if(id==="cassian"&&s.gates.includes("censer"))topics.push(["The chain pin","“A hot bead once rolled down that chain and settled in the child's fist. It was the first thing you ever held.”"]);
  if(id==="cassian"&&s.gates.includes("chalice"))topics.push(["The second cup","“I gave you two measures because the first kept leaking through the linen. It took a week to teach a stitch to close.”"]);
  if(id==="roland"&&s.gates.includes("crown"))topics.push(["His badge","“My father paid a month's bread for this gold wash. Look where my lapel has rubbed it down to tin.”"]);
  if(id==="roland"&&s.gates.includes("aegis"))topics.push(["The folded shield","“At inspection, the men with bad arms held theirs up with straps. I marked every one fit.”"]);
  if(id==="maelis"){
    topics.push(["Listen to my heart",HEART[loss]]);
    for(const i of s.pages)topics.push(["Read "+LORE.pages[i][0],"“"+LORE.pages[i][0].split(" · ")[1].split("'")[0]+". There. That is how long a life takes to say when nobody hurries you.”"]);
    if(s.gates.includes("veil"))topics.push(["The listening grille","“Thank you. I heard myself breathe twice through that cloth. Once is quite enough.”"]);
    if(loss>=4)topics.push(["The hum below","“I cannot hear the bells anymore. There is only the hum of the Abyss, waiting beneath every word.”"]);
  }
  if(id==="roland"&&s.presented.length)topics.push(["Challenge the roll",s.rolandRedeemed?
    "“I will not dispute the pages. I dispute the order that made them necessary.”":
    s.presented.length<3?"“It is my signature. I dispute the date.”":
    s.presented.length<5?"“It is the date too. I dispute the word ‘voluntary.’”":
    "“There is no one left to cross-examine but me.”"]);
  if(id==="roland"&&s.rolandRedeemed)topics.push(["Ask where he stands",s.witness?
    "“Beside you. Not behind a desk, and not behind an order.”":
    "“I have entered my name beneath theirs. When you are ready, I will countersign the testimony.”"]);
  return {arrival,topics,speakerTitle:id==="roland"?
    (s.witness?"Sworn Witness":s.rolandRedeemed?"Penitent Ally":"Lieutenant of the Gilded Order"):undefined};
}
