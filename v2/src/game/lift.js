// The Abyssal lift (Milestone 4.2): a cage on chains between the Undercroft's quay and the Great
// Door hall. It runs from the start (owner, 2026-12-07). Up at the cage starts a ride: the gate
// drops, the cage sinks into its well (or rises up its shaft), the frame fades, and in the other
// room the cage comes down the shaft (or up out of the well) and its gate lifts. The Vessel stands
// still in the cage throughout; its body never leaves the cage floor, only the drawing moves.
//
// A lift door in rooms.js is `{ to, door, mode: "lift", ride, face }`: ride +1 goes down, -1 up.

export const LIFT = {
  leave: 60,   // ticks from the press until the room changes
  arrive: 84,  // ticks from the room change until the Vessel can move
  gate: 12,    // ticks for the gate to drop at the start, and to lift at the end
  veil: 24,    // ticks of fade at the end of the leave and the start of the arrival
  well: 80,    // px the cage sinks below the floor before the frame is black
  above: 64,   // px past the frame top the cage rises before the frame is black
};

const smooth = t => t * t * (3 - 2 * t);
const clamp = t => Math.max(0, Math.min(1, t));

// How far the cage travels out of a room: down into its well, or up past the frame top.
const reach = (dir, feet) => dir > 0 ? LIFT.well : feet + LIFT.above;

// The cage's vertical offset from its floor (px, + is down) during a ride, in the room the game is
// in. Leaving it accelerates away; arriving it comes from the far side and eases to a stop.
export function rideOffset(ride, feet) {
  if (!ride) return 0;
  if (ride.phase === "leave") {
    const u = clamp(ride.age / LIFT.leave);
    return Math.round(ride.dir * reach(ride.dir, feet) * u * u);
  }
  // Arriving: the trip's direction is the same, so the cage comes in from the opposite side.
  const u = clamp(ride.age / (LIFT.arrive - LIFT.gate));
  return Math.round(-ride.dir * reach(-ride.dir, feet) * (1 - smooth(u)));
}

// 0 clear to 1 black: the fade at the end of the leave and the start of the arrival.
export function rideVeil(ride) {
  if (!ride) return 0;
  if (ride.phase === "leave") return clamp((ride.age - (LIFT.leave - LIFT.veil)) / LIFT.veil);
  return 1 - smooth(clamp(ride.age / LIFT.veil));
}

// 0 shut to 1 open: the cage's gate. Open at rest; it drops as a ride starts and lifts as it ends.
export function gateOpen(ride) {
  if (!ride) return 1;
  if (ride.phase === "leave") return 1 - clamp(ride.age / LIFT.gate);
  return clamp((ride.age - (LIFT.arrive - LIFT.gate)) / LIFT.gate);
}

// The lift door in a room, if it has one.
export const liftDoor = room => room.doors.find(d => d.mode === "lift") ?? null;
