import test from 'node:test'
import assert from 'node:assert/strict'
import {energy,slope} from '../foundry/gradients.ts'
import {network,seed,attend} from '../foundry/learning.ts'
import {memoryCell,recurrent,sequence} from '../foundry/memory.ts'
import {frame,thermal} from '../foundry/vision.ts'
import {scan,edge,pool} from '../src/math.js'
const close=(a:number,b:number,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)
test('nine network derivatives agree with symmetric differences',()=>{
 const e=1e-5,g=network(seed)
 for(let i=0;i<seed.length;i++){
  const w=seed.slice();w[i]+=e;const x=network(w).loss
  w[i]-=2*e;const y=network(w).loss
  close(g.gradients[i],(x-y)/(2*e))
 }
 let weights=seed.slice()
 for(let k=0;k<128;k++){
  const a=network(weights)
  weights=weights.map((v,i)=>v-1.2*a.gradients[i])
 }
 const end=network(weights)
 assert.ok(end.loss<.06&&g.loss>.7)
 assert.deepEqual(end.predictions.map(p=>Number(p>=.5)),[0,1,1,0])
})
test('derivatives match the actual heights and saddle',()=>{
 const e=1e-5
 for(const x of [0,.2,-1,1.6])for(const y of [-.51,0,.9]){
  const g=slope(x,y)
  close(g[0],(energy(x+e,y)-energy(x-e,y))/(2*e))
  close(g[1],(energy(x,y+e)-energy(x,y-e))/(2*e))
 }
 assert.ok(energy(0,.1)>energy(0,0)&&energy(.1,0)<energy(0,0))
})
test('known attention, kernel, pooling and sequence fixtures',()=>{
 const v=attend([Math.SQRT2,0],[[1,0],[0,1]],[[3,2],[1,0]])
 close(v.weights[0],Math.E/(1+Math.E))
 close(v.context[0],1+2*Math.E/(1+Math.E))
 assert.deepEqual(scan(frame,edge,2).output,[5,1,8,-5])
 assert.deepEqual(scan(thermal,pool,2,0,'max').output,[8,5,6,9])
 const h=Math.tanh(.4+.6*Math.tanh(-.8+.6*Math.tanh(.8)))
 close(sequence.reduce(recurrent,0),h)
 assert.notEqual(sequence.reduce(recurrent,0),sequence.slice().reverse().reduce(recurrent,0))
 const t=memoryCell()
 for(const [i,slot] of t.slots.entries()){
  const [f,u,g,o]=t.gates.map(v=>v[i].out)
  close(slot.cell,f*[.6,-.4][i]+u*g,.011)
  close(slot.hidden,Math.tanh(slot.cell)*o,.011)
 }
})
