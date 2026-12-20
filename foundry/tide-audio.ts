export function orchestra(a:BaseAudioContext){
 const gain=(parent:AudioNode,amount=1)=>{const n=a.createGain();n.gain.value=amount;n.connect(parent);return n}
 const master=gain(a.destination,.66),air=gain(master),fx=gain(master),music=gain(master,.28)
 const noise=a.createBuffer(1,a.sampleRate*4,a.sampleRate),buf=noise.getChannelData(0)
 let seed=491
 for(let i=0;i<buf.length;i++){seed=seed*16807%2147483647;buf[i]=seed/1073741824-1}
 function weather(hz:number,v:number,type:BiquadFilterType){
  const n=a.createBufferSource(),f=a.createBiquadFilter(),b=gain(air,v)
  f.type=type;f.frequency.value=hz;n.buffer=noise;n.loop=true;n.connect(f);f.connect(b);n.start()
  return b
 }
 const sea=weather(320,.46,'lowpass'),rain=weather(3800,.019,'highpass')
 const lfo=a.createOscillator(),depth=a.createGain()
 depth.gain.value=.15;depth.connect(sea.gain)
 lfo.frequency.value=.126;lfo.connect(depth);lfo.start()
 function note(out:AudioNode,t:number,hz:number,end:number,d:number,v:number,type:OscillatorType='sine',attack=.004){
  const o=a.createOscillator(),b=gain(out,0)
  o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d)
  b.gain.setValueAtTime(.0001,t);b.gain.linearRampToValueAtTime(v,t+attack)
  b.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(b);o.start(t);o.stop(t+d+.02)
 }
 function cue(id:string,t:number,pan=0,level=1){
  const p=a.createStereoPanner(),out=gain(p,level);p.pan.value=pan;p.connect(fx)
  const hit=(h:number,v=.1,d=.18)=>{note(out,t,h,h*.63,d,v,'triangle');note(out,t,h*3.7,h*3.35,d*.72,v*.44)}
  if(id==='tick'||id==='ratchet')hit(id==='tick'?522:826,.083,.078)
  else if(id==='step')hit(112,.17,.19)
  else if(id==='clunk'||id==='jam'){hit(144,.25,.21);note(out,t+.093,761,604,.15,.109,'triangle')}
  else if(id==='lid'){hit(198,.21);note(out,t+.068,177,390,.46,.047,'triangle');note(out,t+.45,111,63,.29,.27)}
  else if(id==='pull'||id==='seat'){hit(id==='pull'?413:236,.22,.31);note(out,t+.12,1180,1070,.44,.07)}
  else if(id==='wind'){hit(102,.21);note(out,t,78,201,.64,.07,'triangle')}
  else if(id==='thunder'){note(out,t,66,28,3.18,.34,'triangle',.21);note(out,t+.33,53,41,2.3,.21)}
  else if(id==='bell'){for(const r of [1,2.01,3.14])note(out,t,326*r,325*r,1.81,.07/r)}
  else if(id==='pass')note(out,t,176,104,.81,.093,'sine',.13)
  else if(id==='reply'){
   for(const [j,h] of [146.83,220,293.66,369.99,440].entries())note(out,t+j*.31,h*.97,h,5,.21,'sine',.43)
   for(const h of [123.47,124.1,247])note(out,t+2,h,h,5,.13,'triangle',.51)
  }else if(id==='bar'){
   for(const [j,h] of [73.42,110,146.83,164.81].entries())note(music,t+j*.7,h,h*.996,7,.13,'sine',1.7)
  }
 }
 return {master,music,fx,air,rain,cue}
}
export class Sound{
 ac?:AudioContext;bus?:ReturnType<typeof orchestra>
 levels=[true,true,true]
 start(){
  if(!window.AudioContext)return
  if(!this.ac){this.ac=new AudioContext();this.bus=orchestra(this.ac);this.sync()}
  if(this.ac.state==='suspended')this.ac.resume().catch(()=>{})
 }
 sync(){if(this.bus)[this.bus.air,this.bus.fx,this.bus.music].forEach((b,i)=>b.gain.value=this.levels[i]?(i===2?.28:1):0)}
 play(id:string,pan:number,level:number){if(this.ac&&this.bus)this.bus.cue(id,this.ac.currentTime,pan,level)}
}
