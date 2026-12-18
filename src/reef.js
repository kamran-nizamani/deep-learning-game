import {createRun,update,trigger,select,move,docked,mapped,clamp,elapsed,signed} from './reef-core.js'
import {terrain,scene} from './reef-world.js'
import {renderDevice} from './reef-gpu.js'
import {paint} from './reef-hud.js'
import {soundtrack} from './reef-audio.js'

const ocean=document.querySelector('#ocean'),hud=document.querySelector('#hud')
const problem=document.querySelector('#problem'),status=document.querySelector('#announce')
const ctx=hud.getContext('2d')
let render
try{render=renderDevice(ocean,terrain());problem.hidden=true}
catch(err){problem.textContent=err.message;throw err}
const saveKey='prism-reef-1'
let g=createRun(),frame,last=0,ac,mix,bar=0,nextBar=0,lastThrust=0
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
const ui={keys:new Set(),hits:[],inspect:false,menu:'',row:0,touch:matchMedia('(pointer:coarse)').matches,mute:false}
const view={yaw:.095,pitch:.84,zoom:1,skip:quiet,still:quiet}
const held=new Map()
let repeat=0,paused=false,drag=null,announced=''
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify({index:g.index,pos:g.pos,scanned:g.cells.map(x=>x!==null),
   relays:g.relays,pass:g.pass,mute:ui.mute,finished:g.mode==='clear'}))}catch{}
}
function resume(){
 try{
   const data=JSON.parse(localStorage.getItem(saveKey))
   if(!data||!Number.isSafeInteger(data.index)||data.index<0||data.scanned?.length!==9)return
   ui.mute=data.mute===true
   const s=createRun(data.index)
   s.pos=Number.isInteger(data.pos)&&data.pos>=0&&data.pos<=8?data.pos:4
   s.x=(s.pos%3-1)*2;s.z=(Math.floor(s.pos/3)-1)*2
   s.cells=data.scanned.map((v,i)=>v===true?s.field.cells[i].value:null)
   if(mapped(s)===9){
     s.mode='relay'
     for(const n of data.relays.slice(0,2)){
       if(!Number.isInteger(n)||s.cells[n]!==(!s.relays.length?Math.max(...s.cells):Math.min(...s.cells)))break
       s.relays.push(n)
     }
     if(s.relays.length===2){
       s.mode='flight';s.x=s.z=0
       if(data.pass===1){s.pass=1;s.z=-20}
       if(data.finished===true&&data.pass===2){s.mode='clear';s.pass=2;s.z=-40;s.time=1}
     }
   }
   g=s;if(mapped(g))view.skip=true
 }catch{}
}
function wake(){
 if(ui.mute||document.hidden||ui.menu){if(ac&&ac.state==='running')ac.suspend().catch(()=>{});return}
 if(!window.AudioContext)return
 try{
   if(!ac){ac=new AudioContext();mix=soundtrack(ac)}
   if(ac.state!=='running')ac.resume().catch(()=>{})
 }catch{ui.mute=true}
}
function info(s){
 if(s!==announced){announced=s;status.textContent=s}
}
function rescale(){
 const dpr=Math.min(window.devicePixelRatio||1,2)
 const ratio=Math.min(dpr,Math.sqrt(2200000/(innerWidth*innerHeight)))
 for(const c of [hud,ocean]){
   const r=c===hud?dpr:ratio
   c.width=Math.round(innerWidth*r);c.height=Math.round(innerHeight*r)
 }
 ctx.setTransform(dpr,0,0,dpr,0,0)
}
function stopKeys(){held.clear();ui.keys.clear();drag=null;repeat=0;g.action=false}
function restart(index){
 lastThrust=0;g=createRun(index);ui.menu='';ui.inspect=false
 view.yaw=.095;view.pitch=.84;view.zoom=1;view.skip=true
 stopKeys();save();info('New reef. Move the scanner and pulse each window.')
}
function inspect(){
 if(g.mode!=='survey'||g.pulse)return
 if(g.cells[g.pos]===null){
   g.message='Pulse this window first.';g.until=g.time+2;return
 }
 ui.inspect=!ui.inspect;ui.row=0;stopKeys()
}
function act(id){
 if(id==='sound'){ui.mute=!ui.mute;wake();save();return}
 if(id==='pause'||id==='close'){
   if(ui.inspect)ui.inspect=false
   else ui.menu=ui.menu||id==='close'?'':'pause'
   stopKeys();wake();return
 }
 if(id==='help'){ui.menu=ui.menu==='help'?'':'help';ui.inspect=false;stopKeys();wake();return}
 if(id==='reset'||id==='again'){restart(g.index+Number(id==='again'));wake();return}
 if(ui.menu)return
 if(ui.inspect){
   if(id==='inspect')ui.inspect=false
   if(id==='next'||id==='fire')ui.row=(ui.row+1)%4
   if(id==='prev')ui.row=(ui.row+3)%4
   return
 }
 if(id==='inspect'){inspect();return}
 if(id==='camera'){
   view.pitch=view.pitch>1.38?.84:1.54;view.yaw=0;view.zoom=1;view.skip=true;return
 }
 if(id==='fire'){
   if(g.mode==='clear'&&elapsed(g)>.75){restart(g.index+1);return}
   if(g.mode==='survey'&&g.cells[g.pos]!==null)inspect()
   else trigger(g)
 }
}
function stepKey(k){
 if(ui.menu)return
 if(ui.inspect){
   if(['a','w','s','d'].includes(k))act(k==='a'||k==='w'?'prev':'next')
   return
 }
 if(docked(g)){
   const delta={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[k]
   if(delta)move(g,...delta)
 }
}
const mapKey={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d',' ':'fire',enter:'fire',escape:'pause',p:'pause',h:'help',f:'camera',i:'inspect',m:'sound'}
function keyFor(e){return mapKey[e.key.toLowerCase()]||e.key.toLowerCase()}
function press(k){
 wake()
 if(['w','s','d','a','q','e'].includes(k)){
   if(!ui.menu&&!ui.inspect)ui.keys.add(k)
   stepKey(k);repeat=.35
 }else if(k==='fire'&&g.mode==='flight'&&!ui.menu)ui.keys.add('thrust')
 else act(k)
}
function release(k){
 ui.keys.delete(k)
 if(k==='fire')ui.keys.delete('thrust')
}
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 const k=keyFor(e)
 if(!['w','s','d','a','q','e','fire','pause','help','camera','inspect','sound'].includes(k))return
 e.preventDefault()
 if(!e.repeat)press(k)
})
window.addEventListener('keyup',e=>release(keyFor(e)))
function buttonAt(x,y){return ui.hits.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
function landingAt(x,y){
 if(!frame||!docked(g))return -1
 const p=frame.cam.pick(x,y,g.mode==='survey'?.4:1)
 if(!p||Math.abs(p[0])>5||Math.abs(p[1])>5)return -1
 return 4+clamp(Math.round(p[0]/2),-1,1)+3*clamp(Math.round(p[1]/2),-1,1)
}
hud.addEventListener('pointerdown',e=>{
 hud.setPointerCapture(e.pointerId)
 if(e.pointerType==='touch')ui.touch=true
 const x=e.clientX,y=e.clientY,b=buttonAt(x,y)
 wake()
 if(b){held.set(e.pointerId,b.id);press(b.id);return}
 if(ui.menu||ui.inspect||!docked(g))return
 const ix=landingAt(x,y)
 drag={id:e.pointerId,x,y,ix,yaw:view.yaw,pitch:view.pitch,rotating:e.button===2||ix<0,travel:0}
})
hud.addEventListener('contextmenu',e=>e.preventDefault())
hud.addEventListener('pointermove',e=>{
 const x=e.clientX,y=e.clientY
 hud.style.cursor=buttonAt(x,y)?'pointer':landingAt(x,y)>=0?'crosshair':docked(g)?'grab':'default'
 if(!drag||drag.id!==e.pointerId||ui.menu||ui.inspect)return
 const dx=x-drag.x,dy=y-drag.y
 drag.travel=Math.max(drag.travel,Math.hypot(dx,dy))
 if(drag.travel<5)return
 if(drag.rotating){
   view.skip=true;view.yaw=clamp(drag.yaw-dx*.005,-1.28,1.28)
   view.pitch=clamp(drag.pitch+dy*.004,.44,1.54)
 }else select(g,landingAt(x,y))
})
for(const type of ['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(type,e=>{
 const k=held.get(e.pointerId)
 if(k){release(k);held.delete(e.pointerId)}
 if(drag?.id!==e.pointerId)return
 if(type==='pointerup'&&drag.travel<5&&!drag.rotating)select(g,drag.ix)
 drag=null
})
hud.addEventListener('wheel',e=>{e.preventDefault();if(docked(g)&&!ui.inspect&&!ui.menu)view.zoom=clamp(view.zoom+e.deltaY*.0008,.86,1.2)},{passive:false})
window.addEventListener('resize',rescale)
window.addEventListener('blur',stopKeys)
document.addEventListener('visibilitychange',()=>{
 stopKeys();last=0
 if(document.hidden){save();if(g.mode==='flight')ui.menu='pause'}
 if(ac)wake()
})
ocean.addEventListener('webglcontextlost',e=>{
 e.preventDefault();paused=true;stopKeys();save()
 problem.hidden=false;problem.textContent='Graphics interrupted. Waiting for recovery…'
})
ocean.addEventListener('webglcontextrestored',()=>{
 render=renderDevice(ocean,terrain());paused=false;last=0;problem.hidden=true
})
function controls(dt){
 const down=k=>Number(ui.keys.has(k))
 if(docked(g)){
   if(down('e')||down('q'))view.skip=true
   view.yaw=clamp(view.yaw+(down('e')-down('q'))*dt*1.29,-1.28,1.28)
   repeat-=dt
   if(repeat<0&&!g.pulse){
     for(const k of ['w','a','s','d'])if(down(k)){stepKey(k);repeat=.255;break}
   }
 }
 const stick={x:down('d')-down('a'),z:down('s')-Math.max(down('w'),down('thrust'))}
 if(g.mode==='flight'&&stick.z<0&&g.time-lastThrust>.51){lastThrust=g.time;g.events.push('thrust')}
 update(g,dt,stick)
}
function events(){
 if(ac&&ac.state==='running'&&!ui.mute){
   const now=ac.currentTime
   if(nextBar<now+.06){nextBar=Math.max(now,nextBar);mix.bar(nextBar,bar++);nextBar+=3.16}
   for(const e of g.events)mix.event(e,now)
 }
 if(g.events.some(e=>['write','lock','cross','clear','slide'].includes(e)))save()
 if(g.events.includes('launch'))stopKeys()
 if(g.events.length||ui.inspect){
   const i=g.pos,c=g.field.cells[i]
   const window='Row '+(c.r+1)+', column '+(c.c+1)+'. '
   if(g.mode==='survey')info(window+(ui.inspect&&ui.row<3?'Products '+c.products.slice(ui.row*3,ui.row*3+3).join(', '):g.cells[i]===null?'Patch '+c.patch.join(', '):'Output '+signed(g.cells[i]))+'. '+mapped(g)+' windows charted.')
   else if(g.mode==='relay')info(window+signed(g.cells[i])+'. '+(g.relays.length?'Anchor lowest negative':'Anchor highest positive'))
   else if(g.mode==='clear')info('Passage restored. Press Space for a new reef.')
   else if(g.mode==='flight')info('Fly through gate '+(g.pass+1)+' in column '+(g.relays[g.pass]%3+1))
 }
 g.events.length=0
}
function loop(now){
 const dt=last?clamp((now-last)*.001,0,.1):0
 last=now
 if(!paused&&!document.hidden){
   if(!ui.menu&&!ui.inspect)controls(dt)
   events()
   frame=scene(g,view,innerWidth,innerHeight)
   render(frame.cam,frame.m,g.time)
   ctx.clearRect(0,0,innerWidth,innerHeight)
   paint(ctx,g,frame,ui)
   hud.dataset.mode=g.mode;hud.dataset.mapped=String(mapped(g));hud.dataset.pos=String(g.pos)
   hud.dataset.relays=String(g.relays.length);hud.dataset.passed=String(g.pass)
   hud.dataset.lane=g.x.toFixed(2)
 }
 requestAnimationFrame(loop)
}
resume();rescale();hud.focus();requestAnimationFrame(loop)
