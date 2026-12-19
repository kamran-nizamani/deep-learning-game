import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Pilot} from '../foundry/engine.ts'
import {missions} from '../foundry/world.ts'
const routes:string[]=JSON.parse(readFileSync(new URL('./routes.json',import.meta.url),'utf8'))
test('Every deck has a pilot route',()=>assert.equal(missions.length,routes.length))
function settle(p:Pilot){
 for(let n=0;n<2000&&(p.target||p.playing);n++)p.update(1/60,0,0,4)
 assert.ok(!p.target&&!p.playing)
}
for(let j=1;j<missions.length;j++){
 const make=missions[j]
 test('Deck '+(j+1)+' • '+make().title,()=>{
  const bad=new Pilot(make)
  for(const w of bad.room.wires)for(const id of w)assert.ok(bad.room.get(id))
  bad.seek('core');settle(bad);assert.ok(!bad.won,'untouched core accepted')
  const p=new Pilot(make)
  for(const [n,v] of routes[j].split(' ').entries()){
   if(v==='R')p.turn(p.near)
   else {assert.ok(p.objects.some(o=>o.id===v),'unreachable '+v);p.seek(v);settle(p)}
   if(p.last)for(const e of p.last.events){
    assert.ok(Number.isFinite(e.value));assert.ok(p.room.get(e.from));assert.ok(p.room.get(e.to))
    assert.doesNotMatch(e.line,/NaN|Infinity|undefined/)
   }
   if(n===1){
    const resumed=new Pilot(make,p.save())
    assert.deepEqual(resumed.save(),p.save())
   }
  }
  assert.ok(p.won,p.note+' '+p.room.status())
  const restored=new Pilot(make,p.save())
  assert.ok(restored.won)
  restored.seek('exit');settle(restored);assert.equal(restored.next,true)
  assert.equal(new Pilot(make).won,false)
 })
}
