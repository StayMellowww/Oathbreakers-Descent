import { registerShrines, shrines } from "./processions.js";
import { trace, shell } from "./metalwork.js";
import { shape, stroke, gradient, random } from "./abbey.js";

const metal = ["#262936","#45485b","#6c6772","#a49a91"];
const marble = ["#323343","#52576c","#81899a","#b5b4b3"];

function plate(c, points, colors=metal){
  const top = Math.min(...points.map(p=>p[1]));
  const bottom = Math.max(...points.map(p=>p[1]));
  const paint = c.createLinearGradient(0,top,0,bottom);
  paint.addColorStop(0,colors[3]);
  paint.addColorStop(.22,colors[2]);
  paint.addColorStop(.54,colors[1]);
  paint.addColorStop(1,colors[0]);
  shape(c,points,paint);
  stroke(c,points.slice(0,4),colors[3],.95);
}

function chain(c,x,y,h){
  for(let i=0;i<h;i+=8){
    c.strokeStyle=i%16?"#74707d":"#504d65";
    c.lineWidth=2;
    c.beginPath();c.ellipse(x,y+i,2+i%16/7,4,0,0,Math.PI*2);c.stroke();
  }
}

function bell(c,x,y,size){
  const points=[[-.08,0],[.08,0],[.12,.14],[.22,.24],[.30,.62],[.38,.81],[.51,.93],[.49,1],[-.49,1],[-.51,.93],[-.38,.81],[-.30,.62],[-.22,.24],[-.12,.14]];
  plate(c,points.map(([dx,dy])=>[x+dx*size,y+dy*size]),["#292436","#514257","#847179","#b7a28d"]);
  stroke(c,[[-.39,.85],[-.2,.88],[.22,.88],[.39,.85]].map(([dx,dy])=>[x+dx*size,y+dy*size]),"#b9a28b",2);
  stroke(c,[[x+size*.08,y+size*.31],[x-2,y+size*.53],[x+size*.10,y+size*.69],[x-3,y+size]],"#242333",2);
}

function ribs(c,ossuary=false){
  for(let i=0;i<5;i++){
    const span=46+i*16,peak=38-i*6,base=174+i*3;
    for(const direction of [-1,1]){
      const trace=[[120,peak],[120+span*.3*direction,peak+9],[120+span*.64*direction,peak+34],[120+span*direction,base-30],[120+span*.93*direction,base]];
      stroke(c,trace,"#333040",13);
      stroke(c,trace,ossuary?"#aa858e":"#8d9c96",7);
      stroke(c,trace,"#b2ae9e",1);
    }
    plate(c,[[115,peak],[124,peak+2],[128,peak+10],[119,peak+16],[110,peak+10]],marble);
  }
}

function obelisk(c,x,y,scale){
  const p=(a,b)=>[x+a*scale,y+b*scale];
  plate(c,[p(0,0),p(17,22),p(20,116),p(13,135),p(-18,135),p(-20,25)],marble);
  shape(c,[p(0,0),p(8,40),p(11,104),p(0,122),p(-10,34)],"#2d4553");
  stroke(c,[p(-9,47),p(7,28),p(1,57),p(10,53)],"#9bb6b7",1.5);
}

