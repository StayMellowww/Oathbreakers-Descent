import { caps } from "../../engine/storage.js";
import { Malakor } from "./malakor.js";
import { Aurelia } from "./aurelia.js";
import { Vorag } from "./vorag.js";
import { Obediah } from "./obediah.js";
import { MidasVane } from "./midasVane.js";
import { Syrinx } from "./syrinx.js";
import { Ignis } from "./ignis.js";
import { Vespera } from "./vespera.js";

export const SIN_BOSSES = [Malakor, Aurelia, Vorag, Obediah, MidasVane, Syrinx, Ignis];

export function createSinBoss(wing, arena, cue) {
  const Boss = SIN_BOSSES[wing];
  if (!Boss) throw new RangeError("No Sin boss is defined for wing " + wing + ".");
  return new Boss(arena, cue);
}

export function createFinalBoss(arena, cue) {
  return new Vespera(arena, cue);
}

export { BaseBoss } from "./baseBoss.js";
export { Malakor, Aurelia, Vorag, Obediah, MidasVane, Syrinx, Ignis, Vespera };

// Called after player movement and melee for this fixed tick.
export function advanceEncounter(boss,player,onSoulReturn=()=>{}){
  const result=boss.step(player);
  for(const force of result.forces){
    if(force.type==="pull")player.b.x+=Math.sign(force.toward-player.x)*force.amount;
  }
  for(const hit of result.hits){
    if(hit.effect==="lethargy"){
      player.slowUntil=Math.max(player.slowUntil,player.tick+72);
      continue;
    }
    const hurt=player.hurt(hit.damage,hit.from,hit.frontal);
    if(hit.effect==="stealSoul"&&hurt===true){
      const amount=Math.min(player.soul,hit.soul??6);
      player.soul-=amount;boss.stolenSoul=(boss.stolenSoul??0)+amount;
    }
  }
  for(const pickup of result.pickups){
    player.soul=Math.min(caps(player.state).soul,player.soul+pickup.soul);
    onSoulReturn();
  }
  if(!boss.defeated)player.b.x=Math.max(boss.left+2,Math.min(boss.right-player.b.w-2,player.b.x));
}

