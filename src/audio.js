let ctx,background,music,fx,ambience,clock,chord=0
function note(freq,time,length,gain,out,type='sine'){
  const osc=ctx.createOscillator(), env=ctx.createGain()
  osc.type=type;osc.frequency.value=freq
  env.gain.setValueAtTime(.0001,time)
  env.gain.exponentialRampToValueAtTime(gain,time+Math.min(.12,length*.16))
  env.gain.exponentialRampToValueAtTime(.0001,time+length)
  osc.connect(env).connect(out);osc.start(time);osc.stop(time+length+.04)
}
export function sound(prefs,paused=false){
  if(!window.AudioContext)return
  if(prefs.mute||document.hidden||paused){
    if(ctx) ctx.suspend().catch(()=>{})
    return
  }
  if(!ctx){
    ctx=new AudioContext()
    background=ctx.createGain();background.connect(ctx.destination)
    ;[music,fx,ambience]=[1,2,3].map(()=>{let g=ctx.createGain();g.connect(background);return g})
    function phrase(){
      if(ctx.state!=='running')return
      const t=ctx.currentTime
      const f=[196,164.81,130.81,146.83][chord++%4]
      note(f/2,t,6,.055,ambience)
      note(f*.751,t+.2,5.6,.04,ambience)
      ;[1,1.5,2,3].forEach((k,i)=>note(f*k,t+i*.6,2.7,.047,music))
    }
    clock=setInterval(phrase,4100);setTimeout(phrase,130)
    window.addEventListener('unload',()=>clearInterval(clock),{once:true})
  }
  ctx.resume().catch(()=>{})
  for(const [g,k] of [[music,'music'],[fx,'fx'],[ambience,'air']])g.gain.setTargetAtTime(prefs[k]/100,ctx.currentTime,.03)
}
export function cue(good){
  if(!ctx||ctx.state!=='running')return
  ;(good?[392,493.88,587.33,784]:[261,220]).forEach((f,i)=>note(f,ctx.currentTime+i*.09,.32,.105,fx,'triangle'))
}
