import {total,seq,round,stop} from './stop.js'
const requireValid = x=>{if(!x) throw new RangeError('Invalid values or dimensions')}
const vector=a=>Array.isArray(a)&&a.length>0&&a.every(Number.isFinite)
export function dot(x,w){
 requireValid(vector(x)&&vector(w)&&x.length===w.length)
 return total(x.map((v,i)=>v*w[i]))
}
export const sigmoid=x=>x<0?Math.exp(x)/(1+Math.exp(x)):1/(1+Math.exp(-x))
export function softmax(scores){
 requireValid(vector(scores))
 const peak=Math.max(...scores)
 const a=scores.map(x=>Math.exp(x-peak)), den=total(a)
 return a.map(x=>x/den)
}
export function bce(y,p){
 requireValid([0,1].includes(y)&&p>=0&&p<=1&&Number.isFinite(p))
 return y?-Math.log(p):-Math.log1p(-p)
}
export function act(k,x){
 const h=sigmoid(x),t=Math.tanh(x)
 return {Sigmoid:[h,h*(1-h)],Tanh:[t,1-t*t],ReLU:[Math.max(0,x),+(x>0)],Leaky:[x>0?x:x*.01,x>0?1:.01]}[k]
}
export function chain(x,weights,y){
 let a=[x]
 for(const w of weights)a.push(sigmoid(w*a.at(-1)))
 let g=2*(a.at(-1)-y)
 const grad=[]
 for(let i=weights.length-1;i>=0;i--){
   g*=a[i+1]*(1-a[i+1]);grad[i]=g*a[i];g*=weights[i]
 }
 return {a,grad,loss:(a.at(-1)-y)**2}
}
export function width(n,k,s,p=0){
 requireValid([n,k,s,p].every(Number.isSafeInteger)&&n>0&&k>0&&s>0&&p>=0&&n+2*p>=k)
 return Math.floor((n+2*p-k)/s)+1
}
export function scan(image,kernel,s=1,p=0,mode='conv'){
 const square=a=>Array.isArray(a)&&a.length>0&&a.every(x=>vector(x)&&x.length===a.length)
 requireValid(square(image)&&square(kernel)&&['conv','max','mean'].includes(mode))
 const k=kernel.length,m=width(image.length,k,s,p)
 requireValid(m<=64)
 const cells=seq(m*m,i=>{
   const r=Math.floor(i/m)*s-p,c=(i%m)*s-p
   const patch=seq(k*k,j=>image[r+Math.floor(j/k)]?.[c+j%k]??0)
   const products=patch.map((x,j)=>x*kernel[Math.floor(j/k)][j%k])
   const value=mode==='max'?Math.max(...patch):mode==='mean'?total(patch)/patch.length:total(products)
   return {r,c,patch,products,value}
 })
 return {m,k,cells,output:cells.map(o=>o.value)}
}
export const edge=[[-1,0,1],[-1,0,1],[-1,0,1]]
export const pool=[[1,1],[1,1]]
export function lstm(h,x,c,W){
 const joined=[...h,x]
 const gates=W.map((rows,j)=>rows.map(([bias,...w])=>{
   const z=round(dot(joined,w)+bias)
   return {z,out:round(j===2?Math.tanh(z):sigmoid(z)),bias,w}
 }))
 const slots=c.map((old,i)=>{
   const [f,u,g,o]=gates.map(rows=>rows[i].out)
   const keep=round(f*old),write=round(u*g),cell=round(keep+write),t=round(Math.tanh(cell))
   return {keep,write,cell,t,hidden:round(o*t)}
 })
 return {joined,gates,slots}
}
export function experiment(seed,rate,batch,epochs,penalty=0){
 requireValid(Number.isInteger(seed)&&seed>0&&rate>0&&rate<=2&&Number.isInteger(batch)&&batch>0&&Number.isInteger(epochs)&&epochs>0&&epochs<=100)
 let rand=()=>((seed=seed*16807%2147483647)/2147483647)
 // Two normalized sensors. Training noise is deliberate.
 const rows=seq(40,i=>{
   const x=round(2*rand()-1),z=round(2*rand()-1)
   return [x,z,Number((x+.7*z>0)!==(i===3||i===8||i===15))]
 })
 const train=rows.slice(0,24),val=rows.slice(24,32),test=rows.slice(32)
 const pred=([x,z],w)=>sigmoid(w[0]*x+w[1]*z+w[2])
 const loss=(data,w)=>total(data.map(row=>bce(row[2],pred(row,w))))/data.length
 let w=[rand()-.5,rand()-.5,0]
 const history=seq(epochs,()=>{
   for(let i=0;i<train.length;i+=batch){
     const rows=train.slice(i,i+batch)
     const errors=rows.map(row=>pred(row,w)-row[2])
     w=w.map((v,j)=>v-rate*(total(errors.map((e,k)=>e*(j===2?1:rows[k][j])))/rows.length+(j===2?0:2*penalty*v)))
   }
   return {w,train:loss(train,w),val:loss(val,w)}
 })
 const epoch=stop(history.map(x=>x.val),epochs).epoch
 const weights=history[epoch-1].w
 const results=test.map(row=>[...row,pred(row,weights)])
 return {history,epoch,results,weights,train,val}
}
