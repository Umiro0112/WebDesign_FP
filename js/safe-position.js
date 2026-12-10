// Placement can start inside an obstacle after standing up or resizing a room.
// Check the whole player footprint (through blocked), not just the center.
export function nearestFreePosition(origin,{blocked,width,height,step=4}){
 if(!blocked(origin))return {...origin};
 for(let radius=step;radius<=Math.hypot(width,height);radius+=step){
  const count=Math.max(24,Math.ceil(2*Math.PI*radius/step));
  for(let i=0;i<count;i++){
   const angle=i/count*2*Math.PI,p={x:origin.x+Math.cos(angle)*radius,y:origin.y+Math.sin(angle)*radius};
   if(p.x<0||p.y<0||p.x>width||p.y>height)continue;
   if(!blocked(p))return p;
  }
 }
 return null;
}
