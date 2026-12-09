// Scene timers share one pausable clock; the journey's wall clock stays separate.
export function createSceneScheduler(host) {
  let paused = false, pausedAt = 0, pausedTotal = 0, sequence = 0;
  const timers = new Map(), frames = new Map();
  const now = () => (paused ? pausedAt : host.now()) - pausedTotal;
  function armTimer(id) {
    const timer = timers.get(id); if (!timer || paused) return;
    timer.handle = host.setTimeout(() => {
      if (!timers.has(id) || paused) return;
      if (!timer.interval) timers.delete(id);
      timer.callback(...timer.args);
      if (timer.interval && timers.has(id)) { timer.deadline = now() + timer.interval; armTimer(id); }
    }, Math.max(0, timer.deadline - now()));
  }
  function schedule(callback, delay = 0, interval = 0, args = []) {
    const id = ++sequence; timers.set(id, { callback, args, deadline:now()+Math.max(0,Number(delay)||0), interval, handle:null }); armTimer(id); return id;
  }
  function clear(id) { const timer=timers.get(id); if (timer) host.clearTimeout(timer.handle); timers.delete(id); }
  function armFrame(id) { if (paused || !frames.has(id)) return; const item=frames.get(id); item.handle=host.raf(() => { if (paused || !frames.has(id)) return; frames.delete(id); item.callback(now()); }); }
  function frame(callback) { const id=++sequence;frames.set(id,{callback,handle:null});armFrame(id);return id; }
  function cancelFrame(id) { const item=frames.get(id);if(item)host.caf(item.handle);frames.delete(id); }
  function setPaused(value) {
    if (value === paused) return;
    if (value) { pausedAt=host.now();paused=true;timers.forEach(item=>host.clearTimeout(item.handle));frames.forEach(item=>host.caf(item.handle)); }
    else { pausedTotal+=host.now()-pausedAt;paused=false;timers.forEach((_,id)=>armTimer(id));frames.forEach((_,id)=>armFrame(id)); }
  }
  return { now, setPaused, frame, cancelFrame, timeout:(fn,ms,...args)=>schedule(fn,ms,0,args), interval:(fn,ms,...args)=>schedule(fn,ms,Math.max(1,Number(ms)||1),args), clear };
}
const host = { now:()=>globalThis.performance.now(), setTimeout:(fn,ms)=>globalThis.setTimeout(fn,ms), clearTimeout:(id)=>globalThis.clearTimeout(id), raf:(fn)=>globalThis.requestAnimationFrame(fn), caf:(id)=>globalThis.cancelAnimationFrame(id) };
const scheduler = createSceneScheduler(host);
export const sceneTime = { now:scheduler.now };
export const sceneTimeout=scheduler.timeout, sceneInterval=scheduler.interval, clearSceneTimeout=scheduler.clear, clearSceneInterval=scheduler.clear;
export const sceneFrame=scheduler.frame, cancelSceneFrame=scheduler.cancelFrame, setScenePaused=scheduler.setPaused;
