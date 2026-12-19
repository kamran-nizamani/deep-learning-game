import {Room,ice,rose,leaf,hot,iris,evt,result,feedback,fmt,type Pulse} from './engine.ts'
import {experiment,bce,sigmoid,dot,softmax} from '../src/math.js'

export function train(){
 const r=new Room('Distress signal','Training works','Dock the sensor stream and train a binary classifier. Cut training BCE by at least 15%.',
  'Load the 24 training records, turn η to 0.3 and run. Select weights with validation, then inspect the eight held-out predictions.')
 r.part('stream','Data ×24',-6,5,'data',ice);r.slot('batch','Loader',-5,-1,'data',ice)
 r.rotor('rate','η',5,4,['0.001','0.3','0.8'])
 r.rotor('size','Batch',5,-1,['4','8','12'],leaf);r.core('Train',0,-4)
 r.wire('batch','core');r.wire('size','core');r.wire('rate','size')
 r.operate=()=>{
  if(!r.at('batch'))return feedback('core','No sensor data')
  const run=experiment(71,r.n('rate'),r.n('size'),16)
  const start=run.history[0].train,end=run.history.at(-1)!.train
  r.data.curve=run.history.map(h=>h.val)
  r.data.log=run.history.map((h,i)=>'Epoch '+(i+1)+' • w,b '+h.w.map(fmt).join(' ')+' • train '+fmt(h.train)+' / validation '+fmt(h.val))
  const e=[0,3,7,15].map(i=>evt('batch','core',r.data.log[i],run.history[i].train))
  const hits=run.results.filter(row=>Number(row[3]>=.5)===row[2]).length
  e.push(evt('core','size','Restore minimum validation • epoch '+run.epoch+'   •   held-out '+hits+'/8',hits/8))
  r.data.log.push(...run.results.map(v=>'Test ['+v.slice(0,2).join(', ')+'] • target '+v[2]+' • p '+fmt(v[3])))
  return result(e,end<=.85*start,'BCE '+fmt(start)+' → '+fmt(end)+'   •   '+(end>.85*start?'Turn up η':'Validation checkpoint restored'))
 }
 return r
}

export const tokens=[[1,0],[0,1],[-1,0]]
export function attend(q:number[],keys:number[][],values:number[][]){
 const score=keys.map(k=>dot(q,k)/Math.sqrt(q.length))
 const weights=softmax(score)
 const context=values[0].map((_,j)=>dot(weights,values.map(v=>v[j])))
 return {score,weights,context}
}
export function attention(){
 const r=new Room('Context skyline','Attention city','Connect Q, K and V for the three-token signal. Focus the first beacon above 70%.',
  'The first query points east. Match keys to token directions, swap coordinates for values. Amplify Q ×2 to sharpen attention.')
 const parts=['query','keys','value'],slots=['q','k','v']
 slots.forEach((id,j)=>{
  const tag=['Q','K','V'][j],h=[hot,iris,ice][j]
  r.part(parts[j],tag+' bank',[6,-6,0][j],5,tag,h)
  r.slot(id,tag+' port',(j-1)*6,0,tag,h);r.wire(id,'core')
 })
 r.rotor('queryMeter','Q ×',-6,-5,['1','2','-1']);r.core('Attend',1,-5)
 r.operate=()=>{
  if(r.open().length)return feedback('core','Connect all projections')
  const q=tokens[0].map(x=>x*r.n('queryMeter')),values=tokens.map(([x,y])=>[y,x])
  const {score,weights,context}=attend(q,tokens,values)
  r.data.curve=weights
  const e=tokens.map((k,i)=>evt('q','k','Q ['+q+'] · ['+k+'] / √2 = '+fmt(score[i]),score[i]))
  e.push(evt('k','v','softmax → '+weights.map(fmt).join('  '),weights[0]))
  values.forEach((v,i)=>e.push(evt('v','core',fmt(weights[i])+' × ['+v+'] = ['+v.map(x=>fmt(x*weights[i]))+']',weights[i])))
  e.push(evt('core','core','Context ΣαV = ['+context.map(fmt)+']',context[1]))
  return result(e,weights[0]>.7&&context[1]>.7,'First token '+fmt(weights[0]*100)+'%  •  context ['+context.map(fmt)+']')
 }
 return r
}

