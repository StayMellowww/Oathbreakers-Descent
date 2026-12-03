import {paintChamber,paintDoors} from "./chambers.js";
import { relicSlain } from "../game/hub.js";
import { paintEncounter } from "./bossSprites.js";
import { abbeyAtmosphere } from "../engine/lighting.js";
import { drawStrike, drawTechnique } from "./combat.js";
import { drawGhosts, drawVessel } from "./vessel.js";
import { drawGround } from "./tiles.js";
import { RELICS } from "../game/armory.js";
import { paintLandmarks } from "./landmarks.js";

const repeat=(camera,factor,spacing,paint)=>{
  const offset=camera*factor,first=Math.floor(offset/spacing)-1;
  for(let i=first;i<first+Math.ceil(480/spacing)+3;i++)paint(i*spacing-offset,i);
};
const wave=i=>Math.sin(i*87.13+3)*.5+.5;
export function paintRoom(r,location,p,cloak,camera,ritual,boss,reduced,ambientTick=p.tick,lift=0) {
  const t=reduced?0:ambientTick, {hub,wing}=location;
  const theme=location.final?6:wing;
  const {lights,rays}=abbeyAtmosphere(camera,t,theme);
  const hubFixtures=[112,246,400,511,668];
  const fixtures=location.fixtures??hubFixtures.map(x=>({x,y:216}));
  for(const {x,y} of fixtures){
    lights.push({x:x-camera,y:y-19,radius:62,z:14,color:location.region?.tint??[1,.51,.23],
      intensity:1.85,flicker:true,shadow:true,seed:x});
  }
  for(const site of location.sites){
    if(site.id==="gate"){
      const cold=p.state.kills.includes(site.i);
      lights.push({x:site.x+23-camera,y:207,radius:cold?18:27,z:8,color:cold?[.46,.66,.84]:[1,.57,.3],intensity:cold?.55:1.25,flicker:!cold,seed:site.x});
    }
    if(site.id==="rest"||site.id==="altar")lights.push({x:site.x-camera,y:site.y-18,radius:36,z:9,color:[1,.68,.40],intensity:1.35,flicker:true,seed:site.x});
  }
  if(boss){
    const color=location.region?.tint??[1,.72,.55];
    lights.push({x:boss.x-camera-boss.face*9,y:boss.box.y+boss.bodyHeight*.28,radius:60,
      z:11,color,intensity:boss.defeated?1.05*(1-(boss.deathProgress??0)):boss.state==="tell"?1.15+.75*boss.age/boss.attackTell:1.05,priority:2});
  }
  if(hub){
    lights.push({x:400-camera,y:196,radius:58,color:[1,.65,.21],intensity:2.1,flicker:true,seed:400});
    lights.push({x:113-camera,y:133,radius:46,color:[1,.40,.14],intensity:1.8,flicker:true,seed:113});
  }
  if(p.has("lantern"))lights.push({x:p.x-camera,y:p.feet-12,radius:80,color:[1,.70,.35],intensity:1.45,priority:3});
  if(ritual.active||p.flare)lights.push({x:(ritual.active?ritual.x:p.x)-camera,y:180,radius:130,color:[1,.8,.42],intensity:ritual.flash*6+p.flare*.20});
  if(!r.begin(lights,location.map.shelves.filter(s=>!s.absent&&!s.stair&&s.x+s.w>camera&&s.x<camera+480).map(s=>({...s,x:s.x-camera})),t,rays,lift))return;
  const draw=r.draw.bind(r);
  const world=(id,x,y,o)=>draw(id,x-camera,y,o);
  const gate=(i,x,y,w,h,paid,cleared)=>{
    const leafW=w*(paid?.058:.22);
    for(const side of [-1,1]){
      const hinge=x+side*w*.22;
      world("gate-leaf-"+i,side<0?hinge:hinge-leafW,y-h*.69,{w:leafW,h:h*.67,flip:side>0,rim:.22});
    }
    world("gate-"+i,x-w/2,y-h,{w,h,rim:.23});
    if(!paid||cleared)world(cleared?"broken-chains":"gate-chains",x-w*.28,y-h*.62,{w:w*.56,h:h*.55,rim:.29});
  };
  const votives=(x,y)=>world("votive-"+((Math.floor(t/8)+Math.floor(x))%4),x-4,y-10,{w:8,h:11,rim:.55});
  const mote=(x,y,w,h,tint)=>draw("grain",x,y,{w,h,tint});
  const sky=[[.23,.075,.065],[.77,.78,.76],[.075,.13,.12],[.20,.19,.16],[.12,.10,.15],[.17,.22,.31],[.25,.11,.15]];
  const atmosphere=hub?[.22,.33,.46]:sky[theme];
  // Sky, ribs and clerestory are separate world-locked depth planes.
  repeat(camera,.07,480,x=>draw("haze",x,0,{tint:[...atmosphere,1]}));
  repeat(camera,.17,480,x=>draw("vaults",x,0,{tint:[...atmosphere,.62]}));
  repeat(camera,.32,480,x=>draw("clerestory",x,-3,{tint:[...atmosphere,hub?.57:.20]}));
  if(location.region)paintLandmarks(draw,camera,location.region);
  else repeat(camera,.48,340,(x,i)=>{
    draw("cathedral-arcade",x-8,-10,{w:177,h:227,tint:[.69,.79,.97,1]});
    draw("gargoyle",x+144,45,{w:25,h:21});
    draw("saint",x+46,35,{w:108,h:182,flip:i%2===0,tint:[.93,.95,1,.87]});
    draw("hanging",x+218,-8,{w:24,h:94,tint:[.8,.80,.92,.79]});
  });
  const beamTint=location.region?.tint??[1,.86,.64];
  for(const [x,y,dx,depth] of rays){
    for(let j=0;j<depth;j+=3){
      const f=j/depth;
      mote(x+dx*f-7,y+j,13+f*27,3,[...beamTint,.072*(1-f)]);
      mote(x+dx*f+15,y+j,3+f*4,3,[1,.9,.72,.065*(1-f)]);
    }
  }
  for(let i=0;i<48;i++){
    const mx=((wave(i+1)*510-camera*.56+t*(.04+wave(i)*.08))%510+510)%510-12;
    const my=(wave(i+76)*224-t*.055+2240)%224;
    mote(mx,my,1,1,[1,.9,.71,.18+wave(i+2)*.34]);
  }
  if(!hub&&location.arena.right>camera&&location.arena.left<camera+480)paintChamber(world,location,boss,t);
  if(hub)drawGround(draw,camera,t,hubFixtures);
  else{
    for(const segment of location.floor){
      const {x,end}=segment,y=segment.fracture&&!boss?.hollowFloor?location.arena.floor:segment.y;
      for(let slab=x;slab<end;slab+=112){
        const width=Math.min(112,end-slab);
        if(slab+width<=camera||slab>=camera+480)continue;
        const variant=Math.floor((slab+x)/8+theme)%7;
        world("undercroft"+variant,slab,y-1,{w:width,h:64});
        if(segment.fracture&&boss?.phase===2){
          const fall=boss.state==="transition"?Math.max(0,boss.age-24):24;
          if(fall<24)world("boss-crack",slab,location.arena.floor-3,{w:width,h:6});
          if(fall>0&&fall<24)for(let k=0;k<4;k++)world("gallery-stone"+k,slab+k*width/4,
            location.arena.floor-1+fall*fall*.10+k,{w:width/4,h:5,angle:fall*.025*(k-1.5)});
        }
        if(!location.final)world("paving-"+wing,slab,y-1,{w:width,h:17});
        if(width>70)world("sprig",slab+12,y-8,{w:12,h:8,rim:.15});
      }
    }
    if(wing===6)for(let x=location.arena.left;x<location.arena.right;x+=48)
      world("ruby-pavement",x,location.arena.floor-1,{w:Math.min(48,location.arena.right-x),h:9});
    for(const {x,y} of fixtures)if(Math.abs(x-camera-240)<260)
      world("brazier"+((Math.floor(t/7)+x)%4),x-10,y-32,{rim:.12});
  }
  if(!hub&&!location.final){
    const pedestal=location.floor.find(segment=>segment.x===552);
    world("procession-"+wing,518,pedestal.y-67,{w:98,h:67,rim:.32});
  }
  if(location.alcove){
    const {x,y}=location.alcove;
    world("ring",x-23,y-54,{w:46,h:55,tint:[.59,.58,.69,.80],rim:.12});
  }
  if(hub)for(const [x,y,w,h,flip] of [[142,161,90,58,false],[410,119,160,104,true],[632,131,80,96,false]]){
    world("stair-flight-"+w/10,x,y,{w,h,flip});
  }
  for(const s of location.map.shelves){
    if(s.stair||s.absent||s.x+s.w<camera||s.x>camera+480)continue;
    if(s.balcony){
      world("rail",s.x,s.y-14,{w:s.w,h:14});
      if(hub)world("cathedral-arcade",s.x,s.y+2,{w:s.w,h:216-s.y,rim:.14});
    }
    if(s.gallery||s.balcony&&!hub)for(const at of [.17,.83])world("gallery-chain",s.x+s.w*at-2,s.y-65,{w:4,h:66,tint:[.77,.73,.8,.7]});
    const shake=s.stress?Math.sin(s.stress*2)*s.stress/28:0;
    world(s.gallery||s.balcony?"gallery-stone"+Math.floor(s.x/8)%4:"undercroft2",s.x+shake,s.y-1,{w:s.w,h:s.fragile?11:17});
    if(!hub&&!location.final&&s.balcony)world("paving-"+wing,s.x,s.y-1,{w:s.w,h:11});
    if(s.fragile)world("boss-crack",s.x,s.y-2,{w:s.w,h:5,tint:[1,.6,.4,.38+.62*s.stress/48]});
  }
  for(const b of location.anchors){
    if(b.spike)world("wick-spikes",b.x-9,b.y-10,{rim:.48});
    else if(b.gallery){
      world("gallery-chain",b.x-2,b.y-44,{w:4,h:46});
      world("gallery-bell",b.x-9,b.y,{w:18,h:15,rim:.7});
    }else world("bell",b.x-8,b.y,{rim:.7});
  }
  for(const site of location.sites){
    if(site.id==="rest"){
      world(location.final?"altar":"font-"+wing,site.x-18,site.y-24,{w:36,h:24,rim:.38});
      votives(site.x-12,site.y-17);
    }
    if(site.id==="monument")world("remains-"+wing,site.x-23,site.y-29,{w:46,h:29,rim:.42});
    if(site.id==="page")world("testimony",site.x-5,site.y-13,{w:10,h:13,rim:.75});
    if(site.id==="passage"){
      const open=p.state.passages.includes(site.passage);
      world("cathedral-arcade",site.x-21,site.y-60,{w:42,h:60,tint:[.8,.86,.93,1],rim:.3});
      if(open)world("grain",site.x-8,site.y-39,{w:16,h:2,tint:[.58,.94,1,.82]});
      else for(let x=-12;x<=12;x+=6)world("grain",site.x+x,site.y-37,{w:1,h:34,tint:[.40,.35,.30,1]});
    }
  }
  if(hub){
    world("cassian",55,107,{rim:.23});world("anvil",94,137,{rim:.42});
    world("brazier"+Math.floor(t/7)%4,108,123,{w:23,h:27,rim:.55});
    world("gate-5",231,139,{w:64,h:77,rim:.25});
    for(const x of [78,215,398,560,633]){
      world("gallery-chain",x,0,{w:4,h:47+x%29});
      world("lantern",x-4,46+x%29,{w:13,h:19,rim:.65});
    }
    world("maelis",245,163,{rim:.20});world("censer",272+Math.sin(t*.045)*1.5,193,{w:6,h:13,angle:Math.sin(t*.045)*.18});
    world("soul-shrine-"+Math.floor(t/7)%4,364,165,{w:72,h:51,rim:.44});
    world("rift-"+Math.floor(t/12)%6,464,151,{w:33,h:57,rim:.5});
    for(const side of [-1,1])world("weeping-seraph",480+side*32-12,174,{w:24,h:39,flip:side===1,tint:[.65,.79,.92,1]});
    world("reliquary",427,132,{w:106,h:84,rim:.14});
    RELICS.forEach((rel,i)=>{
      const wx=438+i*13,wy=203-Math.round(9*Math.sin(i*Math.PI/6));
      world("altar",wx,wy,{w:10,h:216-wy});
      if(p.state.gates.includes(rel.id))world(rel.id,wx-1,wy-9,{w:12,h:10,rim:.9});
      if(relicSlain(p.state,rel.id))world("slain-seal",wx-1.5,wy+2,{w:13,h:6,rim:.45});
    });
    if(p.state.kills.length<7){
      const pose=Math.floor(t/18)%4;
      world(pose?"vespera"+pose:"vespera",568,56,{rim:.23});
      const fall=(t%135)/135;
      world("grain",581+fall*9+Math.sin(fall*7)*2,85+fall*27,{w:2,h:1,tint:[.82,.74,.68,.68*(1-fall)]});
    }
    if(p.state.kills.length===7)world("lift-cage",494,151,{rim:.41});
    world("roland",704,161,{rim:.24});
    for(let i=0;i<7;i++){
      const x=780+i*60,cleared=p.state.kills.includes(i);
      if(x<camera-36||x>camera+516)continue;
      gate(i,x,216,53,70,Boolean(p.state.gates[i]),cleared);
      if(cleared){
        world("vanquished-"+i,x-23,149,{w:46,h:12,rim:.3});
        for(const side of [-1,1])world("cold-brazier",x+side*21-6,199,{w:13,h:17,rim:.7});
      }else{
        world(p.state.gates[i]??RELICS[i].id,x-6,170,{w:12,h:13,rim:.6});
        world("brazier"+Math.floor(t/8)%4,x+16,193,{w:13,h:23,rim:.23});
      }
    }
  }else if(boss){
    paintEncounter(draw,world,boss,p,reduced);
  }else if(location.final){
    world("lift-cage",10,151,{rim:.46});
    world("ring",756,122,{w:140,h:94,tint:[.52,.42,.62,.65]});
    world("altar",806,176,{w:40,h:40,tint:[.62,.45,.67,.8]});
    for(let i=0;i<7;i++){
      const x=776+i*16;
      world("grain",x,201,{w:2,h:15,tint:[.75,.39,.61,.8]});
    }
  }else{
    world("cathedral-arcade",4,143,{w:64,h:73});
    world("rift-"+Math.floor(t/12)%6,22,161,{w:28,h:54,rim:.5});
    for(const side of [-1,1])world("weeping-seraph",36+side*21-10,180,{w:20,h:36,flip:side===1,tint:[.65,.79,.92,1]});
    world("offer-"+wing,928,180,{w:48,h:36,rim:.27});
    votives(933,190);
    const offered=p.state.gates[wing];
    gate(wing,1056,216,75,90,Boolean(offered),location.cleared);
    if(location.cleared){
      world("vanquished-"+wing,1027,130,{w:58,h:16,rim:.42});
      for(const side of [-1,1])world("cold-brazier",1056+side*33-7,195,{w:15,h:21,rim:.65});
    }
    if(offered)world(offered,945,181,{w:14,h:14,rim:1});
  }
  if(!hub)paintDoors(world,location.arena,boss,reduced);
  if(!reduced)drawGhosts(draw,p.ghosts,p.tick,camera);
  if(boss?.rimPlayer)world("ward-ring",p.x-10,p.feet-30,{w:20,h:32,tint:[1,.85,.59,.86]});
  if(p.action?.kind==="stagger"||p.invul%6<4||reduced)drawVessel(draw,p,cloak,camera,reduced?0:p.tick);
  if(p.action?.kind!=="slash"||p.action.id!==0)drawStrike(world,p.action,p.x,p.feet);
  for(const effect of p.effects)drawTechnique(world,effect);
  ritual.draw(draw,camera,reduced);
  // A near pier slides past each edge without concealing the playable corridor.
  repeat(camera,1.24,306,(x,i)=>{
    for(let j=0;j<7+(Math.abs(i)%4);j++){
      mote(x+28+j%2,j*4,2,4,[.12,.12,.18,1]);
    }
    draw("hanging",x+15,-29,{w:24,h:56,tint:[.18,.18,.24,1]});
  });
  const sway=Math.round(Math.sin(camera/137)*18);
  draw("frame",sway-15,0);draw("frame",412+sway,0,{flip:true});
  r.end({impact:Math.max(ritual.flash,p.impact/12),punchX:p.impactX,punchY:p.impactY,tick:t,reduced});
}
