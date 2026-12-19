import {Room,type Build} from './engine.ts'
export const missions:Build[]=[()=>{
 const r=new Room('Workshop','Assembly','Attach the test pin','Carry the pin to the mount')
 r.part('pin','Pin',-4,4,'square',undefined,['1','2'])
 r.slot('out','Mount',4,-2,'square')
 r.core()
 return r
}]
