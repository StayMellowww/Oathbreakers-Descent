import { addBossSprites } from "./bossSprites.js";
import { addCombatArt } from "./combat.js";
import { INK } from "./palette.js";
import { addAbbeyArt } from "./abbey.js";
import { sculptCast } from "./sculpture.js";
import { addTerrain } from "./tiles.js";
import { addLandmarks } from "./landmarks.js";
import { makeNormals } from "./normalGen.js";

function surface(w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d", { willReadFrequently: true });
}

function pen(ctx) {
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = INK[color];
    ctx.fillRect(x, y, w, h);
  };
  const line = (x, y, ex, ey, color, width = 1) => {
    const dx = Math.abs(ex - x), dy = -Math.abs(ey - y);
    const sx = x < ex ? 1 : -1, sy = y < ey ? 1 : -1;
    let error = dx + dy;
    while (true) {
      box(x, y, width, width, color);
      if (x === ex && y === ey) break;
      const twice = 2 * error;
      if (twice >= dy) { error += dy; x += sx; }
      if (twice <= dx) { error += dx; y += sy; }
    }
  };
  const poly = (points, color) => {
    const min = Math.min(...points.map(p => p[1]));
    const max = Math.max(...points.map(p => p[1]));
    for (let y = min; y < max; y++) {
      const cuts = [];
      points.forEach(([x, py], i) => {
        const [nx, ny] = points[(i + 1) % points.length];
        const scan = y + 0.5;
        if ((py <= scan && ny > scan) || (ny <= scan && py > scan)) cuts.push(x + (scan - py) * (nx - x) / (ny - py));
      });
      cuts.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cuts.length; i += 2) {
        const left = Math.ceil(cuts[i] - 0.5);
        box(left, y, Math.ceil(cuts[i + 1] - 0.5) - left, 1, color);
      }
    }
  };
  return { box, line, poly };
}

function arch(x, y, w, h) {
  return [[x, y + h], [x, y + h / 3], [x + w / 8, y + h / 5], [x + w / 2, y],
    [x + w * 7 / 8, y + h / 5], [x + w, y + h / 3], [x + w, y + h]]
    .map(([px, py]) => [Math.round(px), Math.round(py)]);
}

function glass({ box, poly, line }, x, y, w, h) {
  poly(arch(x, y, w, h), "fog");
  poly(arch(x + 2, y + 3, w - 4, h - 5), "void");
  const center = x + w / 2;
  for (let j = 0; j < 5; j++) {
    const cy = y + 13 + j * Math.floor((h - 15) / 5);
    for (let i = -1; i <= 1; i++) {
      const cx = Math.round(center + i * w / 4);
      if (!j && i) continue;
      poly([[cx, cy - 5], [cx + 5, cy], [cx, cy + 7], [cx - 5, cy]], ["teal", "plum", "rust"][(i + j + 4) % 3]);
      box(cx, cy, 1, 2, j % 2 ? "gold" : "mint");
    }
  }
  line(center, y + 4, center, y + h - 2, "slate");
  box(x, y + h - 1, w, 2, "fog");
}

const weapons = [
  // The Oathblade is sculpted together with the Vessel's equipment.
  p => { p.line(6,12,13,8,"steel",2); p.line(13,8,20,13,"fog",2); p.line(20,13,28,7,"steel",2); p.box(28,6,3,3,"blood"); },
  p => { p.poly([[7,11],[17,4],[28,1],[22,9],[13,13]],"mint"); p.poly([[7,13],[18,12],[27,17],[19,20]],"steel"); p.line(12,11,25,3,"ivory"); },
  p => { p.poly([[7,8],[23,4],[31,6],[28,15],[9,17]],"fog"); p.line(9,9,26,6,"steel",2); for(let x=13;x<28;x+=4) p.box(x,13,2,3,"ivory"); p.box(7,6,2,13,"rust"); },
  p => { p.line(3,13,26,9,"bronze",2); p.poly([[21,5],[27,3],[30,5],[30,12],[21,13]],"gold"); p.line(23,5,27,4,"ivory"); p.box(27,13,2,2,"steel"); },
  p => { p.poly([[13,4],[23,4],[29,9],[29,14],[23,19],[13,19],[8,14],[8,9]],"gold"); p.poly([[15,7],[22,7],[26,11],[23,16],[14,16],[11,12]],"void"); p.box(17,4,5,1,"ivory"); },
  p => { for(const y of [8,14]) { p.line(3,y,24,y,"plum"); p.poly([[21,y-2],[31,y],[21,y+2]],"mint"); } },
  p => { p.line(3,17,21,4,"umber",2); p.poly([[16,4],[23,2],[30,5],[31,11],[27,9],[24,6],[20,7]],"blood"); p.line(21,3,28,5,"ivory"); },
];

