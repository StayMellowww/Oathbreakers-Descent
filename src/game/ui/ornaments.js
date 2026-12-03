// Coordinates describe a single engraved corner, reflected at the other three corners.
export function corners(parent) {
  const canvas=document.createElement("canvas");
  canvas.className="engraving";canvas.setAttribute("aria-hidden","true");parent.prepend(canvas);
  const render=()=>{
    const bounds=canvas.getBoundingClientRect();
    if(!bounds.width||!bounds.height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(bounds.width*dpr);canvas.height=Math.round(bounds.height*dpr);
    const c=canvas.getContext("2d");c.scale(dpr,dpr);
    const scale=Math.max(.5,Math.min(1.7,bounds.width/1000,bounds.height/175));
    for(const [x,y,sx,sy] of [[0,0,1,1],[bounds.width,0,-1,1],[0,bounds.height,1,-1],[bounds.width,bounds.height,-1,-1]]){
      c.save();c.translate(x,y);c.scale(sx*scale,sy*scale);c.translate(9,9);
      c.lineWidth=.8;c.strokeStyle="#947f5b";
      c.beginPath();c.moveTo(0,45);c.lineTo(0,5);c.lineTo(5,0);c.lineTo(83,0);c.stroke();
      c.beginPath();c.moveTo(4,30);c.bezierCurveTo(3,14,17,4,45,4);c.bezierCurveTo(30,5,19,10,15,19);c.stroke();
      for(let i=0;i<3;i++){
        const a=7+i*8,b=18-i*5;
        c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+1,b-8,a+8,b-8);
        c.quadraticCurveTo(a+8,b-3,a,b);c.fillStyle=i%2?"#695b48":"#ad9670";c.fill();
      }
      c.fillStyle="#cfb480";c.rotate(Math.PI/4);c.fillRect(3,-1.5,3,3);c.restore();
    }
  };
  render();return render;
}
