export const TRIP_LOAD_MS=2000;
export const tripLoadPercent=elapsed=>Math.min(100,Math.max(0,Math.floor(elapsed/TRIP_LOAD_MS*100)));
export function createTripLoading(app){
 const page=document.createElement('section');page.className='trip-loading';page.hidden=true;page.setAttribute('aria-label','Loading');page.innerHTML='<div class="trip-loading-gear" aria-hidden="true">⚙</div><output role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">0%</output>';app.append(page);
 let busy=false;
 return {get busy(){return busy;},start(done){if(busy)return;busy=true;page.hidden=false;const output=page.querySelector('output'),start=performance.now();function frame(now){const value=tripLoadPercent(now-start);output.textContent=value+'%';output.setAttribute('aria-valuenow',value);if(value<100)requestAnimationFrame(frame);else{requestAnimationFrame(()=>{page.hidden=true;busy=false;done();});}}requestAnimationFrame(frame);}};
}
