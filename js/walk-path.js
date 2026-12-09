// A small collision-aware grid, shared by touch targets and path tests.
export function findWalkPath({start,target,width,height,blocked,step=24}) {
  const cols=Math.ceil(width/step),rows=Math.ceil(height/step),key=(x,y)=>y*cols+x;
  const point=(x,y)=>({x:Math.min(width-1,(x+.5)*step),y:Math.min(height-1,(y+.5)*step)});
  const cache=new Map();
  const free=(x,y)=>{if(x<0||y<0||x>=cols||y>=rows)return false;const k=key(x,y);if(!cache.has(k))cache.set(k,!blocked(point(x,y)));return cache.get(k);};
  const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/1);for(let i=1;i<=n;i++)if(blocked({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false;return true;};
  function nearest(p,from){const x=Math.floor(p.x/step),y=Math.floor(p.y/step);for(let r=0;r<Math.max(cols,rows);r++){let candidates=[];for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r||!free(x+dx,y+dy))continue;const q=point(x+dx,y+dy);if(!from||clear(from,q))candidates.push({x:x+dx,y:y+dy,d:Math.hypot(q.x-p.x,q.y-p.y)});}if(candidates.length)return candidates.sort((a,b)=>a.d-b.d)[0];}return null;}
  const first=nearest(start,start),last=nearest(target);if(!first||!last)return [];
  const goal=key(last.x,last.y),initial=key(first.x,first.y),open=new Set([initial]),cost=new Map([[initial,0]]),parent=new Map();
  const heuristic=(id)=>Math.hypot(id%cols-last.x,Math.floor(id/cols)-last.y);
  let found=false;
  while(open.size){let id,best=Infinity;for(const candidate of open){const score=cost.get(candidate)+heuristic(candidate);if(score<best){best=score;id=candidate;}}open.delete(id);if(id===goal){found=true;break;}const x=id%cols,y=Math.floor(id/cols);for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){if(!free(x+dx,y+dy)||!clear(point(x,y),point(x+dx,y+dy)))continue;const next=key(x+dx,y+dy),value=cost.get(id)+Math.hypot(dx,dy);if(value<(cost.get(next)??Infinity)){cost.set(next,value);parent.set(next,id);open.add(next);}}}
  if(!found)return [];
  const raw=[];for(let id=goal;;id=parent.get(id)){raw.unshift(point(id%cols,Math.floor(id/cols)));if(id===initial)break;}
  if(!blocked(target)&&clear(raw.at(-1),target))raw.push(target);
  const result=[];let anchor=start,index=0;while(index<raw.length){let end=index;while(end+1<raw.length&&clear(anchor,raw[end+1]))end++;result.push(raw[end]);anchor=raw[end];index=end+1;}return result;
}
