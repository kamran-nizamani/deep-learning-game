// The same event score is schedulable in a live or offline audio context.
export function soundtrack(ac){
 const master=ac.createGain(),safety=ac.createDynamicsCompressor()
 master.gain.value=.73;master.connect(safety).connect(ac.destination)
 const hiss=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
 const samples=hiss.getChannelData(0)
 let seed=621
 for(let i=0;i<samples.length;i++)samples[i]=(seed=seed*16807%2147483647)/1073741824-1
 function voice(time,freq,dur,level,type='sine',end=freq,pan=0){
   const osc=ac.createOscillator(),env=ac.createGain(),side=ac.createStereoPanner()
   side.pan.value=pan;osc.type=type
   osc.frequency.setValueAtTime(freq,time)
   osc.frequency.exponentialRampToValueAtTime(end,time+dur*.87)
   env.gain.setValueAtTime(.00001,time)
   env.gain.exponentialRampToValueAtTime(level,time+Math.min(.055,dur*.11))
   env.gain.exponentialRampToValueAtTime(.00001,time+dur)
   osc.connect(env).connect(side).connect(master);osc.start(time);osc.stop(time+dur+.01)
 }
 function wash(time,f,to,dur,level){
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),env=ac.createGain()
   src.buffer=hiss;src.loop=true;filter.type='bandpass';filter.Q.value=.7
   filter.frequency.setValueAtTime(f,time);filter.frequency.exponentialRampToValueAtTime(to,time+dur)
   env.gain.setValueAtTime(.0001,time);env.gain.linearRampToValueAtTime(level,time+dur*.37)
   env.gain.exponentialRampToValueAtTime(.0001,time+dur)
   src.connect(filter).connect(env).connect(master);src.start(time);src.stop(time+dur+.01)
 }
 function bar(t,i){
   const root=[73.42,87.31,65.41,98,73.42,82.41,98,65.41][i%8]
   wash(t,270,710,6,.094)
   voice(t,root,5,.12,'sine',root*.997)
   voice(t+.03,root*1.5,4.5,.061,'sine',root*1.502,-.3)
   for(let j=0;j<4;j++){
     const f=root*[[4,6,8,9],[4,5,6,8]][i%2][j]
     voice(t+j*.66,f,1.72,.045,'sine',f,.36*Math.sin(j+i))
     voice(t+j*.66+.22,f,1.03,.012,'sine',f,-.39)
   }
 }
 function event(name,t){
   const bell=(base,steps)=>steps.forEach((f,i)=>voice(t+.105*i,base*f,1.49,.12,'sine',base*f,i%2?.3:-.3))
   switch(name){
     case 'slide':wash(t,1800,200,.27,.165);voice(t,81,.22,.075,'triangle',173);break
     case 'start':voice(t,92,.56,.19,'triangle',370);wash(t,460,2400,.42,.09);break
     case 'row0':case 'row1':case 'row2':{
       const r=+name.at(-1)
       voice(t,330+r*55,.28,.078,'sine',440+r*55,r*.48-.48)
       voice(t,960,.06,.025,'square',620);break
     }
     case 'write':bell(523,[1,1.5]);voice(t,168,.42,.24,'sine',51);break
     case 'lift':wash(t,150,2500,1.72,.21);bell(294,[1,1.5,2,2.5,3]);break
     case 'lock':bell(392,[1,1.5,2]);voice(t,130,.36,.26,'sine',46);break
     case 'miss':voice(t,180,.49,.1,'triangle',79);voice(t+.12,147,.3,.12,'sine',98);break
     case 'launch':voice(t,42,2.37,.21,'triangle',196);wash(t,80,1300,2.48,.3);break
     case 'flight':wash(t,2300,240,1.8,.18);break
     case 'thrust':wash(t,360,1800,.58,.11);voice(t,66,.8,.08,'triangle',118);break
     case 'cross':bell(494,[1,1.33,2]);wash(t,2400,241,.73,.25);break
     case 'clear':bell(294,[1,1.25,1.5,2,2.5,3,4]);voice(t,73.42,3.8,.2);break
   }
 }
 return {bar,event,master}
}
