export type Place={x:number,z:number}
export type Kind='part'|'socket'|'rotor'|'pad'|'core'|'tile'|'gate'|'cache'
export type Station=Place & {
 id:string, name:string, kind:Kind, tag:string, hue:string, faces:string[], turn:number,
 mount:string, detail:string, on:boolean, hidden:boolean
}
export type Pulse={from:string,to:string,line:string,value:number}
export type Result={events:Pulse[],ok:boolean,note:string}
export type Build=()=>Room
export const ice='#59f4ff',hot='#ffa942',rose='#ff769c',leaf='#89ffac',iris='#c3a1ff'
export const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x))
export const dist=(a:Place,b:Place)=>Math.hypot(a.x-b.x,a.z-b.z)
export const fmt=(x:number)=>String(+x.toFixed(4))
export const face=(s:Station)=>s.faces[s.turn]??''
export const evt=(from:string,to:string,line:string,value:number):Pulse=>({from,to,line,value})
export const result=(events:Pulse[],ok:boolean,note:string):Result=>({events,ok,note})
export const feedback=(at:string,line:string,value=0)=>result([evt(at,at,line,value)],false,line)

export class Room {
 title:string; zone:string; goal:string; tip:string
 items:Station[]=[]
 wires:[string,string][]=[]
 data:Record<string,any>={}
 status=():string=>this.goal
 inspect=(s:Station):string=>s.detail||s.name+' '+face(s)
 hint=():string=>this.tip
 operate=(s:Station):Result=>feedback(s.id,this.status())
 height=(x:number,z:number)=>0
 constructor(title:string,zone:string,goal:string,tip:string){
  this.title=title;this.zone=zone;this.goal=goal;this.tip=tip
 }
 add(id:string,name:string,kind:Kind,x:number,z:number,hue=ice,faces:string[]=[],tag='',detail=''){
  if(this.items.some(s=>s.id===id))throw Error('Duplicate '+id)
  const s:Station={id,name,kind,x,z,hue,faces,tag,turn:0,mount:'',detail,on:false,hidden:false}
  this.items.push(s);return s
 }
 part(id:string,name:string,x:number,z:number,tag:string,hue=ice,faces:string[]=[]){
  return this.add(id,name,'part',x,z,hue,faces,tag)
 }
 slot(id:string,name:string,x:number,z:number,tag:string,hue=ice){
  return this.add(id,name,'socket',x,z,hue,[],tag)
 }
 core(name='Fire',x=0,z=-3.6){return this.add('core',name,'core',x,z,hot)}
 rotor(id:string,name:string,x:number,z:number,faces:string[],hue=iris){
  return this.add(id,name,'rotor',x,z,hue,faces)
 }
 pad(id:string,name:string,x:number,z:number,hue=ice){return this.add(id,name,'pad',x,z,hue)}
 wire(...ids:string[]){for(let i=1;i<ids.length;i++)this.wires.push([ids[i-1],ids[i]])}
 get(id:string){const s=this.items.find(v=>v.id===id);if(!s)throw Error('Missing '+id);return s}
 at(id:string){return this.items.find(v=>v.kind==='part'&&v.mount===id)}
 read(id:string){return face(this.at(id)??this.get(id))}
 n(id:string){return Number(this.read(id))}
 open(){return this.items.filter(s=>s.kind==='socket'&&!this.at(s.id))}
 finish(){
  this.add('exit','Transit','gate',0,-9.3,leaf)
  this.add('secret','Log','cache',9.2,-7.9,iris,[],'','Maintenance log • transmitting a zero is different from losing a signal.')
  return this
 }
}
export type Save={items:Station[],data:Record<string,any>,p:Place,hand:string,won:boolean,tries:number,hints:number}
export class Pilot {
 room:Room
 p={x:0,z:7,vx:0,vz:0,vy:0,y:0,yaw:0}
 time=0; hand=''; focus=''; note=''; ttl=0; tries=0; hints=0; won=false; door=0; next=false
 target:(Place & {id:string,action:string,drop:string})|null=null
 last:Result|null=null
 playing=false; held=false; frame=0; phase=0; replay=false
 dirty=true; fx=(name:string,s?:Station)=>{}
 constructor(make:Build,save?:Save){
  this.room=make().finish()
  if(save)try{
   const r=this.room,all=save.items
   if(!Array.isArray(all)||all.length!==r.items.length||!Number.isFinite(save.p.x+save.p.z)||
     typeof save.won!=='boolean'||!save.data||typeof save.data!=='object')throw Error()
   const mounts=new Set<string>()
   for(const [i,s] of r.items.entries()){
    const a=all[i]
    if(a.id!==s.id||!Number.isInteger(a.turn)||a.turn<0||a.turn>=Math.max(1,a.faces.length)||
       !Number.isFinite(a.x+a.z)||Math.abs(a.x)>11||Math.abs(a.z)>11)throw Error()
    if(a.mount){
     const dock=r.get(a.mount)
     if(s.kind!=='part'||dock.kind!=='socket'||dock.tag!==s.tag||mounts.has(a.mount))throw Error()
     mounts.add(a.mount)
    }
   }
   if(save.hand&&r.get(save.hand).kind!=='part')throw Error()
   r.items=structuredClone(all);r.data=structuredClone(save.data)
   r.status()
   this.p.x=save.p.x;this.p.z=save.p.z;this.hand=save.hand
   this.tries=save.tries;this.hints=save.hints;this.won=save.won;this.door=+save.won
  }catch{this.room=make().finish();this.say('Checkpoint unreadable • restored this room')}
 }
 save():Save{
  return structuredClone({items:this.room.items,data:this.room.data,p:{x:this.p.x,z:this.p.z},
    hand:this.hand,won:this.won,tries:this.tries,hints:this.hints})
 }
 get objects(){return this.room.items.filter(s=>!s.mount&&!s.hidden&&s.id!==this.hand)}
 get near(){
  return this.objects.filter(s=>dist(s,this.p)<2.35).sort((a,b)=>dist(a,this.p)-dist(b,this.p))[0]
 }
 get event(){return this.last?.events[this.frame]}
 get objective(){return this.won?'Cross the lit transit door':this.room.status()}
 say(msg:string,fx='dock',s?:Station,duration=3){
  this.note=msg;this.ttl=duration;this.fx(fx,s)
 }
 hint(){
  this.hints++;this.dirty=true
  this.say(this.won?'Walk to the green door or tap Transit.':this.room.hint(),'ping',undefined,7)
 }
 go(x:number,z:number,id='',action='',drop=''){
  if(this.playing)return
  this.target={x:clamp(x,-9.6,9.6),z:clamp(z,-9.6,9.2),id,action,drop};this.ttl=0
 }
 seek(id:string,action='use',drop=''){
  const s=this.objects.find(t=>t.id===id)
  if(s&&!this.playing)this.go(s.x,s.z,id,action,drop)
 }
 jump(){if(!this.playing&&this.p.y===0){this.p.vy=7.4;this.fx('up')}}
 turn(s?:Station){
  if(this.playing||this.won)return
  const a=this.hand?this.room.get(this.hand):s&&(this.room.at(s.id)??s)
  if(!a||(!this.hand&&dist(this.p,a)>2.35)||a.faces.length<2)return this.say('Rotate a striped part or dial','miss')
  a.turn=(a.turn+1)%a.faces.length;this.dirty=true;this.last=null
  this.say(a.name+'  /  '+face(a),'up',a,1.4)
 }
 use(s=this.near,action='use'){
  if(this.playing){this.held=!this.held;return}
  this.target=null
  if(s&&dist(this.p,s)>2.35)return this.say('Move closer','miss')
  const r=this.room
  if(s&&action==='look'){
   this.focus=s.id;return this.say(r.inspect(r.at(s.id)??s),'ping',s,5)
  }
  if(s?.kind==='gate'){
   if(this.won)this.next=true
   else this.say('Door locked • '+r.status(),'miss',s)
   return
  }
  if(s?.kind==='cache'){
   s.on=true;this.dirty=true;this.say(s.detail,'hit',s,5);return
  }
  if(this.won)return this.say(this.objective)
  if(action==='rotate')return this.turn(s)
  const cargo=this.hand?r.get(this.hand):null
  if(cargo){
   if(s?.kind==='socket'){
    if(s.tag!==cargo.tag||r.at(s.id))return this.say('Incompatible or occupied mount • '+s.name,'miss',s)
    cargo.mount=s.id;cargo.x=s.x;cargo.z=s.z;this.hand='';this.last=null;this.dirty=true
    this.say(cargo.name+' connected','snap',s,1.2);return
   }
   if(action==='grab'){
    cargo.x=clamp(this.p.x,-9,9);cargo.z=clamp(this.p.z,-8,8)
    this.hand='';this.dirty=true;this.say('Released '+cargo.name,'dock',cargo);return
   }
   return this.say('Carry '+cargo.name+' to a matching socket','miss')
  }
  if(!s)return this.say('Approach a machine or tap its marker','miss')
  const part=s.kind==='part'?s:r.at(s.id)
  if(part){
   part.mount='';this.hand=part.id;this.last=null;this.dirty=true
   this.say('Carrying '+part.name+' '+face(part),'snap',s,1.2);return
  }
  if(s.kind==='socket')return this.say(s.name+' needs a matching module','miss')
  if(s.kind==='rotor')return this.turn(s)
  if(action==='grab')return this.say('F carries loose or installed parts','miss')
  if(s.kind==='core')this.tries++
  const out=r.operate(s)
  this.dirty=true
  if(!out.events.length||out.events.some(e=>!Number.isFinite(e.value)))throw Error('Non-finite signal')
  this.last=out;this.start(false)
 }
 start(replay=true){
  if(!this.last)return
  this.playing=true;this.replay=replay;this.phase=0;this.frame=0;this.ttl=0
  this.held=false;this.target=null;this.p.vx=this.p.vz=0;this.fx('send')
 }
 step(d:number){
  if(!this.last||!this.playing)return
  this.held=true;this.phase=0
  this.frame=Math.max(0,this.frame+d)
  if(this.frame>=this.last.events.length)this.end()
  else this.fx('tick',this.room.get(this.event!.to))
 }
 end(){
  if(!this.last)return
  this.playing=false;this.held=false;this.frame=this.last.events.length-1
  if(!this.replay&&this.last.ok){this.won=true;this.dirty=true}
  this.say(this.last.note,this.last.ok?'gate':this.last.events.length===1?'dock':'miss',this.room.get(this.event!.to),4)
 }
 update(dt:number,dx=0,dz=0,pace=1){
  this.time+=dt;this.ttl=Math.max(0,this.ttl-dt)
  const p=this.p
  p.vy-=dt*19;p.y=Math.max(0,p.y+p.vy*dt)
  if(!p.y)p.vy=0
  if(this.playing){
   const duration=this.last!.events.length===1?.34:.94
   if(!this.held&&(this.phase+=dt*pace/duration)>=1){
    this.step(1);this.held=false
   }
   return
  }
  if(this.won)this.door=Math.min(1,this.door+dt*1.2)
  const len=Math.hypot(dx,dz)
  let speed=7
  if(len){this.target=null;dx/=Math.max(1,len);dz/=Math.max(1,len)}
  const a=this.target
  if(a){
   const d=dist(p,a)
   if(d<(a.id?1.52:.25)){
    this.target=null;p.vx=p.vz=0
    if(a.id){
     this.use(this.room.get(a.id),a.action)
     if(a.drop&&this.hand===a.id)this.seek(a.drop)
    }
    return
   }
   dx=(a.x-p.x)/d;dz=(a.z-p.z)/d;speed=Math.min(10,d*6)
  }
  const k=1-Math.exp(-dt*16)
  p.vx+=(dx*speed-p.vx)*k;p.vz+=(dz*speed-p.vz)*k
  if(Math.hypot(p.vx,p.vz)>.4){
   const yaw=Math.atan2(p.vx,p.vz)-p.yaw
   p.yaw+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*(1-Math.exp(-dt*16))
  }
  p.x=clamp(p.x+p.vx*dt,-9.65,9.65)
  p.z=clamp(p.z+p.vz*dt,this.door>=.95&&Math.abs(p.x)<1.8?-10.2:-8.8,9.35)
  for(const s of this.objects){
   if(!['core','rotor','socket','part'].includes(s.kind))continue
   const r=s.kind==='core'?1.02:.64,d=dist(p,s)
   if(d>=r||p.y>1.04)continue
   if(a&&s.id!==a.id){p.vy=6.8;continue}
   p.x=s.x+(p.x-s.x)/(d||1)*r;p.z=s.z+(d?(p.z-s.z)/d:1)*r
  }
  if(this.won&&p.z<=-9.55)this.next=true
 }
}
