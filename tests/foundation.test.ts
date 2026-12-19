import assert from 'node:assert/strict'
import test from 'node:test'
import {Room,Pilot} from '../foundry/engine.ts'
function workshop(){
 const r=new Room('bench','assembly','join','tap')
 r.part('pin','pin',-4,4,'square',undefined,['1','2'])
 r.slot('out','out',4,-2,'square')
 r.slot('bad','bad',-3,-3,'round')
 r.core()
 return r
}
test('workshop • reach, pickup, rotate, bad socket, snap, checkpoint, disconnect',()=>{
 const p=new Pilot(workshop),tick=()=>{for(let i=0;i<200;i++)p.update(1/60)}
 p.use(p.room.get('pin'));assert.equal(p.hand,'')
 p.seek('pin');tick();assert.equal(p.hand,'pin')
 p.turn();p.seek('bad');tick();assert.equal(p.hand,'pin')
 p.seek('out');tick();assert.equal(p.hand,'');assert.equal(p.room.n('out'),2)
 const q=new Pilot(workshop,p.save());assert.equal(q.room.at('out')?.id,'pin')
 q.use();assert.equal(q.hand,'pin')
})
test('manual override, gravity, sealed gate, bounds, drag carry',()=>{
 const p=new Pilot(workshop)
 p.seek('pin');p.update(.016,1);assert.equal(p.target,null)
 p.jump();p.update(.016);assert.ok(p.p.y>0)
 for(let i=0;i<200;i++)p.update(1/60,0,-1)
 assert.equal(p.p.y,0);assert.ok(p.p.z>=-8.8)
 p.seek('pin','use','out')
 for(let i=0;i<500;i++)p.update(1/60)
 assert.equal(p.room.at('out')?.id,'pin')
})
