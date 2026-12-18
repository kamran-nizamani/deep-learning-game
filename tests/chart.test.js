import test from 'node:test'
import assert from 'node:assert/strict'
import {stop,check} from '../src/stop.js'
import {early} from '../src/early.js'
test('restore best, not stopping epoch',()=>{
  assert.deepEqual(early(0,()=>2).answers,[7,5])
  const run=stop([3,2,2,1,2,2,0],2)
  assert.equal(run.end,6);assert.equal(run.epoch,4)
  assert.deepEqual(run.trace.map(x=>x.wait),[0,0,1,0,1,2])
  assert.throws(()=>stop([],2));assert.throws(()=>stop([NaN],1))
})
test('reject blank and non-finite, allow equivalent decimals',()=>{
  for(const s of ['',' ','1+1','Infinity','5.1','0x5']) assert.equal(check(s,5),false)
  assert.ok(check('5.0',5));assert.ok(check('5e0',5))
})
