import {rect} from "../../engine/physics.js";

export const chamberNames=["Malakor's Cinder-Anvil","Aurelia's Gilded Spire","Vorag's Gullet-Vault",
  "Obediah's Dormitory","Midas-Vane's Hoard Chamber","Syrinx's Shattered Hall","Ignis's Heart-Forge",
  "Upper Cathedral Sanctuary"];

export function gateBodies({left,right,floor},opening){
  const bottom=floor+2-132*opening;
  return [left-8,right].map(x=>rect(x,bottom-320,8,320));
}

// [left edge, rise, width] in logical pixels. Broken bridges are optional spans.
const galleries = [
  [[24,32,60],[96,64,50],[161,91,50],[242,64,52],[310,32,52]],
  [[16,35,50],[77,71,51],[138,104,49],[207,85,43],[267,61,44],[324,33,44]],
  [[22,32,56],[89,64,56],[157,88,73],[244,62,48],[308,32,52]],
  [[19,32,66],[95,62,54],[162,88,56],[236,62,56],[307,32,58]],
  [[17,32,45],[72,64,44],[127,94,52],[195,74,43],[256,58,48],[317,30,46]],
  [[22,31,56],[91,62,55],[158,95,68],[238,62,55],[306,31,56]],
  [[20,29,57],[90,58,46],[149,84,46],[206,103,46],[263,66,44],[320,32,45]],
  [[18,33,56],[85,66,52],[148,99,51],[208,99,51],[270,66,50],[332,33,48]],
];
export function buildGallery(index, arena, map, anchors) {
  const plan = galleries[index];
  const scale = (arena.right-arena.left)/384;
  for (const [i,[offset,rise,width]] of plan.entries()) {
    map.shelves.push({x:arena.left+offset*scale, y:arena.floor-rise, w:width*scale,h:5,
      gallery:true, fragile:i===Math.floor(plan.length/2), stress:0, absent:0});
    if (i+1===plan.length) continue;
    const [next,higher] = plan[i+1];
    anchors.push({x:arena.left+(offset+width+next)*scale/2,
      y:arena.floor-(rise+higher)/2, gallery:true});
  }
}
export function ageGallery(shelves, body) {
  for (const s of shelves) {
    if (!s.fragile) continue;
    if (s.absent) { s.absent--; continue; }
    if (s.stress || (body.grounded && Math.abs(body.y+body.h-s.y)<.01 &&
        body.x+body.w>s.x && body.x<s.x+s.w)) s.stress++;
    if (s.stress>=48) { s.stress=0; s.absent=150; }
  }
}

