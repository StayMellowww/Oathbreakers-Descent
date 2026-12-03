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
  const hubFixtures=[107,204,379,511,668,840,1030];
  const fixtures=location.fixtures??hubFixtures.map(x=>({x,y:216}));
  for(const {x,y} of fixtures){
    lights.push({x:x-camera,y:y-19,radius:62,z:14,color:location.region?.tint??[1,.51,.23],
      intensity:1.85,flicker:true,shadow:true,seed:x});
  }
  if(boss){
    const color=location.region?.tint??[1,.72,.55];
    lights.push({x:boss.x-camera-boss.face*9,y:boss.box.y+boss.bodyHeight*.28,radius:60,
      z:11,color,intensity:boss.state==="tell"?1.15+.75*boss.age/boss.attackTell:1.05,priority:2});
  }
  if(p.has("lantern"))lights.push({x:p.x-camera,y:p.feet-12,radius:80,color:[1,.70,.35],intensity:1.45,priority:3});
  if(ritual.active||p.flare)lights.push({x:(ritual.active?ritual.x:p.x)-camera,y:180,radius:130,color:[1,.8,.42],intensity:ritual.flash*6+p.flare*.20});
  if(!r.begin(lights,location.map.shelves.filter(s=>!s.absent).map(s=>({...s,x:s.x-camera})),t,rays,lift))return;
  const draw=r.draw.bind(r);
  const world=(id,x,y,o)=>draw(id,x-camera,y,o);
  const mote=(x,y,w,h,tint)=>draw("grain",x,y,{w,h,tint});
  // Sky, ribs and clerestory are separate world-locked depth planes.
  repeat(camera,.07,480,x=>draw("haze",x,0,{tint:hub?[1,.99,1,1]:[1,.83+wing*.015,.83+wing*.035,1]}));
  repeat(camera,.17,480,x=>draw("vaults",x,0,{tint:[.90,.94,1,.35]}));
  repeat(camera,.32,480,x=>draw("clerestory",x,-3,{tint:[.90,.92,1,.44]}));
  if(location.region)paintLandmarks(draw,camera,location.region);
  else repeat(camera,.48,340,(x,i)=>{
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
  if(hub)drawGround(draw,camera,t,hubFixtures);
  else{
    for(const {x,end,y} of location.floor){
      for(let slab=x;slab<end;slab+=112){
        const width=Math.min(112,end-slab);
        if(slab+width<=camera||slab>=camera+480)continue;
        const variant=Math.floor((slab+x)/8+theme)%7;
        world("undercroft"+variant,slab,y-1,{w:width,h:64});
        if(width>70)world("sprig",slab+12,y-8,{w:12,h:8,rim:.15});
      }
    }
    for(const {x,y} of fixtures)if(Math.abs(x-camera-240)<260)
      world("brazier"+((Math.floor(t/7)+x)%4),x-10,y-32,{rim:.12});
  }
  if(location.alcove){
    const {x,y}=location.alcove;
    world("ring",x-23,y-54,{w:46,h:55,tint:[.59,.58,.69,.80],rim:.12});
  }
  for(const s of location.map.shelves){
    if(s.absent||s.x+s.w<camera||s.x>camera+480)continue;
    if(s.gallery)for(const at of [.17,.83])world("gallery-chain",s.x+s.w*at-2,s.y-65,{w:4,h:66,tint:[.77,.73,.8,.7]});
    const shake=s.stress?Math.sin(s.stress*2)*s.stress/28:0;
    world(s.gallery?"gallery-stone"+Math.floor(s.x/8)%4:"undercroft2",s.x+shake,s.y-1,{w:s.w,h:s.fragile?11:17});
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
    if(site.id==="rest")world("altar",site.x-14,site.y-22,{w:28,h:22,rim:.38});
    if(site.id==="page")world("testimony",site.x-5,site.y-13,{w:10,h:13,rim:.75});
    if(site.id==="passage"){
      const open=p.state.passages.includes(site.passage);
      world("ring",site.x-21,site.y-60,{w:42,h:60,tint:[.8,.86,.93,1],rim:.3});
      if(open)world("grain",site.x-8,site.y-39,{w:16,h:2,tint:[.58,.94,1,.82]});
      else for(let x=-12;x<=12;x+=6)world("grain",site.x+x,site.y-37,{w:1,h:34,tint:[.40,.35,.30,1]});
    }
  }
  if(hub){
    world("cassian",55,167,{rim:.23});world("anvil",94,197,{rim:.42});
    world("maelis",207,163,{rim:.20});world("censer",233+Math.sin(t*.045)*1.5,193,{w:6,h:13,angle:Math.sin(t*.045)*.18});
    world("altar",381,186,{w:38,h:30});
    world("reliquary",427,132,{w:106,h:84,rim:.14});
    RELICS.forEach((rel,i)=>{
      const wx=438+i*13,wy=203-Math.round(9*Math.sin(i*Math.PI/6));
      world("altar",wx,wy,{w:10,h:216-wy});
      if(p.state.gates.includes(rel.id))world(rel.id,wx-1,wy-9,{w:12,h:10,rim:.9});
    });
    if(p.state.kills.length<7){
      const pose=Math.floor(t/18)%4;
      world(pose?"vespera"+pose:"vespera",546,152,{rim:.23});
      const fall=(t%135)/135;
      world("grain",554+fall*9+Math.sin(fall*7)*2,176+fall*27,{w:2,h:1,tint:[.82,.74,.68,.68*(1-fall)]});
    }
    if(p.state.kills.length===7)world("lift-cage",494,151,{rim:.41});
    world("roland",676,161,{rim:.24});
    for(let i=0;i<7;i++){
      world("ring",758+i*60,154,{w:45,h:62,tint:[.83,.83,.91,1]});
      world(RELICS[i].id,775+i*60,175,{w:12,h:13,rim:.6});
    }
  }else if(location.final){
    world("lift-cage",10,151,{rim:.46});
    world("ring",756,122,{w:140,h:94,tint:[.52,.42,.62,.65]});
    world("altar",806,176,{w:40,h:40,tint:[.62,.45,.67,.8]});
    for(let i=0;i<7;i++){
      const x=776+i*16;
      world("grain",x,201,{w:2,h:15,tint:[.75,.39,.61,.8]});
    }
    if(boss)paintEncounter(draw,world,boss);
  }else{
    world("ring",14,154,{w:45,h:62});world("altar",930,177,{w:44,h:39});
    const offered=p.state.gates[wing];
    world("ring",1020,144,{w:72,h:72,rim:offered?.48:.05});
    if(location.barrier!==null){
      for(let y=0;y<216;y+=24){
        world("rail",location.barrier-8,y,{w:24,h:24,tint:[.68,.57,.51,1],rim:.20});
      }
    }
    if(offered)world(offered,945,168,{w:14,h:14,rim:1});
    if(boss)paintEncounter(draw,world,boss);
  }
  if(!reduced)drawGhosts(draw,p.ghosts,p.tick,camera);
  if(boss?.rimPlayer)world("ward-ring",p.x-10,p.feet-30,{w:20,h:32,tint:[1,.85,.59,.86]});
  if(p.action?.kind==="stagger"||p.invul%6<4||reduced)drawVessel(draw,p,cloak,camera,reduced?0:p.tick);
  drawStrike(world,p.action,p.x,p.feet);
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
