import { capsule, circle, rect, scaleLegacy as px, sector } from "../engine/physics.js";

// Dash: three freeze ticks, then twelve ticks at the dash speed (docs/reference/emberwick.md).
export const DASH_FREEZE = 3;
export const DASH_TICKS = DASH_FREEZE + 12;
export const LANTERN_RADIUS = px(80);
// The Vessel's own faint light, always on (as Emberwick's hero light): a small cool pool that
// picks out nearby walls and floor in dark rooms. The Lantern replaces it with a larger warm one.
export const HERO_LIGHT = Object.freeze({ radius: 52, color: [0.66, 0.60, 0.95], intensity: 1.6 });
export function heroLight(player, camX = 0) {
  const lantern = player.has("lantern");
  return {
    x: player.x - camX + (player.b.facing ?? 1) * (lantern ? 4 : 1), y: player.feet - (lantern ? 9 : 10),
    radius: lantern ? LANTERN_RADIUS : HERO_LIGHT.radius,
    color: lantern ? [1.0, 0.66, 0.32] : HERO_LIGHT.color,
    intensity: lantern ? 2.4 : HERO_LIGHT.intensity, shadow: false, personal: true,
  };
}
// Entities advance on their creation tick. Age 22 is 21 ticks after the thrust.
export const ECHO_FRAME = 22;

export function shadowThrust(x,y,face,power,up=false){
  return {kind:"echo",id:6,x,y,face,power,angle:up?-Math.PI/2:face<0?Math.PI:0,
    age:0,life:ECHO_FRAME+6,factor:WEAPONS[6].echo,hits:new Set()};
}

export const WEAPONS = [
  { name: "Inquisitor's Oathblade", frames:[4,5,9], technique:[6,1,12], shape:"arc", range:px(21), angles:[-65,55], power:1, soul:6, pogo:1, hitStopMs:45, cue:"blade", effect:"Seal splinter" },
  { name: "Flayer's Chain-Whip", frames:[7,6,13], technique:[9,1,14], shape:"links", range:px(36), angles:[-35,15], power:1.05, soul:5, pogo:1.10, hitStopMs:45, shieldPierce:true, cue:"whip", effect:"Shield-piercing grasping chain" },
  { name: "Seraphim's Wing-Blades", frames:[3,6,8], technique:[5,1,11], shape:"wing", range:px(15), angles:[-60,60], power:0.45, soul:4, pogo:1.15, hitStopMs:45, cue:"blade", effect:"Twin-feather flurry" },
  { name: "Lamprey Greatsword", frames:[10,6,18], technique:[10,1,18], shape:"greatsword", range:px(28), angles:[-100,65], power:1.60, soul:9, pogo:1.20, hitStopMs:85, cue:"greatsword", effect:"Ichor-leech bite" },
  { name: "Sanctuary Bell-Staff", frames:[6,5,12], technique:[8,1,15], shape:"staff", range:px(26), angles:[-15,15], power:0.95, soul:7, pogo:1.05, hitStopMs:45, cue:"bell", effect:"Lingering ground chime" },
  { name: "Aureate Chakram", frames:[5,5,10], technique:[6,1,12], shape:"disc", range:px(17), angles:[-80,70], power:0.85, soul:6, pogo:1.25, hitStopMs:45, cue:"blade", effect:"Returning chakram and aerial pogo-kick" },
  { name: "Mirage Twin-Spear", frames:[5,4,18], technique:[7,1,14], shape:"spear", range:px(30), angles:[0,0], power:0.80, soul:6, pogo:1.10, echo:0.35, hitStopMs:45, cue:"blade", effect:"Delayed shadow thrust" },
  { name: "Cinder-Thorn Scythe", frames:[8,7,14], technique:[8,1,16], shape:"hook", range:px(30), angles:[-110,70], power:1.25, soul:7, pogo:1.15, hitStopMs:85, cue:"whip", effect:"Lingering fire ring", inner:px(6) },
];

