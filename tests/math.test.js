import test from 'node:test'
import assert from 'node:assert/strict'
import {edge,pool,scan,width,chain,softmax,bce,dot,experiment,lstm} from '../src/math.js'
test('shape, stride, orientation and pooling',()=>{
 assert.equal(width(5,3,2),2)
 assert.equal(width(6,3,1,1),6)
 assert.equal(scan([[1,2,0],[0,1,3],[2,0,1]],edge).output[0],1)
 assert.deepEqual(scan([[1,4],[2,3]],pool,2,0,'mean').output,[2.5])
 assert.deepEqual(scan([[1,4],[2,3]],pool,2,0,'max').output,[4])
 assert.deepEqual(scan([[2,4],[2,6]],edge,1,1).output,[10,-4,10,-4])
 for(const fn of [()=>width(2,3,1),()=>width(4,2,0),()=>scan([[4],[3]],edge),()=>dot([1],[2,3]),()=>softmax([]),()=>bce(1,-.1)])assert.throws(fn)
})
test('finite differences agree at every layer',()=>{
 const w=[.5,.4,.9,.2],model=chain(1,w,1)
 w.forEach((_,i)=>{
   const f=d=>chain(1,w.map((x,j)=>x+(i===j?d:0)),1).loss
   assert.ok(Math.abs((f(.00001)-f(-.00001))/.00002-model.grad[i])<1e-9)
 })
})
test('stable logits, BCE and independent LSTM reference',()=>{
 assert.deepEqual(softmax([2000,2000]),[.5,.5])
 assert.equal(bce(0,0),0)
 const r=lstm([1],1,[.8],Array(4).fill([[0,0,0]]))
 assert.deepEqual(r.slots[0],{keep:.4,write:0,cell:.4,t:.38,hidden:.19})
})
test('training uses the seed, batch and regularizer',()=>{
 const x=experiment(17,.25,4,10)
 assert.deepEqual(x,experiment(17,.25,4,10))
 assert.notDeepEqual(x.weights,experiment(17,.25,8,10).weights)
 assert.notDeepEqual(x.weights,experiment(17,.25,4,10,.05).weights)
 assert.ok(x.history.at(-1).train<x.history[0].train)
 assert.equal(x.results.length,8)
})
