import {LORE} from "../lore.js";
import {WEAPONS} from "../weapons.js";
import {node,button} from "./elements.js";
import {corners} from "./ornaments.js";

const ARCHETYPES=["Chain-Whip","Dual Blades","Greatsword","Bell-Staff","Chakram","Twin-Spear","Scythe"];
const STATUS={
  ready:"Ready to Forge",
  forged:"Forged",
  waiting:"Awaiting Boss Soul",
  ember:"Consumed for Stat Ember"
};

export class Forge {
  constructor(ui,atlas,texture,save){
    Object.assign(this,{ui,atlas,texture,save});
    this.selected=0;
  }
  get active(){return this.ui.dialog.open&&this.ui.dialog.dataset.mode==="forge";}
  icon(id,size){
    const canvas=node("canvas",undefined,"forge-icon");
    canvas.width=canvas.height=size*2;
    const context=canvas.getContext("2d"),region=this.atlas.regions[id];
    context.scale(2,2);context.imageSmoothingEnabled=false;
    const scale=(size-8)/Math.max(region.w,region.h);
    context.drawImage(this.texture,region.x,region.y,region.w,region.h,
      (size-region.w*scale)/2,(size-region.h*scale)/2,region.w*scale,region.h*scale);
    return canvas;
  }
  stateOf(state,index){
    if(state.spent[index]==="weapon")return STATUS.forged;
    if(state.spent[index]==="ember")return STATUS.ember;
    return state.kills.includes(index)?STATUS.ready:STATUS.waiting;
  }
  open(state){
    this.state=state;
    const content=this.ui.show("Brother Cassian’s Forge","forge");
    this.ui.decorate(corners);
    content.append(node("p","Seven keeper memories, seven possible forms. A Remembrance is spent only after a second confirmation.","forge-intro"));
    const layout=node("div",undefined,"forge-layout");
    this.grid=node("nav",undefined,"remembrance-grid");
    this.grid.setAttribute("aria-label","Weapon Remembrances");
    this.detail=node("article",undefined,"forge-detail");
    layout.append(this.grid,this.detail);
    for(let i=0;i<7;i++){
      const card=button(this.grid,"",()=>this.select(i));
      card.className="remembrance-card";
      card.setAttribute("aria-pressed",String(i===this.selected));
      card.append(this.icon("weapon"+(i+1),52),node("span",ARCHETYPES[i],"archetype-tag"),
        node("strong",WEAPONS[i+1].name),node("small",LORE.memories[i][0]),
        node("span",this.stateOf(state,i),"remembrance-status"));
    }
    content.append(layout,node("p","[W / A / S / D, Arrows or Q / E] Select a Remembrance · [Enter / Space] Choose an action · [Esc] Return","forge-guide"));
    this.select(Math.min(this.selected,6),false);
  }
  select(index,scroll=true){
    this.selected=(index+7)%7;
    Array.from(this.grid.children).forEach((card,i)=>card.setAttribute("aria-pressed",String(i===this.selected)));
    if(scroll)this.grid.children[this.selected]?.scrollIntoView({block:"nearest",inline:"nearest"});
    this.renderDetail(this.selected);
  }
  renderDetail(index){
    const state=this.state,status=this.stateOf(state,index),weapon=WEAPONS[index+1];
    this.detail.replaceChildren(
      node("small","REMEMBRANCE "+String(index+1).padStart(2,"0"),"forge-overline"),
      node("h3",weapon.name),
      node("span",ARCHETYPES[index],"archetype-tag"),
      node("p",status,"remembrance-status"),
      node("h4","Mechanical Effect"),
      node("p",LORE.weapons[index+1][1],"mechanical-effect"),
      node("blockquote",LORE.memories[index][2],"lore-excerpt")
    );
    if(status===STATUS.ready){
      this.detail.append(node("p","Choose one lasting use. Neither option happens until you confirm it.","forge-warning"));
      const actions=node("div",undefined,"forge-actions");
      button(actions,"Forge Weapon",()=>this.confirm(index,"weapon"),false).classList.add("forge-choice");
      button(actions,"Consume Remembrance for Stat Ember (+2 max Soul)",()=>this.confirm(index,"ember"),false).classList.add("forge-choice");
      this.detail.append(actions);
    }else if(status===STATUS.waiting){
      this.detail.append(node("p","Defeat this keeper to recover the matching Boss Remembrance.","forge-waiting"));
    }else if(status===STATUS.ember){
      this.detail.append(node("p","This memory became a permanent +2 maximum Soul Stat Ember.","forge-spent"));
    }else{
      this.detail.append(node("p","This weapon is forged and remains yours. The Remembrance cannot be spent again.","forge-spent"));
    }
  }
  confirm(index,choice){
    const weapon=WEAPONS[index+1],memory=LORE.memories[index][0];
    const label=choice==="weapon"?"Forge "+weapon.name:"Consume "+memory+" for a Stat Ember";
    const content=this.ui.show("Confirm the Remembrance","forge-confirm");
    content.append(node("p",label+"? This choice permanently spends the Boss Remembrance.","forge-warning"));
    if(choice==="ember")content.append(node("p","The Stat Ember permanently adds +2 maximum Soul. No weapon will be forged from this memory."));
    else content.append(node("p","The weapon becomes permanently owned and may be equipped from the Armory."));
    const cancel=button(content,"Keep the Remembrance · Cancel",()=>this.open(this.state));
    cancel.focus({preventScroll:true});
    button(content,"Confirm: "+(choice==="weapon"?"Forge Weapon":"Consume for Stat Ember"),()=>this.save(state=>{
      if(!state.kills.includes(index)||state.spent[index])throw new Error("This Remembrance has already been spent.");
      state.spent[index]=choice;
    },()=>this.open(this.state)));
  }
  key(e){
    if(!this.active)return false;
    if(e.repeat&&["Enter","Space"].includes(e.code))return true;
    const focusedChoice=e.target instanceof HTMLButtonElement&&e.target.classList.contains("forge-choice");
    if(focusedChoice&&["Enter","Space"].includes(e.code))return false;
    const index=this.selected,col=index%3;
    if(["ArrowUp","KeyW"].includes(e.code)){this.select(Math.max(0,index-3));return true;}
    if(["ArrowDown","KeyS"].includes(e.code)){if(index+3<7)this.select(index+3);return true;}
    if(["ArrowLeft","KeyA"].includes(e.code)){if(col>0)this.select(index-1);return true;}
    if(["ArrowRight","KeyD"].includes(e.code)){if(col<2&&index+1<7)this.select(index+1);return true;}
    if(e.code==="KeyQ"){this.select(index-1);return true;}
    if(e.code==="KeyE"){this.select(index+1);return true;}
    if(["Enter","Space"].includes(e.code)){
      const first=this.detail.querySelector(".forge-choice:not(:disabled)");
      if(first){first.focus({preventScroll:true});return true;}
    }
    return false;
  }
}