export const RELICS = [
  { id:"censer", name:"Censer of Wrath", loss:"a burst of embers on every third hit" },
  { id:"wings", name:"Wings of Pride", loss:"a second jump in the air" },
  { id:"chalice", name:"Chalice of Gluttony", loss:"one more Ward from every Focus" },
  { id:"aegis", name:"Aegis of Sloth", loss:"a timed guard against blows from the front" },
  { id:"crown", name:"Gilded Crown of Greed", loss:"3 more Soul a moment after you strike" },
  { id:"veil", name:"Veil of Envy", loss:"a shadow dash that nothing can hurt" },
  { id:"lantern", name:"Lantern of Lust", loss:"a light around you in the dark" },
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
      const linkLength = px(12), linkRadius = px(2);
      let jointX = x, jointY = y;
      shape = [];
      for (let i = 0; i < count; i++) {
        const bend = mid + (i - 1) * 0.18;
        const ex = jointX + face * Math.cos(bend) * linkLength;
        const ey = jointY + Math.sin(bend) * linkLength;
        shape.push(capsule(jointX, jointY, ex, ey, linkRadius));
        jointX = ex;
        jointY = ey;
      }
      break;
    }
    case "greatsword": {
      const start = polar(begin, weapon.range * 0.28), finish = polar(end, weapon.range);
      shape = capsule(...start, ...finish, px(5));
      break;
    }
    case "wing": {
      const start = polar(begin, px(7)), finish = polar(end, weapon.range);
      const dx = finish[0] - start[0], dy = finish[1] - start[1], length = Math.hypot(dx, dy) || 1;
      const radius = px(2);
      const ox = -dy / length * radius, oy = dx / length * radius;
      shape = [
        capsule(start[0] + ox, start[1] + oy, finish[0] + ox, finish[1] + oy, radius),
        capsule(start[0] - ox, start[1] - oy, finish[0] - ox, finish[1] - oy, radius),
      ];
      break;
    }
    case "disc": shape = capsule(...polar(begin, weapon.range), ...polar(end, weapon.range), px(5)); break;
    case "staff": shape = [begin, mid, end].map(angle => capsule(...polar(angle, px(12)), ...polar(angle, weapon.range), px(4))); break;
    case "spear": shape = [-1, 1].map(side => {
      const lane = y + side * px(2);
      return capsule(x + face * px(10), lane, x + face * weapon.range, lane, px(2));
    }); break;
    default: {
      const a = face === 1 ? begin : Math.PI - begin;
      const b = face === 1 ? end : Math.PI - end;
      shape = sector(x, y, weapon.range, Math.min(a,b), Math.max(a,b), weapon.inner);
    }
  }
  return { shape, beat, angle: mid * face };
}

// What each column under a ring of fire stands on and what hangs over it, for its picture: [surface, roof].
// The surface is the column's own step, up a stair or down one; null over empty air; null and no room at
// all inside a wall. Its blow ignores them, as every blow does.
function groundUnder(map, x, floor, r) {
  const out = [], top = floor - r - 8;
  for (let d = -r; d <= r; d++) {
    const cx = Math.round(x) + d + 0.5, solid = y => !map.query(cx, y, 0, 0).next().done;
    let g = solid(floor - 4) ? floor : floor + 8; while (g > top && solid(g - 4)) g -= 8;
    if (g <= top) { out.push([null, Infinity]); continue; }
    // A thin shelf, or nothing within a tile below.
    const shelf = map.shelves.find(s => !s.absent && cx >= s.x && cx < s.x + s.w && s.y >= floor - 8 && s.y <= floor + 8);
    if (shelf && shelf.y < g) g = shelf.y; else if (g === floor + 8 && !solid(floor + 12)) g = null;
    let roof = (g ?? floor) - 8; while (roof > top && !solid(roof - 4)) roof -= 8;
    out.push([g, roof]);
  }
  return out;
}

// The Lamprey Greatsword is fed by the blows it lands (4.10e): this many fill the groove along its blade, and its
// next bite then gives back a Ward and empties it. Being struck spills it, whichever weapon is in hand.
export const FULL_GROOVE = 9;
export const grooveFull = player => (player.fed ?? 0) >= FULL_GROOVE;

