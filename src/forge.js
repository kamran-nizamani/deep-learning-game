import {create,restore,route,trace,clue,linked,tides,clamp,passes} from './forge-core.js'
import {painter} from './forge-view.js'
import {soundscape} from './forge-audio.js'

const $=s=>document.querySelector(s)
const root=$('#game'),pins=$('#pins'),live=$('#live'),panel=$('dialog')
const view=painter($('canvas'))
const saveKey='signal-forge-1'
let g=create(),geo,history=[],drag=null,ac,mix,bar=0,beat=0,stored=true
let elapsed=0,prev=0,clock=0,dirty=true,slow=0,lastDraw=0
const ui={select:-1,hover:'',highlight:-1,phase:-1,running:false,fraction:0,marks:[],message:'',error:false,
 muted:false,effects:4,ambience:2,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,vibration:false,drag:null}
try{
 const data=JSON.parse(localStorage.getItem(saveKey))
 if(data){
   g=restore(data.g)
   for(const k of ['muted','vibration','reduce'])if(typeof data[k]==='boolean')ui[k]=data[k]
   for(const k of ['effects','ambience'])if(Number.isInteger(data[k]))ui[k]=clamp(data[k],0,4)
 }
}catch{stored=false}
function save(){
 const {muted,vibration,reduce,effects,ambience}=ui
 try{localStorage.setItem(saveKey,JSON.stringify({g,muted,vibration,reduce,effects,ambience}));stored=true}catch{stored=false}
}
function wake(){
 if(ui.muted||document.hidden)return
 try{
   if(!ac&&window.AudioContext){ac=new AudioContext();mix=soundscape(ac);mix.set(ui)}
   if(ac?.state==='suspended')ac.resume().catch(()=>{})
 }catch{ui.muted=true}
}
function sound(name){if(mix&&!ui.muted)mix.play(name)}
function say(s='',error=false){
 ui.message=s;ui.error=error;dirty=true
 const t=trace(g)
 live.textContent=(s||'Connect both sensors and tune the gains.')+' Tide '+(g.tide+1)+'. A '+t.a+' B '+t.b+'. Goal '+t.goal+'. '+(linked(g)?'Products '+t.p+' and '+t.q+'. Sum '+t.s+', bias '+g.weights[2]+', ReLU '+t.z+' gives '+t.y+'.':'Circuit open.')
}
function clearTrace(){
 ui.phase=-1;ui.running=false;ui.marks=[];ui.fraction=0;elapsed=0;ui.select=-1;ui.highlight=-1
}
function checkpoint(){
 history.push({weights:[...g.weights],links:[...g.links]})
 if(history.length>60)history.shift()
}
function edit(){
 clearTrace();g.cleared=false;say();save()
}
function attach(i,j){
 if(j>=0&&g.links[1-i]===j){say('Socket busy. Use the empty ring.',true);sound('fail');return}
 if(g.links[i]===j){ui.select=-1;say();return}
 checkpoint();route(g,i,j);edit()
 sound(j<0?'pick':'dock')
 if(j>=0&&ui.vibration&&navigator.vibrate)navigator.vibrate(20)
 say(j<0?'Lead released. Tap its plug to reconnect.':linked(g)?'Circuit closed. Turn the wheels to match all tides.':'One lead in. Wire the second sensor.')
}
function tune(i,n,remember=true){
 const v=clamp(n,-3,3)
 if(g.weights[i]===v){if(remember)say('End of travel. Turn the other way.',true);return}
 if(remember)checkpoint()
 g.weights[i]=v;edit();sound('turn')
 if(!linked(g))say('Wire both leads to transmit.')
 else{
   const t=trace(g)
   say(t.z<0?'Negative sum. ReLU holds the lamp at zero.':'Preview '+t.y+'   /   Goal '+t.goal+'   ·   One build for all tides.')
 }
}
function phase(n){
 const t=trace(g)
 ui.phase=n;ui.fraction=0;elapsed=0
 sound(n===4&&t.z<=0?'block':'step'+n)
 say(['A × gain sends '+t.p,'B × gain sends '+t.q,'Both signals combine to '+t.s,'Add bias once. Gate receives '+t.z,t.z<0?'ReLU blocks '+t.z+'. Lamp stays dark.':'ReLU passes '+t.y+'. Target '+t.goal+'.'][n])
}
function advance(){
 if(ui.phase<4){phase(ui.phase+1);return}
 const t=trace(g)
 ui.marks[g.tide]=t.ok
 if(!t.ok){
   ui.phase=-1;ui.running=false;sound('fail')
   const tip=t.a===0&&t.b===0?'Only bias acts here.':t.z<0?'The gate blocked a negative sum.':t.y>t.goal?'Reduce the signal.':'Raise the signal.'
   say('Lamp '+t.y+' / goal '+t.goal+'. '+tip,true);save();return
 }
 if(g.tide+1<tides(g).length){g.tide++;phase(0);save();return}
 if(ui.marks.filter(Boolean).length!==tides(g).length||!passes(g)){
   ui.phase=-1;ui.running=false;say('Reading checked. Send a full run to test all tides.');return
 }
 g.cleared=true;ui.running=false;ui.phase=-1;history=[];save()
 say(g.level?'Channel open! All four tides matched.':'Harbour lit! Rewire for storm conditions.')
 sound(g.level?'win':'pass')
}
function restart(level,mirror){
 g=create(level,mirror);clearTrace();history=[];say(level?'Storm shift. Reconnect for four new tides.':'');save()
}
function action(id){
 wake()
 const n=Number(id.at(-1))
 dirty=true
 if(id==='mute'){ui.muted=!ui.muted;mix?.set(ui);wake();save();return}
 if(id==='pause'||id==='help'||id==='hint'||id==='inspect'){openPanel(id);return}
 if(id.startsWith('tide')){
   clearTrace();g.tide=n;say(g.cleared?'All lights matched. Inspect any tide.':'Compare this reading with its target.');save();return
 }
 if(id.startsWith('source')){
   if(g.links[n]!==-1)attach(n,-1)
   else{
     ui.select=ui.select===n?-1:n;sound('pick')
     say(ui.select<0?'':'Tap an empty ring beside Σ.')
   }
   return
 }
 if(id.startsWith('port')){
   if(ui.select>=0)attach(ui.select,n)
   else if(g.links.includes(n))attach(g.links.indexOf(n),-1)
   else say('Take a plug from A or B first.')
   return
 }
 if(id.startsWith('inc')||id.startsWith('dec')){tune(n,g.weights[n]+(id.startsWith('inc')?1:-1));return}
 if(id.startsWith('dial')){say('Drag up or down, or turn with − and +.');return}
 if(id==='undo'){
   const prior=history.pop()
   if(prior){Object.assign(g,prior);edit();sound('turn');say('Last change undone.')}
   else say('No more changes to undo.')
   return
 }
 if(!linked(g)){say('Open circuit. Connect both leads first.',true);sound('fail');return}
 if(id==='run'&&g.cleared){restart(g.level?0:1,g.level?!g.mirror:g.mirror);sound('dock');return}
 if(id==='next'||id==='back'){
   ui.running=false
   if(id==='next'&&ui.phase===4){ui.phase=-1;say('Trace finished. Send to test the whole circuit.');return}
   phase(clamp(ui.phase+(id==='next'?1:-1),0,4));return
 }
 if(id==='run'){
   if(ui.running){ui.running=false;say('Signal held. Step or resume.');return}
   if(ui.phase<0||(!ui.marks.length&&g.tide>0)){
     g.tide=0;ui.marks=[];g.attempts++;sound('send');phase(0);save()
   }
   ui.running=true
 }
}
function openPanel(id){
 ui.running=false;dirty=true
 const help=id==='help',hint=id==='hint'
 if(hint){
   g.hints=Math.min(5,g.hints+1);g.assisted=true;ui.highlight=g.hints<3?0:2;save()
 }
 const button=(act,label)=>'<button data-menu="'+act+'">'+label+'</button>'
 const lens=id==='inspect'
 const title=lens?'Signal microscope':help?'Pilot’s notebook':hint?'Hint '+g.hints+' of 5':'Workshop paused'
 let body=''
 if(lens){
   const t=trace(g)
   body=linked(g)?`<p>Tide ${g.tide+1} · Target ${t.goal} light units</p>
   <div style="font-size:1.25rem;line-height:1.65">
   A &nbsp; ${t.a} × (${g.weights[0]}) = ${t.p}<br>
   B &nbsp; ${t.b} × (${g.weights[1]}) = ${t.q}<br>
   Sum &nbsp; ${t.p} + (${t.q}) = ${t.s}<br>
   Bias &nbsp; ${t.s} + (${g.weights[2]}) = ${t.z}<br>
   ReLU &nbsp; max(0, ${t.z}) = ${t.y}</div>
   <p>${t.z<0?'The signal reached the gate. Its negative value was clamped to zero.':'The signal passed without a change in magnitude.'}</p>
   <code>const z = dot([A, B], weights) + bias<br>const lamp = Math.max(0, z)</code>`:
     '<p>The circuit is open. Connect both leads to see the weighted sum and gate.</p>'
 }else if(help){
   body='<p>Guide the ships with one set of gains for every tide. The two digits on a tide are A and B. Its goal is lamp brightness.</p><p>Drag a gold plug to an empty ring beside Σ or tap the two ends. Tap a connected plug to remove it. Turn wheels by dragging vertically, with − and +, or with the arrow keys on a wheel.</p><p>Each gain scales its own input. Bias shifts every sum. A negative sum cannot shine. ReLU returns zero there.</p><code>z = A × wA + B × wB + bias<br>lamp = max(0, z)</code><p>Choose a tide and tap Σ to magnify the calculation, then step through its five operations. Send pulse tests the entire build. Use Tab and Enter, P to pause, H for hints and M for sound.</p><small>Signal Isles · Original scenery, instruments and synthesized sounds. Local progress only.</small>'
 }else if(hint){
   body='<p>'+clue(g)+'</p><p>Help is recorded as guided practice. Fresh runs start without hints.</p>'
 }else{
   body='<p>'+(!stored?'Storage unavailable. This run stays in memory.':'Saved on this device.')+' '+g.attempts+' full runs started. '+(g.assisted?'Guided practice.':'No hints used.')+'</p><p>Change each volume in four steps. Zero is silent.</p>'
 }
 panel.innerHTML='<small>BEACON FORGE   /   SIGNAL ISLES</small><h1 id="title">'+title+'</h1>'+body+'<section>'+button('close','Back to forge')+
 (hint?(g.hints<5?button('hint','Next hint'):button('fresh','Fresh practice')):lens?button('read','Next reading'):help?button('inspect','Inspect Σ'):button('help','Controls & theory')+
 button('effects','Effects '+ui.effects+'/4')+button('ambience','Ambience '+ui.ambience+'/4')+button('mute',ui.muted?'Unmute':'Mute')+
 button('reduce',ui.reduce?'Motion reduced':'Full motion')+(navigator.vibrate?button('vibration',ui.vibration?'Vibration on':'Vibration off'):'')+
 button('restart','Restart tide set')+button('fresh','Fresh practice')+
 (location.protocol==='file:'?'':'<a href="./">Campaign</a><a href="./reef.html">Prism Reef</a>'))+'</section>'
 if(!panel.open)panel.showModal()
}
panel.addEventListener('click',e=>{
 const id=e.target.dataset.menu
 if(!id)return
 if(['effects','ambience','reduce','vibration','mute'].includes(id)){
   if(id==='effects'||id==='ambience')ui[id]=(ui[id]+1)%5
   else if(id==='mute')ui.muted=!ui.muted
   else ui[id]=!ui[id]
   mix?.set(ui);wake();sound('turn');save();openPanel('pause');panel.querySelector('[data-menu="'+id+'"]').focus()
 }else if(id==='read'){
   action('tide'+((g.tide+1)%tides(g).length));openPanel('inspect')
 }else if(['hint','help','inspect'].includes(id))openPanel(id)
 else{
   panel.close()
   if(id==='restart'||id==='fresh')restart(g.level,id==='fresh'?!g.mirror:g.mirror)
 }
})
function coords(e){
 const r=root.getBoundingClientRect()
 return [e.clientX-r.left,e.clientY-r.top]
}
function target(e){return e.target.dataset.id}
pins.addEventListener('click',e=>{
 const id=target(e)
 if(!id)return
 if(e.detail&&e.target.hasAttribute('data-grab'))return
 action(id)
})
pins.addEventListener('pointerdown',e=>{
 const id=target(e)
 if(!id||!e.target.hasAttribute('data-grab')||drag||e.button!==0)return
 wake();e.target.setPointerCapture(e.pointerId)
 const [x,y]=coords(e),n=Number(id.at(-1))
 drag={pointer:e.pointerId,id,n,x,y,moved:false,init:g.weights[n]}
})
pins.addEventListener('pointermove',e=>{
 if(ui.hover!==target(e)){ui.hover=target(e);dirty=true}
 if(!drag||drag.pointer!==e.pointerId)return
 const [x,y]=coords(e),{id,n}=drag
 if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<6)return
 if(id.startsWith('source')){
   ui.select=n;ui.drag={source:n,x,y};dirty=true
 }else{
   if(!drag.moved)checkpoint()
   tune(n,drag.init+Math.round((drag.y-y)/22),false)
 }
 drag.moved=true
})
function endDrag(e){
 if(!drag||drag.pointer!==e.pointerId)return
 const {id,n,moved}=drag
 drag=null;ui.drag=null;dirty=true
 if(e.type!=='pointerup'){ui.select=-1;return}
 if(!moved){action(id);return}
 if(id.startsWith('source')){
   const [x,y]=coords(e)
   const nearest=geo.ports.map(([u,v],i)=>[Math.hypot(u-x,v-y),i]).sort((a,b)=>a[0]-b[0])[0]
   if(nearest[0]<Math.max(32,geo.r*.68))attach(n,nearest[1])
   else{ui.select=-1;say('Lead returned. Aim for an empty ring.')}
 }
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])pins.addEventListener(type,endDrag)
window.addEventListener('keydown',e=>{
 if(panel.open||e.metaKey||e.ctrlKey||e.altKey)return
 const id=target(e)||''
 if(id.startsWith('dial')&&e.key.startsWith('Arrow')){
   e.preventDefault();action((['ArrowUp','ArrowRight'].includes(e.key)?'inc':'dec')+id.at(-1));return
 }
 const key={p:'pause',Escape:'pause',m:'mute',h:'hint',u:'undo',r:'run','?':'help',ArrowRight:'next',ArrowLeft:'back'}[e.key]
 if(key&&!e.repeat){e.preventDefault();action(key)}
})
const nodes=new Map()
function draw(){
 const hits=view.paint(g,ui,clock,dirty)
 if(!hits||!dirty)return
 for(const {id,title,x,y,width,height,grab} of hits){
   let el=nodes.get(id)
   if(!el){
     el=document.createElement('button');el.dataset.id=id
     if(grab)el.dataset.grab='true'
     pins.append(el);nodes.set(id,el)
   }
   if(el.getAttribute('aria-label')!==title)el.setAttribute('aria-label',title)
   const css='left:'+x+'px;top:'+y+'px;width:'+width+'px;height:'+height+'px'
   if(el.dataset.pos!==css){el.style.cssText=css;el.dataset.pos=css}
 }
 for(const [k,b] of nodes)if(!hits.some(hit=>hit.id===k)){b.remove();nodes.delete(k)}
 root.dataset.tide=g.tide;root.dataset.level=g.level;root.dataset.phase=ui.phase
 root.dataset.clear=g.cleared;root.dataset.links=g.links.join(',');root.dataset.gains=g.weights.join(',')
 root.dataset.running=ui.running;root.dataset.light=trace(g).y
 dirty=false
}
function resize(){
 geo=view.resize(root.clientWidth,root.clientHeight);dirty=true;draw()
}
function loop(ts){
 const dt=prev?clamp((ts-prev)/1000,0,.12):0;prev=ts
 if(!panel.open&&!document.hidden){
   clock+=dt
   if(mix&&!ui.muted&&ac.currentTime>=beat){mix.bar(ac.currentTime,bar++);beat=ac.currentTime+3.2}
   if(ui.running){
     elapsed+=dt;ui.fraction=elapsed/.41
     if(elapsed>=.41){
       const left=elapsed-.41
       advance()
       elapsed=ui.running?left:0
       ui.fraction=elapsed/.41
     }
   }
   slow=clamp(slow+(dt>.028?1:-.25),0,40)
   if(dirty||(!ui.reduce&&ts-lastDraw>(slow>18?31:0))){draw();lastDraw=ts}
 }else if(dirty)draw()
 requestAnimationFrame(loop)
}
window.addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{
 prev=0
 if(document.hidden){save();if(ui.running)openPanel('pause');ac?.suspend().catch(()=>{})}
 else if(ac)wake()
})
panel.addEventListener('close',()=>{prev=0;dirty=true})
say(g.cleared?'Channel secured. Continue or explore the wiring.':'')
resize();requestAnimationFrame(loop)