export const seed=[.4,-.8,.25,-.6,.7,.1,.6,-.3,.1]
export const truth=[[0,0,0],[0,1,1],[1,0,1],[1,1,0]]
export function network(w:number[]){
 const gradients=w.map(()=>0),predictions:number[]=[],samples:string[]=[]
 let loss=0
 for(const [x,y,target] of truth){
  const h1=Math.tanh(w[0]*x+w[1]*y+w[2]),h2=Math.tanh(w[3]*x+w[4]*y+w[5])
  const p=sigmoid(w[6]*h1+w[7]*h2+w[8])
  predictions.push(p);loss+=bce(target,p)/truth.length
  const delta=p-target,a=delta*w[6]*(1-h1*h1),b=delta*w[7]*(1-h2*h2)
  const partial=[a*x,a*y,a,b*x,b*y,b,delta*h1,delta*h2,delta]
  partial.forEach((v,i)=>gradients[i]+=v/truth.length)
  samples.push('['+x+','+y+'] → h '+[h1,h2].map(fmt)+' → p '+fmt(p)+' • δ '+fmt(delta)+' • hidden δ '+[a,b].map(fmt))
 }
 return {gradients,loss,predictions,samples}
}
export function xorTrain(){
 const r=new Room('The learning engine','Training works','Wire the XOR data, tanh layer and sigmoid head. Train to BCE below 0.1 and four correct predictions.',
 'Use η = 1.2 for two 64-epoch cycles. Inspect the change in loss. Reset the optimizer if necessary.')
 const ids=['data','neuron','output'],tags=['data','node','gate'],keys=['input','hidden','classifier']
 ids.forEach((id,i)=>{
  const c=[ice,hot,iris][i]
  r.part(id,['XOR','2 tanh','Sigmoid'][i],(i-1)*6,5,tags[i],c)
  r.slot(keys[i],['Batch','Hidden','Output'][i],(i-1)*6,0,tags[i],c)
 })
 r.rotor('eta','η',-6,-5,['0.005','1.2','0.7'])
 r.pad('reset','Reset',6,-5,rose)
 r.core('Train 64',0,-4.6);r.wire(...keys,'core')
 r.data={weights:seed.slice(),epoch:0,curve:[network(seed).loss]}
 r.status=()=>r.open().length?r.goal:'Epoch '+r.data.epoch+'  •  BCE '+fmt(r.data.curve.at(-1))+'   →   target < 0.1'
 r.operate=s=>{
  if(s.id==='reset'){r.data={weights:seed.slice(),epoch:0,curve:[network(seed).loss]};return feedback('reset','Initialization restored')}
  if(r.open().length)return feedback('core','Missing a network layer')
  const d=r.data,rate=r.n('eta'),initial=network(d.weights)
  d.layers=[2,2,1];d.log=initial.samples.slice()
  const first=d.weights[6]
  for(let n=0;n<64;n++){
   const {gradients,loss}=network(d.weights)
   d.log.push('Epoch '+(d.epoch+1)+' • BCE '+fmt(loss)+' • w '+d.weights.map(fmt)+' • ∇ '+gradients.map(fmt))
   d.weights=d.weights.map((x,i)=>x-rate*gradients[i])
   d.epoch++
   if(n%8===7)d.curve.push(network(d.weights).loss)
  }
  const end=network(d.weights),correct=end.predictions.filter((p,j)=>Number(p>=.5)===truth[j][2]).length
  d.log.push(...end.samples)
  const events=[evt('input','hidden',initial.samples[1],initial.predictions[1]),
   evt('classifier','hidden','Mean ∂BCE/∂w₆ = '+fmt(initial.gradients[6]),initial.gradients[6]),
   evt('eta','classifier','First step '+fmt(first)+' − '+rate+' × '+fmt(initial.gradients[6])+' = '+fmt(first-rate*initial.gradients[6]),first-rate*initial.gradients[6]),
   evt('hidden','classifier','After 64 epochs • '+end.predictions.map(fmt).join('  '),end.loss),
   evt('classifier','core','BCE '+fmt(initial.loss)+' → '+fmt(end.loss)+' • '+correct+'/4',end.loss)]
  return result(events,correct===4&&end.loss<.1,'Epoch '+d.epoch+' • '+correct+'/4 correct • '+(end.loss<.1?'network online':'train again or change η'))
 }
 return r
}
export function decoder(){
 const r=new Room('Dawn transmitter','Synthesis ring','Generate spark → pulse → wave → light. Cool the sampler, draw each token, then transmit.',
 'At high temperature rare detours become more likely. Cool to 0.5 and draw three times. A detour resets the seed.')
 const words=['spark','pulse','wave','light']
 r.data={index:0,trail:['spark']};r.rotor('temp','Temp',-5,4,['2','0.5','1'])
 r.pad('draw','Draw',5,4,hot);r.core('Transmit',0,-5)
 words.forEach((k,i)=>{r.add(k,k,'tile',(i-1.5)*4.5,-.6,iris);if(i)r.wire(words[i-1],k)})
 r.get('spark').on=true
 r.status=()=>r.data.index?'Generated '+r.data.trail.join(' → '):r.goal
 r.operate=s=>{
  const d=r.data,i=d.index
  if(s.id==='core')return result([evt(words[i],'core',d.trail.join(' → '),i)],i===3,i===3?'Broadcast complete':'Signal incomplete')
  if(s.id!=='draw'||i===3)return feedback(s.id,i===3?'Use Transmit':'Draw from the current token')
  const temperature=r.n('temp'),weights=softmax([2/temperature,0]),u=[.78,.91,.84][i]
  const j=u<weights[0]?i+1:0
  const events=[evt(words[i],'draw','Bigram logits [2,0] / '+temperature+' → '+weights.map(fmt),weights[0]),
   evt('draw',words[j],'Seeded draw '+u+(j?' < ':' ≥ ')+fmt(weights[0])+' → '+words[j],j)]
  d.index=j;d.trail=j?[...d.trail,words[j]]:['spark']
  words.forEach((k,n)=>r.get(k).on=n<=j)
  return result(events,false,j?d.trail.join(' → '):'Detour to seed • try cooling the sampler')
 }
 return r
}
