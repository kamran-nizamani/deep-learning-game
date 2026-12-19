import {neuron} from '../foundry/neuron.ts'
import {Pilot} from '../foundry/engine.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
test('neuron requires physical assembly and real ReLU output',()=>{
 const m=new Pilot(neuron)
 const tick=()=>{for(let i=0;i<240;i++)m.update(1/60,0,0,4)}
 m.seek('core');tick();assert.ok(!m.won)
 for(const [a,b] of [['a','x'],['b','y'],['u','w'],['v','q'],['bias','offset'],['gate','act']]){
  m.seek(a,'use',b);tick();assert.equal(m.room.at(b)?.id,a)
 }
 m.seek('core');tick()
 assert.deepEqual(m.last!.events.map(e=>e.value),[2,-3,2,-1,0,0]);assert.equal(m.won,false)
 m.seek('w','rotate');tick();m.seek('core');tick()
 assert.deepEqual(m.last!.events.map(e=>e.value),[4,-3,4,1,2,2]);assert.equal(m.won,true)
})
