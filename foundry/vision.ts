import {Room,ice,hot,leaf,rose,iris,result,evt,feedback,fmt,type Pulse} from './engine.ts'
import {scan,edge,pool,width,softmax} from '../src/math.js'
const zone='Optics array'
export const frame=[[0,0,1,2,2],[0,0,2,3,2],[0,0,2,3,2],[0,2,3,0,1],[0,2,3,0,0]]
export const thermal=[[8,2,1,5],[2,4,3,2],[1,6,9,3],[0,3,7,1]]
export function vision(pooling=false){
 const r=new Room(pooling?'Heat press':'Edge walker',zone,
  pooling?'Set a reduction, compress all four tiles and recover the four hottest readings.':'Pilot the 3 × 3 scanner across all four windows. Send the strongest positive feature to the gate.',
  pooling?'Switch Mean to Max, scan each quadrant again, then fire the radiator.':'Use map view. Scan 1–4. Move the largest positive feature to the receiver and fire.')
 const image=pooling?thermal:frame
 r.data={image,head:-1,span:pooling?2:3,features:[null,null,null,null],modes:[]}
 for(let i=0;i<4;i++){
  r.add('t'+i,String(i+1),'tile',i%2?-2:-6,i<2?-2:2,ice)
  if(pooling)r.add('f'+i,'·','tile',i%2?7:3,i<2?-2:2,hot)
  else r.part('f'+i,'Map',i%2?7:3,i<2?-2:2,'feature',hot).hidden=true
 }
 if(pooling)r.rotor('mode','Head',-4,6,['Mean','Max'])
 else r.slot('out','Receiver',5,6,'feature',hot)
 r.core(pooling?'Radiate':'Detect',4,-6);if(!pooling)r.wire('out','core')
 r.status=()=>{
  const n=r.data.features.filter(v=>v!==null).length
  if(!n)return r.goal
  if(n<4)return 'Feature map '+n+' / 4   •   steer to the unlit quadrants'
  return pooling?'Send the map through Radiate. Maxima must survive.':'Carry the strongest positive feature to Receiver, then Detect'
 }
 r.operate=s=>{
  const d=r.data
  if(s.id.startsWith('t')){
   const j=Number(s.id[1]),mode=pooling?r.read('mode').toLowerCase():'conv'
   const cell=scan(image,pooling?pool:edge,2,0,mode).cells[j]
   d.head=j;d.features[j]=cell.value;d.modes[j]=mode;s.on=true
   const part=r.get('f'+j)
   part.hidden=false;part.name=pooling?mode:'Map';part.faces=[fmt(cell.value)];part.hue=cell.value<0?rose:hot
   const e:Pulse[]=[]
   if(pooling)e.push(evt(s.id,part.id,mode+'('+cell.patch.join(', ')+') = '+cell.value,cell.value))
   else for(let n=0;n<3;n++){
    const [a,b,c]=cell.patch.slice(n*3,n*3+3)
    e.push(evt(s.id,s.id,'Row '+(n+1)+' • '+a+'×(−1) + '+b+'×0 + '+c+'×1 = '+(c-a),c-a))
   }
   e.push(evt(s.id,part.id,'Map ['+Math.floor(j/2)+','+(j%2)+'] ← '+cell.value,cell.value))
   return result(e,false,'Feature '+cell.value+' stored')
  }
  if(s.id.startsWith('f'))return feedback(s.id,'Output '+r.read(s.id)+' • '+s.name)
  if(d.features.includes(null))return feedback('core','Scan every window')
  if(pooling){
   const sum=d.features.reduce((a,b)=>a+b,0)
   const peak=scan(thermal,pool,2,0,'max').output
   return result(peak.map((n,i)=>evt('f'+i,'core','Measured '+d.features[i]+' / hottest '+n,d.features[i])),
    peak.every((n,i)=>n===d.features[i]),'Recovered heat '+sum+' / '+peak.reduce((a,b)=>a+b,0))
  }
  if(!r.at('out'))return feedback('core','Carry a feature to Receiver')
  const v=r.n('out'),peak=Math.max(...d.features)
  return result([evt('out','core','ReLU('+v+') = '+Math.max(0,v)+'   •   peak '+peak,Math.max(0,v))],v===peak,'Edge strength '+v+' / '+peak)
 }
 return r
}
export function stride(){
 const r=new Room('Border forge',zone,'Preserve the image rim. Fit four filters into a 3 × 3 × 4 output.',
 'Install the one-pixel zero border. A stride of two crosses the padded image in three steps. Fit four filters.')
 r.part('rim','Zero rim',-6,5,'rim',iris,['1']);r.slot('pad','Padding',-6,-1,'rim',iris)
 r.rotor('stride','Stride',0,3,['1','2','3']);r.rotor('filter','Filters',6,2,['2','4','8'],hot)
 r.core('Stamp',0,-4);r.wire('pad','stride','core');r.wire('filter','core')
 r.operate=()=>{
  const p=+!!r.at('pad'),s=r.n('stride'),f=r.n('filter'),m=width(5,3,s,p)
  r.data.layers=[2,f]
  return result([evt('pad','stride','floor((5 + 2×'+p+' − 3) / '+s+') + 1 = '+m,m),
   evt('filter','core','2 input channels • (3×3×2 + 1) × '+f+' = '+19*f,19*f),
   evt('stride','core','Feature volume '+m+' × '+m+' × '+f,m*m*f)],!!p&&m===3&&f===4,'Volume '+m+' × '+m+' × '+f+(p?'':'  •  rim missing'))
 }
 return r
}
export function tower(){
 const r=new Room('Vision tower',zone,'Build the processing pipeline. Classify the edge at confidence above 90%.',
 'Place the filter first, ReLU second and max pooling third. The dense readout compares the maximum against a threshold.')
 const tags=['Conv','ReLU','Max']
 tags.forEach((v,i)=>{
  r.part('p'+i,v,[6,-6,0][i],4,'stage',[hot,leaf,iris][i])
  r.slot('s'+i,'Stage '+(i+1),(i-1)*6,-.6,'stage',ice)
 })
 r.core('Classify',0,-5);r.wire('s0','s1','s2','core')
 r.operate=()=>{
  let a=frame
  const e:Pulse[]=[]
  for(let i=0;i<3;i++){
   const piece=r.at('s'+i)
   if(!piece||piece.name!==tags[i])return result([...e,evt('s'+i,'core','Stage '+(i+1)+' lacks '+tags[i],0)],false,'Unplug and rebuild stage '+(i+1))
   if(i===0){const y=scan(a,edge,2).output;a=[y.slice(0,2),y.slice(2)]}
   if(i===1)a=a.map(row=>row.map(x=>Math.max(0,x)))
   if(i===2)a=[scan(a,pool,2,0,'max').output]
   e.push(evt('s'+i,i===2?'core':'s'+(i+1),piece.name+' → ['+a.flat().join(', ')+']',a[0][0]))
  }
  const y=softmax([0,a[0][0]-5])[1]
  return result([...e,evt('s2','core','softmax([0, '+(a[0][0]-5)+']) • edge '+fmt(y),y)],y>.9,'Edge confidence '+fmt(y))
 }
 return r
}

export const heat=()=>vision(true)
