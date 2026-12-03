// Original low-resolution matte paintings. Each depth plane is baked once per atlas.
export function random(seed) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296);
}
export function shape(c,points,color) {
  c.fillStyle=color;
  c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.closePath(); c.fill();
}
export function stroke(c,points,color,width=1) {
  c.strokeStyle=color; c.lineWidth=width; c.beginPath();
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.stroke();
}
export function gradient(c,h,stops) {
  const g=c.createLinearGradient(0,0,0,h);
  stops.forEach(([pos,color])=>g.addColorStop(pos,color));
  return g;
}
function lance(c,x,y,w,h,color,width) {
  c.beginPath(); c.moveTo(x-w,y+h);c.lineTo(x-w,y+h*.40);
  c.quadraticCurveTo(x-w,y+h*.19,x,y);
  c.quadraticCurveTo(x+w,y+h*.19,x+w,y+h*.40);
  c.lineTo(x+w,y+h);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function rose(c,x,y,r) {
  c.save(); c.translate(x,y);
  const glass=["#ac8668","#cead7f","#78847f","#9f7979","#8c8583","#bcb191"];
  for(let ring=0;ring<3;ring++) {
    const count=ring===0?8:16, outer=r*(ring+1)/3;
    for(let i=0;i<count;i++) {
      if(ring===2 && [1,2,6,7].includes(i))continue;
      c.save();c.rotate(i*2*Math.PI/count+ring*.13);
      c.beginPath();c.moveTo(0,-outer+r*.30);
      c.bezierCurveTo(-outer*.23,-outer*.83,-outer*.12,-outer*.91,0,-outer);
      c.bezierCurveTo(outer*.19,-outer*.88,outer*.19,-outer*.83,0,-outer+r*.30);
      c.fillStyle=glass[(i*7+ring)%glass.length];c.fill();
      c.strokeStyle="#484851";c.lineWidth=1.25;c.stroke();c.restore();
    }
  }
  for(let i=0;i<24;i++){
    c.save();c.rotate(Math.PI*i/12);
    stroke(c,[[0,-r-6],[0,-r-10],[1,-r-13]],"#575461",1);
    if(i%3!==1){stroke(c,[[0,-r+2],[-2,-r+6],[-1,-r+9]],"#f1d1a0",1);}
    c.restore();
  }
  for(const [radius,width,color] of [[r+1,3,"#43424b"],[r+4,1,"#a09b8d"],[r+7,4,"#56505a"]]) {
    c.beginPath();c.arc(0,0,radius,0,2*Math.PI);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  c.restore();
}
function skyline(c,rng) {
  c.fillStyle=gradient(c,270,[[0,"#a99a84"],[.31,"#8a8c91"],[.61,"#586176"],[.85,"#333d55"],[1,"#171e35"]]);
  c.fillRect(0,0,480,270);
  for(let layer=0;layer<3;layer++) {
    const baseline=150+layer*28,col=["#87868a","#717484","#5c6175"][layer];
    let x=-12;
    while(x<485){
      const w=8+rng()*23,h=12+rng()*62;
      shape(c,[[x,baseline],[x,baseline-h],[x+w*.34,baseline-h-4],[x+w*.51,baseline-h-12-rng()*29],[x+w*.66,baseline-h-4],[x+w,baseline-h],[x+w,baseline]],col);
      x+=w+2;
    }
  }
  // Mist rolls across the skyline in irregular, overlapping bands of scattered light.
  for(let i=0;i<80;i++){
    const x=rng()*520-20,y=36+rng()*176,r=12+rng()*40;
    c.save();c.translate(x,y);c.scale(1,.19+rng()*.22);
    const fog=c.createRadialGradient(0,0,0,0,0,r);
    fog.addColorStop(0,y<108?"rgba(255,220,164,.09)":"rgba(165,181,202,.10)");
    fog.addColorStop(1,"rgba(170,175,185,0)");
    c.fillStyle=fog;c.fillRect(-r,-r,2*r,2*r);c.restore();
  }
  for(let i=0;i<6800;i++){
    const v=rng();c.fillStyle=v>.52?"rgba(231,214,185,.040)":"rgba(32,34,59,.045)";
    c.fillRect(rng()*480,rng()*270,1+rng()*4,1);
  }
}
function vaults(c) {
  for(const x of [-132,28,188,348,508]){
    lance(c,x,-61,78,277,"#525568",8);
    lance(c,x,-56,74,269,"#bbb3a4",1.5);
    for(let i=-1;i<=1;i++)lance(c,x+i*41,21+Math.abs(i)*15,19,174,"#676b79",3);
    for(let j=0;j<3;j++)lance(c,x,-160-j*8,105+j*11,374,"#70717c",2);
  }
}
function abbey(c,rng) {
  for (const center of [114,375]) {
    lance(c,center,-44,114,276,"#404352",12);
    lance(c,center,-40,108,271,"#8d8790",2);
    lance(c,center,-32,100,263,"#535664",4);
    for(let i=-2;i<=2;i++)lance(c,center+i*18,102+Math.abs(i)*5,8,112,"#656773",3);
    rose(c,center,55,39);
    for(const side of [-1,1]){
      const x=center+side*114;
      shape(c,[[x-11,224],[x-5,82],[x-9,19],[x-6,-6],[x+7,-6],[x+6,82],[x+13,224]],"#454754");
      for(let j=0;j<4;j++)stroke(c,[[x-6+j*3,0],[x-5+j*3,99],[x-9+j*4,222]],j%2?"#676777":"#555663",1.5);
      for(let j=0;j<9;j++)stroke(c,[[x-8,24+j*24],[x+8,23+j*24]],"#73707a",1);
    }
  }
  for(let i=0;i<19;i++){
    const x=rng()*480,y=135+rng()*68;
    stroke(c,[[x,y],[x-3,y+5],[x-1,y+9],[x-5,y+16]],"#626474",.7);
  }
}
// A faceted mourning saint. Stone folds and a hollow face carry the silhouette.
function saint(c) {
  const sculpture=gradient(c,132,[[0,"#85818a"],[.32,"#676a78"],[.75,"#414656"],[1,"#2e3344"]]);
  for(const side of [-1,1]){
    c.save(); c.translate(42,0);c.scale(side,1);
    shape(c,[[9,49],[23,36],[38,10],[35,43],[27,69],[19,79],[12,68]],"#414655");
    for(let i=0;i<7;i++)shape(c,[[11+i*3,50-i*4],[35+i%2,20+i*4],[24-i,62+i*3],[13-i,77+i]],i%2?"#5f6371":"#515664");
    c.restore();
  }
  shape(c,[[38,29],[45,23],[49,32],[51,47],[61,56],[57,81],[64,120],[73,130],[14,130],[24,115],[29,77],[24,58],[33,46]],sculpture);
  shape(c,[[39,33],[46,29],[49,43],[44,49],[38,43]],"#353a48");
  stroke(c,[[35,46],[37,32],[44,25],[49,34]],"#92909a",2);
  for(let i=0;i<9;i++)stroke(c,[[32+i*2,56],[35+i*2,70],[27+i*3,107],[18+i*6,126]],i%2?"#505564":"#717481",1+i%3);
  shape(c,[[28,53],[39,65],[47,58],[50,60],[41,74],[29,67]],"#83828a");
  c.fillStyle="#515463";c.fillRect(13,128,60,4);c.fillStyle="#383d4c";c.fillRect(8,132,70,12);
}
function ledge(c,rng) {
  shape(c,[[0,2],[96,2],[96,21],[90,27],[86,25],[78,37],[73,31],[66,28],[58,33],[51,29],[43,45],[37,34],[31,34],[23,27],[14,30],[6,24],[0,26]],"#292936");
  for(let row=0;row<3;row++){
    let x=-row*9;
    while(x<96){
      const w=12+Math.floor(rng()*19),y=3+row*6;
      shape(c,[[x+1,y+1],[x+w-3,y],[x+w,y+2],[x+w-2,y+6],[x+2,y+6]],["#64606a","#56515c","#484653","#767079"][Math.floor(rng()*4)]);
      stroke(c,[[x+2,y+1],[x+w-4,y]],row?"#716b72":"#a79e93",1);
      x+=w;
    }
  }
  for(let i=0;i<72;i++){c.fillStyle=i%2?"#827c80":"#3b3947";c.fillRect(rng()*96,3+rng()*17,1+rng()*3,1);}
  for(let x=0;x<96;){let w=4+rng()*18;c.fillStyle=rng()>.32?"#c0b5a3":"#908b90";c.fillRect(x,1,w,1);x+=w+1;}
  for(const x of [16,63])shape(c,[[x,19],[x+9,18],[x-6,43],[x-10,45]],"#353542");
}
function banner(c) {
  shape(c,[[3,0],[23,0],[22,47],[19,41],[16,70],[13,54],[9,61],[7,44],[3,50]],"#613b49");
  for(let i=0;i<5;i++)stroke(c,[[4+i*4,1],[5+i*4,19],[4+i*4,43]],i%2?"#78515a":"#422f40",2);
  stroke(c,[[12,11],[17,20],[12,30],[7,20],[12,11]],"#ac8c72");
  stroke(c,[[12,4],[12,38]],"#a2866c");
}
function shrine(c) {
  const cx=55, cy=41;
  for(const [radius,width,color] of [[33,9,"#383640"],[37,2,"#74707a"],[34,1,"#a79987"],[29,2,"#71616a"]]){
    c.beginPath();c.arc(cx,cy,radius,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  for(let i=0;i<36;i++){
    c.save();c.translate(cx,cy);c.rotate(i*Math.PI/18);
    stroke(c,[[0,-37],[1,-34],[-1,-30]],i%3?"#514953":"#ad9880",1);
    if(i%3===0)shape(c,[[-2,-39],[0,-43],[2,-39],[0,-37]],"#aa987f");
    c.restore();
  }
  for(const x of [26,75]){
    shape(c,[[x,56],[x+5,57],[x+9,79],[x-6,79]],"#595461");
    stroke(c,[[x+2,57],[x+1,77]],"#978b84");
  }
  for(let i=0;i<3;i++){c.fillStyle=["#76717a","#585460","#43404d"][i];c.fillRect(15-i*5,77+i*2,80+i*10,3);}
}
function sprig(c,rng) {
  for(let i=0;i<6;i++){
    const x=1+i*2,top=3+rng()*6;
    stroke(c,[[7,13],[x+1,top+2],[x,top]],"#59645d",1);
    shape(c,[[x,top-2],[x+2,top-1],[x+1,top+2],[x-1,top+1]],i%2?"#a8bc9b":"#d5c195");
    c.fillStyle="#ead5ad";c.fillRect(x,top-2,1,1);
  }
}
function frame(c) {
  shape(c,[[0,0],[84,0],[43,10],[21,27],[12,52],[6,93],[0,105]],"#181c2a");
  shape(c,[[0,0],[58,0],[22,10],[10,27],[3,46],[0,49]],"#262838");
  shape(c,[[0,270],[0,202],[13,197],[14,182],[24,189],[29,196],[42,197],[34,202],[21,204],[28,214],[20,221],[26,254],[47,270]],"#181a27");
  for(let i=0;i<18;i++){c.strokeStyle="#232330";c.strokeRect(22+(i%2),i*4,2+(i%2),4);}
  shape(c,[[19,75],[25,72],[27,83],[23,92],[20,86]],"#242432");
}
export function addAbbeyArt(add) {
  const paint=(name,w,h,fn,seed,emissive=110)=>add(name,w,h,(_,ctx)=>fn(ctx,random(seed)),{flat:true,emissive});
  paint("haze",480,270,skyline,43,180);
  paint("vaults",480,225,vaults,61);
  paint("clerestory",480,224,abbey,51);
  paint("saint",86,145,saint,2);
  for(let i=0;i<4;i++)paint("ledge"+i,96,48,ledge,530+i,90);
  paint("hanging",26,72,banner,7);
  paint("frame",85,270,frame,52,20);
  paint("reliquary",112,84,shrine,7,92);
  paint("sprig",16,14,sprig,37,145);
  add("crest",32,32,p=>{
    p.poly([[3,7],[9,8],[16,2],[23,8],[29,7],[26,19],[16,30],[6,20]],"bronze");
    p.poly([[5,9],[10,10],[16,4],[22,10],[27,9],[24,18],[16,27],[8,18]],"stone");
    p.poly([[11,14],[17,6],[20,14],[18,20],[14,20]],"linen");
    p.poly([[13,15],[19,13],[18,18],[14,19]],"void");p.box(15,15,3,1,"gold");
    p.line(8,11,11,21,"gold");p.line(24,11,21,21,"gold");p.box(15,22,2,3,"gold");
  });
  add("mitre",16,24,p=>{
    p.poly([[3,10],[10,0],[13,9],[12,14],[15,21],[11,20],[9,23],[7,19],[2,22],[4,14]],"soot");
    p.line(4,10,10,1,"steel");p.line(8,11,10,10,"ivory");p.box(12,10,1,1,"gold");
    p.line(5,15,3,20,"fog");p.box(5,21,2,3,"linen");p.box(11,20,2,3,"linen");
  },{emissive:105});
  add("cloth",8,7,p=>{p.poly([[1,0],[7,0],[6,5],[3,7],[0,5]],"stone");p.line(2,0,1,4,"slate");});
  add("anvil",34,19,p=>{
    p.poly([[0,1],[31,1],[33,4],[23,7],[19,11],[25,15],[28,18],[6,18],[12,13],[14,8],[5,7]],"slate");
    p.line(1,1,30,1,"gold");p.line(7,6,22,6,"bronze");p.box(13,13,7,2,"rust");
  },{emissive:95});
}
