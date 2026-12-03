import { capsule } from "../../engine/physics.js";
import { attackHit, floorBox, tell, worldCircle, worldFloorBox } from "./baseBoss.js";

// Tell, signature duration, punish window in 60 Hz ticks.
const timing = {
  wrath:[30,72,54], pride:[26,78,48], gluttony:[33,78,66], sloth:[32,90,60],
  greed:[25,72,48], envy:[23,66,42], lust:[28,90,54], final:[30,96,60],
};
const names = {
  wrath:"Spilling Slag",pride:"Lance choir",gluttony:"Bile Core Radiation",sloth:"Pendulum Arm",
  greed:"Greed Sigil",envy:"Reflection Echo",lust:"Lantern Gaze",final:"Radiant Volley",
};
const color={wrath:"molten",pride:"ivory",gluttony:"toxic",sloth:"sonic",greed:"gold",envy:"violet",lust:"flame",final:"ivory"};
const lanes=[48,144,240,336];

function score(b,d,age,preview,player){
  const hits=[];
  const emit=(shape,id)=>hits.push(preview?tell(shape,color[b.id],names[b.id]):attackHit(shape,id,1,{color:color[b.id]}));
  const span=(x,y,ex,ey,r)=>capsule(b.left+x*b.sx,b.floor-y*b.sy,b.left+ex*b.sx,b.floor-ey*b.sy,r*b.sx);
  const column=(x,w,h,id)=>emit(floorBox(b,x-w/2,0,w,h),id);
  switch(b.id){
    case "wrath":
      lanes.forEach((x,i)=>{
        if(preview||Math.floor((age-1)/24)%2===i%2)column(x,42,preview?52:18+34*Math.sin(Math.PI*((age-1)%24)/24),"furnace-rite-"+i);
      });
      break;
    case "pride":
      if(preview||age>38&&age<64){
        for(const x of [96,260])emit(span(x+(preview?0:age-39),112,x+34+(preview?0:age-39),10,2),"lance-grid-"+x);
      }
      for(let i=0;i<3;i++){
        const t=preview?0:age-1-i*13;
        if(t<0)continue;
        const x=d.edge+d.dir*(t*5.8-12)*b.sx;
        for(const rise of [i%2?12:46,i%2?75:104])emit(worldFloorBox(b,x,rise,12,5),"quill-rite-"+i+"-"+rise);
      }
      break;
    case "gluttony": {
      const height=preview?19:Math.min(19,2+age,2+b.attackActive-age);
      for(let i=0;i<3;i++){
        const x=b.left+(80+i*100+Math.sin(age*.035+i)*13)*b.sx;
        emit(worldCircle(b,x,40+8*Math.sin(age*.06+i),4+2*Math.sin(age*.09)**2),"bile-mote-"+i);
      }
      // Fill below the reference floor too, including the recessed ossuary basin.
      for(const x of [0,80,160,240,320])emit(floorBox(b,x,-24,56,24+height),"bile-tide-"+x);
      break;
    }
    case "sloth": {
      const angle=1.08*Math.cos(Math.PI*2*age/b.attackActive);
      const x=192+116*Math.sin(angle),y=128-116*Math.cos(angle);
      emit(span(192,128,x,y,3),"pendulum-arm");
      emit(worldCircle(b,b.left+x*b.sx,y,10),"pendulum-bob");
      break;
    }
    case "greed":
    case "envy": {
      const mirror=b.id==="envy";
      lanes.forEach((x,i)=>{
        const wx=b.left+x*b.sx;
        if(preview){column(x,22,mirror?32:5,"trigger");return;}
        if(d.fired[i]===null&&Math.abs(player.x-wx)<16*b.sx&&(mirror||player.feet>=b.floor-2))d.fired[i]=age;
        if(d.fired[i]===null)return;
        const t=age-d.fired[i]-14;
        if(t<0||t>32)return;
        if(mirror){
          const dir=i%2?-1:1;
          emit(worldFloorBox(b,wx+dir*t*3.2*b.sx,14,13,3),"echo-arrow-"+i);
        }else column(x,16,Math.min(44,5+t*5),"phantom-chain-"+i);
      });
      break;
    }
    case "lust": {
      const target=54+age/90*276;
      emit(span(192,85,target,0,2.3),"lantern-gaze");
      break;
    }
    case "final":
      for(const [i,x] of d.columns.entries()){
        if(preview)column(x,12,124,"spear-lane");
        else {
          const travel=(age*3.4+i*18)%145;
          const rise=b.phase===2?travel-20:120-travel;
          emit(floorBox(b,x-5,rise,10,20),"light-spear-ascent-"+i);
        }
      }
      if(b.phase===1)emit(worldFloorBox(b,d.marks[0],0,24,9),"shadow-shroud");
      if(b.phase===2){
        for(let i=0;i<2;i++){
          const rise=130-((age*2.1+i*35)%155);
          emit(floorBox(b,84+i*192,rise,8,8),"falling-debris-"+i);
        }
        const x=d.edge+d.dir*(age-1)*4.2*b.sx;
        const low=d.low;
        emit(worldFloorBox(b,preview?d.edge:x,low?0:32,12,low?26:98),"beam-wall");
      }
      break;
  }
  return hits;
}
export function signature(id){
  const [tellTicks,activeTicks,recovery]=timing[id];
  return {id:"rite-"+id,name:names[id],guarded:true,tell:tellTicks,activeTicks,recovery,cue:"bell",
    prepare(b,p){
      const dir=p.x<b.x?-1:1;
      const edge=dir<0?b.right:b.left;
      const mark=Math.max(b.left+12,Math.min(b.right-12,p.x));
      b.face=dir;
      return {dir,edge,origin:b.x,fired:lanes.map(()=>null),marks:[mark,Math.max(b.left+12,Math.min(b.right-12,mark+dir*42))],
        columns:lanes.map(x=>x+(b.attackIndex%4===1?12:-12)),low:b.attackIndex%4===1};
    },
    telegraph(b,p,d){return score(b,d,0,true);},
    run(b,p,d,age){
      const hazards=score(b,d,age,false,p),telegraphs=[];
      if(id==="envy"||id==="greed")lanes.forEach((x,i)=>{
        if(d.fired[i]===null||age-d.fired[i]<14){
          const primed=d.fired[i]!==null;
          telegraphs.push(tell(floorBox(b,x-10,0,20,primed?39:4),primed?"ivory":color[id],names[id]));
        }
      });
      return {hazards,telegraphs};
    }
  };
}
