import * as T from '../engine/three.module.min.js'
import {clamp,tides} from './forge-core.js'
import {Relay} from './relay-model.js'
import {PilotCamera} from './relay-camera.js'
import {Radio} from './relay-sound.js'
import {Instruments} from './relay-hud.js'
import {bay} from './relay-bay.js'

const $=id=>document.getElementById(id)
const ocean=$('ocean'),hud=$('hud'),menu=$('pause'),boot=$('boot')
const key='signal-isles.storm-relay.1'
function read(){try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}}
function fail(msg){
 boot.hidden=false;boot.firstChild.textContent=msg+' '
}
const gl=ocean.getContext('webgl2',{alpha:false,antialias:true})
if(!gl)fail('3D sailing requires WebGL 2. Enable graphics acceleration or try the 2D mission.')
else start()

function start(){
 const renderer=new T.WebGLRenderer({canvas:ocean,context:gl,antialias:true})
 const scene=new T.Scene(),world=bay(scene),cam=new PilotCamera(),ui=new Instruments(hud),audio=new Radio()
 const save=read(),touch=matchMedia('(pointer: coarse)').matches
 $('reduce').checked=save.reduce??matchMedia('(prefers-reduced-motion: reduce)').matches
 $('score').checked=save.music!==false;$('fx').checked=save.fx!==false
 const game=new Relay(save,sound)
 function sound(name,msg){
  audio.cue(name);$('live').textContent=msg+' • '+game.job
 }
 let prior=''
 function persist(){
  const value=JSON.stringify({...game.save(),reduce:$('reduce').checked,music:$('score').checked,fx:$('fx').checked})
  if(prior===value)return
  try{localStorage.setItem(key,value)}catch{/* Play remains available in private mode. */}
  prior=value
 }
 const keys=new Set(),pointers=new Map()
 let last,bank=0,scale=1,samples=0,elapsed=0,lost=false
 const step=1/60
 function resize(){
  const w=innerWidth,h=innerHeight,r=Math.min(1.6,devicePixelRatio),d=Math.min(r,Math.sqrt(1800000/(w*h)))*scale
  renderer.setSize(Math.round(w*d),Math.round(h*d),false)
  hud.width=Math.round(w*r);hud.height=Math.round(h*r)
  cam.lens.aspect=w/h;cam.lens.updateProjectionMatrix()
 }
 function pause(){
  keys.clear();pointers.clear();last=undefined;audio.ac?.suspend().catch(()=>{})
  if(!menu.open){
   $('readout').textContent=game.job+'. Weights and bias '+game.g.weights.join(', ')+'. A, B to target — '+tides(game.g).map(([a,b,y])=>a+', '+b+' → '+y).join(' / ')
   menu.showModal()
  }
 }
 function resume(){
  menu.close();last=undefined;audio.unlock();persist();hud.focus({preventScroll:true})
  $('restart').textContent='Restart'
 }
 $('resume').onclick=resume
 $('restart').onclick=()=>{
  if($('restart').textContent==='Restart'){$('restart').textContent='Confirm restart';return}
  Object.assign(game,new Relay({},sound),{first:undefined});Object.assign(cam,new PilotCamera())
  resize();resume()
 }
 $('hint').onclick=()=>{resume();game.hint()}
 menu.oncancel=e=>{e.preventDefault();resume()}
 function command(k){
  if(menu.open||lost)return
  audio.unlock()
  if(k==='escape')pause()
  if(k==='f'){cam.map=!cam.map;cam.yaw=0;cam.pitch=.39;cam.zoom=1}
  if(k==='h')game.hint()
  if(k==='q'||k==='e')game.tune(k==='q'?-1:1)
  if(k===' '){
   if(game.mode==='won'){Object.assign(cam,new PilotCamera());resize()}
   game.use()
  }
  if(/^[1-5]$/.test(k))game.go(Number(k)-1)
  persist()
 }
 window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase()
  if(menu.open||e.altKey||e.metaKey||e.ctrlKey||!(/^[wasdqefh1-5 ]$/.test(k)||k.startsWith('arrow')||k==='escape'))return
  e.preventDefault();keys.add(k);if(!e.repeat)command(k)
 })
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 const spread=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 const zoom=n=>cam.zoom=clamp(cam.zoom*n,.71,1.6)
 hud.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))}
 hud.onpointerdown=e=>{
  audio.unlock();hud.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0,id:ui.pick(e.clientX,e.clientY)})
  if(pointers.size>1)for(const p of pointers.values())p.d=20
 }
 hud.onpointermove=e=>{
  const a=pointers.get(e.pointerId)
  if(!a)return
  const dx=e.clientX-a.x,dy=e.clientY-a.y,r=pointers.size===2?spread():0
  a.x=e.clientX;a.y=e.clientY;a.d+=Math.hypot(dx,dy)
  if(r)zoom(r/Math.max(1,spread()))
  else if(a.d>7&&!a.id)cam.orbit(dx,dy)
 }
 hud.onpointercancel=e=>pointers.delete(e.pointerId)
 hud.onpointerup=e=>{
  const p=pointers.get(e.pointerId);pointers.delete(e.pointerId)
  if(p&&p.d<8&&p.id)command(p.id)
 }
 window.addEventListener('blur',pause)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 window.addEventListener('resize',resize)
 ocean.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;pause();fail('Graphics paused. Waiting for the GPU to reconnect.')})
 ocean.addEventListener('webglcontextrestored',()=>{lost=false;boot.hidden=true;resize()})
 window.addEventListener('pagehide',e=>{
  persist()
  if(!e.persisted){world.dispose();renderer.dispose();audio.ac?.close()}
 })
 function axis(a,b){return Number(keys.has(a)||keys.has(b))}
 function frame(now){
  requestAnimationFrame(frame)
  if(menu.open||lost)return
  const dt=last===undefined?0:Math.min(.1,Math.max(0,(now-last)/1000))
  last=now;bank+=dt
  const dx=axis('d','arrowright')-axis('a','arrowleft'),dz=axis('s','arrowdown')-axis('w','arrowup')
  const a=cam.map?0:cam.yaw,cs=Math.cos(a),sn=Math.sin(a)
  while(bank>=step){
   game.update(step,dx*cs+dz*sn,dz*cs-dx*sn);bank-=step
  }
  const reduced=$('reduce').checked
  cam.update(game,dt,reduced)
  world.animate(game,dt,reduced)
  scene.fog.density=.016*Math.min(1,18/cam.lens.position.y)
  renderer.render(scene,cam.lens)
  ui.draw(game,cam,innerWidth,innerHeight,touch)
  audio.drive(Math.hypot(game.p.vx,game.p.vz),$('score').checked,$('fx').checked)
  const info={mode:game.mode,near:game.near,links:game.g.links.join(),gains:game.g.weights.join(),hook:game.hook,
   level:game.g.level,frame:game.frame,map:cam.map,held:game.held,destination:game.dest,x:game.p.x.toFixed(1),z:game.p.z.toFixed(1)}
  for(const [k,v] of Object.entries(info))if(hud.dataset[k]!==String(v))hud.dataset[k]=v
  persist();boot.hidden=true
  if(dt>0){samples++;elapsed+=dt}
  if(samples===90){
   const rate=samples/elapsed
   const next=rate<30?Math.max(.56,scale-.16):rate>54?Math.min(1,scale+.08):scale
   if(next!==scale){scale=next;resize()}
   samples=0;elapsed=0
  }
 }
 resize();requestAnimationFrame(frame)
}
