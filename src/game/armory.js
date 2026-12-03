import { capsule, circle, rect, sector } from "../engine/physics.js";

export const DASH_TICKS = 10;
export const DASH_STEP = 11.5;
// Entities advance on their creation tick. Age 22 is 21 ticks after the thrust.
export const ECHO_FRAME = 22;

export function shadowThrust(x,y,face,power,up=false){
  return {kind:"echo",id:6,x,y,face,power,angle:up?-Math.PI/2:face<0?Math.PI:0,
    age:0,life:ECHO_FRAME+6,factor:.65,hits:new Set()};
}

export const WEAPONS = [
  { name: "Inquisitor’s Oathblade", frames:[4,5,9], technique:[6,1,12], shape:"arc", range:21, angles:[-65,55], power:1, soul:6, pogo:1, hitStopMs:45, cue:"blade", effect:"Seal splinter" },
  { name: "Flayer’s Chain-Whip", frames:[7,6,13], technique:[9,1,14], shape:"links", range:36, angles:[-35,15], power:0.85, soul:5, pogo:1.10, hitStopMs:45, shieldPierce:true, cue:"whip", effect:"Shield-piercing grasping chain" },
  { name: "Seraphim’s Wing-Blades", frames:[3,6,8], technique:[5,1,11], shape:"wing", range:15, angles:[-60,60], power:0.45, soul:4, pogo:1.15, hitStopMs:45, cue:"blade", effect:"Twin-feather flurry" },
  { name: "Lamprey Greatsword", frames:[10,6,18], technique:[10,1,18], shape:"greatsword", range:28, angles:[-100,65], power:1.60, soul:9, pogo:1.20, hitStopMs:85, cue:"blade", effect:"Ichor-leech bite" },
  { name: "Sanctuary Bell-Staff", frames:[6,5,12], technique:[8,1,15], shape:"staff", range:26, angles:[-15,15], power:0.95, soul:7, pogo:1.05, hitStopMs:45, cue:"bell", effect:"Lingering ground chime" },
  { name: "Aureate Chakram", frames:[5,5,10], technique:[6,1,12], shape:"disc", range:17, angles:[-80,70], power:0.85, soul:6, pogo:1.25, hitStopMs:45, cue:"blade", effect:"Returning chakram and aerial pogo-kick" },
  { name: "Mirage Twin-Spear", frames:[5,4,11], technique:[7,1,14], shape:"spear", range:30, angles:[0,0], power:1.05, soul:6, pogo:1.10, hitStopMs:45, cue:"blade", effect:"Delayed shadow thrust" },
  { name: "Cinder-Thorn Scythe", frames:[8,7,14], technique:[8,1,16], shape:"hook", range:30, angles:[-110,70], power:1.25, soul:7, pogo:1.15, hitStopMs:85, cue:"whip", effect:"Lingering fire ring", inner:6 },
];

export const RELICS = [
  { id:"censer", name:"Censer of Wrath", loss:"Third-hit ember burst" },
  { id:"wings", name:"Wings of Pride", loss:"36 px second jump" },
  { id:"chalice", name:"Chalice of Gluttony", loss:"+1 Mask Focus echo" },
  { id:"aegis", name:"Aegis of Sloth", loss:"Timed frontal guard" },
  { id:"crown", name:"Gilded Crown of Greed", loss:"Delayed +3 Soul tithe" },
  { id:"veil", name:"Veil of Envy", loss:"Shadow dash and its invulnerable window" },
  { id:"lantern", name:"Lantern of Lust", loss:"80 px personal light" },
];

const radians = deg => deg * Math.PI / 180;

