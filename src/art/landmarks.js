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
  for(const [i,[name,paint]] of Object.entries(monuments).entries()){
    add("landmark-"+name,240,200,(_,c)=>{
      paint(c);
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
    {depth:.19,spacing:268,y:2,w:264,h:204,opacity:.26},
    {depth:.37,spacing:380,y:15,w:310,h:224,opacity:.47},
    {depth:.65,spacing:614,y:-10,w:388,h:253,opacity:.82},
  ];
  for(const {depth,spacing,y,w,h,opacity} of layers){
    const offset = camera*depth;
    const first = Math.floor((offset-w)/spacing);
    const last = Math.ceil((offset+480)/spacing);
    for(let i=first;i<=last;i++)draw(ink,i*spacing+40-offset,y,{w,h,flip:i%2!==0,tint:[...tint,opacity]});
  }
}
