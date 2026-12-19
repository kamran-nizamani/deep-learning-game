import {Room,ice,hot,leaf,rose,iris,result,feedback,evt,fmt,type Pulse} from './engine.ts'
import {lstm} from '../src/math.js'
const zone='Memory bank'
export function tokens(){
 const r=new Room('Phrase rail',zone,'Cut “red sky falls” into all overlapping bigrams. Run the embedding lookup.',
 'Walk red → sky, then sky → falls. The shared token appears twice.')
 const names=['red','sky','falls'],vectors=[[1,.5],[0,1],[-1,.2]],n=2
 r.data.words=[]
 names.forEach((v,i)=>{r.pad(v,v,(i-1)*5,3,[rose,ice,iris][i]);r.wire(v,'core')})
 r.core('Embed')
 r.operate=s=>{
  const collected:number[]=r.data.words
  if(s.id!=='core'){
   const i=names.indexOf(s.id),k=collected.length
   if(i!==Math.floor(k/n)+k%n||k>=4){collected.length=0;return feedback(s.id,'Window broken • return to red')}
   collected.push(i)
   return feedback(s.id,'ID '+i+' → ['+vectors[i].join(', ')+']  •  '+collected.length+'/4',vectors[i][0])
  }
  if(collected.length!==4)return feedback('core','Two overlapping windows are required')
  const e:Pulse[]=[]
  for(let i=0;i<names.length-n+1;i++){
   const a=collected[i*2],b=collected[i*2+1],v=vectors[a].map((v,j)=>(v+vectors[b][j])/2)
   e.push(evt(names[a],names[b],'Mean embedding '+names[a]+' '+names[b]+' → ['+v.map(fmt).join(', ')+']',v[0]))
  }
  return result([...e,evt('sky','core','Windows 3 − 2 + 1 = '+e.length,e.length)],e.length===2,'Phrase encoded')
 }
 return r
}
export const sequence=[1,-1,.5]
export const recurrent=(h:number,x:number)=>Math.tanh(.8*x+.6*h)
export function echo(){
 const r=new Room('Echo courier',zone,'Carry h to t1, step the RNN, then transport the updated memory to t2 and t3.',
 'Use Step after every placement. Pick the same memory block back up to continue.')
 r.data={h:0,t:0}
 r.part('state','h',-5,5,'cell',leaf,['0'])
 sequence.forEach((x,i)=>{r.slot('p'+i,'t'+(i+1)+'  x='+x,(i-1)*5,0,'cell',leaf);r.wire('p'+i,'core')})
 r.core('Step',0,-4.8)
 r.status=()=>r.data.t===3?'Sequence transmitted':r.at('p'+r.data.t)?'Run Step to update h':'Carry h = '+fmt(r.data.h)+' to t'+(r.data.t+1)+', then run Step'
 r.operate=()=>{
  const d=r.data,m=r.get('state'),i=d.t,k='p'+i
  if(m.mount!==k)return feedback('core','Missing previous state at t'+(i+1))
  const old=d.h,x=sequence[i],a=.8*x,b=.6*old,z=a+b
  d.h=recurrent(old,x);d.t++
  m.faces=[fmt(d.h)];r.get(k).on=true
  return result([evt(k,'core','Input 0.8 × '+x+' = '+fmt(a),a),evt(k,'core','Memory 0.6 × '+fmt(old)+' = '+fmt(b),b),
   evt('core',k,'tanh('+fmt(z)+') = '+fmt(d.h),d.h)],d.t===sequence.length&&Math.abs(d.h-sequence.reduce(recurrent,0))<1e-9,'h'+d.t+' = '+fmt(d.h))
 }
 return r
}
export function budget(){
 const r=new Room('Memory forge',zone,'Fit a four-gate LSTM with at most 48 trainable scalars. Preserve the embedding table.',
 'Lock the 5 × 3 embeddings. Four gates each use H × (D + H + 1) scalars with one bias per unit.')
 r.rotor('gates','Gates',-5,3,['1','4','3'])
 r.pad('freeze','Freeze',5,3,ice);r.core('Compile')
 r.wire('freeze','core');r.wire('gates','core')
 r.operate=s=>{
  if(s.kind==='pad')s.on=!s.on
  const g=r.n('gates'),locked=r.get('freeze').on,n=g*2*(3+2+1),trained=n+(locked?0:15)
  return result([evt('gates','core',g+' × 2 × (3 + 2 + 1) = '+n,n),evt('freeze','core','Trainable '+trained+'  •  frozen '+(locked?15:0),trained)],
   s.id==='core'&&g===4&&trained<=48,'Trainable '+trained+' / 48   •   gates '+g+' / 4')
 }
 return r
}
export function memoryCell(){
 return lstm([.2,-.1],.8,[.6,-.4],[
  [[.2,.5,.2,.4],[-.1,.2,.1,-.5]],
  [[-.3,.4,.5,.7],[.1,-.1,.4,.3]],
  [[0,.3,.2,.8],[0,.5,.2,-.7]],
  [[.1,.3,.2,.6],[.2,.7,.5,.4]]
 ])
}
export function gateLab(){
 const r=new Room('Four currents',zone,'Open the forget and input banks, write a candidate, then expose the output.',
 'Follow f → i → g → o. Each bank has two cells. Inspect the products and use the core to propagate.')
 const ids=['f','i','g','o'],names=['Forget','Input','Candidate','Output']
 const trace=memoryCell()
 ids.forEach((id,i)=>{r.pad(id,names[i],(i%2?1:-1)*5,i<2?4:-3,[ice,rose,hot,leaf][i]);r.wire(id,'core')})
 r.core('Propagate',0,0)
 r.data.visited=[]
 r.operate=s=>{
  const seen:string[]=r.data.visited
  if(s.id==='core'){
   if(seen.length<4)return feedback('core','Open all four gate banks')
   return result(trace.slots.flatMap((p,i)=>[evt('g','core','c'+i+' = '+p.keep+' + ('+p.write+') = '+p.cell,p.cell),
    evt('core','o','h'+i+' = '+trace.gates[3][i].out+' × tanh(c) ≈ '+p.hidden,p.hidden)]),true,'Both hidden outputs propagated')
  }
  const i=ids.indexOf(s.id),e:Pulse[]=[]
  if(i>1&&!['f','i'].every(k=>seen.includes(k))||i===3&&!seen.includes('g'))return feedback(s.id,'Upstream bank disconnected • '+r.tip)
  if(!s.on)seen.push(s.id)
  s.on=true
  trace.gates[i].forEach(({z,out,bias,w},j)=>{
   e.push(evt(s.id,'core','Slot '+j+' • '+w.map((v,k)=>v+'×'+trace.joined[k]).join(' + ')+' + ('+bias+') ≈ '+z,z))
   e.push(evt('core',s.id,(i===2?'tanh':'σ')+'('+z+') ≈ '+out,out))
  })
  return result(e,false,'Bank active • '+seen.length+'/4   •   worksheet rounding')
 }
 return r
}
export function keepWrite(){
 const r=new Room('Cell splicer',zone,'Route retained memory and new information into their own buses. Recombine and expose h.',
 'The retained path multiplies f by the old cell. The write path multiplies i by the candidate. Add before the output gate.')
 const t=memoryCell()
 r.part('keep','f × c₀',4,4,'path',ice)
 r.part('write','i × g',-4,4,'path',rose)
 r.slot('left','Retain',-4,-1,'path',leaf);r.slot('right','New',4,-1,'path',leaf)
 r.core('Expose',0,-5.4);r.wire('left','core');r.wire('right','core')
 r.operate=()=>{
  if(r.open().length)return feedback('core','Both memory paths are needed')
  const e:Pulse[]=[]
  for(const [i,v] of t.slots.entries()){
   const [f,u,g,o]=t.gates.map(a=>a[i].out)
   const keep=r.at('left')!.id==='keep'
   const retained=keep?v.keep:v.write,written=keep?v.write:v.keep
   e.push(evt('left','core','Retain '+i+' • '+f+' × '+[.6,-.4][i]+' ≈ '+v.keep+'   /   received '+retained,retained))
   e.push(evt('right','core','Write '+i+' • '+u+' × '+g+' ≈ '+v.write+'   /   received '+written,written))
   if(!keep)return result(e,false,'The bus labels are crossed. Addition is commutative, but the diagnostic taps are reversed.')
   e.push(evt('core','core','Cell '+i+' = '+v.keep+' + ('+v.write+') = '+v.cell,v.cell))
   e.push(evt('core','right','h = '+o+' × '+v.t+' ≈ '+v.hidden,v.hidden))
  }
  return result(e,true,'Cell and hidden state synchronized')
 }
 return r
}
export function engine(){
 const r=new Room('Engine watch',zone,'Slide a three-cycle window over engine A. Archive each complete window, then estimate remaining life.',
 'A1 A2 A3 → Archive. Release A1, clamp A4. Do not mix engine B. Repeat measurements reset the window log.')
 const samples=['a','b','c','d','other']
 samples.forEach((k,j)=>r.pad(k,j===4?'B1':'A'+(j+1),(j-2)*4,2.5,j===4?rose:ice))
 r.pad('next','Archive',-4,-3,leaf);r.core('Estimate',4,-3);r.wire('next','core')
 r.data.results=[]
 r.operate=s=>{
  const saved:number[]=r.data.results
  if(s.kind==='pad'&&s.id!=='next'){s.on=!s.on;return feedback(s.id,samples.filter(k=>r.get(k).on).map(k=>r.get(k).name).join('  ')||'Clamps open')}
  const idx=samples.flatMap((k,i)=>r.get(k).on?[i]:[])
  const n=saved.length
  if(idx.length!==3||idx.some((j,i)=>j!==n+i||j>=4))return feedback(s.id,'Use three consecutive A cycles starting at '+(n+1))
  const last=idx.at(-1)!+1,actual=Math.min(2,5-last),pred=[2.4,.8][n],sq=(actual-pred)**2
  if(!n&&s.id==='next'){saved.push(sq);return feedback('next','Cycle '+last+' • capped life '+actual+' • squared error '+fmt(sq),sq)}
  if(n!==1||s.id!=='core')return feedback(s.id,'Archive the first window and estimate the second')
  const rmse=Math.sqrt((saved[0]+sq)/2)
  return result([evt('next','core','Windows 4 − 3 + 1 = 2   •   RUL min(2, 5 − 4) = '+actual,actual),
   evt('core','core','RMSE = √(('+fmt(saved[0])+' + '+fmt(sq)+') / 2) = '+fmt(rmse),rmse)],rmse<.35,'Prediction drift below tolerance')
 }
 return r
}
