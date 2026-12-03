import { CONFIG } from "../config.js";
import { TileMap, rect } from "../engine/physics.js";
import { REGIONS } from "./levels/regions.js";
import { buildLevel, GROUND } from "./levels/layout.js";

export const WINGS = REGIONS.map(region=>region.name);
export const RING_X=480;
export const SINS=["Wrath","Pride","Gluttony","Sloth","Greed","Envy","Lust"];
export function relicSlain(state,id){
  const gate=state.gates.indexOf(id);
  return gate>=0&&state.kills.includes(gate);
}
export const KEEPERS = ["Malakor","Aurelia","Vorag","Obediah","Midas-Vane","Syrinx","Ignis"];
export const available = i => Number.isInteger(i) && i >= 0 && i < (CONFIG.IS_DEMO ? 1 : 7);
export const canVisit = (wing,state) => wing===-1||available(wing)||
  (wing===-2&&!CONFIG.IS_DEMO&&state.kills.length===7);
const stations = [
  ["cassian",88,"Cassian’s forge"],["maelis",263,"Sister Maelis"],["font",400,"Rest at the font"],
  ["ring",RING_X,"Reliquary Ring"],["vespera",599,"Vespera"],["roland",724,"Sir Roland"],
];

export function room(wing,state) {
  if(wing!==-1)return buildLevel(wing,state,available);
  const width = 1200;
  const map = new TileMap(8);
  map.fill(0,GROUND/8,width/8,14);
  map.fill(-1,-16,1,64);
  map.fill(width/8,-16,1,64);
  const terrace=(x,y,w)=>map.shelves.push({...rect(x,y,w,5),balcony:true});
  const stairs=(x,y,n,direction)=>{
    for(let i=0;i<n;i++)map.shelves.push({...rect(x+i*10,y+i*direction*6,10,4),stair:true});
  };
  terrace(46,156,96);
  stairs(142,162,9,1);
  stairs(410,210,16,-1);
  terrace(570,120,62);
  for(let i=0;i<8;i++)map.shelves.push({...rect(632+10*i,132+12*i,10,4),stair:true});
  map.shelves.push(rect(302,185,17,5),rect(338,180,26,5));
  const sites = [
    ...stations.map(([id,x,label])=>({id,x,y:id==="cassian"?156:id==="vespera"?120:GROUND,label:id==="vespera"&&state.kills.length===7?"Read Vespera’s warning":label})),
    ...WINGS.map((label,i)=>({id:"gate",x:780+60*i,
      label:available(i)?(state.kills.includes(i)?label+" · "+SINS[i]+" — Vanquished":label):CONFIG.IS_DEMO
        ?"Sealed in the Browser Demo — Full Descent Awaits in the Desktop Release"
        :label+" · Full campaign",i})),
  ];
  if(canVisit(-2,state))sites.push({id:"abyss",x:520,label:"Call the Abyssal lift"});
  if(state.ending)sites.push({id:"verdict",x:440,label:"Revisit the penance summary"});
  return {wing,hub:true,final:false,width,map,sites,anchors:[{x:324,y:190}]};
}

export function stationAt(location,x,feet) {
  return location.sites.reduce((best,site)=>{
    if(Math.abs(x-site.x)>=24||Math.abs(feet-(site.y??GROUND))>9)return best;
    return !best||Math.abs(site.x-x)<Math.abs(best.x-x)?site:best;
  },null);
}
