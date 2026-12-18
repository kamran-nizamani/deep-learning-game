export function soundtrack(ac){
 const master=ac.createGain(),music=ac.createGain(),effects=ac.createGain()
 music.connect(master);effects.connect(master);master.connect(ac.destination)
 master.gain.value=.73
 function tone(bus,t,f,d,v,type='sine',end=f){
  const o=ac.createOscillator(),g=ac.createGain()
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.02)
  g.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.01)
 }
 function bar(t,i){
  const root=[146.83,110,130.81,98][i%4]
  for(const f of [root/2,root,root*1.5])tone(music,t,f,4,.105)
  for(let j=0;j<8;j++){
   tone(music,t+j*.395,root*[2,3,4,5,6,4,3,4][j],1,j%3?.041:.066,'triangle')
   if(j%2===0)tone(music,t+j*.395,95,.31,.15,'sine',38)
  }
 }
 const notes={dock:[330,495],snap:[185,370,740],ping:[610],tick:[540],up:[440,660],down:[440,294],
  send:[220,330,440,660],miss:[196,147],storm:[294,220,165,110],hit:[659,988],gate:[330,440,554,660],win:[294,440,587,740,880,1175]}
 function event(name,t){
  const arr=notes[name]||notes.ping
  arr.forEach((f,i)=>tone(effects,t+i*.092,f,name==='tick'?.19:.7,.137,'triangle'))
  if(['snap','send','storm','win'].includes(name))tone(effects,t,240,.61,.22,'sine',40)
 }
 return {bar,event,master,music,effects}
}
export class Radio{
 unlock(){
  if(!window.AudioContext)return
  if(!this.ac){
   const a=this.ac=new AudioContext()
   this.mix=soundtrack(a);this.next=0;this.index=0
   this.motor=a.createOscillator();this.thrust=a.createGain()
   this.motor.type='triangle';this.thrust.gain.value=0
   this.motor.connect(this.thrust);this.thrust.connect(this.mix.effects);this.motor.start()
  }
  if(this.ac.state==='suspended')this.ac.resume().catch(()=>{})
 }
 cue(name){if(this.mix)this.mix.event(name,this.ac.currentTime)}
 drive(speed,music,fx){
  if(!this.ac)return
  const now=this.ac.currentTime
  this.mix.music.gain.setTargetAtTime(music?1:0,now,.04)
  this.mix.effects.gain.setTargetAtTime(fx?1:0,now,.04)
  this.motor.frequency.setTargetAtTime(42+speed*5,now,.1)
  this.thrust.gain.setTargetAtTime(.009*speed,now,.09)
  if(this.next<now+.1){
   this.next=Math.max(this.next,now);this.mix.bar(this.next,this.index++);this.next+=3.16
  }
 }
}
