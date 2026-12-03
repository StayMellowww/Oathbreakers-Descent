export class Overlay {
  constructor(dialog,save,onClose) {
    this.generation=0;this.dialog=dialog;this.save=save;
    this.content=dialog.querySelector(".content");this.leave=dialog.querySelector(".leave");
    this.leave.onclick=()=>this.close();
    this.observer=new ResizeObserver(()=>this.redraw?.());
    this.observer.observe(dialog);
    dialog.addEventListener("close",()=>{this.redraw=null;onClose();});
  }
  show(title,mode="sheet"){
    this.generation++;this.dialog.dataset.mode=mode;
    this.dialog.querySelector("h2").textContent=title;
    this.leave.textContent=mode==="inventory"?"[I / Esc]  Return":"[Esc]  Leave";
    this.dialog.querySelector(".engraving")?.remove();this.redraw=null;
    this.content.replaceChildren();
    if(!this.dialog.open)this.dialog.showModal();
    this.dialog.focus({preventScroll:true});
    return this.content;
  }
  decorate(draw){this.redraw=draw(this.dialog);}
  close(){this.dialog.close();}
}
