export const CLAIM_DURATION=2500;

// The save commits the hub destination before the first visible frame of the rite.
export class RemembranceClaim {
  constructor(banner){this.banner=banner;this.active=false;this.elapsed=0;this.previous=null;}
  begin(name,time=performance.now()){
    this.elapsed=0;this.previous=time;this.active=true;
    this.banner.querySelector("p").textContent=name;
    this.banner.hidden=false;
  }
  pause(){this.previous=null;}
  advance(time){
    if(!this.active)return false;
    if(this.previous!==null)this.elapsed+=Math.max(0,time-this.previous);
    this.previous=Math.max(time,this.previous??time);
    if(this.elapsed<CLAIM_DURATION)return false;
    this.active=false;this.banner.hidden=true;return true;
  }
  get progress(){return Math.min(1,this.elapsed/CLAIM_DURATION);}
}
