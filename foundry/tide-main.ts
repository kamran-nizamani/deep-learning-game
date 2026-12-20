import * as T from '../engine/three.module.min.js'
import {Clock,tau,clamp,type Part} from './tide-clock.ts'
import {V} from './tide-kit.ts'
import {Sea} from './tide-sea.ts'
import {tower} from './tide-tower.ts'
import {Machine} from './tide-machine.ts'
import {Keeper} from './tide-pilot.ts'
import {Sound} from './tide-audio.ts'
const el=(id:string)=>document.getElementById(id)!
const canvas=el('world') as HTMLCanvasElement,menu=el('menu') as HTMLDialogElement,hint=el('hint'),pause=el('pause')
if(/^#practice\/\d+$/.test(location.hash))location.replace('./practice.html'+location.hash)
const gl=canvas.getContext('webgl2',{alpha:false,antialias:true})
if(!gl)el('start').textContent='The lantern needs WebGL 2. Enable hardware acceleration and reload.'
else launch(gl)
function launch(context:WebGL2RenderingContext){
 const renderer=new T.WebGLRenderer({canvas,context,alpha:false,antialias:true})
 const camera=new T.PerspectiveCamera(64,1,.035,230),scene=new T.Scene()
 scene.add(camera)
 // Edge falloff and fine film grain in a single overlay pass.
 const grade=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 v;void main(){vec2 uv=v-.5;float grain=fract(sin(dot(gl_FragCoord.xy,vec2(4.5,78.2)))*4567.);gl_FragColor=vec4(.009,.017,.023,.027*grain+.44*smoothstep(.055,.55,dot(uv,uv)));}',
  depthTest:false,depthWrite:false,transparent:true
 }))
 grade.frustumCulled=false;grade.renderOrder=100;camera.add(grade)
 scene.background=new T.Color(0x233f48)
 scene.fog=new T.FogExp2(0x29404a,.009)
 const c=new Clock(),p=new Keeper(c),sound=new Sound()
 const sea=new Sea(scene),fire=tower(scene),machine=new Machine(scene,camera)
 let clean=location.search.includes('clean')||location.hash==='#clean',low=false,caption=false
 let last=0,acc=0,hold=false,lookSpeed=1,lost=false,zoom=0,short='',until=0
 let touch=matchMedia('(pointer:coarse)').matches
 p.still=matchMedia('(prefers-reduced-motion:reduce)').matches
 const held=new Set<string>()
 let pointer:{x:number,y:number,sx:number,sy:number,id:Part|null,d:number,at:number}|null=null
 const recall=()=>{held.clear();pointer=null;hold=false;last=0}
 function resize(){
  camera.aspect=innerWidth/innerHeight;p.portrait=camera.aspect<.85
  const scale=Math.min(devicePixelRatio,1.55,Math.sqrt((low?560000:1320000)/innerWidth/innerHeight))
  renderer.setSize(Math.ceil(innerWidth*scale),Math.ceil(innerHeight*scale),false)
 }
 resize();addEventListener('resize',resize)
 function cue(id:string){
  const far=Math.hypot(p.x+1,p.z-.68,p.y)
  const local=['clunk','tick','wind','seat','pull','jam','lid','ratchet'].includes(id)
  const pan=local?clamp(((-1-p.x)*Math.cos(p.yaw)-(.68-p.z)*Math.sin(p.yaw))/Math.max(1,far),-.9,.9):0
  sound.play(id,pan,local?Math.min(1,3/(1+far)):.86)
  if(caption&&['reply','bell','clunk','pass','seat','jam'].includes(id)){
   short=({reply:'A horn answers across the water',bell:'Four-second regulator bell',clunk:'A tooth skips',pass:'Light sweeps over the harbor',seat:'Metal locks into place',jam:'Empty shaft rattles'})[id]!
   until=c.time+.87
  }
 }
 c.cue=cue
 const positions:{[key:string]:number[]}={
  case:[-1,1.32,1.36,.876],shaft:[-1,1.49,1.13,.54],spare:[-2.45,1.42,.99,.535],
  crank:[.355,1.28,1.16,.46],walk:[1.95,1.52,-4.8,1.28]
 }
 const ray=new T.Raycaster()
 const xy=(x:number,y:number)=>new T.Vector2(x*2/innerWidth-1,1-y*2/innerHeight)
 function pick(x:number,y:number):Part|null{
  if(p.stairs)return 'stairs'
  if(p.outside&&y>innerHeight*.70)return 'return'
  ray.setFromCamera(xy(x,y),camera)
  let best=1.32,hit:Part|null=null
  if(p.z>1.6&&p.z<4.1){
   for(const id of [c.open?'shaft':'case','spare','crank']){
    const [a,b,z,r]=positions[id]
    const at=ray.ray.intersectPlane(new T.Plane(V(0,0,1),-z),V())
    if(!at)continue
    const d=Math.hypot(at.x-a,at.y-b)/r
    if(d<best){best=d;hit=id as Part}
   }
   if(hit)return hit
   if(c.open&&y>innerHeight*.86){
    const at=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-.27),V())
    if(at&&Math.abs(at.x+1)<.87&&at.z<3.16&&at.z>1.32)return 'case'
   }
  }
  if(c.running&&p.bench&&(x>innerWidth*.89||y<innerHeight*.25))return 'walk'
  const door=ray.ray.intersectPlane(new T.Plane(V(0,0,1),4.8),V())
  if(door&&door.x>.37&&door.x<3.49&&door.y<3.93&&door.y>-.47)return p.outside?'return':'walk'
  if(!p.outside&&p.z> -5.1&&ray.ray.direction.z<-.45&&c.running&&ray.ray.direction.x>-.25)return 'walk'
  if(p.outside&&ray.ray.direction.z>.1)return 'return'
  return null
 }
 function interact(x:number,y:number){
  const k=pick(x,y)
  if(k){p.use(k);return}
  if(p.outside)return
  const at=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V())
  if(at)p.approach(at.x,at.z)
  else if(c.running)p.use('walk')
 }
 function expected():Part{
  if(p.stairs)return 'stairs'
  if(p.outside)return 'return'
  if(c.running&&(!p.bench||!c.wrong))return 'walk'
  if(!p.bench)return 'return'
  if(!c.open&&c.shaft===12)return 'case'
  if(c.shaft===12)return 'shaft'
  if(!c.shaft&&c.hand!==24)return 'spare'
  if(!c.shaft)return 'shaft'
  return 'crank'
 }
 function use(){
  const id=pick(innerWidth/2,innerHeight/2)
  if(p.outside)p.use('return')
  else if(id)p.use(id)
  else if(!p.bench)p.use('return')
 }
 function centerView(){
  zoom=0
  if(p.stairs){p.look=p.tilt=0;return}
  const yaw=p.outside?Math.atan2(p.x-1.98,p.z+71):Math.atan2(p.x+1,p.z-.68)
  p.face(yaw,p.outside?-.092:0)
 }
 function controls(){
  recall();sound.ac?.suspend().catch(()=>{})
  menu.replaceChildren()
  const add=(tag:string,s:string)=>{const n=document.createElement(tag);n.textContent=s;menu.append(n);return n}
  const button=(name:string,fn:()=>void)=>add('button',name).onclick=fn
  add('h1','Tidewright')
  add('p','WASD moves. Drag to look or use the arrow keys. E handles the part at the center of your view. Hold Space to wind. Tap the stairs, the brasswork or the open arch to approach. Tap the lower edge of the balcony to return.')
  add('p','Match two flash intervals to the four-second bell. Listen from the balcony. H hides all prompts. Hold two fingers on the screen or press Escape for this menu.')
  button('Resume',resume)
  button(p.outside?'Look toward the harbor   ·   C':'Center view   ·   C',()=>{centerView();resume()})
  button('Restart Tidewright',()=>location.reload())
  const campaign=add('a','Play Neural Foundry') as HTMLAnchorElement
  campaign.href='./index.html'
  function toggle(title:string,v:boolean,fn:()=>void){button(title+'   ·   '+(v?'on':'off'),()=>{fn();controls()})}
  toggle('Hints',!clean,()=>{clean=!clean});toggle('Sound captions',caption,()=>{caption=!caption})
  toggle('Reduced motion',p.still,()=>{p.still=!p.still})
  toggle('Lower resolution',low,()=>{low=!low;resize()})
  button('Look sensitivity   ·   '+lookSpeed+'×',()=>{lookSpeed=lookSpeed===1?1.5:lookSpeed===1.5?.65:1;controls()})
  ;['Weather','Effects','Music'].forEach((s,i)=>toggle(s,sound.levels[i],()=>{sound.levels[i]=!sound.levels[i];sound.sync()}))
  if(!menu.open)menu.showModal()
 }
 function resume(){menu.close();recall();sound.start();canvas.focus()}
 pause.onclick=controls;menu.oncancel=e=>{e.preventDefault();resume()}
 addEventListener('blur',()=>{recall();if(!menu.open&&!lost)controls()})
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
  if(menu.open)return
  sound.start();touch=e.pointerType==='touch'
  if(!e.isPrimary){controls();return}
  canvas.setPointerCapture(e.pointerId)
  const x=e.clientX,y=e.clientY,id=pick(x,y)
  pointer={x,y,sx:x,sy:y,id,d:0,at:c.time}
  if(id==='crank'&&p.bench){c.act(id);hold=true}
 }
 canvas.onpointermove=e=>{
  const x=e.clientX,y=e.clientY,a=pointer
  if(!a){canvas.style.cursor=pick(x,y)?'pointer':'grab';return}
  const dx=x-a.x,dy=y-a.y
  a.x=x;a.y=y;a.d+=Math.hypot(dx,dy)
  if(a.d>7&&!hold){
   p.orbit(dx*lookSpeed*.0046,dy*lookSpeed*.0046)
  }
 }
 canvas.onpointercancel=()=>{pointer=null;hold=false}
 canvas.onpointerup=e=>{
  if(pointer&&!hold&&pointer.d<10)interact(pointer.sx,pointer.sy)
  pointer=null;hold=false
 }
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom-e.deltaY*.02,0,19)}
 addEventListener('keydown',e=>{
  if(menu.open||e.altKey||e.ctrlKey||e.metaKey)return
  const k=e.key.toLowerCase()
  if(!['w','s','a','d','arrowup','arrowdown','arrowleft','arrowright','e','f','h','c',' ','escape','shift','r','q'].includes(k))return
  e.preventDefault();sound.start();held.add(k)
  if(e.repeat)return
  if(k==='escape')controls()
  if(k==='h')clean=!clean
  if(k==='c')centerView()
  if(k==='e'||k==='f')use()
  if(k===' '&&p.bench)c.act('crank')
  if(k==='r')p.use('return')
  if(k==='q')p.use('walk')
 })
 addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
 const key=(k:string)=>+held.has(k)
 let stepCount=0,inspect=0
 function simulate(dt:number){
  if((hold||held.has(' '))&&p.bench)c.act('crank')
  if(key('arrowleft')||key('arrowright')||key('arrowup')||key('arrowdown'))
   p.orbit((key('arrowright')-key('arrowleft'))*dt*1.49,(key('arrowdown')-key('arrowup'))*dt)
  const answered=c.won
  p.travel(dt,key('w')-key('s'),key('d')-key('a'),!!key('shift'))
  if(!answered&&c.won)centerView()
  if(stepCount%480===0)cue('bell')
  if(stepCount%1788===560)cue('thunder')
  if(stepCount%1440===120&&!c.won)cue('bar')
  stepCount++
 }
 function guidance(){
  const off=clean||c.won
  pause.hidden=clean
  const e=touch?'Tap':'E  ·'
  const s=off?'':c.time<until?short:p.path.length||p.climbing?'':p.stairs?(touch?'Tap the stairs to climb':'W  ·  Climb toward the clack     /     H  ·  Hide hints'):
   p.outside?(c.wrong?'The beam outruns the bell.':!c.running?'The weight has run down.':c.watch.ready?'':'Listen for the answering lantern.')+(touch?'   Tap low to return.':'   R  ·  Return'):
   !p.bench?(c.running?'Follow the light through the arch':'Follow the sound back to the brasswork'):
   c.running&&!c.wrong?(touch?'Tap the open arch to step outside':'Q  ·  Step onto the balcony'):
   c.wrong&&c.shaft===12&&!c.open?e+' open the brass case. The beam is too fast.':
   ({case:e+' open the brass case',shaft:c.shaft?e+' pull the chipped wheel':e+' seat the wheel on the shaft',
   spare:touch?'Tap the large wheel on the left':'Click the large wheel on the left',crank:touch?'Tap or hold the red handle to wind':'Space  ·  Wind the red handle',walk:'',return:'',stairs:''})[expected()]
  if(hint.textContent!==s)hint.textContent=s
 }
 function draw(dt:number){
  const bob=p.still?0:.024*p.moving*Math.sin(p.stride*tau)
  const look=c.running&&p.bench&&!p.pending&&p.z>2.77&&Math.abs(p.x+1)<.52&&Math.abs(p.yaw)<.1&&Math.abs(p.pitch)<.1&&zoom===0?1:0
  inspect+=(look-inspect)*(p.still?1:1-Math.exp(-dt*2.25))
  camera.position.set(p.x,p.y+1.61+bob+inspect*.18,p.z+inspect*.35)
  camera.rotation.set(p.pitch+inspect*.18,p.yaw-inspect*.095,0,'YXZ')
  const fov=clamp(2*Math.atan(Math.tan(64*Math.PI/360)*1.27/camera.aspect)*180/Math.PI,64,126)-zoom+inspect*8
  if(camera.fov!==fov){camera.fov=fov}
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  sea.update(c,dt,p.still);machine.update(c,c.time,p.still)
  fire.intensity=2.45+.12*Math.sin(c.time*7.7)
  if(sound.bus)sound.bus.rain.gain.setTargetAtTime(p.outside?.086:.019,sound.ac!.currentTime,.34)
  renderer.render(scene,camera);guidance()
  const state={zone:p.stairs?'spiral':p.outside?'balcony':p.bench?'bench':'gallery',shaft:c.shaft,hand:c.hand,spare:c.spare,lid:c.open,lit:c.running,reply:c.won,gaps:c.watch.gaps.map(v=>v.toFixed(2)).join(','),walking:!!p.path.length||p.climbing}
  for(const [k,v] of Object.entries(state))if(canvas.dataset[k]!==String(v))canvas.dataset[k]=String(v)
 }
 function frame(ms:number){
  requestAnimationFrame(frame)
  if(lost||menu.open)return
  const dt=last?clamp((ms-last)/1000,0,.15):0
  last=ms;acc+=dt
  while(acc>=1/120){simulate(1/120);acc-=1/120}
  draw(dt)
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;controls()})
 canvas.addEventListener('webglcontextrestored',()=>{lost=false;resize()})
 draw(0);el('start').remove();requestAnimationFrame(frame)
}
