import {Room,ice,hot,leaf,rose,iris,evt,result,feedback,fmt,type Pulse} from './engine.ts'
import {act,softmax,bce,dot} from '../src/math.js'
const intake='Data intake',logic='Inference hall'

export function routes(){
 const r=new Room('Signal exchange',intake,'Deliver the three training streams to compatible machines, then dispatch',
 'Labels guide a supervised fit. A clustering machine gets unlabelled points. An agent needs rewards.')
 const jobs=[['label','x + labels','fit','Fit'],['cloud','Raw points','group','Cluster'],['prize','Rewards','agent','Agent']]
 jobs.forEach(([id,name,j,m],i)=>{
  r.part(id,name,[0,6,-6][i],4,'data',[ice,hot,iris][i])
  r.slot(j,m,6*(i-1),-1,'data',leaf);r.wire(j,'core')
 })
 r.core('Dispatch',0,-5.6)
 r.operate=()=>{
  if(r.open().length)return feedback('core','Each machine needs a stream')
  const e:Pulse[]=[]
  for(const [id,,j,m] of jobs){
   if(r.at(j)?.id!==id)return result([...e,evt(j,'core',m+' rejected '+r.at(j)!.name,0)],false,'Unplug the mismatched stream. '+r.tip)
   const val=j==='fit'?dot([1,2],[2,4])/5:j==='group'?(2+4)/2:0+.5*(4-0)
   e.push(evt(j,'core',j==='fit'?'Fit through origin • Σxy / Σx² = 10 / 5 = 2':j==='group'?'Centroid • (2 + 4) / 2 = 3':'Terminal reward • Q ← 0 + 0.5 × (4 − 0) = 2',val))
  }
  return result(e,true,'All learning streams routed')
 }
 return r
}
export function audit(){
 const r=new Room('Rescue radar',intake,'Rescue both beacons without a false alarm. Turn the threshold, then sweep.',
 'Scores at or above the cutoff fire. Place the cutoff above 0.5 but no higher than 0.7.')
 const scores=[.9,.5,.7,.2],y=[1,0,1,0]
 r.rotor('cut','Cutoff',0,4,['0.4','0.6','0.8'])
 scores.forEach((v,i)=>{r.pad('p'+i,(y[i]?'Live ':'Echo ')+v,(i-1.5)*4.3,-.2,y[i]?leaf:rose);r.wire('cut','p'+i,'core')})
 r.core('Sweep',0,-5.5)
 r.operate=s=>{
  if(s.id!=='core')return feedback(s.id,s.name+' • '+(Number(s.id[1])%2?'false echo':'distress beacon'))
  const cut=r.n('cut'),pred=scores.map(v=>Number(v>=cut))
  const tp=dot(pred,y),n=pred.reduce((a,b)=>a+b,0),p=tp/n,rec=tp/2
  const events=scores.map((v,i)=>{
   r.get('p'+i).on=!!pred[i]
   return evt('cut','p'+i,v+(pred[i]?' ≥ ':' < ')+cut+'   →   '+['TN','FP','FN','TP'][2*y[i]+pred[i]],pred[i])
  })
  return result([...events,evt('cut','core','Precision '+tp+'/'+n+' = '+fmt(p)+'   •   Recall '+tp+'/2 = '+rec,rec)],p===1&&rec===1,'Precision '+fmt(p)+'  /  recall '+rec+'   •   '+(p<1?'Raise the cutoff':rec<1?'Lower the cutoff':'Clean signal'))
 }
 return r
}
export function tensor(){
 const r=new Room('Slice crane',intake,'Lift two adjacent frames totalling 12 from a 4 × 1 × 1 × 1 tensor',
  'Tap frames to toggle clamps. Frames 1 and 2 are the half-open slice [1,3).')
 const row=[3,5,7,9]
 row.forEach((n,i)=>{r.add('t'+i,'#'+i,'tile',(i-1.5)*4.5,1,ice,[String(n)]);r.wire('t'+i,'core')})
 r.core('Lift')
 r.operate=s=>{
  if(s.kind==='tile'){s.on=!s.on;return feedback(s.id,s.on?'Clamped frame '+s.name:'Released '+s.name)}
  const a=row.flatMap((_,i)=>r.get('t'+i).on?[i]:[])
  if(!a.length||a.some((n,i)=>n!==a[0]+i))return feedback('core','A slice needs a continuous span')
  const stop=a.at(-1)!+1,sum=a.reduce((v,i)=>v+row[i],0)
  return result([...a.map(i=>evt('t'+i,'core','Frame '+i+' • signal '+row[i],row[i])),
   evt('core','core','['+a[0]+','+stop+') → '+(stop-a[0])+' × 1 × 1 × 1  •  total '+sum,sum)],
   a.length===2&&sum===12,'Lifted '+a.length+' • sum '+sum)
 }
 return r
}
export function pixel(){
 const r=new Room('Pixel loom',intake,'Flatten the 2 × 2 tile in row order. Scale each pixel and pack batches of 3.',
 'Start at the top left. Finish each row before the next. A wrong thread unwinds.')
 const values=[255,51,153,0]
 r.data.buffer=[]
 values.forEach((v,i)=>r.add('t'+i,'','tile',i%2?2.8:-2.8,i<2?-1:4,[leaf,iris,ice,rose][i],[String(v)]))
 r.core('Pack',0,-5.7)
 r.operate=s=>{
  const a:number[]=r.data.buffer
  if(s.kind==='tile'){
   const i=Number(s.id[1])
   if(i!==a.length){a.length=0;for(const p of r.items)p.on=false;return feedback(s.id,'Crossed thread • restart at top left')}
   const v=values[i]/255;a.push(v);s.on=true
   return result([evt(s.id,'core',values[i]+' / 255 = '+v,v)],false,'Flat stream   ['+a.join(', ')+']')
  }
  const n=Math.ceil(a.length/3)
  return result([evt('core','core','Batches = ceil('+a.length+' / 3) = '+n,n)],a.length===4,a.length===4?'Packed 3 + 1':'Missing '+(4-a.length)+' pixels')
 }
 return r
}
export function logicGate(){
 const r=new Room('Twin locks',logic,'Rewire the lock so only two live inputs together open it. Test all four states.',
 'Each active switch adds one. Rotate the installed bias with R until one switch cannot fire, but two can.')
 r.part('key','Bias',-6,4,'bias',rose,['-1','-2','0'])
 r.slot('dock','Offset',0,1,'bias',rose);r.core('Test')
 for(const [j,x] of [-1,1].entries()){
  r.pad('s'+j,j?'B':'A',x*5,-1,ice);r.wire('s'+j,'dock','core')
 }
 r.status=()=>r.at('dock')?'AND target 0 0 0 1   •   live lamp '+Number(+r.get('s0').on + +r.get('s1').on+r.n('dock')>=0)+'   •   test all states':r.goal
 r.operate=s=>{
  if(!r.at('dock'))return feedback(s.id,'Install a bias module')
  if(s.kind==='pad'){s.on=!s.on;return feedback(s.id,r.status())}
  const rows=[[0,0],[0,1],[1,0],[1,1]],z=rows.map(([a,b])=>a+b+r.n('dock'))
  const y=z.map(n=>Number(n>=0))
  return result(rows.map(([a,b],i)=>evt('dock','core',a+' + '+b+' + ('+r.n('dock')+') = '+z[i]+'   •   step → '+y[i],y[i])),y.join('')==='0001','Lamps '+y.join(' ')+'   •   '+(y.join('')==='0111'?'OR detected, lower bias':'AND requires 0 0 0 1'))
 }
 return r
}
export function hidden(){
 const r=new Room('Split beam',logic,'Construct an XOR bridge. A single active input must pass, but a pair must cancel.',
 'Fit a ReLU(A − B) and a ReLU(B − A). Add their outputs. Both orders work.')
 r.part('a','A − B',-6,5,'node',ice,['1'])
 r.part('b','B − A',6,5,'node',iris,['-1'])
 r.part('c','A + B',0,5,'node',rose,['0'])
 for(const [i,k] of ['l','r'].entries()){
  r.slot(k,'Hidden '+(i+1),i?4:-4,-.8,'node',leaf)
  r.wire(k,'core')
 }
 r.core('Add',0,-5)
 r.operate=()=>{
  if(r.open().length)return feedback('core','Fit two hidden neurons to the rails')
  const events:Pulse[]=[],outputs:number[]=[]
  for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]){
   const y=['l','r'].map(k=>{
    const v=r.n(k),z=v?v*(a-b):a+b,h=act('ReLU',z)[0]
    events.push(evt(k,'core','['+a+', '+b+'] • '+r.at(k)!.name+' → ReLU('+z+') = '+h,h))
    return h
   })
   outputs.push(y[0]+y[1]);events.push(evt('core','core','Output '+y.join(' + ')+' = '+outputs.at(-1),outputs.at(-1)!))
  }
  return result(events,outputs.join('')==='0110','Measured '+outputs.join(' ')+'   /   need 0 1 1 0')
 }
 return r
}
export function chambers(){
 const r=new Room('Negative space',logic,'Run −2 through all four chambers. Route the channel with the strongest negative output to the core.',
 'Test every chamber, then carry the most negative sample to the collector. It must preserve more than 90% of a unit below zero.')
 const ids=['rel','tan','sig','leak'],names=['ReLU','Tanh','Sigmoid','Leaky']
 ids.forEach((id,i)=>{r.pad(id,names[i],(i-1.5)*4.5,3,[ice,iris,hot,rose][i]);const p=r.part('v'+i,names[i],(i-1.5)*4.5,-1,'sample',iris);p.hidden=true})
 r.slot('sink','Collector',-3,-5,'sample',leaf);r.core('Drain',3,-5);r.wire('sink','core')
 r.operate=s=>{
  if(s.kind==='pad'){
   const i=ids.indexOf(s.id),[y,d]=act(names[i],-2),p=r.get('v'+i)
   p.faces=[fmt(y)];p.hidden=false;s.on=true
   return result([evt(s.id,s.id,names[i]+'(−2) = '+fmt(y),y),evt(s.id,s.id,'Local derivative = '+fmt(d),d)],false,'Output sample ready')
  }
  if(!ids.every(k=>r.get(k).on)||!r.at('sink'))return feedback('core','Run all chambers and deliver one sample')
  const y=act(names[Number(r.at('sink')!.id[1])],-2)[0]
  return result([evt('sink','core','Drain level '+fmt(y),y)],y<-.9,y<-.9?'Vacuum restored':'Find a stronger negative signal')
 }
 return r
}
export function compass(){
 const r=new Room('Class compass',logic,'Make the center class exceed 60% probability on a budget of two charge units.',
 'Move the charge to the center logit, rotate it to +2 and normalize. Cross entropy is −ln of target probability.')
 r.part('power','Charge',0,5,'power',hot,['1','2'])
 const slots=['left','target','right']
 slots.forEach((k,i)=>{r.slot(k,['West 1','Target 0','East 0'][i],(i-1)*5,0,'power',i===1?leaf:ice);r.wire(k,'core')})
 r.core('Softmax',0,-4.8)
 r.operate=()=>{
  const logits=slots.map((k,i)=>Number(!i)+(r.at(k)?r.n(k):0))
  const p=softmax(logits),cost=-Math.log(p[1])
  return result([...slots.map((k,i)=>evt(k,'core','exp('+logits[i]+') / Σexp = '+fmt(p[i]),p[i])),
   evt('target','core','Cross entropy −ln('+fmt(p[1])+') = '+fmt(cost),cost)],p[1]>.6,'Target probability '+fmt(p[1]))
 }
 return r
}
export function losses(){
 const r=new Room('Impact reactor',logic,'Align the prediction with [1, 1, 4]. Keep MSE ≤ 2 and Huber ≤ 1.',
 'The average minimizes MSE. The outlier costs less under Huber. Tune the prediction to the mean, then run the reactor.')
 r.rotor('tune','Predict',-4,3,['1','2','3','4'])
 r.pad('train','Measure',4,3,hot);r.core('Reactor')
 const ports=['MAE','MSE','Huber','BCE']
 ports.forEach((k,i)=>{r.add(k,k,'tile',(i-1.5)*4.8,-.5,iris);r.wire('tune',k,'core')})
 r.operate=s=>{
  const y=r.n('tune'),e=[1,1,4].map(t=>Math.abs(y-t))
  const avg=f=>e.reduce((a,b)=>a+f(b),0)/e.length
  const values=[avg(x=>x),avg(x=>x*x),avg(x=>x<=1?x*x/2:x-.5),bce(1,y/5)]
  const lines=['mean |error|','mean error²','δ=1 • quadratic then linear','binary probe −ln('+y+'/5)']
  const events=ports.map((k,i)=>{
   r.get(k).faces=[fmt(values[i])]
   return evt('tune',k,lines[i]+' = '+fmt(values[i]),values[i])
  })
  if(s.kind==='tile')return result([events[ports.indexOf(s.id)]],false,'Inspect another loss or start the reactor')
  if(s.id==='train')r.data.measured=y
  return result(events,s.id==='core'&&r.data.measured===y&&values[1]<=2&&values[2]<=1,
   r.data.measured===y?'MSE '+fmt(values[1])+'  •  Huber '+fmt(values[2]):'Measure at this prediction first')
 }
 return r
}
