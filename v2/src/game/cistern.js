// The cistern under the Osseous Maw (Milestone 4.10b): deep water in Cistern Steps' foot, and the lever on
// its sluice wall. Pulled once, it draws the sluice; the water runs out through the channel, and the stair
// that goes down into it stands bare. The pull is kept with the campaign, and nothing fills it again.
//   flood: { lever, x0, x1, line, bed, ticks, age }   age null = full, 0.. = running out, Infinity = dry
export const LEVER = { reach: 11, lock: 44, throw: 16, open: 22 }; // the Vessel held still, the arm over, the sluice up
const ease = t => t * t * (3 - 2 * t);

// The lever within the Vessel's reach, if it has not been pulled.
export function leverAt(room, player) {
  const l = room.lever;
  if (!l || !player.b.grounded || (room.flood && room.flood.age !== null)) return null;
  return Math.abs(player.feet - l.feet) < 2 && Math.abs(player.x - l.x) <= LEVER.reach ? l : null;
}
// The water's surface, or null once it is gone.
export function floodLine(flood) {
  if (!flood) return null;
  if (flood.age === null) return flood.line;
  const t = (flood.age - LEVER.open) / flood.ticks;
  return t >= 1 ? null : flood.line + (flood.bed - flood.line) * ease(Math.max(0, t));
}
// 0 shut to 1 drawn: the lever's arm, and the sluice it lifts a moment later.
export const armThrow = flood => (flood.age === null ? 0 : Math.min(1, flood.age / LEVER.throw));
export const sluiceLift = flood => (flood.age === null ? 0 : ease(Math.min(1, Math.max(0, flood.age - LEVER.throw + 4) / 26)));

// The room's deep water at its flood's level: none once it is too shallow to drown in.
export function settleFlood(room) {
  const line = floodLine(room.flood);
  room.pools = line === null || line > room.flood.bed - 12 ? [] : [{ x0: room.flood.x0, x1: room.flood.x1, line }];
}
export function dryFlood(room) { room.flood.age = Infinity; settleFlood(room); }
export function stepFlood(room) {
  if (!room.flood || room.flood.age === null || room.flood.age === Infinity) return;
  room.flood.age++;
  if (floodLine(room.flood) === null) room.flood.age = Infinity;
  settleFlood(room);
}
