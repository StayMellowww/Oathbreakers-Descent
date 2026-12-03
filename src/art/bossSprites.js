import { patina } from "./sculpture.js";
import { shape, stroke } from "./abbey.js";
import { jointsOf } from "../game/bosses/choreography.js";
import { addBossEffects, drawBossEffects } from "./bossEffects.js";

// Each silhouette has its own metal, textile and reflected-light ramps.
const ramps={
  wrath:["#272329","#534555","#827070","#ec9a56"],
  pride:["#252842","#4f637d","#8ebeb8","#f7dc98"],
  gluttony:["#24272c","#59524e","#a49d80","#d6e6a9"],
  sloth:["#30232c","#635044","#b28655","#ffdea0"],
  greed:["#30212c","#78603e","#c09b5f","#f9df96"],
  envy:["#191f35","#354359","#6c969a","#b6fff0"],
  lust:["#352134","#72374d","#ac6073","#ffbd83"],
  final:["#2d2334","#644455","#a78c97","#fff0cc"],
};
function plate(c,pts,r) {
  const ys=pts.map(p=>p[1]),xs=pts.map(p=>p[0]);
  const g=c.createLinearGradient(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys));
  [[0,r[2]],[.24,r[1]],[.63,r[0]],[.84,r[1]],[1,r[0]]].forEach(([n,v])=>g.addColorStop(n,v));
  shape(c,pts,g);stroke(c,[...pts,pts[0]],"#151320",1.65);
  stroke(c,pts.slice(0,Math.min(3,pts.length)),r[2],1.05);
}
function pin(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function panel(c,x,y,w,h,r,tears){
  const hem=Array.from({length:tears*2+1},(_,i)=>[x+w*(1-i/(tears*2)),y+h-(i%2)*(5+i%5)]);
  plate(c,[[x+w*.25,y],[x+w*.70,y+2],...hem],r);
  for(let i=1;i<tears;i++)stroke(c,[[x+w*(.26+.42*i/tears),y+4],[x+w*i/tears,y+h-5-i%4]],r[i%2+1],1.2);
}
function bands(c,x,y,w,n,r){
  for(let i=0;i<n;i++) {
    const a=w-i*1.7,b=y+i*5;
    plate(c,[[x-a,b],[x-3,b+3],[x+a,b-1],[x+a-2,b+4],[x,b+9],[x-a+1,b+5]],r);
    pin(c,x-a+3,b+2,.9,r[3]);
  }
}
function face(c,x,y,r,ivory=false){
  const mask=ivory?["#454051","#938489","#e7dacc","#ffedcc"]:r;
  plate(c,[[x-7,y-6],[x-1,y-9],[x+9,y-4],[x+7,y+5],[x+1,y+12],[x-6,y+5]],mask);
  stroke(c,[[x-5,y],[x-1,y+2],[x+6,y-1]],"#191422",2.6);
  stroke(c,[[x-2,y+1],[x+5,y-1]],r[3],1.25);
  stroke(c,[[x+2,y-7],[x,y-3],[x+2,y],[x,y+4]],"#4f434b",.8);
}
function crown(c,x,y,w,r){
  plate(c,[[x-w,y-10],[x-w*.48,y-5],[x-w*.32,y-15],[x,y-8],[x+w*.5,y-18],[x+w*.66,y-7],[x+w,y-12],[x+w*.72,y],[x-w*.65,y+2]],r);
}
function torso(c,id,r){
  switch(id){
    case "wrath":
      panel(c,13,47,44,48,r,5);
      for(const x of [16,47])plate(c,[[x,66],[x+11,65],[x+10,85],[x+15,92],[x-2,93]],r);
      bands(c,32,30,26,5,r);
      for(const [x,y] of [[4,29],[45,26]])plate(c,[[x,y],[x+4,y-13],[x+9,y-7],[x+16,y-12],[x+18,y+4],[x+10,y+10],[x-3,y+8]],r);
      plate(c,[[19,24],[23,8],[36,1],[43,11],[43,23],[32,32]],r);
      for(let i=0;i<4;i++)stroke(c,[[29+i*3,17],[29+i*3,21-i%2]],r[3],1.4);
      break;
    case "pride":
      panel(c,9,32,46,61,r,6);bands(c,32,23,15,4,r);
      crown(c,31,18,14,r);face(c,33,23,r,true);
      for(let i=0;i<3;i++)plate(c,[[26+i*4,48],[29+i*4,55],[25+i*5,80-i*5],[23+i*4,62]],r);
      break;
    case "gluttony":
      plate(c,[[1,78],[4,55],[12,37],[22,28],[41,23],[54,32],[60,51],[50,69],[28,70],[13,82],[3,93]],r);
      for(let i=0;i<7;i++){
        const x=9+i*6,y=40-9*Math.sin(i*.5);
        stroke(c,[[x,y],[x+5,y+6],[x+3,y+19],[x-1,y+24]],r[2],2.7);
        plate(c,[[x-1,y],[x+1,y-5],[x+2,y-17+(i%2)*4],[x+4,y-3],[x+5,y+1]],r);
      }
      for(let i=0;i<3;i++)plate(c,[[11+i*15,60],[17+i*15,57],[15+i*15,77],[10+i*15,82],[7+i*15,95],[4+i*15,90]],r);
      break;
    case "sloth":
      for(const x of [11,40]){bands(c,x+5,66,8,3,r);plate(c,[[x,78],[x+10,77],[x+16,94],[x-3,94]],r);}
      plate(c,[[2,70],[11,59],[16,30],[23,18],[29,15],[29,7],[35,2],[41,8],[39,16],[48,22],[51,39],[55,59],[63,68],[57,76],[11,77]],r);
      for(const [y,w] of [[28,15],[48,19],[65,27],[71,29]])stroke(c,[[32-w,y],[27,y+4],[40,y+4],[32+w,y]],r[2],2);
      for(const x of [24,30,36,42])stroke(c,[[x,35],[x-1,43]],r[3],1.8);
      break;
    case "greed":
      panel(c,2,30,51,65,r,7);panel(c,24,37,29,55,r,3);
      face(c,35,26,r);crown(c,34,20,15,r);
      for(let i=0;i<4;i++){stroke(c,[[17,36+i*2],[28,49+i*3],[44,35+i*2]],r[2],1);pin(c,28,50+i*3,1.6,r[3]);}
      break;
    case "envy":
      for(const [x,dx] of [[25,-13],[34,15]])plate(c,[[x,52],[x+8,51],[x+dx+5,72],[x+dx+9,91],[x+dx+1,94],[x+dx,75]],r);
      plate(c,[[17,31],[27,20],[42,25],[48,32],[39,45],[37,59],[20,66],[24,45]],r);
      plate(c,[[20,23],[19,13],[31,1],[44,5],[40,11],[49,19],[37,29],[30,29]],r);
      stroke(c,[[33,18],[43,15]],r[3],2);bands(c,31,31,10,3,r);break;
    case "lust":
      panel(c,3,31,54,64,r,7);panel(c,22,34,34,57,r,4);
      plate(c,[[14,33],[19,17],[31,1],[39,8],[49,29],[53,44],[37,35],[29,42]],r);
      for(let i=0;i<5;i++)stroke(c,[[24+i*3,19],[28+i*3,32+i%2*3]],r[2],.9);
      pin(c,35,21,1.5,r[3]);bands(c,32,43,12,2,r);break;
    case "final":
      panel(c,6,38,45,57,r,6);panel(c,30,44,28,45,r,3);
      for(const x of [11,37])plate(c,[[x,27],[x+8,21],[x+18,28],[x+15,42],[x+5,37]],r);
      bands(c,31,34,13,4,r);face(c,33,18,r,true);
      plate(c,[[21,19],[17,2],[22,7],[28,12],[36,9],[47,2],[42,17],[35,12],[26,22]],r);
      break;
  }
}
function flight(c,id,r){
  if(id==="pride"){
    const root=[1,65],tip=[81,3],hinge=[45,18];
    plate(c,[root,[17,31],hinge,tip,[63,30],[66,28],[45,51],[26,60],[14,69]],r);
    const ends=[[22,33],[45,20],[74,9],[59,31],[43,48],[24,59]];
    const colors=["#706681","#744958","#ac8265","#46757c","#55618a","#668480"];
    ends.forEach((a,i)=>{const b=ends[(i+1)%ends.length];shape(c,[a,b,[27,43]],colors[i]);stroke(c,[a,[27,43],root],"#352c40",1.7);});
  }else{
    plate(c,[[2,64],[12,35],[32,15],[60,7],[82,0],[65,19],[38,31],[21,55]],r);
    for(let i=0;i<9;i++){const x=9+i*6.4,y=44-i*3.8;plate(c,[[x,y],[x+11,y-14],[x+21,y-19],[x+8,y+7],[x-5,y+21+(i%3)*3],[x,y+3]],r);}
  }
}
function instrument(c,id,r){
  if(id==="wrath"||id==="sloth"){
    if(id==="wrath")for(let i=0;i<8;i++){
      const a=i*Math.PI/4,pt=(d,t)=>[16+Math.cos(a+t)*d,16+Math.sin(a+t)*d];
      plate(c,[pt(8,-.35),pt(16,0),pt(8,.35)],r);
    }
    plate(c,[[5,12],[11,5],[21,5],[28,14],[26,23],[17,29],[7,23]],r);
    bands(c,16,12,9,2,r);pin(c,17,16,2,r[3]);
  }else{
    plate(c,[[1,13],[11,13],[10,6],[14,9],[15,12],[35,8],[62,12],[37,17],[16,16],[12,23],[11,16],[2,17]],r);
    stroke(c,[[15,14],[45,12],[60,12]],r[3],1.25);
  }
}
// Surface detail follows the construction of the armour and the embroidered seams.
function engraving(c,id,r){
  const rosary=(x,y,n)=>{
    for(let i=0;i<n;i++){const u=i/(n-1);pin(c,x+u*19,y+Math.sin(u*Math.PI)*7,.95,r[i%3]);}
  };
  if(id==="wrath"){
    for(let row=0;row<3;row++)for(let i=0;i<5;i++){
      const x=12+i*9,y=36+row*5+3*Math.sin(i*.8);
      stroke(c,[[x,y],[x+3,y+1]],r[2],1);
    }
    for(const x of [10,48]){pin(c,x,26,2.2,r[0]);pin(c,x-.4,25.5,1.1,r[3]);}
    stroke(c,[[24,12],[29,6],[35,4]],"#bcaaa1",1.3);
    stroke(c,[[28,18],[34,17],[41,16]],"#ffad6e",1.1);
  }else if(id==="sloth"){
    for(let i=0;i<7;i++){
      const x=15+i*5,y=53+Math.sin(i*.5)*3;
      stroke(c,[[x,y+4],[x+1,y],[x+3,y+3],[x+2,y+6]],r[2],1.2);
    }
    stroke(c,[[19,32],[16,45],[13,53]],"#d4b68a",1.5);
  }else if(id==="greed"||id==="pride"||id==="lust"||id==="final"){
    for(let i=0;i<3;i++)rosary(22,36+i*3,12);
    const x=id==="lust"?28:24;
    for(let i=0;i<6;i++){
      const y=54+i*5;
      stroke(c,[[x-2,y],[x,y-2],[x+2,y],[x,y+3],[x-2,y]],r[2],.9);
    }
    if(id==="lust"){stroke(c,[[25,18],[31,20],[38,17]],"#332132",2);stroke(c,[[31,19],[35,18]],r[3],1);}
  }else if(id==="envy"){
    stroke(c,[[22,15],[27,7],[34,5]],r[2],1.1);
    stroke(c,[[17,32],[29,36],[39,31]],r[2],1.4);
    rosary(19,34,9);
  }
}
export function addBossSprites(add){
  for(const [id,r] of Object.entries(ramps)){
    const bake=(part,w,h,fn)=>add("boss-"+id+"-"+part,w*2,h*2,(_,c)=>{
      c.save();c.scale(2,2);fn(c);c.restore();
      patina(c,id.charCodeAt(0)+w,w*h/5);
    },{emissive:65});
    bake("body",64,96,c=>{torso(c,id,r);engraving(c,id,r);});
    bake("limb",32,14,c=>{plate(c,[[1,6],[5,2],[13,1],[22,4],[31,4],[31,10],[20,10],[9,13],[2,11]],r);
      stroke(c,[[8,3],[12,5],[25,5]],r[2],1.15);pin(c,6,7,2,r[2]);});
    if(id==="envy")bake("silk",24,24,c=>{
      shape(c,[[3,0],[18,0],[21,12],[23,22],[16,20],[10,24],[3,21],[1,13]],r[0]);
      shape(c,[[4,0],[10,0],[7,11],[9,23],[4,21]],r[1]);
      stroke(c,[[3,0],[2,10],[3,21]],r[2],1.2);
    });
    if(id==="final"||id==="pride")bake("wing",84,73,c=>flight(c,id,r));
    if(["wrath","sloth","final"].includes(id))bake("weapon",id==="final"?64:32,id==="final"?26:32,c=>instrument(c,id,r));
    if(id==="gluttony")for(const lower of [false,true])bake(lower?"mandible":"skull",46,24,c=>{
      plate(c,lower?[[1,3],[15,12],[43,5],[39,14],[11,22],[2,15]]:[[1,18],[3,7],[11,2],[24,4],[39,8],[45,13],[32,16],[16,12],[8,21]],r);
      for(let i=0;i<7;i++){const x=13+i*4;shape(c,lower?[[x,13],[x+1,4],[x+3,11]]:[[x,12],[x+3,13],[x+1,20+i%2*2]],r[2]);}
      if(!lower)pin(c,16,7,2.3,r[3]);
    });
  }
  addBossEffects(add);
}

function figure(world,b,x,air,face,tint){
  const {p,foot,h,w,shoulder,elbow,hand,tip,bladeAngle,bladeLength: length}=jointsOf(b,x,air,face);
  const id=b.id, tick=b.clock, root=x+face*p.lean*.55;
  const put=(part,cx,cy,width,height,angle=0,flip=false,rim=.33)=>
    world(part,cx-width/2,cy-height/2,{w:width,h:height,angle,flip,rim,tint});
  const name=part=>"boss-"+id+"-"+part;
  const link=(part,a,z,thick)=>{
    const dx=z.x-a.x,dy=z.y-a.y;
    put(part,(a.x+z.x)/2,(a.y+z.y)/2,Math.hypot(dx,dy)+1,thick,Math.atan2(dy,dx));
  };
  if(id==="pride"||id==="final"){
    const count=id==="pride"?3:1;
    for(let i=count-1;i>=0;i--)for(const side of [-1,1]){
      const beat=Math.sin(tick*.068+i*.6), span=(id==="final"?69:51-i*6)*(1+p.wind*.14);
      const tilt=.13*beat+i*.38+p.recoil*.36-p.wind*.23;
      const pivotY=foot-h*(.70-i*.10);
      // Rotate the wing about its innermost quill.
      const dx=span*.47,dy=-span*.36;
      put(name("wing"),root+side*(dx*Math.cos(tilt)-dy*Math.sin(tilt)),pivotY+dx*Math.sin(tilt)+dy*Math.cos(tilt),
        span,span*.86,side*tilt,side<0);
    }
  }
  if(["greed","lust","final","pride"].includes(id)){
    for(let i=0;i<3;i++){
      const flow=Math.sin(tick*.065+i*.9)*.11+face*p.recoil*.13;
      put("mantle-fold",root-face*(w*.29+i*1.7),foot-h*(.47-i*.11),w*(.34-i*.045),h*.25,flow,face<0);
    }
  }
  if(id==="envy"){
    let last={x:root-face*6,y:foot-h*.74};
    for(const [i,j] of b.train.entries()){
      const next={x:root-face*9+j.x,y:last.y+7};
      put(name("silk"),(last.x+next.x)/2,(last.y+next.y)/2,17-i*1.8,
        Math.hypot(next.x-last.x,next.y-last.y)+4,Math.atan2(last.x-next.x,next.y-last.y));
      last=next;
    }
  }
  const limb=name("limb");
  const far={x:root-face*w*.34,y:foot-h*.66};
  const farElbow={x:far.x-face*w*.18,y:far.y+h*(.16-.09*p.wind)};
  link(limb,far,farElbow,h*.13);
  link(limb,farElbow,{x:farElbow.x+face*w*.12,y:farElbow.y+h*.18},h*.09);
  put(name("body"),root,foot-h/2,w,h,face*(p.strike*.035-p.wind*.055),face<0);
  link(limb,shoulder,elbow,id==="wrath"||id==="sloth"?15:9);
  link(limb,elbow,hand,id==="wrath"||id==="sloth"?12:6);
  if(id==="wrath"||id==="sloth"){
    const dx=tip.x-hand.x,dy=tip.y-hand.y,links=Math.max(4,Math.ceil(Math.hypot(dx,dy)/4));
    for(let i=0;i<links;i++){
      const f=i/links;
      put("boss-link",hand.x+dx*f,hand.y+dy*f+Math.sin(f*Math.PI)*4,5,3,Math.atan2(dy,dx)+i%2*.45);
    }
    put(name("weapon"),tip.x,tip.y,id==="wrath"?26:20,24,Math.sin(tick*.08)*.12);
  }else if(id==="gluttony"){
    const open=p.wind*.40+(p.strike?.10:.06)+Math.sin(tick*.08)*.04;
    const jawX=root+face*w*.31;
    put(name("skull"),jawX,foot-h*.79,52,27,-face*open,face<0);
    put(name("mandible"),jawX-face*2,foot-h*.62,47,22,face*open,face<0);
  }else if(id==="final"||id==="envy"){
    put(id==="final"?name("weapon"):"weapon"+(b.mirroredWeapon??0),
      hand.x+face*Math.cos(bladeAngle)*length*.36,hand.y+Math.sin(bladeAngle)*length*.36,
      length,id==="final"?20:18,face*bladeAngle,face<0,.63);
  }else if(id==="greed"||id==="lust"){
    for(let i=0;i<5;i++){
      const a=tick*.032+2*Math.PI*i/5;
      const cx=root+Math.cos(a)*(w*.72+6*p.wind),cy=foot-h*.65+Math.sin(a)*10+i%2*3;
      put(id==="greed"?"boss-coin":"lantern",cx,cy,id==="greed"?4+Math.abs(Math.cos(a))*6:8,12,Math.sin(a)*.23,false,.75);
    }
  }
  if(p.wind && !p.rush){
    for(let i=0;i<7;i++){
      const t=((tick+i*7)%38)/38,a=i*2.4;
      put("boss-spark",hand.x+Math.cos(a)*(1-t)*22,hand.y+Math.sin(a)*(1-t)*22,
        1+p.wind*2,2+p.wind*3,a);
    }
  }
}
export function paintEncounter(draw,world,boss){
  if(boss.shroud)draw("grain",0,0,{w:480,h:216,tint:[.1,.07,.17,boss.shroud]});
  for(const d of boss.decoys)figure(world,boss,d.x,d.airHeight,d.face,d.tint);
  figure(world,boss,boss.x,boss.airHeight,boss.face,boss.flash?[1.55,1.41,1.35,1]:[1,1,1,1]);
  drawBossEffects(world,boss);
  const y=boss.box.y-8;
  world("grain",boss.x-boss.bodyWidth/2,y,{w:boss.bodyWidth,h:2,tint:[.12,.1,.13,.92]});
  world("grain",boss.x-boss.bodyWidth/2,y,{w:boss.bodyWidth*boss.hp/boss.maxHp,h:1,tint:[.95,.76,.52,1]});
  for(const orb of boss.soulOrbs??[])world("boss-spark",orb.x-3,orb.y-5,{w:6,h:10,rim:.7});
}

