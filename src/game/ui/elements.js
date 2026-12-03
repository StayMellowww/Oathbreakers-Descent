export const abilities=["Ember burst on the third hit and a heavy nail art.","Second jump and a wing-assisted air dash.","Focus heals an additional 1 Mask.","Timed frontal parry returns 4 Soul.","12% faster running and a delayed 3 Soul tithe.","Shadow dash with a brief invulnerable window.","An 80 px light and an area miracle."];
export const node=(tag,text,cls)=>{
  const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;
};
export function button(parent,label,act,disabled=false){
  const b=node("button",label);b.type="button";b.disabled=disabled;b.onclick=act;parent.append(b);return b;
}
export function card(parent,[title,effect,excerpt]){
  const article=node("article",undefined,"card");
  article.append(node("h3",title),node("p",effect),node("blockquote",excerpt));parent.append(article);
}
