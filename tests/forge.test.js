import {test} from 'node:test'
import assert from 'node:assert/strict'
import {create,restore,route,trace,solution,tides,passes} from '../src/forge-core.js'
import {dot,act,chain,scan,bce,softmax,experiment} from '../src/math.js'

test('open circuits cannot solve, a port cannot accept two wires and saves are bounded',()=>{
 const g=create();g.weights=solution(g)
 assert.equal(passes(g),false)
 assert.equal(route(g,0,0),true);assert.equal(route(g,1,0),false);assert.equal(passes(g),false)
 assert.equal(route(g,1,1),true)
 assert.equal(passes(g),true)
 assert.deepEqual(restore(g),g)
 for(const broken of [null,{}, {...g,weights:[Infinity,1,2]}, {...g,links:[0,0]},{...g,tide:9}]){
   assert.deepEqual(restore(broken),create())
 }
 route(g,1,-1);assert.equal(passes(g),false)
})

test('every signed wheel combination, both port permutations and both mirrored schedules',()=>{
 for(const level of [0,1])for(const mirror of [false,true])for(const first of [0,1]){
   const g=create(level,mirror)
   route(g,0,first);route(g,1,1-first)
   let solved=0
   for(let u=-3;u<=3;u++)for(let v=-3;v<=3;v++)for(let b=-3;b<=3;b++){
     g.weights=[u,v,b]
     const expected=tides(g).map(([x,y,t],i)=>{
       const a=u*x+v*y+b,out=a>0?a:0
       assert.equal(trace(g,i).y,out)
       return out===t
     })
     assert.equal(passes(g),expected.every(Boolean))
     if(passes(g))solved++
   }
   assert.equal(solved,level?1:3)
   g.weights=solution(g);assert.ok(passes(g))
   assert.ok(!passes({...g,level:1-level}))
 }
})

test('direct arithmetic, finite differences and reference attention and training cases',()=>{
 assert.equal(act('ReLU',dot([2,1],[2,-1])-1)[0],2)
 const w=[.45,-.55],x=.8
 for(let i=0;i<2;i++){
   const loss=delta=>chain(x,w.map((a,j)=>j===i?a+delta:a),1).loss
   assert.ok(Math.abs(chain(x,w,1).grad[i]-(loss(1e-5)-loss(-1e-5))/2e-5)<1e-8)
 }
 assert.equal(bce(1,.5),Math.LN2)
 assert.equal(scan([[1,2],[3,4]],[[1,0],[0,-1]]).cells[0].value,-3)
 const query=[1,0],keys=[[1,1],[1,-1]],values=[2,4]
 assert.equal(dot(softmax(keys.map(k=>dot(query,k)/Math.sqrt(2))),values),3)
 const model=experiment(11,.1,24,3)
 const prev=model.history[0].w
 const mean=model.train.reduce((s,[a,b,y])=>s+(1/(1+Math.exp(-dot(prev,[a,b,1])))-y)*a,0)/24
 assert.ok(Math.abs(model.history[1].w[0]-(prev[0]-.1*mean))<1e-10)
})
