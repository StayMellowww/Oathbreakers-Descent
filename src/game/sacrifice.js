import { RELICS } from "./armory.js";
import { available } from "./hub.js";
export function impale(state,wing,id) {
  if(!available(wing)||state.gates[wing]||state.gates.includes(id)||!RELICS.some(r=>r.id===id))
    throw new Error("This offering is unavailable.");
  state.gates[wing]=id;
  state.offeringOrder.push(id);
}
export class Penance {
  constructor(){this.age=100;}
  begin(x,cue){this.age=0;this.x=x;cue("altar");}
  get active(){return this.age<72;}
  step(){if(this.active)this.age++;}
  get flash(){return this.active?Math.max(0,1-this.age/26):0;}
  draw(draw,camera,reduced) {
    if(!this.active)return;
    const t=this.age, x=this.x-camera;
    draw("grain",x-4,0,{w:8,h:216,tint:[1,.7,.32,this.flash*(reduced ? .10 : .45)]});
    for(let i=0;i<(reduced?8:64);i++){
      const age=(t+i%13)/60;
      draw("grain",x+Math.sin(i*31)*age*(15+i%33),206-age*(26+(i*17)%92),
        {w:1,h:1+i%2,tint:[1,.80,.57,Math.max(0,1-age)]});
    }
  }
}