export function buildSprites() {
  const side = 2048;
  const diffuse = surface(side, side), relief = new Uint8Array(side * side * 4);
  const edge = new Uint8Array(side * side), regions = {};
  let cursorX = 1, cursorY = 1, rowHeight = 0;
  const queue=new Map();
  function add(id,w,h,draw,options={}){
    queue.set(id,{id,w,h,draw,options});
  }
  function bake({id,w,h,draw,options}) {
    if (cursorX + w + 1 > side) { cursorX = 1; cursorY += rowHeight + 2; rowHeight = 0; }
    if (cursorY + h >= side) throw new Error("Procedural atlas overflow");
    const sprite = surface(w, h);
    draw(pen(sprite), sprite);
    const pixels = sprite.getImageData(0, 0, w, h);
    const { normals, ink } = makeNormals(pixels, options);
    const padded = new ImageData(w + 2, h + 2);
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      const source = Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x));
      const target = ((y + 1) * (w + 2) + x + 1) * 4;
      padded.data.set(pixels.data.subarray(source * 4, source * 4 + 4), target);
      relief.set(normals.data.subarray(source * 4, source * 4 + 4), ((cursorY + y) * side + cursorX + x) * 4);
      edge[(cursorY + y) * side + cursorX + x] = ink[source];
    }
    diffuse.putImageData(padded, cursorX - 1, cursorY - 1);
    regions[id] = { x: cursorX, y: cursorY, w, h, soft:options.soft };
    cursorX += w + 2;
    rowHeight = Math.max(rowHeight, h);
  }

  addAbbeyArt(add);
  add("nave", 480, 224, p => {
    p.box(0,0,480,224,"soot");
    for (let y = 26; y < 224; y += 11) {
      p.line(0,y,479,y,"stone");
      for (let x = (y % 2) * 11; x < 480; x += 23) p.line(x,y,x,y+9,"stone");
    }
    for (const x of [12,108,204,300,396]) {
      p.poly(arch(x,18,72,197),"slate");
      p.poly(arch(x+3,24,66,191),"stone");
      p.poly(arch(x+7,32,58,183),"void");
      glass(p,x+16,44,40,91);
      p.box(x+9,148,54,1,"slate");
      p.box(x+13,170,46,45,"soot");
      p.box(x+18,183,36,1,"stone");
    }
    for (const x of [0,88,184,280,376,472]) {
      p.box(x,4,8,212,"stone"); p.box(x+1,12,2,198,"fog");
      p.box(x-2,202,12,6,"slate"); p.box(x-4,210,16,8,"stone");
    }
    p.line(0,0,479,0,"fog");
  }, { flat: true });
  add("pane", 40, 92, p => glass(p,0,0,40,90), { emissive: 72 });
  add("floor", 32, 24, p => {
    p.box(0,0,32,24,"stone"); p.box(0,0,32,2,"steel"); p.box(0,2,32,2,"slate");
    p.box(1,5,29,5,"fog"); p.box(0,11,32,1,"void");
    p.box(1,13,14,6,"slate"); p.box(17,13,14,6,"slate");
    p.box(6,6,6,1,"slate"); p.box(22,15,4,1,"fog");
  }, { emissive: 28 });
  add("shelf",32,7,p=>{p.box(0,0,32,2,"ivory");p.box(1,2,30,3,"slate");p.box(4,5,24,2,"fog");},{emissive:105});
  add("bell", 16, 14, p=>{p.box(1,0,14,1,"ivory");p.poly([[1,4],[5,1],[11,1],[14,4],[14,8],[16,10],[0,10],[2,8]],"bronze");p.line(5,4,5,8,"gold");p.box(7,11,2,2,"ivory");},{emissive:105});
  add("spikes",16,8,p=>{for(let x=0;x<16;x+=4)p.poly([[x,0],[x+2,0],[x+4,7],[x,7]],"steel");p.box(0,0,16,1,"gold");p.box(0,7,16,1,"rust");},{emissive:105});
  add("altar",36,38,p=>{p.poly([[4,38],[7,22],[29,22],[33,38]],"slate");p.box(3,21,30,4,"fog");p.box(7,21,22,1,"ivory");p.poly(arch(10,1,16,20),"stone");p.line(17,5,17,18,"gold",2);p.line(12,10,22,10,"bronze");p.box(16,28,4,5,"rust");});
  add("ring",72,64,p=>{p.poly(arch(0,0,72,64),"fog");p.poly(arch(5,5,62,59),"stone");p.poly(arch(12,12,48,52),"soot");p.box(2,60,68,4,"steel");p.box(10,57,52,3,"slate");for(let i=0;i<7;i++){const a=-Math.PI+i*Math.PI/6;p.box(Math.round(34+25*Math.cos(a)),Math.round(43+26*Math.sin(a)),5,8,"bronze");}});
  add("dummy", 24, 36, p=>{p.box(9,1,7,7,"linen");p.box(9,6,7,2,"umber");p.poly([[3,11],[20,11],[23,17],[16,26],[7,26],[1,17]],"bronze");p.box(5,13,13,2,"gold");p.box(10,15,4,6,"rust");p.box(11,26,2,8,"umber");p.box(4,34,16,2,"steel");},{emissive:65});
  add("torch",12,18,p=>{p.poly([[4,8],[2,5],[5,0],[7,3],[9,1],[10,6],[8,9]],"blood");p.poly([[4,7],[6,2],[8,7],[7,10]],"gold");p.box(5,5,2,4,"ivory");p.box(1,10,10,3,"bronze");p.box(5,13,2,5,"umber");},{emissive:155});
  add("grain",1,1,p=>p.box(0,0,1,1,"ivory"),{emissive:255});
  sculptCast(add);
  addBossSprites(add);
  addTerrain(add);
  addLandmarks(add);

  // Modular attachments share the player's pelvis and follow its pose.
  // The same sculpted fittings are used for the live rig and both inventory views.
  for(let tier=0;tier<=7;tier++) for(let frame=0;frame<4;frame++){
    const lean=Math.floor(tier/2), head=7+tier+(frame===1?1:0);
    add("vessel"+tier+"-"+frame,32,40,p=>{
      const stride=[0,2,0,-2][frame];
      p.line(13,28,12+stride,37,"linen",3);p.line(18,28,17-stride,37,"linen",3);
      p.box(11+stride,37,5,2,tier<5?"umber":"linen");p.box(16-stride,37,5,2,tier<5?"umber":"linen");
      p.poly([[12+lean,head+9],[19+lean,head+8],[23,32],[18,31],[16,35],[12,31],[8,33]],"linen");
      p.poly(arch(12+lean,head,9,11),"linen");p.box(17+lean,head+4,4,2,"umber");
      p.line(13+lean,head+10,12,29,"fog",2);p.line(20,head+11,24,24,"linen",2);
      if(tier<7){p.poly([[11+lean,head+9],[22+lean,head+9],[21,29],[10,29]],tier<4?"bronze":"umber");p.line(13+lean,head+10,13,27,"gold",tier<3?2:1);}
      if(tier<4){p.box(7+lean,head+9,6,4,"gold");p.box(21+lean,head+9,5,4,"bronze");}
      if(tier<2)p.box(12+lean,head+1,9,3,"gold");
      for(let hole=0;hole<tier;hole++)p.box(12+hole%3*3,head+12+Math.floor(hole/3)*3,1,1,"rust");
    },{emissive:60});
  }
  weapons.forEach((draw,i)=>add("weapon"+(i+1),32,22,p=>{p.box(1,10,7,4,"umber");p.box(3,10,3,1,"bronze");draw(p);},{emissive:70}));
  addCombatArt(add);
  // Pack similarly tall sprites onto the same shelf, including their filter gutters.
  [...queue.values()].sort((a,b)=>b.h-a.h||b.w-a.w).forEach(bake);

  return {
    side, regions, edge,
    diffuse: diffuse.getImageData(0,0,side,side).data,
    normals: relief,
  };
}
