import { scaleLegacy } from "../../engine/physics.js";

export function ageGallery(shelves, body) {
  for (const shelf of shelves) {
    if (!shelf.fragile) continue;
    if (shelf.absent) {
      shelf.absent--;
      continue;
    }
    const standing = body.grounded && Math.abs(body.y + body.h - shelf.y) < scaleLegacy(.01) &&
      body.x + body.w > shelf.x && body.x < shelf.x + shelf.w;
    if (shelf.stress || standing) shelf.stress = (shelf.stress ?? 0) + 1;
    if (shelf.stress >= 48) {
      shelf.stress = 0;
      shelf.absent = 150;
    }
  }
}