export function primaryShape(weapon, tick, x, y, face) {
  const span = weapon.frames[1];
  let beat = 0, duration = span, phase = tick - 1;
  let [first, last] = weapon.angles.map(radians);
  if (weapon.shape === "wing") {
    if (tick === 3 || tick === 4) return null;
    beat = tick >= 5 ? 1 : 0;
    phase = beat ? tick - 5 : tick - 1;
    duration = 2;
    if (beat) [first, last] = [last, first];
  }
  const begin = first + (last - first) * phase / duration;
  const end = first + (last - first) * (phase + 1) / duration;
  const polar = (angle, length) => [x + face * Math.cos(angle) * length, y + Math.sin(angle) * length];
  const mid = (begin + end) / 2;
  let shape;
  switch (weapon.shape) {
    case "links": {
      const count = 1 + Math.floor((tick - 1) / 2);
      let px = x, py = y;
      shape = [];
      for (let i = 0; i < count; i++) {
        const bend = mid + (i - 1) * 0.18;
        const ex = px + face * Math.cos(bend) * 12, ey = py + Math.sin(bend) * 12;
        shape.push(capsule(px, py, ex, ey, 2));
        px = ex; py = ey;
      }
      break;
    }
    case "greatsword": {
      const start = polar(begin, weapon.range * 0.28), finish = polar(end, weapon.range);
      shape = capsule(...start, ...finish, 5);
      break;
    }
    case "wing": {
      const start = polar(begin, 7), finish = polar(end, weapon.range);
      const dx = finish[0] - start[0], dy = finish[1] - start[1], length = Math.hypot(dx, dy) || 1;
      const ox = -dy / length * 2, oy = dx / length * 2;
      shape = [
        capsule(start[0] + ox, start[1] + oy, finish[0] + ox, finish[1] + oy, 2),
        capsule(start[0] - ox, start[1] - oy, finish[0] - ox, finish[1] - oy, 2),
      ];
      break;
    }
    case "disc": shape = capsule(...polar(begin, 17), ...polar(end, 17), 5); break;
    case "staff": shape = [begin, mid, end].map(angle => capsule(...polar(angle, 12), ...polar(angle, 26), 4)); break;
    case "spear": shape = [-2,2].map(offset => capsule(x + face * 10, y + offset, x + face * 30, y + offset, 2)); break;
    case "hook": {
      const a = face === 1 ? begin : Math.PI - begin, b = face === 1 ? end : Math.PI - end;
      shape = sector(x, y, weapon.range, Math.min(a,b), Math.max(a,b), weapon.inner);
      break;
    }
    default: {
      const a = face === 1 ? begin : Math.PI - begin;
      const b = face === 1 ? end : Math.PI - end;
      shape = sector(x, y, weapon.range, Math.min(a,b), Math.max(a,b), weapon.inner);
    }
  }
  return { shape, beat, angle: mid * face };
}

export function makeTechniques(id, x, y, feet, face, power, map) {
  const entity = (kind, life, factor, more = {}) => ({ kind, life, factor, id, x, y, face, power, age:0, hits:new Set(), ...more });
  switch (id) {
    case 0: return [entity("splinter",24,0.75,{ vx:3*face, r:3 })];
    case 1: return [entity("lash",18,0.8,{ vx:3*face, r:3, origin:x })];
    case 2: return [-1,1].map(sign => entity("feather",22,0.4,{ vx:2.9*face, vy:sign*0.78, r:2 }));
    case 3: return [entity("bite",4,1.10,{ x:x+24*face })];
    case 4: {
      const floor = map.floorBelow(x, feet, 24);
      return floor < feet + 24 ? [entity("chime",36,0.85,{ y:floor-3, vx:2*face })] : [];
    }
    case 5: return [entity("chakram",36,0.55,{ vx:3*face, r:5, returning:false })];
    case 6: return [{...shadowThrust(x,y,face,power),factor:1}];
    case 7: {
      const at = x + 18*face, floor = map.floorBelow(at, feet, 24);
      return [entity(floor < feet + 24 ? "fireRing" : "wither",26,0.35,{ x:at,y:floor-4,inner:8,r:20 })];
    }
    default: return [];
  }
}

export function moveTechnique(e, body, map) {
  e.age++;
  let collision = null;
  if(e.kind==="echo"){
    if(e.age<ECHO_FRAME||e.age>=ECHO_FRAME+3)return null;
    return capsule(e.x,e.y,e.x+30*Math.cos(e.angle),e.y+30*Math.sin(e.angle),3);
  }
  if (e.kind === "fireRing") {
    if ([1,13,25].includes(e.age)) { e.hits.clear(); return sector(e.x,e.y,e.r,0,Math.PI*2,e.inner); }
    return null;
  }
  if (e.kind === "chime" && e.age >= 12) return circle(e.x,e.y+2,12);
  if (e.kind === "bite") return rect(e.x-11,e.y-4,22,8);
  if (e.kind === "wither") return null;
  const ox = e.x, oy = e.y;
  if (e.kind === "chakram" && e.returning) {
    const dx = body.x+body.w/2-e.x, dy = body.y+10-e.y;
    const d = Math.hypot(dx,dy);
    if (d <= 4) { e.done = true; return null; }
    e.x += dx/d*4; e.y += dy/d*4;
  } else if (e.kind === "lash" && e.retractAt !== undefined) {
    e.x = e.origin + (e.tip - e.origin) * Math.max(0, 1 - (e.age - e.retractAt) / 6);
    return null;
  } else {
    e.x += e.vx; e.y += e.vy ?? 0;
    if (map.embedded(rect(e.x-1,e.y-1,2,2))) {
      if (e.kind === "chakram") {
        e.x = ox; e.y = oy; e.turn = true;
      } else { e.done = true; return null; }
    }
  }
  if (e.kind === "chime") {
    if (map.floorBelow(e.x, e.y, 4) >= e.y + 4) { e.done = true; return null; }
    collision = capsule(ox,oy,e.x,e.y,4);
  } else collision = capsule(ox,oy,e.x,e.y,e.r);
  if (e.kind === "chakram" && !e.returning && e.age >= 12) e.turn = true;
  if (e.kind === "lash" && e.age === 12) {
    e.retractAt = e.age;
    e.tip = e.x;
  }
  return collision;
}
