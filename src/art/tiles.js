import { addWingFixtures } from "./wingFixtures.js";
import { shape,stroke,random,gradient } from "./abbey.js";
import { patina } from "./sculpture.js";

const stones=["#565360","#68616a","#504d5b","#726b72","#5c5966"];
const soot="#242432";
function masonry(c,seed) {
  const rng=random(seed),cx=53+rng()*20,cy=66,rx=45+rng()*8,ry=44+rng()*7;
  const pt=(a,r)=>[cx+Math.cos(a)*(rx+r),cy-Math.sin(a)*(ry+r)];
  // Individually cut voussoirs fan out around an open intrados.
  for(let i=0;i<15;i++){
    const a=i*Math.PI/15,b=(i+1)*Math.PI/15-.011;
    if((i===1||i===13)&&seed%2)continue;
    const depth=8+rng()*6;
    shape(c,[pt(a,0),pt(a,depth),pt(b,depth),pt(b,1)],stones[(i+seed)%5]);
    stroke(c,[pt(a,depth),pt(b,depth)],"#9d9290");
    stroke(c,[pt(a,1),pt(b,1)],"#353443",2);
    stroke(c,[pt(a,3),pt(b,3)],"#766f78");
  }
  for(const side of [-1,1]){
    const x=cx+side*(rx+7);
    shape(c,[[x-5,61],[x+5,58],[x+3,77],[x,74],[x-2,83],[x-5,76]],"#4a4858");
    stroke(c,[[x-3,64],[x-3,74]],"#817884",2);
  }
  shape(c,[[0,2],[128,2],[128,63],[122,59],[119,49],[105,27],[92,18],[82,15],[68,10],[52,12],[35,16],[19,31],[10,54],[5,62],[0,60]],"#3e3c4b");
  // Slabs follow the walking plane. Moss and spalls interrupt their lower edges.
  let x=-3;
  while(x<128){
    const w=15+Math.floor(rng()*24),d=5+Math.floor(rng()*6);
    const g=gradient(c,d+3,[[0,"#b5aaa0"],[.30,"#8b8288"],[.48,"#696570"],[1,"#484551"]]);
    shape(c,[[x,1],[x+w-4,1],[x+w,3],[x+w-1,d-2],[x+w*.62,d+2],[x+3,d]],g);
    stroke(c,[[x+2,2],[x+w*.54,1],[x+w-4,1]],"#ccbeaa");
    stroke(c,[[x+w*.4,4],[x+w*.34,6],[x+w*.40,d]],"#514953");
    x+=w;
  }
  for(let i=0;i<105;i++){
    const x=rng()*128,y=2+rng()*8;c.fillStyle=i%4?"#848078":"#50565a";c.fillRect(x,y,1+rng()*3,1);
  }
  for(let i=0;i<5;i++){
    const base=rng()*128;
    for(let j=0;j<12;j++){
      const x=base+rng()*13,y=5+rng()*4,h=2+rng()*10;
      stroke(c,[[x,y],[x-1,y+h*.6],[x-2,y+h]],j%3?"#596064":"#7b807a",.8);
      c.fillStyle="#a19f8c";c.fillRect(x-1,y-1,2,1);
    }
  }
  patina(c,seed,1500);
}
function railing(c) {
  for(const y of [6,18]){stroke(c,[[0,y],[80,y]],"#665351",2);stroke(c,[[0,y-1],[80,y-1]],"#998377",.7);}
  for(let i=0;i<5;i++){
    const x=8+i*16;
    stroke(c,[[x,22],[x,4]],"#48414a",2);stroke(c,[[x-1,14],[x-1,4]],"#ad8c76",.7);
    shape(c,[[x-2,5],[x,0],[x+2,5],[x,8]],"#746260");
    stroke(c,[[x-6,9],[x-5,12],[x,16],[x+5,12],[x+6,9]],"#776066");
  }
}
function brazier(c,frame) {
  shape(c,[[2,17],[17,17],[15,21],[11,23],[11,29],[15,31],[4,31],[8,28],[8,23],[5,21]],"#50434a");
  stroke(c,[[2,17],[17,17]],"#d8a677",2);stroke(c,[[8,22],[10,22],[9,28]],"#a58268");
  for(let i=0;i<4;i++){
    const x=4+i*3,top=3+((frame*5+i*7)%9);
    shape(c,[[x,17],[x-1,13],[x+2,top],[x+3,top-2],[x+2,11],[x+5,16]],i%2?"#d28352":"#995944");
    shape(c,[[x+1,16],[x+2,top+3],[x+3,16]],"#f0c188");
  }
  c.fillStyle="#ffe2af";c.fillRect(6,15,8,1);c.fillRect(7+frame,1+frame%2,1,1);
}
function pedestal(c) {
  // Elliptic rings expose successive chisel cuts and the fluted drum.
  const rng=random(131);
  for(let y=0;y<48;y++){
    const w=y<7?74+y*.8:y<11?79-(y-7)*1.3:y<31?66+(y-11)*.17:y<37?72+(y-31)*1.5:83+(y-37)*.45;
    c.fillStyle=["#79747b","#b3a49a","#79727a","#585564","#494956","#62616c","#807981","#4d4c59"][y<2?0:y===2?1:y<6?2:y<10?3:y<30?4:y<34?5:y<38?6:7];
    c.beginPath();c.ellipse(90,9+y,w,7.2,0,0,Math.PI*2);c.fill();
  }
  for(let i=-7;i<=7;i++){
    const x=90+8.5*i,y=19+Math.sqrt(1-(i/8)**2)*6;
    stroke(c,[[x-2,y],[x-3,y+11],[x-1,y+14]],"#343441",2);
    stroke(c,[[x+1,y],[x,y+11]],"#8b8489",1);
  }
  c.beginPath();c.ellipse(90,9,72,6,0,0,Math.PI*2);
  c.fillStyle=gradient(c,17,[[0,"#63636c"],[1,"#a8a09b"]]);c.fill();
  for(let i=0;i<50;i++){const a=rng()*Math.PI*2,r=rng();c.fillStyle="#6d6874";c.fillRect(90+Math.cos(a)*69*r,9+Math.sin(a)*4*r,2,1);}
  patina(c,145,1700);
}
function galleryStone(c,variant){
  const rng=random(871+variant);
  const stone=["#716a72","#655d67","#81747b","#5c596a"];
  shape(c,[[0,3],[96,3],[94,10],[83,12],[77,19],[72,15],[65,15],[59,22],[53,17],[45,21],[41,18],[26,15],[21,22],[15,14],[5,12]],"#302b39");
  let x=0;
  while(x<96){
    const w=12+Math.floor(rng()*12),d=7+Math.floor(rng()*5),end=Math.min(96,x+w);
    shape(c,[[x,2],[end-2,2],[end,4],[end-2,d],[x+4,d+2],[x,d-2]],stone[Math.floor(rng()*4)]);
    stroke(c,[[x+1,2],[end-3,2],[end-1,3]],"#ddc7a2",1.4);
    stroke(c,[[x+3,5],[end-6,5]],"#a0918c");
    stroke(c,[[end-7,5],[end-9,7],[end-7,d]],"#413944");
    x=end;
  }
  for(let i=0;i<5;i++){
    const cx=8+i*19+rng()*3;
    stroke(c,[[cx-4,12],[cx,16],[cx+4,12]],"#85767a",1.3);
    stroke(c,[[cx,16],[cx-1,20]],"#a78b75",1);
  }
}
function sanctuaryBell(c){
  const brass=gradient(c,28,[[0,"#e3cfa7"],[.22,"#745553"],[.55,"#a67d54"],[.70,"#55404a"],[.88,"#bd955f"],[1,"#584146"]]);
  stroke(c,[[18,6],[15,4],[16,1],[20,1],[21,4],[18,6]],"#d8c19b",1.8);
  const bell=[[2,21],[7,17],[9,8],[13,5],[21,5],[26,9],[28,16],[33,21],[28,24],[8,24]];
  shape(c,bell,brass);stroke(c,[...bell,bell[0]],"#302e39",1.6);
  stroke(c,[[5,20],[13,22],[25,22],[31,20]],"#e6bc77",2);
  stroke(c,[[12,10],[11,16],[9,18]],"#ceae83",1.4);
  shape(c,[[15,24],[20,24],[19,28],[16,28]],"#d9ba85");
}
export function addTerrain(add){
  addWingFixtures(add);
  for(let i=0;i<4;i++)add("gallery-stone"+i,96,24,(_,c)=>galleryStone(c,i),{emissive:58});
  add("gallery-bell",36,30,(_,c)=>sanctuaryBell(c),{emissive:82});
  add("gallery-chain",8,96,(_,c)=>{
    for(let y=0;y<96;y+=8){
      stroke(c,[[4,y],[6,y+2],[5,y+6],[3,y+8],[2,y+5],[3,y+1],[4,y]],"#685866",1.6);
      stroke(c,[[3,y+2],[3,y+4]],"#b59b87",1);
    }
  });
  for(let i=0;i<7;i++)add("undercroft"+i,128,85,(_,c)=>masonry(c,301+i),{emissive:36});
  add("rail",80,23,(_,c)=>railing(c),{emissive:38});
  for(let i=0;i<4;i++)add("brazier"+i,21,32,(_,c)=>brazier(c,i),{emissive:90});
  add("plinth",180,65,(_,c)=>pedestal(c),{emissive:44});
}
export function drawGround(draw,camera,tick,fixtures){
  const first=Math.floor(camera/128)-1;
  for(let i=first;i<first+6;i++){
    const x=i*128-camera,variant=((i%7)+7)%7;
    if(variant!==3)draw("rail",x+12+(variant*13)%33,194,{tint:[.76,.77,.85,1]});
    draw("undercroft"+variant,x,215);
    draw("sprig",x+25+variant*11,206,{w:12,h:10,rim:.15});
  }
  for(const x of fixtures)if(x-camera>-22&&x-camera<502)
    draw("brazier"+((Math.floor(tick/7)+x)%4),x-camera-10,184,{rim:.12});
}
