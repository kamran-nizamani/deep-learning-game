export const tau=Math.PI*2
export const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x))
export type Gear=0|12|24
export type Part='case'|'shaft'|'spare'|'crank'|'walk'|'stairs'|'return'
export const period=4
export class Watch {
 last:number|null=null
 gaps:number[]=[]
 ready=false
 reset(){this.last=null;this.gaps=[];this.ready=false}
 flash(t:number){
  if(this.last!==null){
   this.gaps.push(t-this.last)
   if(this.gaps.length>2)this.gaps.shift()
   this.ready=this.gaps.length===2&&this.gaps.every(v=>Math.abs(v-period)<=.18)
  }
  this.last=t
 }
}
// Units are seconds, revolutions and teeth. The receiver only gets beam arrivals.
export class Clock {
 time=0; open=false; lid=0; shaft:Gear=12; hand:Gear=0; spare:Gear=24
 drive=0; lens=-.25; winding=0; turns=0; charge=0; speed=0; flash=-10
 nextStroke=0; answer=-1; wrong=false; latch=0
 watch=new Watch()
 cue:(s:string)=>void=()=>{}
 get running(){return this.charge>0&&!!this.shaft}
 get power(){return clamp(this.speed*2,0,1)}
 get won(){return this.answer>=0}
 act(part:Part){
  if(this.time<this.latch||this.won)return
  if(part==='case'){
   this.latch=this.time+.45;this.open=!this.open;this.cue('lid')
  }else if(part==='shaft'&&this.open){
   if(this.lid<.7)return
   this.latch=this.time+.36
   const old=this.shaft
   this.shaft=this.hand;this.hand=old
   if(this.shaft)this.drive=this.lens*this.shaft/12
   this.stop();this.cue(this.shaft?'seat':'pull')
  }else if(part==='spare'){
   this.latch=this.time+.32
   const old=this.spare
   this.spare=this.hand;this.hand=old
   this.cue(this.hand?'pull':'seat')
  }else if(part==='crank'&&this.time>=this.nextStroke){
   if(!this.shaft){this.cue('jam');return}
   this.nextStroke=this.time+.68
   this.winding+=1
   this.cue('wind')
  }
 }
 stop(){
  this.charge=0;this.winding=this.turns;this.speed=0;this.wrong=false
  this.watch.reset()
 }
 step(dt:number,balcony:boolean){
  const now=this.time+=dt
  this.lid=clamp(this.lid+dt*(this.open?1:-1)*1.8,0,1)
  if(this.turns<this.winding){
   const before=this.turns
   this.turns=Math.min(this.winding,this.turns+dt/.66)
   this.charge=Math.min(40,this.charge+(this.turns-before)*18)
   if(Math.floor(this.turns*8)>Math.floor(before*8))this.cue('ratchet')
  }else this.charge=Math.max(0,this.charge-dt)
  if(!this.charge&&!this.won){this.watch.reset();this.wrong=false}
  // The chipped pinion loses its grip over one tooth on every turn.
  const slip=this.shaft===12&&Math.abs((this.lens%1+1)%1-.5)<.052
  const rate=this.running?(slip?.21:.5):0
  this.speed+=(rate-this.speed)*(1-Math.exp(-dt*12))
  if(!this.shaft)this.speed=0
  const before=this.lens,prev=this.drive
  this.drive+=this.speed*dt
  if(this.shaft)this.lens+=this.speed*dt*12/this.shaft
  if(this.running&&Math.floor(this.drive*12)>Math.floor(prev*12))this.cue(slip?'clunk':'tick')
  if(!this.running&&this.shaft===12&&Math.floor((now-dt)*1.4)<Math.floor(now*1.4))this.cue(Math.floor(now*1.4)%3===1?'clunk':'tick')
  if(this.running&&Math.floor(this.lens)>Math.floor(before)){
   this.flash=now-dt*(this.lens-Math.floor(this.lens))/(this.lens-before)
   this.watch.flash(this.flash)
   this.wrong=this.watch.gaps.some(v=>Math.abs(v-period)>.18)
   this.cue('pass')
  }
  if(!this.won&&balcony&&this.watch.ready&&this.running&&now-this.flash>=.45){
   this.answer=now;this.cue('reply')
  }
 }
}
