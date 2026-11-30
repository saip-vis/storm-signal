export function flightURL(destination,origin) {
  const url=new URL(destination,origin);
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw new Error('Unsupported flight destination.');
  url.searchParams.set('embedded','1');url.searchParams.set('v','workspace-2');url.searchParams.set('city','richardson');return url;
}
export function flightKeyframes(from,to) {
  const dx=to.x-from.x,dy=to.y-from.y;
  return [{transform:'translate(0, 0) scale(1) rotate(0deg)',opacity:1},
    {transform:`translate(${dx*.3}px, ${dy*.2+70}px) scale(2.4) rotate(-35deg)`,offset:.4,opacity:1},
    {transform:`translate(${dx}px, ${dy}px) scale(5) rotate(0deg)`,offset:.85,opacity:1},
    {transform:`translate(${dx}px, ${dy}px) scale(7) rotate(0deg)`,opacity:0}];
}
export function mountFlightWorkspace({button,panel,onOpen,onClose}) {
  const frame=panel.querySelector('iframe'),status=panel.querySelector('[role=status]'),retry=panel.querySelector('[data-flight-retry]'),close=panel.querySelector('[data-flight-close]');
  let url,timer,launch,sequence=0,ready=false,opened=false;
  function cancel(){sequence++;clearTimeout(timer);launch?.cancel();document.querySelector('.flight-launcher')?.remove();}
  function leave(){cancel();opened=false;frame.removeAttribute('src');ready=false;onClose();button.focus();}
  function failed(){if(!opened)return;status.textContent='Flight could not load. Retry or return to your map; your analysis is still here.';status.hidden=false;retry.hidden=false;panel.removeAttribute('aria-busy');}
  function start(destination){
    cancel();const seq=sequence;ready=false;opened=true;url=undefined;frame.removeAttribute('src');
    try{url=flightURL(destination,location.origin);}catch{onOpen();failed();return;}
    onOpen();status.hidden=false;retry.hidden=true;status.textContent='Preparing Dragon Flyght…';panel.setAttribute('aria-busy','true');
    frame.src=url.href;timer=setTimeout(()=>{if(seq===sequence)failed()},18000);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&button.animate){
      const rect=button.querySelector('svg').getBoundingClientRect(),target=frame.getBoundingClientRect(),flyer=document.createElement('div');
      flyer.className='flight-launcher';flyer.setAttribute('aria-hidden','true');flyer.innerHTML=button.querySelector('svg').outerHTML;flyer.style.left=rect.left+'px';flyer.style.top=rect.top+'px';document.body.append(flyer);
      launch=flyer.animate(flightKeyframes({x:rect.left,y:rect.top},{x:target.left+target.width*.5-16,y:target.top+target.height*.45}),{duration:1000,easing:'cubic-bezier(.22,.68,.18,1)',fill:'forwards'});
      launch.finished.catch(()=>{}).finally(()=>{flyer.remove();if(seq===sequence&&ready)frame.focus();});
    }
  }
  close.onclick=leave;retry.onclick=()=>start(url?.href??'/dragonfly/');
  addEventListener('message',event=>{
    if(!opened||!url||event.origin!==url.origin||event.source!==frame.contentWindow)return;
    if(event.data?.type==='dragonfly-ready'){clearTimeout(timer);ready=true;status.hidden=true;retry.hidden=true;panel.removeAttribute('aria-busy');frame.focus();}
    if(event.data?.type==='dragonfly-error'){clearTimeout(timer);failed();}
    if(event.data?.type==='dragonfly-close')leave();
  });
  frame.addEventListener('error',()=>{clearTimeout(timer);failed();});
  return {open:start,close:leave};
}
