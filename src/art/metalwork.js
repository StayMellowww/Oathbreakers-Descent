// Author in local drawing coordinates; glyphs are rasterized once into the offline atlas.
export function shell(c,path,ramp,x,y,w,h,ink=1.2){
  const outline=new Path2D(path);
  const g=c.createLinearGradient(x,y,x+w,y+h*.22);
  [[0,ramp[0]],[.19,ramp[1]],[.34,ramp[2]],[.43,ramp[1]],[.71,ramp[0]],[.89,ramp[1]],[1,ramp[0]]]
    .forEach(([stop,col])=>g.addColorStop(stop,col));
  c.fillStyle=g;c.fill(outline);c.lineWidth=ink;c.strokeStyle="#1a1723";c.stroke(outline);
}
export function trace(c,path,color,width=1){
  c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(path));
}
export function jewel(c,x,y,rx,ry,light,shade){
  const g=c.createRadialGradient(x-rx*.25,y-ry*.45,0,x,y,Math.max(rx,ry));
  g.addColorStop(0,"#ffeed3");g.addColorStop(.3,light);g.addColorStop(1,shade);
  c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
}
export function feather(c,x,y,angle,length,width,r){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(width/10,length/32);
  shell(c,"M0 0 Q10 3 7 13 Q6 22 -2 32 L0 21 L-3 24 Q-6 12 0 0Z",r,-5,0,14,32,.8);
  trace(c,"M1 3 Q4 15 -2 29",r[2],1);
  for(let i=0;i<4;i++)trace(c,"M"+(2-i*.45)+" "+(9+i*4)+"l4 -4",r[1],.75);
  c.restore();
}
