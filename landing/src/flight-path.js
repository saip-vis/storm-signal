export const PULSE_MS = 700;
export const LAUNCH_DELAY_MS = 250;
export const FLIGHT_SPEED = 2.8;
export const SPIRAL_TURNS = 3;
export const BURST_MS = LAUNCH_DELAY_MS + 6300 / FLIGHT_SPEED;
export const CROSSING_MS = BURST_MS; // Compatibility: the reveal is now triggered by the burst.
export const COMPLETE_MS = BURST_MS + 1300;
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const smoother=t=>t*t*t*(t*(t*6-15)+10);
export function homePoint(width=1440){return width<700?{x:.5,y:.59}:{x:.30,y:.52};}
export function flightPoint(progress,side=-1,aspect=1,origin=homePoint()){
 const p=clamp(progress),a=Math.max(.1,aspect),entry=smoother(clamp(p/.13));
 const outer=Math.min(.29,a*.34),radius=outer*(.28+.72*p),angle=p*Math.PI*2*SPIRAL_TURNS+Math.PI/2+(side>0?Math.PI:0);
 const orbit={x:.5+Math.cos(angle)*radius/a,y:.5+Math.sin(angle)*radius};
 const start=origin;
 return{x:start.x+(orbit.x-start.x)*entry,y:start.y+(orbit.y-start.y)*entry};
}
export function flightDerivative(progress,side=-1,aspect=1,origin=homePoint()){
 const lo=clamp(progress-.00001),hi=clamp(progress+.00001),a=flightPoint(lo,side,aspect,origin),b=flightPoint(hi,side,aspect,origin);
 return{x:(b.x-a.x)/(hi-lo),y:(b.y-a.y)/(hi-lo)};
}
export function flightTangent(progress,side=-1,aspect=1,origin=homePoint()){const d=flightDerivative(progress,side,aspect,origin),length=Math.hypot(d.x*aspect,d.y)||1;return{x:d.x/length,y:d.y/length};}
export function flightScale(progress){const p=clamp(progress);return .4+5.1*(p*p*(3-2*p));}
export function flightDepth(progress){const p=clamp(progress);return p*p*7;}
export function flightTrail(progress,side=-1,width=1,height=1,origin=homePoint()){
 const p=clamp(progress),aspect=width/height,start=flightPoint(0,side,aspect,origin),format=q=>`${(q.x*width).toFixed(3)},${(q.y*height).toFixed(3)}`;
 let path=`M${format(start)}`;const count=Math.max(1,Math.ceil(p*180));
 // Hermite cubic segments share tangents, keeping the analytical spiral smooth.
 for(let i=0;i<count;i++){const t0=p*i/count,t1=p*(i+1)/count,dt=(t1-t0)/3,a=flightPoint(t0,side,aspect,origin),b=flightPoint(t1,side,aspect,origin),da=flightDerivative(t0,side,aspect,origin),db=flightDerivative(t1,side,aspect,origin);path+=`C${format({x:a.x+da.x*dt,y:a.y+da.y*dt})} ${format({x:b.x-db.x*dt,y:b.y-db.y*dt})} ${format(b)}`;}
 return path;
}
export function pulseAt(timeMs){const t=((timeMs%PULSE_MS)+PULSE_MS)%PULSE_MS/PULSE_MS,wave=(1-Math.cos(t*Math.PI*2))*.5;return{scale:1+wave*.065,glow:wave*.48};}
export function phaseAt(elapsedMs){if(elapsedMs<0)return'idle';if(elapsedMs<LAUNCH_DELAY_MS)return'launch';if(elapsedMs<BURST_MS)return'flight';if(elapsedMs<COMPLETE_MS)return'reveal';return'network';}
export function progressAt(elapsedMs){return clamp((elapsedMs-LAUNCH_DELAY_MS)/(BURST_MS-LAUNCH_DELAY_MS));}
