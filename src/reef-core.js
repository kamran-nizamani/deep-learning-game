import {scan,edge} from './math.js'

export const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export const ease=(x)=>{x=clamp(x,0,1);return x*x*(3-2*x)}
export const bearing=i=>[i%3-1,Math.floor(i/3)-1]
export const targetZ=[-18,-40]
export const duration=1.45
export const signed=n=>n>0?'+'+n:String(n).replace('-','−')

// New grayscale scenes. The scanner and the flight course both use the
// same unflipped kernel as the course's stride-one edge detector.
export function survey(index=0){
 const a=[
  [[1,1,4,4,3],[0,1,8,4,2],[0,2,9,5,1],[2,1,7,3,0],[3,2,4,4,2]],
  [[4,6,1,8,6],[5,8,2,7,6],[6,9,0,6,7],[7,7,1,4,8],[6,4,3,3,9]],
  [[3,5,4,0,1],[2,7,6,1,2],[0,8,9,0,3],[1,5,8,2,2],[0,3,9,3,1]]
 ][index%3]
 const image=index%6>=3?a.map(row=>row.map(x=>9-x)):a
 return {image,kernel:edge,field:scan(image,edge,1,0)}
}
export function createRun(index=0){
 return {...survey(index),index,mode:'survey',time:0,entered:0,pos:4,x:0,z:0,vx:0,vz:0,
   cells:Array(9).fill(null),relays:[],pass:0,pulse:null,action:false,
   flash:0,miss:0,message:'',until:0,events:[],last:-1,hold:0,hover:0,flightTime:0}
}
export const elapsed=g=>g.time-g.entered
export const mapped=g=>g.cells.filter(x=>x!==null).length
export const settled=g=>{
 const [x,z]=bearing(g.pos)
 return Math.hypot(x*2-g.x,z*2-g.z)<.07
}
export const docked=g=>['survey','relay'].includes(g.mode)
export function select(g,i){
 if(!docked(g)||g.pulse||!Number.isInteger(i)||i<0||i>8||i===g.pos)return
 g.pos=i;g.message='';g.events.push('slide')
}
export function move(g,dx,dz){
 const [x,z]=bearing(g.pos)
 select(g,4+clamp(x+dx,-1,1)+3*clamp(z+dz,-1,1))
}
function transition(g,m){
 g.mode=m;g.entered=g.time;g.message='';g.action=false;g.hold=0;g.events.push(m)
}
function message(g,s,secs=2){
 g.message=s;g.until=g.time+secs
}
export function destination(g,n=g.pass){
 const i=g.relays[n]
 if(i==null)return null
 return {x:bearing(i)[0]*6,z:targetZ[n],value:g.cells[i]}
}
export function trigger(g){
 if(!docked(g)||g.pulse)return
 if(!settled(g)){g.action=true;return}
 const i=g.pos
 if(g.mode==='survey'){
   if(g.cells[i]!==null){
     message(g,'Already charted. Fly to an empty square.');return
   }
   g.pulse={i,t:0,row:-1};g.message='';g.events.push('start')
 }else{
   const up=!g.relays.length
   const value=g.cells[i],goal=(up?Math.max:Math.min)(...g.cells)
   if(value!==goal){
     g.miss=1;g.events.push('miss')
     const reason=value===0?'Flat signal':value>0?'Rising edge':'Falling edge'
     message(g,reason+'  '+signed(value)+'   /   Find the '+(up?'highest positive':'lowest negative')+' value.',3)
     return
   }
   g.relays.push(i);g.events.push('lock');g.flash=1;g.message=''
   if(g.relays.length===2)transition(g,'launch')
 }
}
function flight(g,dt,stick){
 const gate=destination(g)
 const speed=stick.z<0?11:stick.z>0?-5:0
 g.vx+=(stick.x*8-g.vx)*(1-Math.exp(-dt*10))
 g.vz+=(-speed-g.vz)*(1-Math.exp(-dt*8))
 g.x=clamp(g.x+g.vx*dt,-9.4,9.4)
 g.z=Math.min(g.pass?targetZ[0]-1:1,g.z+g.vz*dt)
 g.flightTime+=dt
 if(g.z>gate.z)return
 if(Math.abs(g.x-gate.x)>1.75){
   g.z=gate.z+5.5;g.vz=0;g.miss=1;g.events.push('miss')
   message(g,'Missed the ring. Line up with the beacon.',2)
   return
 }
 g.pass++;g.flash=1;g.events.push('cross');g.message=''
 if(g.pass===2)transition(g,'clear')
}
export function update(g,dt,stick={x:0,z:0}){
 if(!Number.isFinite(dt)||dt<=0)return
 // Substep so a long display frame cannot skip a row or tunnel through a gate.
 while(dt>1e-8){
   const d=Math.min(1/90,dt);dt-=d;g.time+=d
   g.flash=Math.max(0,g.flash-1.6*d);g.miss=Math.max(0,g.miss-2*d)
   if(g.time>=g.until)g.message=''
   if(g.mode==='flight'){flight(g,d,stick);continue}
   if(g.mode==='clear'){
     g.vz*=Math.exp(-1.8*d);g.z+=g.vz*d;g.vx*=Math.exp(-3*d);continue
   }
   if(g.mode==='launch'){
     g.x*=Math.exp(-3*d);g.z*=Math.exp(-3*d)
     if(elapsed(g)>2.5){g.x=g.z=g.vx=g.vz=0;transition(g,'flight')}
     continue
   }
   if(g.mode==='lift'){
     if(elapsed(g)>1.7)transition(g,'relay')
     continue
   }
   const [x,z]=bearing(g.pos)
   const spring=1-Math.exp(-d*13)
   g.vx=(x*2-g.x)*13;g.vz=(z*2-g.z)*13
   g.x+=spring*(x*2-g.x);g.z+=spring*(z*2-g.z)
   if(g.action&&settled(g)){g.action=false;trigger(g)}
   if(g.pulse){
     const p=g.pulse;p.t+=d
     const row=Math.floor(p.t/.35)
     if(p.row!==row&&row<3){p.row=row;g.events.push('row'+row)}
     if(p.t>=duration){
       g.cells[p.i]=g.field.cells[p.i].value;g.last=p.i;g.hover=g.time
       g.events.push('write');g.pulse=null
       if(mapped(g)===9)transition(g,'lift')
     }
   }
 }
}
