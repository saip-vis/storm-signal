import test from 'node:test';import assert from 'node:assert/strict';
import {flightURL,flightKeyframes} from '../frontend/flight-workspace.js';
test('embedded URL keeps the destination and existing options while selecting Richardson explicitly',()=>{
 const url=flightURL('/dragonfly/?quality=low','http://localhost:3050');
 assert.equal(url.pathname,'/dragonfly/');assert.equal(url.searchParams.get('quality'),'low');assert.equal(url.searchParams.get('embedded'),'1');assert.equal(url.searchParams.get('city'),'richardson');
 for(const bad of ['javascript:alert(1)','file:///tmp/test','https://user:pass@example.com/'])assert.throws(()=>flightURL(bad,'http://localhost'));
});
test('flight transition begins at button and terminates at workspace without looping',()=>{
 const frames=flightKeyframes({x:100,y:40},{x:600,y:400});
 assert.match(frames[0].transform,/translate\(0, 0\)/);assert.equal(frames[0].opacity,1);
 assert.match(frames.at(-1).transform,/translate\(500px, 360px\)/);assert.equal(frames.at(-1).opacity,0);
});

import {mountFlightWorkspace} from '../frontend/flight-workspace.js';
function harness(run){
 const keys=['document','location','matchMedia','addEventListener'],prior=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const messages={},attrs=new Map();let opened=0,closed=0,focus=0;
 const status={},retry={},close={},frame={contentWindow:{},focus(){},removeAttribute(name){delete this[name]},addEventListener(type,fn){messages['frame-'+type]=fn;}};
 const button={focus(){focus++},animate(){throw Error('Reduced motion must skip animation')}};
 const panel={querySelector(selector){return {'iframe':frame,'[role=status]':status,'[data-flight-retry]':retry,'[data-flight-close]':close}[selector]},setAttribute(k,v){attrs.set(k,v)},removeAttribute(k){attrs.delete(k)}};
 Object.assign(globalThis,{document:{querySelector(){return null}},location:{origin:'http://localhost:3050'},matchMedia:()=>({matches:true}),addEventListener:(type,fn)=>{messages[type]=fn}});
 const workspace=mountFlightWorkspace({button,panel,onOpen(){opened++},onClose(){closed++}});
 try {run({workspace,messages,status,retry,frame,attrs,counts:()=>({opened,closed,focus})});}
 finally {workspace.close();for(const [k,v] of prior){if(v)Object.defineProperty(globalThis,k,v);else delete globalThis[k]}}
}
test('frame handshake validates origin and source; return unloads the game and restores focus',()=>harness(h=>{
 h.workspace.open('/dragonfly/');assert.equal(h.counts().opened,1);assert.match(h.frame.src,/embedded=1/);assert.equal(h.status.hidden,false);
 h.messages.message({origin:'https://untrusted.example',source:h.frame.contentWindow,data:{type:'dragonfly-ready'}});assert.equal(h.status.hidden,false);
 h.messages.message({origin:'http://localhost:3050',source:{},data:{type:'dragonfly-ready'}});assert.equal(h.status.hidden,false);
 h.messages.message({origin:'http://localhost:3050',source:h.frame.contentWindow,data:{type:'dragonfly-ready'}});assert.equal(h.status.hidden,true);assert.equal(h.attrs.has('aria-busy'),false);
 h.messages.message({origin:'http://localhost:3050',source:h.frame.contentWindow,data:{type:'dragonfly-close'}});assert.equal(h.frame.src,undefined);assert.equal(h.counts().closed,1);assert.equal(h.counts().focus,1);
 h.messages.message({origin:'http://localhost:3050',source:h.frame.contentWindow,data:{type:'dragonfly-close'}});assert.equal(h.counts().closed,1);
}));
test('frame initialization failures leave a retry action and a working return control',()=>harness(h=>{
 h.workspace.open('/dragonfly/');h.messages.message({origin:'http://localhost:3050',source:h.frame.contentWindow,data:{type:'dragonfly-error'}});
 assert.equal(h.retry.hidden,false);assert.match(h.status.textContent,/Retry or return/);
 h.retry.onclick();assert.equal(h.counts().opened,2);assert.equal(h.retry.hidden,true);
 h.workspace.close();assert.equal(h.frame.src,undefined);
}));
