export const total = xs => xs.reduce((a,b)=>a+b,0)
export const seq = (n,f) => Array.from({length:n},(_,i)=>f(i))
export const round = (n,d=2) => Math.round((n+Number.EPSILON)*10**d)/10**d
export function stop(losses,patience) {
  if(!Number.isInteger(patience)||patience<1||!losses.length||!losses.every(Number.isFinite)) throw Error('Invalid history')
  let best=Infinity, epoch=0, wait=0
  const trace=[]
  for(const loss of losses){
    let t=trace.length+1
    if(loss<best){best=loss;epoch=t;wait=0}
    else wait++
    trace.push({t,loss,epoch,best,wait})
    if(wait===patience) break
  }
  return {epoch,end:trace.length,trace}
}
export function check(input,expected,tol=.00501) {
  if(typeof input!=='string'||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(input.trim().replace('−','-'))) return false
  return Number.isFinite(expected)&&Math.abs(Number(input.trim().replace('−','-'))-expected)<=tol
}
