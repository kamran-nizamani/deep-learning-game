export function soundscape(ac){
 const master=ac.createGain(),fx=ac.createGain(),bed=ac.createGain()
 master.gain.value=.55;master.connect(ac.destination)
 fx.connect(master);bed.connect(master)
 function set(p){
   master.gain.setTargetAtTime(p.muted?0:.55,ac.currentTime,.024)
   fx.gain.setTargetAtTime(p.effects/4,ac.currentTime,.02)
   bed.gain.setTargetAtTime(p.ambience/4,ac.currentTime,.02)
 }
 function tone(t,f,a,d,type='sine',to=f,bus=fx){
   const node=ac.createOscillator(),env=ac.createGain()
   node.type=type;node.frequency.value=f
   node.frequency.setValueAtTime(f,t);node.frequency.exponentialRampToValueAtTime(to,t+d*.7)
   env.gain.setValueAtTime(.00001,t);env.gain.exponentialRampToValueAtTime(a,t+.016)
   env.gain.exponentialRampToValueAtTime(.00001,t+d)
   node.connect(env).connect(bus);node.start(t);node.stop(t+d+.02)
 }
 function bar(t,n){
   const root=[146.83,110,130.81,98][n%4]
   for(const m of [1,1.5,2])tone(t,root*m,.074,5,'sine',root*m,bed)
   for(let i=0;i<4;i++)tone(t+.8*i,root*[3,4,5,4][i],.046,2.1,'sine',root*[3,4,5,4][i],bed)
 }
 function play(name,t=ac.currentTime){
   const bells=(notes)=>notes.forEach((n,i)=>tone(t+.118*i,n,.19,1.32))
   if(name==='dock'){tone(t,123,.29,.28,'triangle',51);bells([440,660])}
   if(name==='pick')tone(t,200,.19,.22,'sine',380)
   if(name==='turn')tone(t,860,.14,.095,'triangle',304)
   if(name==='fail'){tone(t,260,.22,.44,'triangle',111);tone(t+.2,145,.12,.41)}
   if(name==='pass')bells([330,494,660])
   if(name==='win')bells([294,370,440,587,740,880])
   if(name==='block')tone(t,216,.19,.38,'sine',71)
   if(name==='send')tone(t,72,.22,.68,'triangle',302)
   if(name.startsWith('step'))tone(t,[294,370,440,554,660][+name.at(-1)],.21,.56)
 }
 return {bar,play,set,master}
}
