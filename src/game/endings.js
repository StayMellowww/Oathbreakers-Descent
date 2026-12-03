import { CONFIG } from "../config.js";
import { RELICS, WEAPONS } from "./armory.js";
import { node, button } from "./ui/elements.js";
import { corners } from "./ui/ornaments.js";

const verdicts = {
  A:{title:"The Seal of Ash",choice:"Bind the seal",lines:[
    "The Vessel seats itself in the iron circle. As the seal closes, the names on its rim turn to ash.",
    "Above the well, Cassian opens his palm to catch what drifts up. A new clerk dips his pen and tries twice to begin the first name.",
  ]},
  B:{title:"The Hollow Saint",choice:"Read the names",lines:[
    "Roland reads the five names aloud. The Vessel pulls the long stitch from its breast, and Vespera holds the loose end.",
    "Five people draw one breath apiece. Maelis opens the courtyard doors to let the sound into the street.",
  ]},
};

export function recordVerdict(state,id){
  if(CONFIG.IS_DEMO||!state.finalDefeated||state.ending||!verdicts[id]||(id==="B"&&!state.rolandRedeemed))
    throw new Error("This verdict is unavailable.");
  const forged = Object.keys(state.spent).filter(wing=>state.spent[wing]==="weapon").map(wing=>Number(wing)+1);
  state.ending = {id,ticks:state.elapsedTicks,deaths:state.deaths,forged};
}

function duration(ticks){
  const seconds = Math.floor(ticks/60);
  return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,"0")).join(":");
}

export function showVerdict(ui,state,onCommit,cue){
  if(state.ending){showSummary(ui,state,cue);return;}
  if(CONFIG.IS_DEMO||!state.finalDefeated)return;
  const body = ui.show("The Verdict Dais");
  body.append(node("p","The iron circle is still. Lay your hand on the seal, or speak for the vanguard."));
  for(const [id,verdict] of Object.entries(verdicts)){
    button(body,verdict.choice,()=>{
      const confirm = ui.show(verdict.title);
      confirm.append(node("p","Your verdict will be written in the ledger."));
      button(confirm,"Confirm "+verdict.choice.toLowerCase(),()=>onCommit(id,()=>playEnding(ui,state,cue)));
      button(confirm,"Return to the dais",()=>showVerdict(ui,state,onCommit,cue));
    },id==="B"&&!state.rolandRedeemed);
  }
  if(!state.rolandRedeemed){
    const missing = 5-state.presented.length;
    body.append(node("p",`${missing} of the five Confessions still need to be presented to Sir Roland in the Narthex.`));
  }
}

function playEnding(ui,state,cue){
  const verdict = verdicts[state.ending.id];
  const body = ui.show(verdict.title,"ending");
  ui.decorate(corners);
  cue(state.ending.id==="A"?"altar":"bell");
  for(const line of verdict.lines)body.append(node("p",line,"verdict-line"));
  button(body,"View penance summary",()=>showSummary(ui,state,cue));
}

export function showSummary(ui,state,cue){
  const {id,ticks,deaths,forged} = state.ending;
  const body = ui.show("Penance Summary","ending");
  ui.decorate(corners);
  body.append(node("p",verdicts[id].title,"verdict-name"));
  const ledger = node("div",undefined,"penance-ledger");
  const offerings = node("section"),armory = node("section");
  const order = node("ol"),weapons = node("ul");
  for(const relic of state.offeringOrder)order.append(node("li",RELICS.find(r=>r.id===relic).name));
  offerings.append(node("h3","Sacrifice order"));
  const earlier = state.gates.filter(relic=>relic&&!state.offeringOrder.includes(relic));
  if(earlier.length){
    order.start=earlier.length+1;
    offerings.append(node("p","Earlier offerings · order unavailable"));
    const list = node("ul");
    for(const relic of earlier)list.append(node("li",RELICS.find(r=>r.id===relic).name));
    offerings.append(list);
  }
  offerings.append(order);
  for(const weapon of forged)weapons.append(node("li",WEAPONS[weapon].name));
  armory.append(node("h3","Forged weapons"),forged.length?weapons:node("p","None forged"));
  armory.append(node("h3","Total play time"),node("p",duration(ticks)),node("h3","Deaths"),node("p",String(deaths)));
  if(state.legacyTotals)armory.append(node("p","Time and deaths recorded since the campaign update.","item-note"));
  ledger.append(offerings,armory);
  body.append(ledger);
  button(body,"Replay ending",()=>playEnding(ui,state,cue));
}
