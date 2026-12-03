import {shell,trace,jewel,feather} from "./metalwork.js";

const brass=["#49323a","#a1774b","#e2bd75"],iron=["#282632","#615866","#aaa0a1"];
const ivory=["#6b6365","#beafa1","#f2dfba"],wine=["#372437","#8f4952","#d77d68"];
export function addRegalia(bake){
  bake("worn-mantle",52,34,c=>{
    for(let i=0;i<8;i++)feather(c,8+i*4,3+i%3,.34-i*.105,25-i%3*3,8,ivory);
    for(let i=0;i<6;i++)feather(c,8+i*6,2,.45-i*.15,17,9,i%2?ivory:brass);
    trace(c,"M4 8 Q18 -1 30 5 T49 12",brass[2],2);
  });
  bake("worn-pinions",88,42,c=>{
    for(const dir of [-1,1]){
      c.save();c.translate(44,17);c.scale(dir,1);
      for(let i=0;i<7;i++)feather(c,i*3-1,2-i*.8,-1.5+i*.15,27-i*.7,7,ivory);
      for(let i=0;i<5;i++)feather(c,i*3,0,-1.98+i*.19,16,7,i%2?brass:ivory);
      trace(c,"M0 5 Q9 -5 27 -10",brass[2],2);c.restore();
    }
  });
  bake("worn-shroud",25,46,c=>{
    const r=["#211d35","#42384f","#746981"];
    shell(c,"M8 2 Q17 -1 22 5 C15 17 25 26 19 36 L16 30 L14 44 L10 37 L4 45 L5 34 L1 39 Q8 20 8 2Z",r,1,0,21,43);
    trace(c,"M12 5 C14 19 8 28 8 37 M17 8 Q13 21 17 29",r[2],1);
  });
  bake("worn-heart",22,26,c=>{
    shell(c,"M2 6 Q6 0 11 4 Q15 0 20 6 L18 15 L11 24 L4 16Z",brass,1,2,19,21);
    jewel(c,11,11,6,8,"#ffb44d","#853e3b");
    trace(c,"M3 7 Q11 3 19 7 M5 15 L11 21 L17 14 M11 4 L11 20",brass[1],1.5);
  });
  bake("worn-thurible",33,34,c=>{
    trace(c,"M29 1 L7 19 M32 2 L10 20","#322a32",3);trace(c,"M29 1 L7 19","#ae9272",1.4);
    shell(c,"M5 20 L8 16 L13 17 L16 22 Q16 30 10 32 Q3 29 2 24Z",iron,2,16,14,14);
    trace(c,"M3 22 Q8 25 15 22",brass[2],1.4);
    for(const x of [6,9,12])jewel(c,x,26,1,1.7,"#ef994a","#a85842");
  });
  bake("worn-flask",16,24,c=>{
    shell(c,"M6 2 H11 V7 Q16 10 15 17 Q13 23 8 23 Q2 22 2 17 Q0 11 6 8Z",brass,1,1,14,22);
    jewel(c,8,15,4.5,6,wine[2],wine[0]);trace(c,"M3 16 Q9 19 14 14 M6 6 H12",brass[2],1.8);
  });
}