function clock(c,x,y,r,face=false){
  c.save();c.translate(x,y);
  const ring=(radius,color,width)=>{c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke();};
  for(let i=0;i<(face?60:20);i++){
    c.save();c.rotate(Math.PI*2*i/(face?60:20));
    if(face)trace(c,`M0 ${-r*.94}v${r*(i%5?.045:.13)}`,"#d5bc88",i%5?1:2.5);
    else {c.fillStyle="#9e815c";c.fillRect(-r*.09,-r*1.09,r*.19,r*.2);}
    c.restore();
  }
  ring(r,"#433a3d",6);ring(r*.96,"#c3a37a",2);ring(r*.8,"#977b5a",4);
  if(face){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      c.save();c.translate(Math.sin(a)*r*.69,-Math.cos(a)*r*.69);
      c.fillStyle="#dcc397";c.textAlign="center";c.font="bold "+Math.floor(r*.16)+"px serif";
      c.fillText(["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"][i],0,3);c.restore();
    }
    trace(c,`M${-r*.53} ${-r*.26} L0 0 L${r*.28} ${-r*.72}`,"#e9cb8c",3);
  }else for(let i=0;i<6;i++){c.rotate(Math.PI/3);trace(c,`M0 0V${-r*.78}`,"#827055",r*.12);}
  ring(r*.14,"#a38a67",4);c.restore();
}
function biome(c,name){
  const rng=random(499);
  if(name==="pendulum"){
    for(const [x,y,r] of [[36,141,39],[97,173,29],[163,151,41],[222,186,27]])clock(c,x,y,r);
    clock(c,131,69,61,true);
  }else if(name==="bell-tower"){
    c.save();c.scale(1.85,2.22);shrines[1](c);c.restore();
  }else if(name==="crucible"){
    for(const [x,h] of [[49,150],[162,179],[186,123]]){
      for(let i=0;i<10;i++)trace(c,`M${x+i} ${197-h} q-2 24 0 48 t1 49 v${h-97}`,["#93422d","#c85c2d","#fa9642","#ffd56f"][Math.floor(rng()*4)],2);
    }
    for(const x of [17,151]){
      trace(c,`M${x} 179V48l60 -34 -51 52 M${x+4} 104l17 -59`,"#48404a",6);
      chain(c,x+58,17,56);
    }
    c.save();c.translate(18,80);c.scale(.67,.58);monuments.crucible(c);c.restore();
  }else if(name==="scales"){
    for(let i=0;i<5;i++){
      const x=i*49,y=106+Math.sin(i*1.8)*35;
      plate(c,[[x,y],[x+18,y-14],[x+49,y-6],[x+48,194],[x+1,198]],["#1c1b27","#33303b","#494451","#6d6366"]);
      for(let row=0;row<7;row++){
        const yy=y+4+10*row;
        trace(c,`M${x+1} ${yy}l46 -2m-27 2v8`,"#27232e",1.3);
      }
      shell(c,`M${x+10} 197v-24q0 -12 10 -20q10 9 10 18v26Z`,["#171722","#292733","#433d43"],x+10,153,20,44);
      trace(c,`M${x+8} 183l4 -25 17 -10 -2 -14 12 -16m-12 30 -12 -3`,"#c99a54",2);
      for(let j=0;j<73;j++){const u=rng();c.fillStyle=j%3?"#a27b45":"#e6c783";c.fillRect(x+u*44,y-6-rng()*11*Math.sin(u*Math.PI),2,1);}
    }
  }else if(name==="ossuary"){
    ribs(c,true);
    for(const sign of [-1,1]){
      c.save();c.translate(sign===1?0:240,0);c.scale(sign,1);
      shell(c,"M0 0H115Q83 37 47 50Q27 118 33 185L5 195Q14 119 28 51Q3 26 0 0Z",["#361a31","#783348","#b66a72"],0,0,110,190);
      for(let i=0;i<7;i++)trace(c,`M${14+i*14} 0Q62 29 ${29+i} 51Q${16+i*2} 124 ${10+i*3} 180`,"#8d495a",1);
      trace(c,"M27 53l18 -5", "#d6ac76",3);c.restore();
    }
  }else if(name==="obelisks"){
    monuments.obelisks(c);
    for(const [x,y] of [[50,90],[121,50],[187,102]]){
      trace(c,`M${x+7} ${y}l-8 21 4 10 -8 21m8 -21 10 5`,"#c2d5dd",1.4);
      shell(c,`M${x-6} ${y+42}l3 -14 4 -6 4 8 3 16Z`,["#303242","#4a5162","#707e8b"],x-6,y+18,14,25);
    }
  }else if(name==="ribcage"){
    const bone=["#494447","#928778","#c7bba1"];
    for(const sign of [-1,1]){
      c.save();c.translate(sign>0?0:240,0);c.scale(sign,1);
      for(let i=0;i<7;i++){
        c.save();c.translate(13*i-10,12*i-26);c.scale(1-i*.085,1-i*.075);
        shell(c,"M10 198 Q4 153 23 107 Q32 74 56 56 Q72 45 94 22 Q97 11 104 17 Q110 26 97 36 Q77 53 63 68 Q41 90 34 122 Q24 149 25 177 Q32 189 24 199 L19 194Z",bone,10,31,90,160);
        trace(c,"M15 182 Q14 132 43 83 Q52 69 78 46",bone[2],1.7);
        for(let j=0;j<4;j++)trace(c,`M${18+j*4} ${168-j*16}l5 5 -3 2`,bone[0],1);
        c.restore();
      }
      c.restore();
    }
    for(let i=0;i<8;i++){const x=i*33;trace(c,`M${x} 152q15 8 22 32l8 6`,"#a29b83",5);}
    for(let i=0;i<160;i++){const x=rng()*240,y=180+17*rng();c.fillStyle=i%5?"#556437":"#b2bb69";c.fillRect(x,y,4+rng()*16,1.7);}
  }else monuments[name](c);
}

