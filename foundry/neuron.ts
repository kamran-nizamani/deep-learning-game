import {Room,ice,hot,iris,rose,leaf,evt,result,feedback,face,fmt} from './engine.ts'
import {dot,act} from '../src/math.js'

export function neuron(){
 const r=new Room('First light','Neuron laboratory','Bring the first neuron to life • deliver exactly 2 units of light',
  'Two inputs feed two coils. Rotate the left coil to ×2. Keep the right at ×−1, bias +1 and ReLU.')
 r.part('a','A',-4,6,'a',ice,['2'])
 r.part('b','B',4,6,'b',iris,['3'])
 r.part('u','Coil',-7.7,2.3,'weight',hot,['1','2','-1','0'])
 r.part('v','Coil',7.7,2.3,'weight',hot,['-1','0','1','2'])
 r.part('bias','Bias',-7.5,-3.4,'bias',rose,['1','0','-1'])
 r.part('gate','Prism',7.5,-3.4,'gate',leaf,['ReLU','Tanh','Sigmoid'])
 r.slot('x','Input A',-3.4,2.8,'a',ice);r.slot('y','Input B',3.4,2.8,'b',iris)
 r.slot('w','Weight A',-3.4,-.6,'weight',hot);r.slot('q','Weight B',3.4,-.6,'weight',hot)
 r.slot('offset','Bias dock',-3.6,-5.1,'bias',rose);r.slot('act','Activation',3.6,-5.1,'gate',leaf)
 r.core('Σ  Ignite',0,-3)
 r.wire('x','w','core','act');r.wire('y','q','core');r.wire('offset','core')
 r.status=()=>{
  const s=r.open()[0]
  if(!s)return 'Target 2  •  run Σ, then rotate a coil with R to repair the output'
  const part=r.items.find(p=>p.kind==='part'&&!p.mount&&p.tag===s.tag)!
  return (r.open().length===6?'Tap or drag  •  ':'')+part.name+' '+face(part)+'   →   '+s.name+'     '+(6-r.open().length)+' / 6'
 }
 r.hint=()=>r.open().length?'M shows the deck. Lift a loose part and carry it to the empty ring of the same color.':r.tip
 r.inspect=s=>s.kind==='part'?s.name+'  '+face(s)+'   •   '+({
  a:'First input',b:'Second input',bias:'Adds one offset after both products',weight:'Multiplies the signal on this wire',gate:'Transforms the biased sum'
 }[s.tag]??s.name):s.name+'   •   '+r.status()
 r.operate=s=>{
  if(r.open().length)return feedback(s.id,'Open circuit  •  '+r.status())
  const [x,y,u,v,b]=['x','y','w','q','offset'].map(k=>r.n(k))
  const left=x*u,right=y*v,sum=dot([x,y],[u,v]),z=sum+b,k=r.read('act'),out=act(k,z)[0]
  return result([
   evt('x','w',x+' × ('+u+') = '+left,left),
   evt('y','q',y+' × ('+v+') = '+right,right),
   evt('w','core','Accumulator  0 + ('+left+') = '+left,left),
   evt('q','core','Weighted sum  '+left+' + ('+right+') = '+sum,sum),
   evt('offset','core','Bias  '+sum+' + ('+b+') = '+z,z),
   evt('core','act',k==='ReLU'?'ReLU  max(0, '+z+') = '+fmt(out):k+'('+z+') = '+fmt(out),out)
  ],out===2,'Output '+fmt(out)+(out===2?'  •  first neuron online':' / 2   •   '+(k!=='ReLU'?'This chamber cannot reach 2':out<2?'Raise a coil. Tap it, turn with R and reinstall.':'Reduce a weight or bias.')))
 }
 return r
}
