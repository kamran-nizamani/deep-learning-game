import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Relay,sites,operation} from '../src/relay-model.js'
import {create,passes,solution,tides,trace} from '../src/forge-core.js'

function wait(m,n=300){for(let j=0;j<n;j++)m.update(1/60)}
function dock(m,id){
 const before={...m.p}
 m.go(id)
 assert.deepEqual(m.p,before)
 wait(m)
 assert.equal(m.near,id)
}
function fly(m,id){dock(m,id);m.use()}
function program(m,v){
 for(const i of [0,1,2]){
  dock(m,i<2?2+m.g.links[i]:4)
  const d=v[i]-m.g.weights[i]
  for(let j=0;j<Math.abs(d);j++)m.tune(Math.sign(d))
 }
 assert.deepEqual(m.g.weights,v)
}
test('no remote edits or flight through a sealed gate',()=>{
 const m=new Relay()
 m.use();m.tune(1);m.go(5)
 assert.equal(m.dest,-1);assert.equal(m.hook,-1)
 assert.deepEqual(m.g,create())
 m.go(0);m.update(1/60,1,0);assert.equal(m.dest,-1)
 for(let j=0;j<400;j++)m.update(1/60,0,-1)
 assert.equal(m.p.z,-22)
 fly(m,4);assert.equal(m.mode,'sail')
})
test('one lead per contact, detachment, gain stops and return',()=>{
 const m=new Relay()
 fly(m,0);fly(m,2);fly(m,1);fly(m,2)
 assert.equal(m.hook,1);assert.deepEqual(m.g.links,[0,-1])
 fly(m,3);m.use();assert.equal(m.hook,1)
 fly(m,1);assert.equal(m.hook,-1)
 for(let i=0;i<9;i++)m.tune(-1)
 assert.equal(m.g.weights[1],-3)
})
test('failure preserves wiring and stepping never edits the waveform',()=>{
 const m=new Relay()
 for(const i of [0,3,1,2,4])fly(m,i)
 wait(m)
 // Automatic send with zero bias must fail.
 assert.equal(m.mode,'sail');assert.match(m.notice,/got 0/)
 assert.deepEqual(m.g.links,[1,0])
 m.tune(1);m.use();m.use()
 wait(m);assert.equal(m.frame,0)
 m.tune(1);assert.equal(m.frame,1);m.tune(-1);assert.equal(m.frame,0)
 m.tune(-1);assert.equal(m.frame,0)
 assert.deepEqual(m.g.weights,[0,0,1])
 assert.match(operation(m.g,m.line,4),/max/)
})
for(const mirror of [false,true])for(const port of [0,1]){
 test('both forecasts, rewind, verified checkpoint and gate '+mirror+' '+port,()=>{
  const m=new Relay({g:create(0,mirror)})
  for(const i of [0,2+port,1,3-port])fly(m,i)
  const alt=mirror?[-1,2,1]:[2,-1,1]
  program(m,alt);m.use();wait(m,750)
  assert.equal(m.g.level,1);assert.ok(passes(m.first))
  program(m,solution(m.g))
  m.use()
  for(const [i] of tides(m.g).entries()){
   for(let j=0;j<6;j++){
    assert.equal(m.stage,j);assert.deepEqual(m.line,trace(m.g,i))
    m.tune(1)
   }
  }
  assert.equal(m.mode,'exit')
  const restored=new Relay(JSON.parse(JSON.stringify(m.save())))
  assert.equal(restored.mode,'exit')
  m.use();wait(m);assert.equal(m.mode,'won')
  m.use();assert.equal(m.mode,'sail');assert.equal(m.g.mirror,!mirror)
  assert.equal(m.first,undefined)
 })
}
test('invalid clears, conflicting links and unverified second weather are rejected',()=>{
 for(const saved of [null,{g:{...create(),cleared:true}},{g:{...create(),links:[0,0]}},
  {g:{...create(1),links:[1,0],weights:[-2,3,0],cleared:true}}]){
  const m=new Relay(saved);assert.equal(m.mode,'sail');assert.equal(m.g.level,0)
 }
})