export function makeTechniques(id, x, y, feet, face, power, map) {
  const entity = (kind, life, factor, more = {}) => ({ kind, life, factor, id, x, y, face, power, age:0, hits:new Set(), ...more });
  const floorRange = px(24);
  switch (id) {
    case 0: return [entity("splinter",24,0.75,{ vx:px(3)*face, r:px(3) })];
    case 1: return [entity("lash",18,0.8,{ vx:px(3)*face, r:px(3), origin:x })];
    case 2: return [-1,1].map(sign => entity("feather",22,0.4,{ vx:px(2.9)*face, vy:sign*px(0.78), r:px(2) }));
    // The bite is held in the hand, and goes where the Vessel goes (4.10e).
    case 3: return [entity("bite",4,1.10,{ x:x+px(24)*face, held:px(24)*face })];
    case 4: {
      const floor = map.floorBelow(x, feet, floorRange);
      return floor < feet + floorRange ? [entity("chime",36,0.85,{ y:floor-px(3), vx:px(2)*face })] : [];
    }
    case 5: return [entity("chakram",36,0.55,{ vx:px(3)*face, r:px(5), returning:false })];
    case 6: return [{...shadowThrust(x,y,face,power),factor:1}];
    case 7: {
      const at = x + px(18)*face, floor = map.floorBelow(at, feet, floorRange);
      const ring = { x:at,y:floor-px(4),inner:px(8),r:px(20) };
      ring.ground = groundUnder(map,at,floor,Math.ceil(ring.r));
      // Its third burn falls on its last tick; what is left to see goes out after it, harmless (4.9e).
      return floor < feet + floorRange ? [entity("fireRing",26,0.35,ring), entity("cinders",38,0,{ ...ring,id:-1 })] : [entity("wither",26,0.35,ring)];
    }
    default: return [];
  }
}

export function moveTechnique(e, body, map) {
  e.age++;
  let collision = null;
  if(e.kind==="echo"){
    if(e.age<ECHO_FRAME||e.age>=ECHO_FRAME+3)return null;
    const length = WEAPONS[6].range;
    return capsule(e.x,e.y,e.x+length*Math.cos(e.angle),e.y+length*Math.sin(e.angle),px(3));
  }
  if (e.kind === "fireRing") {
    if ([1,13,25].includes(e.age)) { e.hits.clear(); return sector(e.x,e.y,e.r,0,Math.PI*2,e.inner); }
    return null;
  }
  if (e.kind === "chime" && e.age >= 12) return circle(e.x,e.y+px(2),px(12));
  if (e.kind === "bite") return rect(e.x-px(11),e.y-px(4),px(22),px(8));
  if (e.kind === "wither" || e.kind === "cinders") return null;
  const ox = e.x, oy = e.y;
  if (e.kind === "chakram" && e.returning) {
    const dx = body.x+body.w/2-e.x, dy = body.y+body.h/2-e.y;
    const d = Math.hypot(dx,dy);
    const speed = px(4);
    if (d <= speed) { e.done = true; return null; }
    e.x += dx/d*speed; e.y += dy/d*speed;
  } else if (e.kind === "lash" && e.retractAt !== undefined) {
    e.x = e.origin + (e.tip - e.origin) * Math.max(0, 1 - (e.age - e.retractAt) / 6);
    return null;
  } else {
    e.x += e.vx; e.y += e.vy ?? 0;
    const halfProbe = px(1);
    if (map.embedded(rect(e.x-halfProbe,e.y-halfProbe,2*halfProbe,2*halfProbe))) {
      if (e.kind === "chakram") {
        e.x = ox; e.y = oy; e.turn = true;
      } else { e.done = true; return null; }
    }
  }
  if (e.kind === "chime") {
    const reach = px(4);
    if (map.floorBelow(e.x, e.y, reach) >= e.y + reach) { e.done = true; return null; }
    collision = capsule(ox,oy,e.x,e.y,reach);
  } else collision = capsule(ox,oy,e.x,e.y,e.r);
  if (e.kind === "chakram" && !e.returning && e.age >= 12) e.turn = true;
  if (e.kind === "lash" && e.age === 12) {
    e.retractAt = e.age;
    e.tip = e.x;
  }
  return collision;
}
