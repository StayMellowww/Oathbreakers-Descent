import { capsule, hitsBox, sector } from "../engine/physics.js";
import { primaryShape, WEAPONS } from "./armory.js";
export { WEAPONS, makeTechniques, moveTechnique } from "./armory.js";

// The canonical swing faces right. Rotate its swept geometry around the hand, then mirror it for a Vessel
// facing left, as its picture is (4.9e).
export function directedStrike(id,frame,x,y,facing,up) {
  const strike=primaryShape(WEAPONS[id],frame,x,y,up?1:facing);
  if(!strike||!up)return strike?.shape;
  function rotate(s) {
    if(Array.isArray(s))return s.map(rotate);
    const px=x+s.y-y, py=y-(s.x-x);
    if(s.kind==="sector")return sector(px,py,s.r,s.start-Math.PI/2,s.end-Math.PI/2,s.inner);
    return capsule(px,py,x+s.ey-y,y-(s.ex-x),s.r);
  }
  function mirror(s) {
    if(Array.isArray(s))return s.map(mirror);
    if(s.kind==="sector")return sector(2*x-s.x,s.y,s.r,Math.PI-s.end,Math.PI-s.start,s.inner);
    return capsule(2*x-s.x,s.y,2*x-s.ex,s.ey,s.r);
  }
  const shape=rotate(strike.shape);
  return facing<0?mirror(shape):shape;
}
// A shield (4.6c) turns weapon strikes and techniques unless the weapon pierces it; the Soul arts
// and miracles pass it (`pierce`).
export function strikeTarget(shape,target,weaponId,pierce=false) {
  return Boolean(shape&&target&&target.hp>0&&target.canTakeHit!==false&&
    (!target.shielded||pierce||WEAPONS[weaponId]?.shieldPierce)&&
    (hitsBox(shape,target.box)||Boolean(target.head&&hitsBox(shape,target.head))));   // `head`: a second place to strike (4.10d)
}
export function equipWeapon(state,slot,id,owned) {
  if(![0,1].includes(slot)||!owned(state,id))throw new Error("Weapon unavailable.");
  if(state.slots[1-slot]===id)state.slots[1-slot]=state.slots[slot];
  state.slots[slot]=id;
  if(state.slots[state.active]===null)state.active=slot;
}
