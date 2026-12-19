import test from 'node:test'
import assert from 'node:assert/strict'
import {Clock,Watch} from '../foundry/tide-clock.ts'

function run(clock:Clock,seconds:number,outside=true,hz=120){
 for(let i=0;i<Math.round(hz*seconds);i++)clock.step(1/hz,outside)
}
function handle(c:Clock,id:'shaft'|'case'|'spare'|'crank'){
 c.act(id);run(c,.72,false)
}
test('The harbor consumes consecutive optical events, including near misses',()=>{
 const w=new Watch()
 for(const t of [0,4,8.21,12.25])w.flash(t)
 assert.equal(w.ready,false)
 w.flash(16.22)
 assert.equal(w.ready,true)
 w.flash(18.22)
 assert.equal(w.ready,false)
 w.reset()
 assert.equal(w.last,null)
})
test('A damaged wheel can run down, be replaced and retry in place',()=>{
 const c=new Clock()
 handle(c,'shaft');assert.equal(c.hand,0)
 handle(c,'crank');run(c,10)
 assert.equal(c.won,false)
 assert.equal(c.watch.gaps.length,2)
 assert.ok(c.watch.gaps.every(x=>x>2&&x<2.6))
 run(c,10);assert.equal(c.running,false)
 handle(c,'case');handle(c,'shaft')
 assert.equal(c.hand,12)
 handle(c,'crank');assert.equal(c.running,false)
 handle(c,'spare');handle(c,'shaft')
 assert.deepEqual([c.hand,c.shaft,c.spare],[0,24,12])
 handle(c,'crank');run(c,12.5,false)
 assert.ok(c.watch.ready)
 assert.equal(c.won,false)
 run(c,1);assert.equal(c.won,true)
 assert.ok(c.watch.gaps.every(x=>Math.abs(x-4)<.001))
})
test('No answer after a single good gap, after a stopped run, or with a fast input',()=>{
 const c=new Clock()
 c.shaft=24;c.act('crank');run(c,6.5)
 assert.equal(c.won,false)
 c.stop();run(c,14);assert.equal(c.won,false)
 const w=new Watch()
 for(let i=0;i<30;i++)w.flash(i*2)
 assert.equal(w.ready,false)
})
test('Sampling the same continuous motion at different rates preserves flash intervals',()=>{
 for(const hz of [30,60,120,240]){
  const c=new Clock()
  c.shaft=24;c.act('crank');run(c,11,true,hz)
  assert.equal(c.won,true)
  assert.ok(c.watch.gaps.every(x=>Math.abs(x-4)<.0001))
  assert.ok(Math.abs(c.drive/2-.25-c.lens)<1e-8)
 }
})