const monuments = {
  crucible(c){
    for(const x of [48,193])chain(c,x,0,68);
    plate(c,[[42,70],[194,70],[185,99],[157,142],[137,154],[93,150],[66,121]],["#301e29","#653b39","#986954","#c39773"]);
    plate(c,[[41,69],[196,69],[184,85],[161,89],[77,90],[50,82]]);
    stroke(c,[[52,76],[88,79],[173,79],[185,75]],"#e49663",4);
    stroke(c,[[116,143],[112,161],[128,166],[133,191]],"#e38c62",7);
    stroke(c,[[115,147],[114,159],[129,164],[135,188]],"#ffd095",2);
  },
  "bell-tower"(c){
    chain(c,120,0,47);bell(c,120,37,111);
    chain(c,48,0,72);bell(c,48,65,49);
    chain(c,189,0,58);bell(c,189,54,54);
  },
  ribcage:c=>ribs(c),
  pendulum(c){
    chain(c,120,0,110);
    stroke(c,[[120,96],[92,124],[149,124],[120,96]],"#a59ab5",2);
    plate(c,[[89,125],[106,116],[133,116],[151,125],[141,154],[120,172],[100,154]]);
    for(let i=0;i<5;i++)stroke(c,[[104+i*8,131],[107+i*6,146]],"#c39f9b",2);
    stroke(c,[[40,21],[57,55],[62,92],[60,162]],"#464055",6);
    stroke(c,[[200,21],[183,55],[178,92],[180,162]],"#464055",6);
  },
  scales(c){
    plate(c,[[119,18],[127,26],[131,165],[160,183],[81,183],[111,164],[114,26]]);
    stroke(c,[[35,69],[119,52],[209,80]],"#b49a72",6);
    for(const [x,y] of [[46,66],[197,77]]){
      stroke(c,[[x-26,y+62],[x,y],[x+25,y+62]],"#8c7b67",2);
      plate(c,[[x-29,y+62],[x+29,y+62],[x+17,y+77],[x-17,y+77]]);
      for(let i=0;i<4;i++)stroke(c,[[x-10+i*6,y+59],[x-4+i*6,y+59]],"#c4a77a",3);
    }
  },
  obelisks(c){obelisk(c,50,57,.7);obelisk(c,187,67,.76);obelisk(c,121,11,1.28);},
  ossuary(c){
    ribs(c,true);
    for(const x of [51,91,148,187]){
      plate(c,[[x-12,122],[x,105],[x+12,122],[x+12,166],[x-12,166]],["#39293a","#564151","#786072","#aa858d"]);
      shape(c,[[x-7,126],[x,115],[x+7,126],[x+7,158],[x-7,158]],"#302535");
      bell(c,x,130,12);
    }
  },
  abyss(c){
    for(let i=0;i<5;i++){
      c.strokeStyle=i%2?"#66597b":"#363349";
      c.lineWidth=i%2?2:8;
      c.beginPath();c.ellipse(120,94,45+i*12,52+i*7,i*.24,0,Math.PI*2);c.stroke();
    }
    stroke(c,[[138,24],[111,74],[124,100],[101,136],[91,171]],"#b4a1c9",2);
    for(const [x,y] of [[14,51],[28,76],[210,42],[225,66]])obelisk(c,x,y,.69);
  },
};

export function addLandmarks(add){
  registerShrines(add);
  for(const [i,name] of Object.keys(monuments).entries()){
    add("landmark-"+name,240,200,(_,c)=>{
      biome(c,name);
      const rng=random(113+i);
      c.globalCompositeOperation="source-atop";
      for(let j=0;j<1100;j++){
        c.fillStyle=j%3?"rgba(25,21,34,.10)":"rgba(200,181,158,.13)";
        c.fillRect(Math.floor(rng()*240),Math.floor(rng()*200),j%5?1:3,1);
      }
    },{emissive:100});
  }
  add("wick-spikes",18,13,(_,c)=>{
    plate(c,[[1,10],[3,1],[6,8],[9,0],[12,8],[15,1],[17,10],[16,12],[2,12]],marble);
    stroke(c,[[1,10],[17,10]],"#f2c48b",2);
  },{emissive:180});
  add("lift-cage",52,66,(_,c)=>{
    chain(c,26,0,15);
    plate(c,[[2,27],[26,11],[50,27],[48,33],[26,22],[4,33]]);
    for(const x of [5,12,39,46])stroke(c,[[x,28],[x,60]],"#827483",2);
    plate(c,[[2,57],[50,57],[47,64],[5,64]]);
    stroke(c,[[5,57],[47,57]],"#d4b482",1);
  },{emissive:72});
}

export function paintLandmarks(draw,camera,region){
  const ink = "landmark-"+region.landmark;
  const tint = region.tint;
  const layers = [
    {depth:.37,spacing:380,y:15,w:310,h:224,opacity:.24},
    {depth:.65,spacing:614,y:-10,w:388,h:253,opacity:.96},
  ];
  for(const {depth,spacing,y,w,h,opacity} of layers){
    const offset = camera*depth;
    const first = Math.floor((offset-w)/spacing);
    const last = Math.ceil((offset+480)/spacing);
    for(let i=first;i<=last;i++)draw(ink,i*spacing+40-offset,y,{w,h,flip:i%2!==0,tint:[...tint,opacity]});
  }
}
