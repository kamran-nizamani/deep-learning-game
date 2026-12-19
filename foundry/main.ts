import * as T from '../engine/three.module.min.js'
import {Radio} from '../src/relay-sound.js'
import {Pilot,face,clamp,hot,leaf,ice,rose,type Save} from './engine.ts'
import {Stage} from './stage.ts'
import {Overlay} from './overlay.ts'
import {missions} from './world.ts'

if(/^#practice\/\d+$/.test(location.hash))location.replace('./practice.html'+location.hash)
const $=(name:string)=>document.getElementById(name)!
const hud=$('hud') as HTMLCanvasElement,canvas=$('space') as HTMLCanvasElement,menu=$('menu') as HTMLDialogElement
const boot=$('boot'),live=$('live')
const gl=canvas.getContext('webgl2',{alpha:false,antialias:true})
const saveKey='neural-foundry-1'
const defaults=['w','a','s','d','e','f','r']
type Profile={index:number,clears:number[],badges:string[],rooms:Record<number,Save>,music:boolean,fx:boolean,
 low:boolean,reduce:boolean,big:boolean,pace:number,keys:string[]}
function profile():Profile{return {index:0,clears:[],badges:[],rooms:{},music:true,fx:true,low:false,
 reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,big:false,pace:1,keys:defaults.slice()}}
function load():Profile{
 try{
  const v=JSON.parse(localStorage.getItem(saveKey)??'null')
  if(!v||!Array.isArray(v.clears)||!Array.isArray(v.badges)||!v.rooms||!missions[v.index]||
    !Array.isArray(v.keys)||v.keys.length!==7||![1,2,4].includes(v.pace))return profile()
  return {...profile(),...v}
 }catch{return profile()}
}
if(gl)launch(gl)
else boot.firstChild!.textContent='WebGL 2 is unavailable. Enable graphics acceleration or use the practice archive.'
function launch(context:WebGL2RenderingContext){
 const renderer=new T.WebGLRenderer({canvas,context,antialias:true})
 const ui=new Overlay(hud),audio=new Radio()
 const keys=new Set<string>(),pointers=new Map<number,{x:number,y:number,id:string,d:number,joy:boolean}>()
 let prefs=load(),id=prefs.index,title=true,stage:Stage,m:Pilot,lost=false,fade=0,award=''
 let elapsed=0,frames=0,scale=1,bank=0,last=0,stick:number[]|null=null,assign=-1
 let started=!!prefs.rooms[id]
 let actionPane='',saveTimer=0
 function resize(){
  const w=innerWidth,h=innerHeight,k=Math.min(1.6,devicePixelRatio)
  const d=Math.min(k,Math.sqrt(1690000/(w*h)))*(prefs.low?.65:scale)
  renderer.setSize(Math.round(w*d),Math.round(h*d),false)
  hud.width=Math.round(w*k);hud.height=Math.round(h*k)
  stage.camera.aspect=w/h;stage.camera.updateProjectionMatrix()
 }
 function sound(name:string,s?){
  audio.cue(name)
  if(s&&audio.ac&&audio.mix&&prefs.fx){
   const a=audio.ac,t=a.currentTime,o=a.createOscillator(),v=a.createGain(),pan=a.createStereoPanner()
   const u=stage.project(s)
   pan.pan.value=clamp((u?2*u[0]/innerWidth-1:0),-1,1)
   o.frequency.value=name==='miss'?100:name==='snap'?820:420
   o.frequency.exponentialRampToValueAtTime(name==='miss'?55:212,t+.23)
   v.gain.setValueAtTime(.07,t);v.gain.exponentialRampToValueAtTime(.0001,t+.28)
   o.connect(v);v.connect(pan);pan.connect(audio.mix.effects);o.start();o.stop(t+.3)
  }
  if(s&&['snap','miss','up','gate','hit','send'].includes(name))
   stage.burst(s,m.time,name==='miss'?rose:name==='gate'?leaf:s.hue)
  if(name==='gate'){
   award=m.hints===0?'Unaided repair':'Circuit restored'
   if(!prefs.clears.includes(id))prefs.clears.push(id)
   for(const b of [m.hints===0?'Independent engineer':'',m.tries===1?'First ignition':'',
     m.room.get('secret').on?'Archivist':'',prefs.clears.length===missions.length?'Chief engineer':''])
    if(b&&!prefs.badges.includes(b))prefs.badges.push(b)
  }
  live.textContent=m.event&&m.playing?m.event.line:m.note+' '+m.objective
 }
 function persist(){
  if(!started){try{localStorage.setItem(saveKey,JSON.stringify(prefs))}catch{};return}
  if(!m.playing){prefs.rooms[id]=m.save();m.dirty=false}
  try{localStorage.setItem(saveKey,JSON.stringify(prefs))}catch{live.textContent='Storage unavailable • keep this tab open.'}
 }
 function clear(){keys.clear();pointers.clear();stick=null;last=0}
 function enter(i:number,restart=false){
  if(stage){stage.dispose();clear()}
  id=prefs.index=i
  if(restart)delete prefs.rooms[id]
  m=new Pilot(missions[i],prefs.rooms[i]);m.fx=sound
  stage=new Stage(m.room,i);award='';resize();fade=prefs.reduce?0:1;bank=0
 }
 function wake(){
  menu.close();actionPane='';assign=-1;clear();audio.unlock();hud.focus({preventScroll:true})
 }
 function begin(){
  title=false;started=true;wake();fade=prefs.reduce?0:.76;persist()
 }
 function page(which:string){
  if(lost)return
  clear();persist();assign=-1;actionPane=which;audio.ac?.suspend().catch(()=>{})
  menu.replaceChildren()
  const el=(type:string,v:string)=>{const n=document.createElement(type);n.textContent=v;menu.append(n);return n}
  const button=(s:string,cb:()=>void,disabled=false)=>{
   const b=el('button',s) as HTMLButtonElement;b.disabled=disabled;b.onclick=cb;return b
  }
  const text=(s:string)=>el('p',s)
  const heading=el('h1',({world:'Transit map',bag:'Field kit',menu:'Paused',settings:'Settings',help:'Pilot manual',
   restart:'Restart this deck?',wipe:'Start a new game?',final:'Foundry online'} as Record<string,string>)[which])
  heading.id='heading'
  const back=()=>{if(title)wake();else page('menu')}
  if(which==='menu'){
   text(m.room.title+'  •  '+m.objective)
   button('Resume',wake);button('Field kit',()=>page('bag'));button('Transit map',()=>page('world'))
   button('Settings',()=>page('settings'));button('Controls',()=>page('help'))
   button('Restart deck',()=>page('restart'));button('New game',()=>page('wipe'))
   button('Title',()=>{wake();title=true;stage.view=0;audio.ac?.suspend()})
   const a=el('a',' Practice archive') as HTMLAnchorElement;a.href=location.protocol==='file:'?'https://deep-learning-game.vercel.app/practice.html':'./practice.html'
  }else if(which==='world'||which==='final'){
   text(prefs.clears.length+' / '+missions.length+' decks restored  •  '+(prefs.badges.join(' · ')||'No medals yet'))
   button(which==='final'?'Return to title':'Back',()=>{wake();if(which==='final')title=true})
   let zone=''
   missions.forEach((make,j)=>{
    const r=make()
    if(r.zone!==zone){zone=r.zone;el('h2',zone)}
    const open=!j||prefs.clears.includes(j-1)||prefs.clears.includes(j)
    button((prefs.clears.includes(j)?'✓ ':open?'':'▣ ')+(j+1)+'  '+r.title,()=>{enter(j);begin()},!open)
   })
  }else if(which==='settings'){
   const toggle=(label:string,k:'music'|'fx'|'low'|'reduce'|'big')=>button(label+'  '+(prefs[k]?'On':'Off'),()=>{
    prefs[k]=!prefs[k];resize();page(which)})
   toggle('Music','music');toggle('Sound FX','fx');toggle('Low graphics','low');toggle('Reduced motion','reduce');toggle('Large prompts','big')
   button('Signal speed  ×'+prefs.pace,()=>{prefs.pace=prefs.pace===4?1:prefs.pace*2;page(which)})
   el('h2','Rebind controls')
   ;['Forward','Left','Back','Right','Use','Carry','Rotate'].forEach((name,k)=>button(name+'  '+prefs.keys[k].toUpperCase(),()=>{
    assign=k;heading.textContent='Press a free letter for '+name.toLowerCase()
   }))
   button('Default keys',()=>{prefs.keys=defaults.slice();page(which)})
   button('Back',back)
  }else if(which==='bag'){
   text(m.room.goal);text(m.hand?'Carrying '+m.room.get(m.hand).name+' '+m.room.read(m.hand):'Hands free')
   button('Return',wake);button('Request hint',()=>{wake();m.hint()})
   if(m.last&&!m.playing)button('Replay signal',()=>{wake();m.start()})
   el('h2','Locate equipment • approach only')
   for(const s of m.objects.filter(v=>v.kind!=='cache')){
    const part=m.room.at(s.id)
    button(s.name+' '+(part?part.name+' '+face(part):face(s)),()=>{wake();stage.view=0;m.focus=s.id;m.seek(s.id,'look')})
   }
   if(m.last){el('h2','Last signal');for(const e of m.last.events)text(e.line)}
   if(m.room.data.log?.length){
    el('h2','Training log')
    for(const line of m.room.data.log)text(line)
   }
  }else if(which==='help'){
   text('WASD or arrows move. Drag the floor to orbit. Wheel or pinch zooms. Click or tap to approach and use. Drag a loose module to a socket. Right click inspects. Tap empty floor to travel.')
   text('F lifts or releases. R turns a striped component or dial. E interacts. Space jumps. M shows the deck. G cycles the inspection camera. H gives a hint. Tab opens your kit. Escape pauses.')
   text('While a signal runs, use Space to hold, ← and → to step, G for a close look and P to replay. A failed machine stays assembled. Fix a part and try again.')
   text('Touch the left edge and drag to move. Use F and R beside the action key. The kit can locate equipment off camera.')
   button('Back',back)
  }else{
   text(which==='wipe'?'Replace all Foundry checkpoints on this device.':'Reset this puzzle. Your other checkpoints and medals stay safe.')
   button('Cancel',back)
   button('Confirm',()=>{if(which==='wipe')prefs=profile();enter(which==='wipe'?0:id,true);begin()})
  }
  if(!menu.open)menu.showModal()
  menu.scrollTop=0
 }
 function act(k:string){
  if(lost||menu.open)return
  audio.unlock()
  if(title){if(k==='start')begin();if(k==='settings'||k==='world')page(k);return}
  if(k==='menu'||k==='bag'){page(k);return}
  if(k==='map'){stage.view=stage.view===1?0:1;stage.yaw=0;stage.pitch=.48;stage.zoom=1}
  if(k==='zoom')stage.view=stage.view===3?0:stage.view===2?3:2
  if(k==='replay'){m.start();return}
  if(m.playing){
   if(k==='hold'||k==='use'||k==='jump')m.held=!m.held
   if(k==='prev'||k==='next')m.step(k==='prev'?-1:1)
   return
  }
  if(k==='hint')m.hint()
  if(k==='rotate')m.turn(m.near)
  if(k==='grab')m.use(m.near,'grab')
  if(k==='use')m.use()
  if(k==='jump')m.jump()
  if(k==='exit')m.seek('exit')
  if(k.startsWith('@'))m.seek(k.slice(1))
 }
 const controls:Record<string,string>={escape:'menu',tab:'bag',h:'hint',m:'map',g:'zoom',p:'replay',' ':'jump',enter:'start',arrowleft:'prev',arrowright:'next'}
 window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase()
  if(menu.open){
   if(assign>=0&&/^[a-z]$/.test(k)&&!controls[k]&&!prefs.keys.includes(k)){
    prefs.keys[assign]=k;page('settings');e.preventDefault()
   }else if(k==='tab'&&actionPane==='bag'){e.preventDefault();wake()}
   return
  }
  if(e.altKey||e.metaKey||e.ctrlKey)return
  const i=prefs.keys.indexOf(k)
  if(i===-1&&!controls[k]&&!k.startsWith('arrow'))return
  e.preventDefault();keys.add(k)
  if(!e.repeat)act(i>=4?['use','grab','rotate'][i-4]:controls[k]??'')
 })
 menu.oncancel=e=>{e.preventDefault();wake()}
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 hud.oncontextmenu=e=>e.preventDefault()
 hud.onwheel=e=>{e.preventDefault();stage.zoom=clamp(stage.zoom*Math.exp(e.deltaY*.001),.64,1.7)}
 const spread=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 const hit=(x:number,y:number)=>ui.pick(x,y)||(!m.playing&&!title?stage.pick(m,x,y):'')
 hud.onpointerdown=e=>{
  const x=e.clientX,y=e.clientY,t=hit(x,y)
  hud.setPointerCapture(e.pointerId);audio.unlock()
  const joy=!title&&!t&&e.pointerType==='touch'&&x<innerWidth*.27&&y>innerHeight*.41
  if(joy)stick=[x,y,0,0]
  pointers.set(e.pointerId,{x,y,d:0,id:t,joy})
 }
 hud.onpointermove=e=>{
  const a=pointers.get(e.pointerId)
  if(!a){hud.style.cursor=hit(e.clientX,e.clientY)?'pointer':'grab';return}
  const dx=e.clientX-a.x,dy=e.clientY-a.y,len=pointers.size===2?spread():0
  a.x=e.clientX;a.y=e.clientY;a.d+=Math.hypot(dx,dy)
  if(a.joy&&stick){
   stick[2]=clamp((a.x-stick[0])/31,-1,1);stick[3]=clamp((a.y-stick[1])/31,-1,1)
  }else if(len)stage.zoom=clamp(stage.zoom*len/Math.max(1,spread()),.64,1.7)
  else if(!title&&!a.id&&a.d>6)stage.orbit(dx,dy)
 }
 hud.onpointercancel=e=>{pointers.delete(e.pointerId);stick=null}
 hud.onpointerup=e=>{
  const a=pointers.get(e.pointerId);pointers.delete(e.pointerId)
  if(!a)return
  if(a.joy)stick=null
  const x=e.clientX,y=e.clientY,dest=hit(x,y)
  if(a.id.startsWith('@')&&e.button===2){m.seek(a.id.slice(1),'look');return}
  if(a.d<10){if(a.id)act(a.id)
   else if(!title&&!m.playing){const pos=stage.floor(x,y);if(pos)m.go(pos.x,pos.z)}
  }else if(a.id.startsWith('@')&&dest.startsWith('@')&&a.id!==dest)m.seek(a.id.slice(1),'use',dest.slice(1))
 }
 const suspend=()=>{if(!title&&!menu.open&&!lost)page('menu')}
 window.addEventListener('blur',suspend)
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();suspend();lost=true;boot.hidden=false;boot.firstChild!.textContent='Restoring graphics…'})
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;resize();boot.hidden=true})
 window.addEventListener('pagehide',e=>{persist();if(!e.persisted){stage.dispose();renderer.dispose();audio.ac?.close()}})
 const axis=(j:number,k:string)=>Number(keys.has(prefs.keys[j])||keys.has(k))
 function frame(now:number){
  requestAnimationFrame(frame)
  if(lost||menu.open)return
  const dt=last?clamp((now-last)/1000,0,.1):0
  last=now;bank+=dt
  const x=stick?.[2]||axis(3,'arrowright')-axis(1,'arrowleft')
  const z=stick?.[3]||axis(2,'arrowdown')-axis(0,'arrowup')
  const a=stage.view===0?stage.yaw:0,s=Math.sin(a),c=Math.cos(a)
  while(bank>=1/60){
   if(!title)m.update(1/60,x*c+z*s,z*c-x*s,prefs.pace)
   else m.time+=1/60
   bank-=1/60
  }
  if(m.next){
   m.next=false;persist()
   if(id===missions.length-1){hud.dataset.waypoint='';hud.dataset.scene='complete';sound('win');page('final');return}
   enter(id+1)
  }
  fade=Math.max(0,fade-dt*2.6)
  stage.animate(m,dt,prefs.reduce,title)
  renderer.render(stage.scene,stage.camera)
  ui.draw(m,stage,id,missions.length,title,started,fade,prefs.keys,prefs.big,stick,award)
  if(!title)audio.drive(Math.hypot(m.p.vx,m.p.vz),prefs.music,prefs.fx)
  saveTimer+=dt
  if(!title&&!m.playing&&(m.dirty||saveTimer>2)){persist();saveTimer=0}
  const status={scene:title?'title':m.playing?'trace':m.won?'clear':'walk',deck:id,hand:m.hand,
   near:m.near?.id??'',frame:m.frame,hold:m.held,waypoint:m.target?.id??'',mounted:m.room.items.filter(v=>v.mount).length}
  for(const [k,v] of Object.entries(status))if(hud.dataset[k]!==String(v))hud.dataset[k]=String(v)
  boot.hidden=true
  if(dt>0){frames++;elapsed+=dt}
  if(frames===90){
   const rate=frames/elapsed
   const next=rate<30?Math.max(.56,scale-.15):rate>54?Math.min(1,scale+.08):scale
   if(next!==scale){scale=next;resize()}
   frames=elapsed=0
  }
 }
 enter(id);requestAnimationFrame(frame)
}
