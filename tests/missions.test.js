import test from 'node:test'
import assert from 'node:assert/strict'
import {problem} from '../src/problems.js'
import {lessons} from '../src/lessons.js'
import {check} from '../src/stop.js'
import {decode} from '../src/save.js'
import {visual} from '../src/visual.js'
const reference=[
 [1],[2,2,1,3,5/8,.5,2/3],[4,2,3,3,24],[102/255,784,469],
 [3.5,3.5],[1],[2.5,1,1.2],[.26894142,.19661193],[.70538451,.34901222],[.5,2.125/3],
 [-6,.6,5.76],[4,8,4,2.2,.6],[.570974,-.000369],[15000,5000,5000],
 [160016,272,17,160305],[6,3],[1,0,1,3],[.35,.7],[7,5],
 [0,12,12,0,12,12,0,12,12],[3,8,224],[6,7,7,8],[4,1.2,.549834],
 [1,2,0],[.197375,.536115,-.624252,.222959],[30,40,45,75],
 [1.7,-1.1,.85,.25],[.83,.54,.5,.19,1],[11,125,Math.sqrt(14/3)],[10,6,.75]
]
for(const [id,l] of lessons.entries())test(l.title,()=>{
 const base=problem(id)
 assert.equal(reference[id].length,base.answers.length)
 base.answers.forEach((a,i)=>assert.ok(Math.abs(a-reference[id][i])<1e-6))
 for(let v=0;v<6;v++){
   const q=problem(id,v)
   for(const p of [q,...q.options.flatMap(o=>o.values.map(x=>problem(id,v,{[o.key]:x})))]){
     assert.equal(p.hints.length,3)
     assert.equal(p.labels.length,p.answers.length)
     for(const n of p.answers){
       assert.ok(Number.isFinite(n))
       assert.ok(check(n.toFixed(6),n,p.tol))
       assert.ok(!check(String(n+.01),n,p.tol))
       assert.ok(!check('',n,p.tol))
     }
     for(const s of [-1,0,p.steps.length-1]){
       assert.doesNotMatch(visual(p,s,{answers:[]}),/undefined|NaN|Infinity/)
     }
   }
 }
})
test('save recovery, progression and bounded preferences',()=>{
 assert.equal(decode('{').active,null)
 assert.equal(decode('{"version":1,"active":{"id":10}}').active,null)
 assert.equal(decode('{"version":1,"prefs":{"music":500}}').prefs.music,0)
 assert.deepEqual(decode('{"version":1,"done":{"0":"solo","2":"solo"}}').done,{0:'solo'})
})
test('multiple valid perceptrons and wrong route',()=>{
 for(const bias of [-1.5,-2])assert.equal(problem(5,0,{bias}).issue,'')
 assert.ok(problem(5,0,{bias:0}).issue)
 assert.ok(problem(0,0,{route0:'Reinforcement'}).issue)
})
