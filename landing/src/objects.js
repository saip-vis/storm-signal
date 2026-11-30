import * as T from 'three';
const mat=(color,metalness=.4,roughness=.3)=>new T.MeshStandardMaterial({color,metalness,roughness});
function mesh(geo,material,parent,x=0,y=0,z=0){const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function line(points,color,parent,opacity=1){const geo=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)));const m=new T.Line(geo,new T.LineBasicMaterial({color,transparent:opacity<1,opacity}));parent.add(m);return m}
function textTexture(text,sub,color='#a6e7e5'){const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;const c=canvas.getContext('2d');c.textAlign='center';c.fillStyle=color;c.font='500 70px system-ui';c.fillText(text,512,220);c.font='25px monospace';c.fillText(sub,512,290);return new T.CanvasTexture(canvas)}
function dragonfly(color='#b27632',wingColor='#edbd72'){
 const g=new T.Group(),metal=mat(color,.78,.24),dark=mat('#222c25',.7,.2),wingMaterial=new T.MeshPhysicalMaterial({color:wingColor,metalness:.15,roughness:.2,transparent:true,opacity:.5,side:T.DoubleSide,clearcoat:1,depthWrite:false});
 mesh(new T.SphereGeometry(.42,32,24),metal,g,0,0,0).scale.set(.72,.75,1.15);
 mesh(new T.SphereGeometry(.3,24,20),dark,g,0,.04,-.57);
 for(const sign of [-1,1]){mesh(new T.SphereGeometry(.22,24,18),mat('#8dba72',.8,.14),g,sign*.18,.12,-.64);line([[sign*.13,.1,-.7],[sign*.26,.2,-.98]],color,g)}
 for(let i=0;i<12;i++){const r=.19*(1-i/15);const segment=mesh(new T.SphereGeometry(r,20,12),i%2===0?metal:dark,g,0,-i*.009,.35+i*.16);segment.scale.z=1.25;}
 mesh(new T.ConeGeometry(.055,.26,12),metal,g,0,-.11,2.3).rotation.x=Math.PI/2;
 const wings=[];
 for(const sign of [-1,1])for(const back of [false,true]){
  const pivot=new T.Group();pivot.position.set(sign*.12,.1,back?.35:-.15);pivot.rotation.y=back?sign*-.34:sign*.15;g.add(pivot);wings.push({pivot,sign,back});
  const shape=new T.Shape();shape.moveTo(0,0);shape.bezierCurveTo(.65,.28,1.5,.95,2.6,.72);shape.bezierCurveTo(3.25,.58,3.25,.2,2.7,.08);shape.bezierCurveTo(1.9,-.1,.7,-.14,0,0);
  const wing=mesh(new T.ShapeGeometry(shape,32),wingMaterial,pivot);wing.rotation.x=-Math.PI/2;wing.scale.x=sign;wing.scale.z=back?.86:1;
  const outline=shape.getPoints(80).map(p=>[p.x*sign,.015,-p.y]);line(outline,wingColor,pivot,.8);
  for(let i=1;i<13;i++){const t=i/13;const x=2.85*t;const width=Math.sin(t*Math.PI)*.55;line([[sign*x,.02,.02],[sign*(x+.06),.025,-width]],color,pivot,.55);if(i%2===0)line([[sign*x,.025,-width*.45],[sign*(x+.2),.025,-width*.6]],wingColor,pivot,.65)}
  line([[0,.03,0],[sign*1.1,.03,-.2],[sign*2.1,.03,-.27],[sign*2.8,.03,-.25]],color,pivot,.8);
 }
 for(const sign of [-1,1])for(let i=0;i<3;i++)line([[sign*.12,-.1,-.25+i*.23],[sign*.55,-.28,-.5+i*.35],[sign*.69,-.55,-.3+i*.38]],dark.color,g);
 g.userData={mode:'flight'};return {group:g,wings};
}
function networkSculpture(parent,scale=1){const g=new T.Group();g.scale.setScalar(scale);parent.add(g);const pts=[[0,.9,0],[-.8,0,.2],[.75,.05,.2],[0,-.75,.35],[.25,0,-.8]];for(let i=0;i<pts.length;i++){const m=mesh(new T.SphereGeometry(i===0?.22:.15,24,18),mat(i===0?'#ffdb8e':'#c5a474',.8,.2),g,...pts[i]);m.userData.mode='network';for(let j=0;j<i;j++)if((i+j)%2===1||j===0){const p1=new T.Vector3(...pts[i]),p2=new T.Vector3(...pts[j]),d=p2.clone().sub(p1);const tube=mesh(new T.CylinderGeometry(.018,.018,d.length(),8),mat('#c99859',.7,.25),g);tube.position.copy(p1.add(p2).multiplyScalar(.5));tube.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())}}g.userData.mode='network';return g}
function specimen(scene){const root=new T.Group();scene.add(root);const base=mesh(new T.CylinderGeometry(3.2,3.25,.3,96),mat('#8b562c',.6,.26),root,0,-1.2,0);const disc=mesh(new T.CylinderGeometry(3.13,3.13,.04,96),mat('#d4a160',.55,.32),root,0,-1.03,0);const glass=new T.MeshPhysicalMaterial({color:'#f0be72',metalness:0,roughness:.08,transparent:true,opacity:.12,side:T.DoubleSide,depthWrite:false});mesh(new T.CylinderGeometry(3.1,3.1,.13,96),glass,root,0,-.92,0);const d=dragonfly();root.add(d.group);d.group.position.set(-.1,.05,0);d.group.rotation.z=.02;d.group.rotation.y=-.3;
 const support=mesh(new T.CylinderGeometry(.045,.045,.8,16),mat('#b79b66',.8,.3),root,0,-.6,0);
 for(let i=0;i<3;i++){const torus=mesh(new T.TorusGeometry(3.23,.012,8,160),mat('#e6bd7c',.75,.25),root,0,-1.2+i*.08,0);torus.rotation.x=Math.PI/2;}
 const n=networkSculpture(root,.7);n.position.set(2.9,-.1,2.1);
 const specks=[];for(let i=0;i<35;i++){const s=mesh(new T.SphereGeometry(.012+(i%3)*.006,5,5),new T.MeshBasicMaterial({color:'#ffe3a0',transparent:true,opacity:.35}),root,Math.sin(i*23)*4,Math.cos(i*17)*2,Math.sin(i*13)*3);specks.push(s)}
 return {root,dragon:d,network:n,update(t,p){root.rotation.y=p.x*.14;d.group.position.y=.1+Math.sin(t*.8)*.06;d.wings.forEach(w=>w.pivot.rotation.z=w.sign*Math.sin(t*1.2)*.035);n.rotation.y=t*.17;specks.forEach((s,i)=>s.position.y+=Math.sin(t+i)*.0005)}}
}
function watch(scene){const root=new T.Group();scene.add(root);const steel=mat('#49515b',.92,.25),dark=mat('#151a20',.7,.35),black=mat('#080d12',.45,.24);const cyl=(r,h,m,z)=>{const o=mesh(new T.CylinderGeometry(r,r,h,96),m,root,0,0,z);o.rotation.x=Math.PI/2;return o};
 for(const sign of [-1,1]){const strap=mesh(new T.BoxGeometry(1.52,3.5,.26,3,12),mat('#121a21',.22,.8),root,0,sign*3.1,-.05);for(let i=0;i<13;i++){line([[-.63,sign*(1.6+i*.25),.11],[.63,sign*(1.6+i*.25),.11]],'#354856',root,.75);for(const x of [-.7,.7])mesh(new T.BoxGeometry(.018,.1,.01),mat('#6094aa',.2,.5),root,x,sign*(1.55+i*.25),.14)}if(sign===-1)for(let i=0;i<6;i++)mesh(new T.BoxGeometry(.15,.13,.02),black,root,0,-2.6-i*.25,.16);}
 cyl(2.15,.6,steel,0);cyl(1.95,.06,black,.34);const rim=mesh(new T.TorusGeometry(2.04,.1,12,120),steel,root,0,0,.34);mesh(new T.TorusGeometry(1.84,.018,8,120),mat('#5c798b',.7,.3),root,0,0,.4);
 for(let i=0;i<60;i++){const a=i/60*Math.PI*2;const tick=mesh(new T.BoxGeometry(i%5===0?.075:.027,i%5===0?.24:.1,.035),mat(i%5===0?'#b1e9e3':'#536f7b',.4,.3),root,Math.sin(a)*1.65,Math.cos(a)*1.65,.4);tick.rotation.z=-a;}
 for(let i=0;i<4;i++){const a=i/4*Math.PI*2;const label=new T.Sprite(new T.SpriteMaterial({map:textTexture(['12','3','6','9'][i],'','#9cdad7'),transparent:true,depthTest:false}));label.position.set(Math.sin(a)*1.33,Math.cos(a)*1.33,.43);label.scale.set(.8,.4,1);root.add(label)}
 const label=new T.Sprite(new T.SpriteMaterial({map:textTexture('DRAGON—FLYGHT','EXPERIENCE / CONNECT'),transparent:true}));label.position.set(0,.55,.42);label.scale.set(1.3,.65,1);root.add(label);
 const hand=new T.Group();root.add(hand);mesh(new T.BoxGeometry(.09,1.25,.045),mat('#8ee4e2',.4,.2),hand,0,.46,.5);hand.rotation.z=-.85;const minute=new T.Group();root.add(minute);mesh(new T.BoxGeometry(.055,1.65,.035),mat('#e6f4e9',.7,.2),minute,0,.63,.56);minute.rotation.z=2.5;mesh(new T.SphereGeometry(.105,24,16),steel,root,0,0,.61);
 const seconds=new T.Group();root.add(seconds);mesh(new T.BoxGeometry(.018,1.85,.02),mat('#55c6ed',.6,.25),seconds,0,.68,.59);
 for(const sign of [-1,1])for(const y of [-1.76,1.76]){const screw=mesh(new T.CylinderGeometry(.07,.07,.025,12),steel,root,sign*1.2,y,.35);screw.rotation.x=Math.PI/2;line([[sign*1.2-.04,y,.37],[sign*1.2+.04,y,.37]],'#131c23',root)}
 const crown=mesh(new T.CylinderGeometry(.25,.25,.55,24),steel,root,2.25,0,.03);crown.rotation.z=Math.PI/2;
 root.rotation.set(.16,-.36,-.28);root.position.set(-.2,0,0);root.userData.mode='flight';
 return {root,update(t,p,mode){root.rotation.y=-.36+p.x*.18;root.rotation.x=.16+p.y*.08;seconds.rotation.z=-t*.35;hand.rotation.z=T.MathUtils.lerp(hand.rotation.z,mode==='network'?-2.4:-.85,.05);root.position.y=Math.sin(t*.5)*.045}};
}
function wind(scene){const root=new T.Group();scene.add(root);const d=dragonfly('#b5ac71','#bfd5ad');root.add(d.group);d.group.rotation.set(.12,-.55,.15);d.group.scale.setScalar(1.1);const stream=[];for(let i=0;i<35;i++){const x=(i%7-3)*1.4,y=Math.floor(i/7)*.7-2,z=Math.sin(i*7)*4;const l=line([[x,y,z],[x+.02,y,z+1.4]],'#8eae92',root,.12+(i%3)*.04);stream.push({l,z})}const rings=[];for(let i=0;i<4;i++){const r=mesh(new T.TorusGeometry(3.9,.007,4,96),new T.MeshBasicMaterial({color:'#91ad93',transparent:true,opacity:.14}),root,0,0,-8+i*5);rings.push(r)}
 return {root,dragon:d,update(t,p){d.group.rotation.z=T.MathUtils.lerp(d.group.rotation.z,-p.x*.4+.12,.04);d.group.rotation.x=T.MathUtils.lerp(d.group.rotation.x,p.y*.15+.12,.04);d.group.rotation.y=T.MathUtils.lerp(d.group.rotation.y,-.55+p.x*.3,.04);d.group.position.y=Math.sin(t*1.2)*.12;d.wings.forEach(w=>w.pivot.rotation.z=w.sign*(Math.sin(t*18)*.09+.04));stream.forEach(({l,z},i)=>{l.position.z=(t*3+i*.3)%8-4});rings.forEach((r,i)=>r.position.z=(t*1.4+i*5)%20-12)}}
}
function paper(scene){const root=new T.Group();scene.add(root);const n=networkSculpture(root,.9);n.position.set(1,2.1,-2);n.rotation.z=.3;const ivory=mat('#ede6d6',.1,.7);for(let i=0;i<4;i++){const tile=mesh(new T.BoxGeometry(.9,.12,.9),ivory,root,-2.2+i*.9,-1.2,-1.8-i*.3);tile.rotation.y=.5;tile.rotation.z=i*.12;}return{root,update(t,p){n.rotation.y=t*.1+p.x*.1;root.position.y=Math.sin(t*.6)*.03}}}
export function createStage(container,design,callbacks){
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});}catch{container.innerHTML='<div class="graphics-fallback">◇<small>Use the experience controls to explore.</small></div>';return{setMode(){},dispose(){}}}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setClearColor(0x000000,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=design===1?1.4:1.25;container.append(renderer.domElement);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(35,1,.1,100);camera.position.set(...(design===0?[5,5.4,9.5]:design===1?[0,.4,12.2]:design===2?[4.3,4.4,8.3]:[0,5,12]));camera.lookAt(0,design===0?-.1:0,0);
 scene.add(new T.AmbientLight(design===0?'#ffd29a':design===2?'#cbdcca':'#dce6fa',design===1?1.9:2.5));scene.add(new T.HemisphereLight('#fff6df','#29312a',2));
 const key=new T.DirectionalLight(design===0?'#fff1ca':'#ffffff',5);key.position.set(-3,7,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-7;key.shadow.camera.right=7;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;scene.add(key);
 const fill=new T.DirectionalLight(design===1?'#6ec5ee':design===0?'#f29945':'#b6d5bd',3);fill.position.set(6,2,-3);scene.add(fill);const rim=new T.DirectionalLight('#ffffff',3);rim.position.set(-5,1,-4);scene.add(rim);
 const object=[specimen,watch,wind,paper][design](scene);
 if(design===0){const ground=mesh(new T.PlaneGeometry(60,60),new T.ShadowMaterial({opacity:.23}),scene,0,-1.38,0);ground.rotation.x=-Math.PI/2;ground.castShadow=false;}
 let width=1,height=1,active='flight',raf,dead=false,pointer={x:0,y:0},drag=false,previousX=0,rotation=0;const clock=new T.Clock();
 const resize=()=>{const box=container.getBoundingClientRect();width=box.width;height=box.height;renderer.setSize(width,height);camera.aspect=width/height;camera.fov=width/height<.8?46:35;camera.updateProjectionMatrix()};const observer=new ResizeObserver(resize);observer.observe(container);resize();
 const ray=new T.Raycaster();const getMode=e=>{const rect=container.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);const hits=ray.intersectObjects(object.root.children,true);if(!hits.length)return null;let o=hits[0].object;while(o){if(o.userData.mode)return o.userData.mode;o=o.parent}return null};
 const move=e=>{const box=container.getBoundingClientRect();pointer.x=(e.clientX-box.left)/box.width*2-1;pointer.y=(e.clientY-box.top)/box.height*2-1;if(drag){rotation+=(e.clientX-previousX)*.006;previousX=e.clientX;}container.style.cursor=getMode(e)?'pointer':design===0?'grab':'default'};let downX=0,downY=0;
 const down=e=>{drag=true;previousX=e.clientX;downX=e.clientX;downY=e.clientY};const up=e=>{if(!drag)return;drag=false;if(Math.hypot(e.clientX-downX,e.clientY-downY)<6&&design===0){const m=getMode(e);if(m)callbacks.onEnter(m)}};
 container.addEventListener('pointermove',move);container.addEventListener('pointerdown',down);window.addEventListener('pointerup',up);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tick=()=>{if(dead)return;const t=reduced?0:clock.getElapsedTime();object.update(t,pointer,active);if(design===0)object.root.rotation.y+=rotation;renderer.render(scene,camera);raf=requestAnimationFrame(tick)};tick();
 return {setMode(m){active=m},dispose(){dead=true;cancelAnimationFrame(raf);observer.disconnect();container.removeEventListener('pointermove',move);container.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);scene.traverse(o=>{o.geometry?.dispose();if(o.material){const mats=Array.isArray(o.material)?o.material:[o.material];mats.forEach(m=>{m.map?.dispose();m.dispose()})}});renderer.dispose();renderer.domElement.remove()}};
}
export {dragonfly as createDragonfly};
