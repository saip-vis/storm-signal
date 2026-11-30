// Same-origin workspace bridge. Direct /dragonfly/ visits keep standalone behavior.
if(new URLSearchParams(location.search).get('embedded')==='1'&&window.parent!==window){
  document.body.classList.add('embedded-flight');
  const notify=type=>parent.postMessage({type},location.origin);
  addEventListener('load',()=>notify(window.dragonFlyghtReady===true?'dragonfly-ready':'dragonfly-error'));
  addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      event.preventDefault();event.stopImmediatePropagation();
      notify('dragonfly-close');
    }
  },true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&typeof openMenu==='function')openMenu(true);});
}
