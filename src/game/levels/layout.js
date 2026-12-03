import { TileMap, rect } from "../../engine/physics.js";
import { REGIONS, SANCTUM } from "./regions.js";

import { buildGallery } from "./arenas.js";

export const GROUND = 216;
export const ENTRY = 36;
export const THRESHOLD = 880;
export const SANCTUM_REST = 584;
export const DAIS = 826;
export const PASSAGE_ENTRY = 732;

export function buildLevel(wing, state, canEnter) {
  const final = wing === -2;
  const region = final ? SANCTUM : REGIONS[wing];
  const width = final ? 1040 : 1376;
  const floor = [
    {x:0, end:region.approach, y:GROUND},
    {x:region.approach, end:region.approach+region.gap, y:GROUND+16},
    {x:region.approach+region.gap, end:region.terraceEnd, y:GROUND-region.rise},
    {x:region.terraceEnd, end:width, y:GROUND},
  ];
  const arena={left:final?624:984,right:width-8,top:GROUND-128,floor:GROUND};
  if(wing===2){
    const basin=arena.left+144;
    floor.at(-1).end=basin;
    floor.push({x:basin,end:basin+96,y:GROUND+24},{x:basin+96,end:width,y:GROUND});
  }
  const map = new TileMap(8);
  for(const {x,end,y} of floor)map.fill(x/8,y/8,(end-x)/8,14);
  map.fill(-1,-16,1,64);
  map.fill(width/8,-16,1,64);
  const sites = [];
  const add = (id,x,label,extra={}) => sites.push({id,x,y:GROUND,label,...extra});
  add("return",ENTRY,final?"Call the Narthex lift":"Return to the Narthex");
  const anchors = [];
  const landing = region.ridge.at(-1);
  for(const [i,rise] of region.ridge.slice(0,-1).entries()){
    anchors.push({x:404-(i%2)*24,y:GROUND-rise,spike:(i+Math.max(0,wing))%3===2});
  }
  const shelfX = anchors.length%2===0?404:380;
  map.shelves.push(rect(shelfX-16,GROUND-landing,32,5));
  if(region.page!==undefined&&!state.pages.includes(region.page)){
    add("page",shelfX,"Read the fallen paladin’s confession",{y:GROUND-landing,i:region.page});
  }
  const barrier = !final&&!state.gates[wing]?1056:null;
  if(barrier!==null)map.fill(barrier/8,-16,1,43);
  if(final){
    add("rest",SANCTUM_REST,"Rest at the sunken font");
    if(state.finalDefeated)add("verdict",DAIS,state.ending?"Revisit the penance summary":"Approach the verdict dais");
    else add("trial",666,"Challenge the Hollow Saint");
  }else{
    add("rest",THRESHOLD,"Rest at the threshold font");
    add("altar",952,"Boss Altar");
    add("trial",1040,state.kills.includes(wing)?"Keeper’s threshold · quiet":"Enter the keeper’s arena");
    if(canEnter(region.passage)){
      const passage = [wing,region.passage].sort((a,b)=>a-b).join("-");
      const open = state.passages.includes(passage);
      const destination = region.passage===wing?84:PASSAGE_ENTRY;
      add("passage",PASSAGE_ENTRY,open?region.road:region.lever,{wing:region.passage,destination,passage});
      if(region.passage===wing)add("passage",84,open?"Return through the silvered corridor":region.lever,{wing,destination:PASSAGE_ENTRY,passage});
    }
  }
  buildGallery(final?7:wing,arena,map,anchors);
  return {
    wing,hub:false,final,region,width,map,sites,floor,anchors,barrier,
    alcove:region.page===undefined?null:{x:shelfX,y:GROUND-landing},
    fixtures:[112,280,450,576,824,946,1176,1304].filter(x=>x<width)
      .map(x=>({x,y:floor.find(segment=>x>=segment.x&&x<segment.end).y})),
    arena,
  };
}
