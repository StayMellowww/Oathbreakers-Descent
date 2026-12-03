import {RELICS} from "../armory.js";
import {WEAPONS,equipWeapon} from "../weapons.js";
import {LORE} from "../lore.js";
import {caps,owned} from "../../engine/storage.js";
import {KEEPERS,relicSlain} from "../hub.js";
import {Cloak,drawVessel} from "../../art/vessel.js";
import {node,button,abilities} from "./elements.js";
import {corners} from "./ornaments.js";

const tabs=["The Seven Relics","Armory","Confessions & Remembrances"];
const ARCHETYPES=["Oathblade","Chain-Whip","Dual Blades","Greatsword","Bell-Staff","Chakram","Twin-Spear","Scythe"];
function entries(s,tab){
  if(tab===0)return RELICS.map((r,i)=>{
    const gate=s.gates.indexOf(r.id);
    return {id:i,icon:r.id,title:r.name,archetype:"Sacred Relic",status:gate<0?"Active · Worn":(relicSlain(s,r.id)?"Slain · ":"Impaled · ")+KEEPERS[gate],
      lore:LORE.relics[i][2],effect:abilities[i],
      note:gate<0?"Offering advances Mask decay and costs 10 maximum Soul and 2 power.":"Impaled at "+KEEPERS[gate]+"'s altar."};
  });
  if(tab===1)return LORE.weapons.map(([title,effect,lore],id)=>({id,title,effect,lore,icon:"weapon"+id,
    archetype:ARCHETYPES[id],status:owned(s,id)?"Owned":"Unforged"}));
  return [...s.pages.map(id=>({id,icon:"testimony",title:LORE.pages[id][0],effect:LORE.pages[id][1],lore:LORE.pages[id][2],status:s.presented.includes(id)?"Presented":"Confession"})),
    ...s.kills.map(id=>({id,icon:"weapon"+(id+1),title:LORE.memories[id][0],effect:LORE.memories[id][1]+" Or consume for +2 permanent maximum Soul.",lore:LORE.memories[id][2],archetype:"Boss Remembrance",status:s.spent[id]==="weapon"?"Forged":s.spent[id]==="ember"?"Consumed":"Remembrance"}))];
}
export class Inventory {
  constructor(ui,atlas,texture,player,reduced){
    Object.assign(this,{ui,atlas,texture,player,reduced});
    this.tab=0;this.selection=[0,0,0];this.cloak=new Cloak();
    this.activeEquipSlot=player.active;
    this.ash=Array.from({length:36},(_,i)=>({x:(i*71.31)%1,y:(i*43.79)%1,s:.15+(i%7)*.035}));
  }
  get active(){return this.ui.dialog.open&&this.ui.dialog.dataset.mode==="inventory";}
  stamp(c,id,x,y,w,h){
    const r=this.atlas.regions[id];c.drawImage(this.texture,r.x,r.y,r.w,r.h,x,y,w,h);
  }
  icon(id,size){
    const canvas=node("canvas");canvas.width=canvas.height=size*2;canvas.setAttribute("aria-hidden","true");
    const c=canvas.getContext("2d");c.scale(2,2);c.imageSmoothingEnabled=false;
    const r=this.atlas.regions[id],k=(size-4)/Math.max(r.w,r.h);
    this.stamp(c,id,(size-r.w*k)/2,(size-r.h*k)/2,r.w*k,r.h*k);return canvas;
  }
  open(tab=this.tab){
    this.tab=tab;const p=this.player,s=p.state,body=this.ui.show("The Mortal Vessel","inventory");
    this.ui.decorate(corners);
    const nav=node("nav",undefined,"tabs");nav.setAttribute("role","tablist");nav.setAttribute("aria-label","Inventory sections");
    tabs.forEach((label,i)=>{
      const b=button(nav,label,()=>this.open(i));b.id="tab-"+i;b.setAttribute("role","tab");
      b.setAttribute("aria-selected",String(tab===i));b.setAttribute("aria-controls","inventory-panel");b.tabIndex=tab===i?0:-1;
    });
    const grid=node("div",undefined,"inventory-grid");grid.id="inventory-panel";grid.setAttribute("role","tabpanel");grid.setAttribute("aria-labelledby","tab-"+tab);
    this.list=node("div",undefined,"items");this.detail=node("article",undefined,"details");
    const figure=node("figure",undefined,"effigy"),stats=node("figcaption");
    this.canvas=node("canvas");this.canvas.width=640;this.canvas.height=640;this.canvas.setAttribute("role","img");
    this.canvas.setAttribute("aria-label","The Vessel with "+p.wornCount+" worn Relics, standing within seven Reliquary sockets.");
    const c=caps(s);
    for(const [label,value] of [["Masks",p.hp+" / "+c.hp],["Soul",p.soul+" / "+c.soul],["Power",c.power]]){
      const group=node("span");group.append(node("small",label),node("b",value));stats.append(group);
    }
    figure.append(this.canvas,stats);grid.append(this.list,figure,this.detail);
    body.append(nav,grid,node("p","[Q / E] Switch Crest · [W / A / S / D or Arrows] Inspect · [Enter / Space] Equip Slot · [I / Esc] Return","key-guide"));
    this.records=entries(s,tab);
    for(const [i,e] of this.records.entries()){
      const b=button(this.list,"",()=>this.select(i));b.append(this.icon(e.icon,28),node("span",e.title));
      if(tab===1){
        const badges=node("span",undefined,"slot-badges");
        p.state.slots.forEach((slot,slotIndex)=>{
          if(slot===e.id)badges.append(node("small","[SLOT "+(slotIndex?"II":"I")+"]","slot-badge"));
        });
        if(badges.childElementCount)b.append(badges);
      }
    }
    if(this.records.length)this.select(Math.min(this.selection[tab],this.records.length-1));
    else this.detail.append(node("p","Recovered Confessions and keepers’ Remembrances appear here."));
    this.draw(0);
  }
  select(index){
    this.selection[this.tab]=index;
    Array.from(this.list.children).forEach((b,i)=>{b.setAttribute("aria-pressed",String(i===index));});
    this.list.children[index]?.scrollIntoView({block:"nearest"});
    const e=this.records[index],p=this.player;
    this.detail.replaceChildren(
      this.icon(e.icon,48),
      node("small",e.archetype??e.status,"item-archetype"),
      node("small",e.status,"item-status"),
      node("h3",e.title,"item-title"),
      node("p",e.effect,"mechanical-effect"),
      node("blockquote",e.lore,"lore-excerpt")
    );
    if(e.note)this.detail.append(node("p",e.note,"item-note"));
    if(this.tab!==1)return;
    this.detail.append(this.comparison(e.id));
    for(const [i,slot] of p.state.slots.entries()){
      const label=i?"II":"I";
      const b=button(this.detail,"[SLOT "+label+"]  "+(WEAPONS[slot]?.name??"Empty"),()=>{
        this.ui.save(s=>equipWeapon(s,i,e.id,owned),()=>this.open(1));
      },!owned(p.state,e.id)||slot===e.id);
      b.title="Equip "+e.title+" in slot "+label;b.classList.add("equip");
      b.setAttribute("aria-pressed",String(this.activeEquipSlot===i));
    }
  }
  comparison(id){
    const weapon=WEAPONS[id],speed=60/(weapon.frames[0]+weapon.frames[1]+weapon.frames[2]);
    const measures=[
      ["Reach",weapon.range,Math.max(...WEAPONS.map(w=>w.range)),weapon.range+" px"],
      ["Speed",speed,Math.max(...WEAPONS.map(w=>60/(w.frames[0]+w.frames[1]+w.frames[2]))),speed.toFixed(1)+" strikes/s"],
      ["Pogo Lift",44*weapon.pogo,Math.max(...WEAPONS.map(w=>44*w.pogo)),(44*weapon.pogo).toFixed(1)+" px"],
      ["Soul Gain",weapon.soul,Math.max(...WEAPONS.map(w=>w.soul)),weapon.soul+" Soul"]
    ];
    const section=node("section",undefined,"weapon-comparison");
    section.append(node("h4","Weapon Comparison"));
    for(const [label,value,max,display] of measures){
      const row=node("div",undefined,"comparison-row");
      row.append(node("span",label),node("span",display));
      const track=node("span",undefined,"comparison-track"),fill=node("i");
      fill.style.width=(value/max*100)+"%";track.append(fill);row.append(track);section.append(row);
    }
    return section;
  }
  key(e){
    if(!this.active)return false;
    if(e.repeat&&["Enter","Space"].includes(e.code))return true;
    const left=e.code==="KeyQ",right=e.code==="KeyE";
    if(left||right){this.open((this.tab+(left?2:1))%3);return true;}
    if(["ArrowUp","ArrowDown","KeyW","KeyS"].includes(e.code)){
      if(this.records.length)this.select((this.selection[this.tab]+(["ArrowUp","KeyW"].includes(e.code)?-1:1)+this.records.length)%this.records.length);
      return true;
    }
    if(this.tab===1&&["ArrowLeft","KeyA","ArrowRight","KeyD"].includes(e.code)){
      this.activeEquipSlot=["ArrowLeft","KeyA"].includes(e.code)?0:1;
      this.select(this.selection[this.tab]);
      return true;
    }
    if(this.tab!==1&&["KeyA","KeyD"].includes(e.code)){
      if(this.records.length)this.select((this.selection[this.tab]+(e.code==="KeyA"?-1:1)+this.records.length)%this.records.length);
      return true;
    }
    if(this.tab===1&&["Enter","Space"].includes(e.code)){
      const item=this.records[this.selection[this.tab]];
      if(item&&owned(this.player.state,item.id)&&this.player.state.slots[this.activeEquipSlot]!==item.id){
        this.ui.save(s=>equipWeapon(s,this.activeEquipSlot,item.id,owned),()=>this.open(1));
      }
      return true;
    }
    return false;
  }
  draw(time){
    if(!this.active)return;
    const p=this.player,c=this.canvas.getContext("2d"),t=this.reduced.matches?0:time/40;
    const side=this.canvas.width,u=side/260;
    c.clearRect(0,0,side,side);c.save();c.scale(u,u);c.imageSmoothingEnabled=false;
    const glow=c.createRadialGradient(130,122,4,130,122,118);
    glow.addColorStop(0,"rgba(156,136,105,.17)");glow.addColorStop(.68,"rgba(98,91,96,.08)");glow.addColorStop(1,"transparent");
    c.fillStyle=glow;c.fillRect(0,0,260,260);
    for(const dust of this.ash){const x=dust.x*260,y=dust.y*260;c.fillStyle="rgba(226,205,168,"+dust.s+")";c.fillRect(Math.round(x+Math.sin(t/110+y)*3),Math.floor(((y-t*dust.s)%260+260)%260),1,1);}
    const cx=130,cy=104,radius=84,selected=this.tab===0?this.selection[0]:-1;
    for(const [r,color] of [[radius-5,"#524a44"],[radius,"#8e7959"],[radius+5,"#4b4443"]]){
      c.beginPath();c.arc(cx,cy,r,0,2*Math.PI);c.strokeStyle=color;c.lineWidth=.6;c.stroke();
    }
    for(let i=0;i<84;i++){
      const a=i*Math.PI/42,r=radius+(i%3?1:4);
      c.strokeStyle=i%3?"#695b4a":"#a78c64";c.beginPath();
      c.moveTo(cx+Math.cos(a)*radius,cy+Math.sin(a)*radius);c.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);c.stroke();
    }
    this.stamp(c,"plinth",52,191,156,55);
    RELICS.forEach((relic,i)=>{
      const a=-Math.PI/2+i*Math.PI*2/7,x=cx+radius*Math.cos(a),y=cy+radius*Math.sin(a);
      const gate=p.state.gates.indexOf(relic.id),worn=gate<0,isSelected=i===selected,rr=isSelected?13:11;
      c.save();c.translate(Math.round(x),Math.round(y));
      if(isSelected){c.beginPath();c.arc(0,0,rr+4,0,Math.PI*2);c.fillStyle="rgba(236,190,103,.16)";c.fill();}
      c.beginPath();c.arc(0,0,rr,0,Math.PI*2);
      c.fillStyle=worn?"#342e2a":"#17171c";c.fill();
      c.strokeStyle=isSelected?"#f0cb78":worn?"#d3ad69":"#746970";c.lineWidth=isSelected?1.8:1;c.stroke();
      if(worn)this.stamp(c,relic.id,-7,-7,14,14);
      else {
        c.strokeStyle="#938177";c.lineWidth=1;c.beginPath();c.moveTo(-4,5);c.lineTo(-1,1);c.lineTo(1,2);c.lineTo(4,-5);c.stroke();
        c.beginPath();c.moveTo(0,-1);c.lineTo(-3,-5);c.stroke();
        if(relicSlain(p.state,relic.id))this.stamp(c,"slain-seal",-11,-5,22,10);
        c.font="5px system-ui";c.textAlign="center";c.fillStyle="#c1a982";c.fillText(KEEPERS[gate].toUpperCase(),0,rr+7,38);
      }
      c.restore();
    });

    const feet=202,k=4.1,actor={b:{grounded:true,facing:1},x:0,feet:0,weapon:p.weapon,wornCount:p.wornCount,has:id=>p.has(id)};
    this.cloak.step(-2,-12,1,t,p.wornCount);
    c.save();c.translate(cx,feet);c.scale(k,k);
    drawVessel((id,x,y,o)=>{
      c.save();c.translate(x+o.w/2,y+o.h/2);c.rotate(o.angle??0);if(o.flip)c.scale(-1,1);
      this.stamp(c,id,-o.w/2,-o.h/2,o.w,o.h);c.restore();
    },actor,this.cloak,0,t);
    c.restore();c.restore();
  }
}
