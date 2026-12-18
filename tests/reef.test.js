import test from 'node:test'
import assert from 'node:assert/strict'
import {createRun,update,move,trigger,select,mapped,destination,duration,targetZ} from '../src/reef-core.js'
import {camera} from '../src/reef-gpu.js'

const advance=(g,s)=>update(g,s)
const land=(g,i)=>{select(g,i);advance(g,.5);trigger(g)}
function map(index){
 const g=createRun(index)
 for(const i of [4,1,0,3,6,7,8,5,2]){land(g,i);advance(g,duration+.01)}
 assert.equal(g.mode,'lift');advance(g,2)
 return g
}
test('no score from idling, duplicate pulses or moving a charged kernel',()=>{
 const g=createRun();advance(g,12);assert.equal(mapped(g),0)
 trigger(g);advance(g,.43);move(g,1,0);trigger(g)
 assert.equal(g.pulse.i,4);assert.equal(g.pulse.row,1)
 assert.equal(mapped(g),0);advance(g,1.1)
 assert.equal(mapped(g),1);assert.equal(g.cells[4],8)
 for(let n=0;n<12;n++){trigger(g);advance(g,2)}
 assert.equal(g.mode,'survey');assert.equal(mapped(g),1)
 move(g,1,0);move(g,1,0);trigger(g);advance(g,2)
 assert.equal(g.pos,5);assert.equal(g.cells[5],-21)
})
test('all six courses equal explicit column differences and accept every extremum',()=>{
 for(let index=0;index<6;index++){
   const g=map(index)
   const expected=g.cells.map((_,i)=>{
     const r=Math.floor(i/3),c=i%3
     return [0,1,2].reduce((s,j)=>s+g.image[r+j][c+2]-g.image[r+j][c],0)
   })
   assert.deepEqual(g.cells,expected)
   const max=Math.max(...expected),min=Math.min(...expected)
   assert.ok(max>0&&min<0)
   for(let i=0;i<9;i++){
     const copy=structuredClone(g)
     land(copy,i)
     assert.equal(copy.relays.length,Number(g.cells[i]===max))
   }
   land(g,expected.indexOf(max))
   for(let i=0;i<9;i++){
     const copy=structuredClone(g)
     land(copy,i)
     assert.equal(copy.mode==='launch',g.cells[i]===min)
   }
 }
})
test('a missed ring preserves relays but cannot grant a crossing',()=>{
 const g=map(0)
 assert.deepEqual(g.cells,[20,9,-15,22,8,-21,15,7,-17])
 land(g,5);assert.equal(g.relays.length,0)
 land(g,3);land(g,5);advance(g,3)
 assert.equal(g.mode,'flight')
 assert.equal(destination(g).x,-6)
 update(g,2,{x:0,z:-1});assert.equal(g.pass,0)
 assert.ok(g.miss);assert.deepEqual(g.relays,[3,5])
 for(let n=0;n<2;n++){
   const gate=destination(g)
   for(let i=0;i<12*60&&g.pass===n;i++){
     const diff=gate.x-g.x
     update(g,1/60,{x:Math.abs(diff)>.23?Math.sign(diff):0,z:Math.abs(diff)<1?-1:0})
   }
   assert.equal(g.pass,n+1)
   assert.ok(g.z<=targetZ[n])
 }
 assert.equal(g.mode,'clear')
})
test('perspective picking is inverse to projection across camera angles',()=>{
 for(const yaw of [-1,0,.2,1])for(const pitch of [.44,.87,1.54]){
   const c=camera(1280,720,[Math.sin(yaw)*15,14,Math.cos(yaw)*15],yaw,pitch,1)
   const [x,y]=c.project(2,.4,-1)
   const hit=c.pick(x,y,.4);assert.ok(Math.hypot(hit[0]-2,hit[1]+1)<1e-8)
 }
})
