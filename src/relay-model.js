import {create,linked,route,restore,passes,tides,trace,clamp,clue} from './forge-core.js'

export const sites=[
 {x:-9,z:2,name:'A',title:'Sensor A',color:'#50faff'},
 {x:9,z:2,name:'B',title:'Sensor B',color:'#ffad55'},
 {x:-4,z:-9,name:'I',title:'Port I',color:'#d9ecff'},
 {x:4,z:-9,name:'II',title:'Port II',color:'#d9ecff'},
 {x:0,z:-15,name:'Σ',title:'Transmitter',color:'#ffdf67'},
 {x:0,z:-29,name:'▴',title:'Exit',color:'#79ffba'}
]
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const nearest=p=>sites.findIndex((s,i)=>i<5&&distance(p,s)<3.25)
export const signed=v=>v>0?'+'+v:String(v)
export const phaseTime=0.65
export function operation(g,t,k){
 const [a,b,c]=g.weights
 return [
  'A    '+t.a+' × '+signed(a)+' = '+t.p,
  'B    '+t.b+' × '+signed(b)+' = '+t.q,
  'Σ    '+t.p+' + ('+t.q+') = '+t.s,
  'BIAS    '+t.s+' + ('+c+') = '+t.z,
  'ReLU    max(0, '+t.z+') = '+t.y,
  'LIGHT    '+t.y+' / '+t.goal+'   '+(t.ok?'MATCH':'MISS')
 ][k]
}
export class Relay {
 constructor(saved={},event=()=>{}){
  this.event=event
  this.g=restore(saved?.g)
  const first=restore(saved?.first)
  if(first.level===0&&first.mirror===this.g.mirror&&first.cleared)this.first=first
  if(this.g.level&&!this.first)this.g=create()
  this.mode=this.g.level&&this.g.cleared?'exit':'sail'
  this.p={x:-7,z:11,vx:0,vz:0,yaw:0}
  this.hook=-1;this.dest=-1;this.time=0;this.notice='';this.ttl=0
  this.frame=0;this.wait=0;this.held=false;this.open=this.mode==='exit'?1:0
  this.g.tide=0
 }
 get near(){return nearest(this.p)}
 get collar(){return this.near===4?2:this.near<2?this.near:this.g.links.indexOf(this.near-2)}
 get tide(){return Math.floor(this.frame/6)}
 get stage(){return this.frame%6}
 get line(){return trace(this.g,this.tide)}
 get job(){
  if(this.mode==='won')return 'Harbor secured'
  if(this.mode==='exit')return 'Fly through the open gate'
  if(this.mode==='pulse')return 'Trace the signal'
  if(this.hook>=0)return 'Tow '+sites[this.hook].name+' to a free port'
  if(!linked(this.g))return this.g.links[0]<0&&this.g.links[1]<0?'Hook a cable at A or B':'Collect the other cable'
  return this.g.level?'Retune for the storm':'Match all three lights'
 }
 get action(){
  if(this.mode==='pulse')return this.held?'Resume':'Hold'
  if(this.mode==='won')return 'Replay'
  if(this.mode==='exit')return 'Fly out'
  if(this.near<0)return 'Navigate'
  if(this.near<2)return this.hook===this.near?'Return':'Hook'
  if(this.near===4)return 'Send'
  return this.hook>=0?'Attach':'Unplug'
 }
 say(msg,fx='dock',ttl=3){
  this.notice=msg;this.ttl=ttl;this.event(fx,msg)
 }
 save(){return {g:this.g,first:this.first}}
 go(i){
  if(!['sail','exit'].includes(this.mode)||!sites[i])return
  if(i===5&&this.mode!=='exit')return this.say('Gate sealed • match both forecasts','miss')
  this.dest=i;this.ttl=0;this.event('ping','Heading to '+sites[i].title)
 }
 tune(d){
  if(this.mode==='pulse')return this.step(d)
  if(this.mode!=='sail')return
  const j=this.collar
  if(j<0)return this.say('Fly close to a sensor or Σ','miss')
  const w=this.g.weights
  if(w[j]+d>3||w[j]+d< -3)return this.say('Gain range   −3 to +3','miss')
  w[j]+=d
  this.say(['Weight A','Weight B','Bias'][j]+'   '+signed(w[j]),d>0?'up':'down',1.1)
 }
 hint(){
  if(this.mode!=='sail')return
  const g=this.g
  g.hints=Math.min(5,g.hints+1);g.assisted=true
  this.say(g.hints===1?(linked(g)?'Tune A and B at their ports. Adjust bias at Σ, then send.':'Hook A or B, then fly to I or II and attach. Repeat for the other sensor.'):clue(g),'ping',9)
 }
 use(){
  const n=this.near,g=this.g
  if(this.mode==='won'){Object.assign(this,new Relay({g:create(0,!g.mirror)},this.event),{first:undefined});this.say('New run • readings swapped');return}
  if(this.mode==='exit')return this.go(5)
  if(this.mode==='pulse'){this.held=!this.held;this.event('ping',this.held?'Held':'Resume');return}
  if(n<0)return this.say('Approach a marked station first','miss')
  this.dest=-1
  if(n<2){
   if(this.hook===n){this.hook=-1;return this.say('Lead returned')}
   if(this.hook!==-1)return this.say('Attach or return the lead first','miss')
   route(g,n,-1);this.hook=n;return this.say('Cable '+sites[n].name+' secured','snap')
  }
  if(n<4){
   const j=g.links.indexOf(n-2)
   if(this.hook===-1){
    if(j<0)return this.say('Bring a cable from A or B','miss')
    this.hook=j;route(g,j,-1);return this.say('Lead released','snap')
   }
   if(!route(g,this.hook,n-2))return this.say('Port occupied • use the other ring','miss')
   this.hook=-1;return this.say(linked(g)?'Both leads live • tune here and at Σ':'Circuit 1 of 2 • collect the other lead','snap')
  }
  if(!linked(g))return this.say('Connect A and B before sending','miss')
  this.p.vx=this.p.vz=0;g.attempts++;this.mode='pulse'
  this.frame=0;this.held=false;this.ttl=0;this.wait=phaseTime;this.event('send',this.job)
 }
 step(d){
  this.held=true;this.wait=phaseTime
  if(d<0)this.frame=Math.max(0,this.frame-1)
  else this.advance()
 }
 advance(){
  const g=this.g,t=this.line
  if(this.stage===5&&!t.ok){
   this.mode='sail'
   return this.say('Tide '+(this.tide+1)+' • got '+t.y+', need '+t.goal+'  ·  '+(!t.a&&!t.b?'Adjust bias at Σ':'Check the signed gains'),'miss',6)
  }
  if(this.frame+1===tides(g).length*6){
   if(!passes(g))throw Error('Inconsistent trace')
   g.cleared=true
   if(!g.level){
    this.first=g;this.g={...create(1,g.mirror),weights:[...g.weights],links:[...g.links]}
    this.mode='sail';this.frame=0
    return this.say('Squall incoming • new targets, same circuit','storm',5)
   }
   this.mode='exit';return this.say('Lock released • sail north','gate')
  }
  this.frame++;this.wait=phaseTime
  this.event(this.stage===5?(this.line.ok?'hit':'miss'):'tick',operation(g,this.line,this.stage))
 }
 update(dt,dx=0,dz=0){
  this.time+=dt;this.ttl=Math.max(0,this.ttl-dt)
  if(this.mode==='pulse'){if(!this.held&&(this.wait-=dt)<=0)this.advance();return}
  if(this.mode==='won')return
  if(this.mode==='exit')this.open=Math.min(1,this.open+dt*.63)
  const p=this.p,old=this.near
  let speed=this.hook<0?11:8.6
  const len=Math.hypot(dx,dz)
  if(len>0){this.dest=-1;dx/=Math.max(1,len);dz/=Math.max(1,len)}
  else if(this.dest!==-1){
   const s=sites[this.dest],r=distance(p,s)
   if(r<1.35)this.dest=-1
   else {dx=(s.x-p.x)/r;dz=(s.z-p.z)/r;speed=Math.min(speed,(r-.9)*5)}
  }
  const k=1-Math.exp(-dt*8)
  p.vx+=(dx*speed-p.vx)*k;p.vz+=(dz*speed-p.vz)*k
  if(Math.hypot(p.vx,p.vz)>.5){
   const d=Math.atan2(-p.vx,-p.vz)-p.yaw
   p.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*11))
  }
  p.x=clamp(p.x+p.vx*dt,-17,17);p.z=clamp(p.z+p.vz*dt,-30,15)
  if(p.z< -22){
   if(this.open<.96||Math.abs(p.x)>4){p.z=-22;p.vz=0}
   else if(p.z< -26){this.dest=-1;this.mode='won';this.say('Rescue channel restored','win')}
  }
  if(old!==this.near&&this.near>=0)this.event('dock',sites[this.near].title+' in reach')
 }
}
