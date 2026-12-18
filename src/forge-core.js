import {dot,act} from './math.js'

export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const linked=g=>g.links.every(x=>x!==-1)
export function create(level=0,mirror=false){
 return {level,mirror,weights:[0,0,0],links:[-1,-1],tide:0,hints:0,attempts:0,cleared:false,assisted:false}
}
export function tides(g){
 const trials=g.level?[[0,1,3],[1,1,1],[2,1,0],[0,0,0]]:[[0,0,1],[1,0,3],[0,1,0]]
 return g.mirror?trials.map(([a,b,y])=>[b,a,y]):trials
}
export function route(g,source,port){
 if(![0,1].includes(source)||![-1,0,1].includes(port))return false
 if(port!==-1&&g.links[1-source]===port)return false
 g.links[source]=port
 return true
}
export function trace(g,i=g.tide){
 const [a,b,goal]=tides(g)[i]
 const [u,v,bias]=g.weights
 const x=[a,b],w=[u,v].map((k,j)=>g.links[j]===-1?0:k)
 const p=a*w[0],q=b*w[1],s=dot(x,w),z=s+bias
 const y=act('ReLU',z)[0]
 return {a,b,goal,p,q,s,z,y,ok:linked(g)&&y===goal}
}
export function outcome(g){
 return tides(g).map((_,i)=>trace(g,i))
}
export const passes=g=>outcome(g).every(t=>t.ok)
export function solution(g){
 const [a,b,c]=g.level?[-2,3,0]:[2,-2,1]
 return g.mirror?[b,a,c]:[a,b,c]
}
export function clue(g){
 const [a,b,c]=solution(g)
 const main=g.mirror?'B':'A'
 const text=[
   linked(g)?'Trace the signal from the highlighted wheel to the brass sum.':'Take a small plug by a wheel to either empty ring on Σ.',
   'Each gain multiplies its own reading. Bias shifts every tide once. ReLU blocks any negative sum.',
   g.level?'Compare the first two tides. '+main+' rises by one while light drops by two.':'At slack water both readings are zero. Only bias can make one light.',
   g.level?'The unchanging sensor must supply three when bias is zero. The other must subtract two per unit.':'With bias at +1, the positive channel adds two. A negative gain can bring the last tide down to zero.',
   'One working build uses A '+a+', B '+b+' and bias '+c+'. Connect both leads and send the signal. Try the next build independently.'
 ]
 return text[clamp(g.hints-1,0,4)]
}
export function restore(raw){
 const valid=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
 if(!raw||!valid(raw.level,0,1)||!Array.isArray(raw.weights)||raw.weights.length!==3||
   !raw.weights.every(v=>valid(v,-3,3))||!Array.isArray(raw.links)||raw.links.length!==2||
   !valid(raw.tide,0,raw.level?3:2))return create()
 const g=create(raw.level,raw.mirror===true)
 if(!route(g,0,raw.links[0])||!route(g,1,raw.links[1]))return create()
 g.tide=raw.tide;g.weights=[...raw.weights]
 g.hints=valid(raw.hints,0,5)?raw.hints:0
 g.assisted=!!(g.hints||raw.assisted)
 g.attempts=valid(raw.attempts,0,100000)?raw.attempts:0
 g.cleared=raw.cleared===true&&passes(g)
 return g
}
