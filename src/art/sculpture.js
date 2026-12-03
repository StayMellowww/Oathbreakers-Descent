import { shell, trace } from "./metalwork.js";
import { addRegalia } from "./regalia.js";
import { shape, stroke, gradient, random } from "./abbey.js";

const ash=["#292733","#45424d","#68626b","#9b9090"];
const wine=["#392937","#613f4b","#88545d","#ac7777"];
const brass=["#41313a","#80644c","#b19365","#e4c993"];
const iron=["#292a38","#505465","#878893","#bcb9b4"];

// Brush small material variations into existing opaque pixels before normal baking.
export function patina(c,seed,count) {
  const rng=random(seed),{width,height}=c.canvas;
  c.save(); c.globalCompositeOperation="source-atop";
  for(let i=0;i<count;i++){
    const x=Math.floor(rng()*width),y=Math.floor(rng()*height);
    c.fillStyle=(x+y)%3?"rgba(18,16,28,.12)":"rgba(237,218,186,.14)";
    c.fillRect(x,y,i%11===0?2:1,1);
  }
  c.restore();
}

function fold(c,points,colors){
  const g=c.createLinearGradient(Math.min(...points.map(p=>p[0])),0,Math.max(...points.map(p=>p[0]))+1,0);
  g.addColorStop(0,colors[0]);g.addColorStop(.36,colors[2]);g.addColorStop(.49,colors[1]);g.addColorStop(1,colors[0]);
  shape(c,points,g);stroke(c,points.slice(0,3),colors[3],.8);
}
function habit(c,x,y,w,h,colors,lean=0) {
  const hem=[[x+w*.58,y+h-4],[x+w*.40,y+h],[x+w*.3,y+h-3],[x+w*.15,y+h+1],[x,y+h-2],[x-w*.16,y+h],[x-w*.21,y+h-4],[x-w*.53,y+h]];
  fold(c,[[x-w*.27+lean,y+3],[x+lean,y],[x+w*.31+lean,y+5],...hem],colors);
  for(let i=0;i<6;i++){
    const k=i/5-.5,top=x+k*w*.45+lean,end=x+k*w;
    shape(c,[[top,y+3],[top+2,y+8],[end+2,y+h-4+i%3],[end-2,y+h-i%4],[top-1,y+h*.5]],i%2?colors[1]:colors[2]);
    stroke(c,[[top,y+4],[top+k*4,y+h*.42],[end,y+h-3]],colors[i%2?0:1],1);
  }
}
function hood(c,x,y,w,h,colors){
  fold(c,[[x-w*.54,y+h],[x-w*.55,y+h*.45],[x-w*.20,y+1],[x+w*.15,y],[x+w*.52,y+h*.38],[x+w*.4,y+h*.75],[x+w*.12,y+h],[x-w*.12,y+h*.95]],colors);
  shape(c,[[x-w*.12,y+h*.46],[x+w*.35,y+h*.35],[x+w*.4,y+h*.58],[x+w*.14,y+h*.91],[x-w*.12,y+h*.78]],"#24212c");
  stroke(c,[[x-w*.34,y+h*.73],[x-w*.12,y+h*.43],[x+w*.31,y+h*.35]],colors[3],1);
}
function beads(c,x,y,drop){
  for(let i=0;i<drop;i++) {
    const px=x+Math.sin(i/drop*Math.PI)*2;
    c.fillStyle=i%2?"#9e8970":"#493d40";c.fillRect(Math.round(px),y+i,1+i%2,1);
  }
  stroke(c,[[x+1,y+drop-1],[x+1,y+drop+4]],"#b7a27a");stroke(c,[[x-1,y+drop],[x+3,y+drop]],"#b7a27a");
}
function quills(c,x,y,extent,drop,side,frame) {
  c.save();c.translate(x,y);c.scale(side,1);
  fold(c,[[0,0],[extent*.4,-6],[extent,-14+frame],[extent*.85,3],[extent*.5,drop-2],[4,drop]],ash);
  for(let i=0;i<8;i++){
    const k=i/8, sx=3+extent*k*.8,sy=-k*12,tip=drop-6*k+(i%3)*2+frame;
    fold(c,[[sx,sy],[sx+4,sy-2],[sx+3,sy+tip*.55],[sx-4,sy+tip],[sx-3,sy+6]],i%3?ash:iron);
  }
  c.restore();
}
function seraph(c,phase) {
  const breath=[0,1,1,0][phase], flutter=[0,1,0,-1][phase];
  quills(c,27,26,24,23,-1,flutter);quills(c,34,25,20,22,1,-flutter);
  habit(c,30,24+breath,24,37-breath,wine,2);
  fold(c,[[25,21],[33,19],[39,28],[34,38],[32,59],[26,57],[29,38],[23,31]],ash);
  hood(c,32,9+breath,14,16,ash);
  const y=breath;
  fold(c,[[31,16+y],[37,15+y],[40,19+y],[38,24+y],[35,27+y],[31,23+y]],["#6c6267","#a49a93","#d6c9b5","#efe0c8"]);
  stroke(c,[[32,19+y],[35,20+y],[38,19+y]],"#4a414b");
  stroke(c,[[35,16+y],[34,18+y],[36,21+y],[35,24+y]],"#7a6c69",.8);
  stroke(c,[[27,12+y],[31,7+y],[36,8+y],[39,10+y]],"#c2a47c",1);
  beads(c,31,31+y,9);
}
function smith(c){
  habit(c,23,24,29,23,ash,1);hood(c,24,11,19,16,["#3c3037","#64504e","#867169","#c59773"]);
  fold(c,[[11,25],[19,24],[23,32],[35,30],[37,33],[22,38],[15,34]],ash);
  fold(c,[[19,31],[27,30],[29,44],[18,44]],["#402d31","#664539","#9a6c52","#bc8b68"]);
  stroke(c,[[34,30],[40,20]],"#806956",2);
  fold(c,[[34,18],[42,17],[46,21],[43,24],[34,22]],iron);
  beads(c,15,30,9);stroke(c,[[29,19],[33,18],[31,23]],"#ffb66a",2);
  stroke(c,[[36,22],[43,23],[45,20]],"#ff8544",2);
  stroke(c,[[22,36],[32,32],[37,32]],"#d87a48",1.5);
}
function confessor(c) {
  const midnight=["#151826","#263552","#516886","#b6c7d4"];
  habit(c,20,21,23,30,midnight,2);hood(c,22,3,16,21,midnight);
  stroke(c,[[21,15],[27,13],[28,15],[23,17]],"#c7b6a0",2);
  fold(c,[[13,23],[17,25],[21,31],[29,28],[29,32],[21,36],[16,34]],ash);
  stroke(c,[[32,25],[34,50]],"#78695c",2);beads(c,24,32,10);
  c.fillStyle="#dcc39b";c.fillRect(29,23,3,6);
  shape(c,[[29,22],[30,17],[32,20],[31,23]],"#f5ca86");
}
function paladin(c){
  habit(c,22,24,24,28,["#36343d","#655951","#93816b","#c5ac82"],2);
  fold(c,[[15,20],[22,18],[31,22],[32,32],[23,36],[14,31]],iron);
  fold(c,[[10,22],[14,17],[21,17],[23,23],[18,26],[11,26]],brass);
  shape(c,[[15,25],[18,25],[17,39],[12,49],[13,36]],"#cfc7ae");
  fold(c,[[21,5],[27,4],[31,9],[30,18],[26,21],[19,17],[18,11]],iron);
  stroke(c,[[20,12],[25,11],[31,11]],"#201e29",2);stroke(c,[[21,11],[26,10],[30,10]],"#ccb992");
  fold(c,[[19,30],[27,29],[25,47],[21,45],[17,48]],brass);
  stroke(c,[[21,36],[24,38],[23,42]],"#684443",2);
  fold(c,[[33,31],[38,30],[37,37],[35,39],[36,40],[31,54],[32,40]],iron);
  stroke(c,[[31,30],[40,31]],"#bc9e70",2);stroke(c,[[35,22],[36,29]],"#8c7460",2);
  fold(c,[[26,22],[30,20],[34,26],[36,25],[37,28],[31,30]],iron);
  for(const [x,y] of [[13,22],[20,26],[25,15],[30,25]])stroke(c,[[x,y],[x+3,y-2]],"#b4a895",.8);
}
function inquisitor(c,husk=false) {
  const cloth=husk?["#483d41","#8c796d","#c3b49c"]:["#201c32","#413650","#776481"];
  // Split surcoat exposes both knees and carries the weight down past the belt.
  shell(c,"M15 28 Q20 24 27 28 L25 40 Q26 46 29 55 L26 53 L25 54 L21 50 L18 58 L16 50 L10 55 L12 51 L6 57 Q12 46 12 38Z",cloth,7,26,22,37);
  trace(c,"M16 39 Q17 46 12 54 M21 41 L19 57 M24 42 L25 51",cloth[2],.9);
  shell(c,"M13 27 Q19 23 29 27 L26 33 L24 41 L16 42 L14 35Z",cloth,13,26,16,16);
  for(let y=29;y<42;y+=3)trace(c,`M15 ${y} q5 3 11 -2`,husk?cloth[2]:"#646073",1);
  trace(c,"M15 40 L24 38","#bd986b",1.7);
  shell(c,husk?"M13 27 Q12 12 21 12 Q29 11 29 21 L27 27 L20 31Z":"M11 28 Q15 20 17 14 L24 1 Q26 11 28 18 L30 23 L27 29 L21 32Z",cloth,12,3,18,28);
  shell(c,"M16 21 Q21 23 28 19 L27 25 L22 29 L18 26Z",["#111222","#252339","#414055"],16,19,13,10,.8);
  trace(c,"M17 22 L21 24 M24 23 L28 21","#69dcf5",1.8);
  trace(c,"M18 22.3 L21 23.5 M25 22.5 L27 21.6","#daffff",.75);
  trace(c,"M16 24 L21 27 L27 24 M18 27 L22 29 L26 26",husk?"#a59781":"#514856",.85);
  trace(c,"M12 27 Q18 33 26 28 M13 29 Q20 35 27 29",cloth[2],1);
  if(!husk)trace(c,"M17 19 L23 5 L22 15",cloth[2],1);
}
export function sculptCast(add){
  const bake=(id,w,h,paint)=>add(id,w,h,(_,c)=>{
    paint(c);
    const frame=c.getImageData(0,0,w,h),pixels=frame.data;
    const solid=new Uint8Array(w*h);
    for(let i=0;i<solid.length;i++)solid[i]=pixels[i*4+3]>=128;
    for(let i=0;i<solid.length;i++){
      const offset=i*4;
      if(solid[i]) {
        for(let k=0;k<3;k++)pixels[offset+k]=Math.round(pixels[offset+k]/12)*12;
        pixels[offset+3]=255;
      }else if((i%w&&solid[i-1])||(i%w<w-1&&solid[i+1])||solid[i-w]||solid[i+w]){
        pixels.set([24,20,31,255],offset);
      }else pixels[offset+3]=0;
    }
    c.putImageData(frame,0,0);
  },{emissive:60});
  addRegalia(bake);
  for(let i=0;i<4;i++)bake(i?"vespera"+i:"vespera",60,64,c=>seraph(c,i),503);
  bake("cassian",48,49,smith,23);
  bake("maelis",39,53,confessor,58);
  bake("roland",43,55,paladin,76);
  for(const husk of [false,true])bake(husk?"linen-husk":"inquisitor",88,132,c=>{
    c.scale(2,2);inquisitor(c,husk);
  });
  bake("vessel-boot",22,52,c=>{
    shell(c,"M5 1Q10 4 15 1L17 10L13 18L12 25L11 38L14 43L21 46L20 49L6 49L3 46L5 37L4 23L1 13Z",["#302635","#514557","#807179"],2,2,18,47);
    shell(c,"M3 13L9 8L15 12L13 18L8 23L3 20Z",iron,3,10,12,12);
    trace(c,"M6 13L10 11L12 14 M7 24L9 27L7 37 M6 41L11 39 M9 43L13 42 M6 46L15 46","#baa68a",1.3);
  });
  bake("linen-leg",22,52,c=>{
    const flax=["#493d40","#8a7969","#c5b59b"];
    shell(c,"M3 1L15 2L14 12L12 26L10 40L15 45L20 47L19 50L5 50L3 45L5 36L2 18Z",flax,2,1,18,48);
    for(let y=4;y<43;y+=5)trace(c,`M4 ${y}l8 -3m-8 4 7 2`,flax[0],1.3);
    trace(c,"M5 47l6 -3 5 3",flax[2],1);
  });
  bake("vessel-arm",16,9,c=>{
    fold(c,[[1,3],[4,1],[8,4],[14,3],[15,6],[7,8],[1,6]],iron);
  });
  bake("weapon0",60,35,c=>{
    fold(c,[[14,17],[20,12],[47,7],[59,6],[51,11],[22,21],[15,22]],iron);
    shape(c,[[19,17],[53,8],[49,11],[21,20]],"#a29e99");
    stroke(c,[[20,16],[39,11],[51,9]],"#cdbea3",1);
    stroke(c,[[18,17],[27,14],[30,14]],"#655f6a",1);
    stroke(c,[[2,24],[14,19]],"#5b423d",3);
    for(let i=0;i<4;i++)stroke(c,[[4+i*2,22-i*.9],[5+i*2,24-i*.9]],"#ac906e");
    fold(c,[[10,12],[14,13],[16,17],[19,21],[19,25],[15,22],[12,18]],brass);
    fold(c,[[0,23],[4,22],[6,25],[3,27],[1,26]],brass);
  },56);
  bake("testimony",18,22,c=>{
    fold(c,[[3,2],[13,0],[16,4],[15,20],[1,22]],["#665744","#9e8e76","#c7b99e","#ded1b9"]);
    for(let i=0;i<4;i++)stroke(c,[[4,6+i*3],[12-i%2,5+i*3]],"#746658");
    shape(c,[[10,15],[15,14],[16,18],[13,20],[9,18]],"#883f44");
  },91);
  bake("mantle-fold",21,16,c=>{
    fold(c,[[1,0],[17,1],[20,7],[15,14],[12,11],[8,16],[5,12],[1,15]],ash);
    stroke(c,[[4,1],[5,6],[4,12]],"#77717a",1.4);
    stroke(c,[[12,2],[13,7],[11,12]],"#48414c",2);
  },77);
  bake("wings",62,32,c=>{quills(c,30,14,28,16,-1,0);quills(c,32,14,27,17,1,0);},85);
  bake("halo",58,16,c=>{
    for(const [rx,ry,color] of [[26,5,"#b89766"],[24,3.7,"#e1c795"]]){
      c.strokeStyle=color;c.lineWidth=.9;c.beginPath();c.ellipse(29,7,rx,ry,0,0,2*Math.PI);c.stroke();
    }
    for(let i=0;i<11;i++){const a=i*2*Math.PI/11,x=29+26*Math.cos(a),y=7+5*Math.sin(a);
      stroke(c,[[x,y],[x+Math.cos(a)*2,y+Math.sin(a)*2]],"#e9d2a0");}
  },10);
  bake("aegis",26,36,c=>{
    fold(c,[[1,5],[12,1],[25,5],[23,20],[17,29],[12,34],[5,26],[2,17]],brass);
    fold(c,[[4,7],[12,4],[22,7],[20,21],[12,30],[6,22]],iron);
    stroke(c,[[12,5],[13,16],[12,29]],"#ac936e");
    stroke(c,[[7,13],[12,10],[18,13]],"#bfac8c");stroke(c,[[9,16],[12,14],[16,16]],"#746958");
    for(const y of [8,14,21]){c.fillStyle="#c2b397";c.fillRect(5,y,1,1);c.fillRect(20,y-1,1,1);}
  },17);
  bake("cuirass",28,31,c=>{
    fold(c,[[1,6],[6,2],[13,6],[21,1],[27,5],[24,16],[21,24],[13,30],[6,24],[4,16]],iron);
    for(let i=0;i<3;i++)stroke(c,[[4+i,9+i*4],[13,14+i*4],[24-i,8+i*4]],i===0?"#d6c096":"#9d8c73",1.6);
    stroke(c,[[14,12],[13,26]],"#c9b186",1.4);
  },41);
  bake("veil",18,32,c=>{habit(c,9,2,16,28,["#39313e","#554351","#735d68","#a78e89"],1);},20);
  bake("crown",29,16,c=>{
    fold(c,[[1,4],[7,8],[10,2],[14,6],[19,0],[20,8],[27,3],[25,13],[12,15],[3,12]],brass);
    stroke(c,[[4,10],[13,12],[25,9]],"#ddc18a",1.4);c.fillStyle="#80545a";c.fillRect(13,8,3,3);
  },48);
  bake("chalice",20,25,c=>{
    fold(c,[[2,3],[17,2],[16,10],[12,14],[11,20],[17,22],[15,24],[4,23],[8,20],[8,14],[4,11]],brass);
    stroke(c,[[3,3],[9,5],[17,2]],"#d9bea0",2);stroke(c,[[6,4],[13,4]],"#884651",1.5);
  },96);
  bake("censer",19,28,c=>{
    stroke(c,[[2,0],[5,7],[10,16]],"#a18d72");stroke(c,[[2,0],[10,7],[14,16]],"#dbbf88");
    fold(c,[[7,18],[9,15],[14,14],[17,18],[16,23],[12,27],[8,23]],brass);
    stroke(c,[[7,19],[17,19]],"#e4c592");for(const x of [9,12,15]){c.fillStyle="#dd9160";c.fillRect(x,21,1,2);}
  },105);
  bake("lantern",14,23,c=>{
    stroke(c,[[4,7],[4,3],[7,1],[10,3],[10,7]],"#b49b71");
    fold(c,[[1,9],[7,5],[13,9],[12,18],[7,22],[2,18]],brass);
    shape(c,[[4,10],[10,10],[9,17],[5,17]],"#e8b16d");stroke(c,[[7,10],[7,18]],"#795640");
    c.fillStyle="#fff0b6";c.fillRect(5,12,1,4);
  },53);
}
