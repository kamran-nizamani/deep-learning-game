import {Room,hot,ice,leaf,rose,iris,evt,result,fmt,feedback,type Pulse} from './engine.ts'
import {chain,sigmoid,dot} from '../src/math.js'
import {stop} from '../src/stop.js'
const ridge='Gradient range',factory='Training works'
export const energy=(x:number,z:number)=>(x*x-1)**2+z*z
export const slope=(x:number,z:number)=>[4*x*(x*x-1),2*z]
export function descent(){
 const r=new Room('Twin basins',ridge,'Probe the saddle, launch a slope run at all three rates, then settle in either basin.',
 'Run at the center. Nudge east or west. Try 0.01, 1.1 and finally 0.14. The tall ridge is a saddle at zero.')
 r.height=(x,z)=>Math.min(2.4,energy(x/6,z/7)*.72)
 r.data={side:0,seen:[],track:[],saddle:false}
 r.pad('west','West',-5,0,ice);r.pad('east','East',5,0,hot)
 r.pad('reset','Saddle',-4,5,iris)
 r.rotor('rate','η',4,5,['0.01','1.1','0.14']);r.core('Descend',0,0)
 r.status=()=>!r.data.saddle?'Run Descend at the saddle • ∇L = 0':!r.data.side?'Choose a slope with West or East':'Run each rate   '+r.data.seen.length+'/3    •    finish below loss 0.01'
 r.operate=s=>{
  const d=r.data
  if(s.kind==='pad'){d.side=s.id==='reset'?0:s.id==='west'?-1:1;d.track=[];return feedback(s.id,'Origin set. Run Descend.')}
  if(!d.side){d.saddle=true;return result([evt('core','core','∇L(0,0) = (0,0), L = 1',energy(0,0)),evt('core','east','Curvatures −4 and +2 • saddle, not minimum',-4)],false,'A zero gradient can stall • nudge to a slope')}
  const rate=r.n('rate'),e:Pulse[]=[]
  let x=.45*d.side,z=.55
  const a=x<0?'west':'east'
  d.track=[[x,z]]
  if(!d.seen.includes(rate))d.seen.push(rate)
  for(let i=0;i<8;i++){
   const [u,v]=slope(x,z),nx=x-rate*u,nz=z-rate*v,L=energy(nx,nz)
   e.push(evt('core',a,'x '+fmt(x)+' − '+rate+' × ('+fmt(u)+') = '+fmt(nx)+'   •   L '+fmt(L),L))
   x=nx;z=nz;d.track.push([x,z])
   if(L>3||L<.001)break
  }
  const L=energy(x,z)
  return result(e,d.saddle&&L<.01&&d.seen.length===3,L>3?'Overshoot • reduce the step':L>=.01?'Slow descent • try a larger step':'Basin reached • loss '+fmt(L))
 }
 return r
}
export function reverse(){
 const r=new Room('Reverse current',ridge,'Trace an error backwards. Deliver both derivatives to the optimizer before updating.',
 'Forward, error, output weight, input weight, then optimizer. A premature step clears only the trace.')
 const ids=['forward','loss','upper','lower','core']
 r.pad('forward','Forward',-6,3);r.pad('loss','Error',6,3,rose)
 r.pad('upper','∂w₂',5,-2,iris);r.pad('lower','∂w₁',-5,-2,ice);r.core('Update',0,-5)
 r.wire(...ids);r.data.step=0
 r.status=()=>r.data.step===0?r.goal:'Backward circuit   '+r.data.step+' / 4    •    '+r.get(ids[r.data.step]).name
 r.operate=s=>{
  const d=r.data,i=d.step
  if(s.id!==ids[i]){d.step=0;r.items.forEach(t=>t.on=false);return feedback(s.id,'Broken chain • begin with Forward')}
  const x=2,w=1,u=1,h=Math.max(0,w*x),pred=u*h,del=2*(pred-1),gu=del*h,gw=del*u*Number(h>0)*x
  const step=.025,updated=(u-step*gu)*Math.max(0,(w-step*gw)*x),loss=(updated-1)**2
  const lines=['h = ReLU(1 × 2) = '+h+'   •   prediction '+pred,'∂L/∂ŷ = 2('+pred+' − 1) = '+del,'∂L/∂w₂ = '+del+' × '+h+' = '+gu,'∂L/∂w₁ = '+del+' × 1 × ReLU′(2) × 2 = '+gw,'w ← w − 0.025 ∇L   •   new prediction '+fmt(updated)]
  const v=[pred,del,gu,gw,updated][i]
  s.on=true;d.step=(i+1)%5
  const e=[evt(ids[Math.max(i-1,0)],s.id,lines[i],v)]
  if(i===4)e.push(evt('core','loss','Squared loss 1 → '+fmt(loss),loss))
  return result(e,i===4&&loss<.4,lines[i])
 }
 return r
}
export function fade(){
 const r=new Room('Fading echo',ridge,'Measure a four-layer sigmoid path. Restore input gradient magnitude above 0.1.',
 'Measure first. Install a residual bridge so the input has a direct path to the output.')
 r.part('skip','Bypass',-5,5,'wire',hot);r.slot('join','Residual',5,5,'wire',hot)
 for(let i=0;i<4;i++){r.pad('h'+i,'σ'+(i+1),(i-1.5)*4,-.8,iris);if(i)r.wire('h'+(i-1),'h'+i)}
 r.core('Probe',0,-5);r.wire('h3','core');r.wire('join','core')
 r.operate=s=>{
  const skip=!!r.at('join'),x=.5,y=0
  const {a}=chain(x,[1,1,1,1],y)
  let g=2*(a[4]+(skip?x:0)-y)
  const upstream=g,e:Pulse[]=[]
  for(let i=3;i>=0;i--){
   const h=a[i+1];g*=h*(1-h)
   e.push(evt(i===3?'core':'h'+(i+1),'h'+i,'Layer '+(i+1)+' • × '+fmt(h*(1-h))+' → '+fmt(g),g))
  }
  if(skip){g+=upstream;e.push(evt('join','h0','Add identity gradient '+fmt(upstream)+' → '+fmt(g),g))}
  if(!skip)r.data.base=Math.abs(g)
  return result(e,s.id==='core'&&r.data.base<.1&&Math.abs(g)>.1,'|∂L/∂x| = '+fmt(Math.abs(g))+(r.data.base?'':' • measure without bypass first'))
 }
 return r
}
export function split(){
 const r=new Room('Quarantine',factory,'Keep each engine in one partition. Load two training samples, one validation and one test sample.',
 'Put both records from engine A together. B and C must remain unseen during training.')
 const slots=['a','b','hold','test']
 ;['u','v','w','z'].forEach((id,i)=>{
  const x=(i-1.5)*4.4
  r.part(id,['A₁','A₂','B₁','C₁'][i],x,4,'batch',[ice,ice,iris,hot][i])
  r.slot(slots[i],['Train 1','Train 2','Validate','Test'][i],x,-.5,'batch',leaf)
 })
 r.core('Seal',0,-5)
 r.operate=()=>{
  if(r.open().length)return feedback('core','Load all samples')
  const a=slots.map(k=>r.at(k)!.name[0])
  const ok=a[0]===a[1]&&new Set(a).size===3
  return result([evt('a','b','Train count = 4 − 1 − 1 = 2   •   '+a.slice(0,2).join(' '),2),
   evt('hold','test','Validation '+a[2]+'   /   test '+a[3],Number(ok))],ok,ok?'Independent groups sealed':'Leakage • isolate repeated engine IDs')
 }
 return r
}
export function dense(){
 const r=new Room('Synapse press',factory,'Build a 2 → hidden → 2 network using exactly 17 trainable parameters.',
 'A layer with n inputs has n weights and one bias per output. Set hidden width to 3 and output width to 2.')
 r.part('small','Hidden',-6,5,'h',ice,['3','2','4'])
 r.part('wide','Readout',6,5,'o',iris,['1','2','3'])
 r.slot('input','Layer 1',-4,0,'h',ice);r.slot('output','Layer 2',4,0,'o',iris);r.core('Press',0,-5)
 r.wire('input','output','core')
 r.operate=()=>{
  if(r.open().length)return feedback('core','Install both layer banks')
  const h=r.n('input'),n=r.n('output'),a=3*h,b=(h+1)*n
  r.data.layers=[2,h,n]
  return result([evt('input','output','(2 + 1) × '+h+' = '+a,a),evt('output','core','('+h+' + 1) × '+n+' = '+b,b),
   evt('core','core','Total '+a+' + '+b+' = '+(a+b),a+b)],a+b===17&&n===2,'Width '+n+' • '+(a+b)+' / 17 parameters')
 }
 return r
}
export function review(){
 const r=new Room('Word loom',factory,'Weave “sun storm sun” in order. Repeated words share a binary line.',
 'Trigger sun, storm and sun again. A repeat keeps its presence bit at one.')
 const vocab=['sun','rain','storm'],source='sun storm sun'.split(' ')
 r.data.stream=[]
 vocab.forEach((k,i)=>{r.pad(k,k,(i-1)*5,3,[hot,ice,iris][i]);r.wire(k,'core')})
 r.core('Encode')
 r.status=()=>r.goal+'   '+r.data.stream.length+'/3'
 r.operate=s=>{
  const a:string[]=r.data.stream
  if(s.kind==='pad'){
   if(source[a.length]!==s.id){a.length=0;r.items.forEach(v=>v.on=false);return feedback(s.id,'Splice lost • retry the sequence')}
   a.push(s.id);s.on=true
  }
  const bits=vocab.map(t=>Number(a.includes(t))),score=dot(bits,[.7,-.1,-.3])
  return result([evt(s.id,'core','[sun rain storm] = ['+bits.join(' ')+']',score),evt('core','core','σ('+fmt(score)+') = '+fmt(sigmoid(score)),sigmoid(score))],
   s.id==='core'&&a.join(' ')===source.join(' '),'Presence '+bits.join(' ')+' • '+a.join(' '))
 }
 return r
}
export function decisions(){
 const r=new Room('Fog line',factory,'Send negatives left, uncertain signals to review, and positives right. Uncertainty band 0.4–0.6.',
 'Carry 0.48 to Review. Below 0.4 is safe. Above 0.6 triggers the alarm.')
 const ids=['safe','lane','alert']
 ;['low','mid','high'].forEach((k,i)=>{
  r.part(k,'p',[0,5,-5][i],4,'case',ice,[['0.21','0.48','0.87'][i]])
  r.slot(ids[i],['Safe','Review','Alarm'][i],(i-1)*5,-1,'case',[leaf,hot,rose][i])
 })
 r.core('Dispatch',0,-5.5)
 r.operate=()=>{
  if(r.open().length)return feedback('core','Route every sample')
  const p=ids.map(k=>r.n(k)),go=p.map(v=>v<.4?0:v>.6?2:1),ok=go.every((v,i)=>v===i)
  return result(ids.map((k,i)=>evt(k,'core','p '+p[i]+' • class '+Number(p[i]>=.5)+' • margin '+fmt(Math.abs(p[i]-.5)),p[i])),
   ok,ok?'Uncertain signals held for review':'Review low margins before releasing the fleet')
 }
 return r
}
export function regularize(){
 const r=new Room('Weight anchors',factory,'Test both anchors against [2, 0.2]. Then lock the sparse result.',
 'L2 shrinks both. The L1 proximal step can set a small weight exactly to zero. Run L2, L1, then lock.')
 r.pad('l1','L1',-5,2,ice);r.pad('l2','L2',5,2,iris);r.core('Lock')
 r.wire('l1','core');r.wire('l2','core')
 r.operate=s=>{
  const d=r.data
  if(s.id==='core'){
   const valid=!!d.l1&&!!d.l2&&d.w[1]===0
   return result([evt('core','core','Zero coefficients '+(d.w||[]).filter(v=>v===0).length,Number(valid))],valid,valid?'Sparse model sealed':'Try both. Lock the result with one zero.')
  }
  const l1=s.id==='l1',w=[2,.2],lambda=.6,lr=.5
  const cost=lambda*w.reduce((a,v)=>a+(l1?Math.abs(v):v*v),0)
  d.w=w.map(v=>l1?Math.sign(v)*Math.max(0,Math.abs(v)-lambda*lr):v*(1-2*lambda*lr))
  d[s.id]=true;s.on=true
  return result([evt(s.id,'core',s.name+' • λ = 0.6, penalty = '+fmt(cost),cost),
   evt('core',s.id,(l1?'Soft threshold 0.3':'Scale by 0.4')+' → ['+d.w.map(fmt).join(', ')+']',d.w[1])],false,'Current weights '+d.w.map(fmt).join(', '))
 }
 return r
}
export function stopping(){
 const r=new Room('Time vault',factory,'Advance epochs until validation fails to improve twice. Stop, then restore the best checkpoint.',
 'Clock the model until the second rise, brake at epoch 5 and use Restore. Braking early rewinds.')
 const weights=[.1,.3,.6,.5,.45,.42],loss=weights.map(w=>(1-w)**2)
 const best=stop(loss,2)
 r.data={n:0,stopped:false,curve:[]}
 r.pad('step','Epoch',-5,3,ice);r.pad('stop','Brake',5,3,rose);r.core('Restore')
 r.wire('step','stop','core')
 r.status=()=>r.data.n?'Epoch '+r.data.n+'   •   loss '+fmt(loss[r.data.n-1])+'   •   stalls '+(best.trace[r.data.n-1]?.wait??3)+' / 2':r.goal
 r.operate=s=>{
  const d=r.data
  if(s.id==='step'&&!d.stopped&&d.n<weights.length){
   const i=d.n++;d.curve.push(loss[i])
   return feedback('step','Validation (1 − '+weights[i]+')² = '+fmt(loss[i]),loss[i])
  }
  if(s.id==='stop'&&d.n===best.end){d.stopped=true;s.on=true;return feedback('stop','Brake engaged • restore the best weights')}
  if(s.id==='core'&&d.stopped){
   const w=weights[best.epoch-1]
   return result([evt('stop','core','Epoch '+best.epoch+' restored • w = '+w,w),evt('core','core','Minimum validation loss '+fmt((1-w)**2),(1-w)**2)],true,'Overfit avoided')
  }
  d.n=0;d.stopped=false;d.curve=[];r.get('stop').on=false
  return feedback(s.id,'Timing lost • vault rewound. Wait for two rises.')
 }
 return r
}
