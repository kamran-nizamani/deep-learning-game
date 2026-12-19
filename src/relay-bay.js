import * as T from '../engine/three.module.min.js'
import {sites,phaseTime} from './relay-model.js'
import {Assets,ocean} from './relay-kit.js'

const ink='#123044',steel='#2d5665',gold='#ffa129',shell='#fff8df',red='#e54b2e'
const pi=Math.PI,flat=pi/2,vec=(x,y,z)=>new T.Vector3(x,y,z)
const mills=[[-24,-21,15],[27,-16,12],[38,-23,16],[-33,13,12],[3,38,14]]
function islands(assets){
 const layer=assets.batch(1050),add=layer.put
 let seed=281
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<50;i++){
  const a=i*2.4,r=58+rnd()*22,x=Math.cos(a)*r,z=Math.sin(a)*r
  const h=5+rnd()*13
  if((x< -10||x>36)||z>0)add('rock','#446782',x,-2,z,8+rnd()*11,h,10,0,a)
  const y=18+rnd()*20
  for(let j=0;j<4;j++)add('rock','!#ffeacb',1.18*x+4*j,y+rnd(),1.18*z,6+rnd()*5,1+rnd()*2,6)
 }
 for(let i=0;i<36;i++){
  const x=(i%2?1:-1)*(27+rnd()*8),z=-45+rnd()*78,h=2+rnd()*8
  add('taper','#324454',x,h*.39-1,z,8,h+2,7,0,i)
  add('taper',i%3?'#71805c':'#cfa66a',x,h*.89,z,5.6,1.1,5,0,i)
  for(let j=0;j<4;j++){
   let tx=x+rnd()*6-3,tz=z+rnd()*6-3,m=1+rnd()*2.5
   add('cone','#174e49',tx,h*.89+m*.58,tz,m*.37,m*1.28,m*.37)
   add('cone','#288060',tx,h*.89+m,tz,m*.29,m,m*.29)
   add('rock','#546269',x*.88,rnd()-.4,tz,rnd()*3,1+rnd(),3,0,i)
  }
 }
 for(const [x,z,h] of mills){
  add('taper',shell,x,h/2,z,.54,h,.54)
  add('block',shell,x,h,z,.96,.86,2)
 }
 const x=-15,z=-32
 add('rock','#445260',x,.4,z,6,3.1,6)
 for(let i=0;i<5;i++){
  const w=2-i*.16
  add('drum',i%2?red:shell,x,4+i*2.2,z,w,2.2,w)
 }
 add('drum',ink,x,13.5,z,2,.64,2)
 add('drum','!#fff8b8',x,14.7,z,1.15,1.8,1.15)
 add('cone',red,x,16.2,z,1.95,1.65,1.95)
 add('drum',ink,x,17.6,z,.07,2,.07)
 for(let i=0;i<6;i++)add('drum',ink,x+1.23*Math.sin(i*pi/3),14.7,z+1.23*Math.cos(i*pi/3),.08,2,.08)
 for(const s of [-1,1]){
  for(let j=0;j<5;j++){
   add('block',steel,s*(9.7+j*3.5),.6,-25,3.45,2.7,2.5)
   add('block',gold,s*(9.7+j*3.5),2,-25,3.46,.22,2.6)
  }
  for(const [w,h,y,c] of [[4,2,.85,ink],[3,1.1,2.2,gold],[2.4,6.3,5.6,shell],[3,1,8.4,steel],[2.3,.8,9.3,red]])
   add('block',c,s*6.6,y,-25,w,h,3.2)
  add('block',ink,s*6.6,5.45,-23.34,.84,4.7,.21)
  for(let i=0;i<8;i++){
   add('drum',ink,s*18,.04,14-i*5,.33,.84,.33)
   add('drum',gold,s*18,.5,14-i*5,.27,.32,.27)
  }
 }
 for(let i=-4;i<=4;i++){
  add('block',shell,i*1.1,8.63,-24.07,.52,.25,.15,0,0,i*.13)
 }
 for(let i=-1;i<=1;i+=2){
  for(let j=0;j<6;j++){
   const x=i*(5+j*2.1)
   add('drum',ink,x,2.38,-25,.06,1.6,.06)
   add('block',j%2?red:shell,x,2.98,-25,.45,.35,.08)
  }
 }
 add('block',ink,0,8.65,-25,12,.94,1.8)
 add('block',gold,0,9.14,-25,12,.17,1.9)
 for(const [i,{x,z,color}] of sites.slice(0,5).entries()){
  const r=i===4?2.15:1.62
  for(const [y,k,h,c] of [[.03,1,.45,ink],[.28,.94,.1,gold],[.4,.86,.16,steel],[.5,.64,.08,ink]])
   add('drum',c,x,y,z,r*k,h,r*k)
  add('hoop','!'+color,x,.54,z,r*.8,r*.8,r*.8,flat)
  for(let j=0;j<8;j++){
   const a=j*pi/4
   add('block',shell,x+Math.sin(a)*r,.25,z+Math.cos(a)*r,.48,.19,.24,0,a)
  }
 }
 layer.commit()
}

function craft(batch,p,t,speed){
 const base=new T.Matrix4().makeRotationFromEuler(new T.Euler(-speed*.075,p.yaw,-.035*Math.sin(t*2),'YXZ'))
 base.setPosition(p.x,1.12+.074*Math.sin(t*3),p.z)
 const draw=(k,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>batch.put(k,c,x,y,z,w,h,d,rx,ry,rz,base)
 draw('rock',ink,0,-.13,0,.74,.38,1.77)
 draw('rock',gold,0,.07,-.12,.7,.39,1.65)
 draw('block',shell,0,.32,-.76,.23,.075,.98,.23)
 draw('rock','#0a3347',0,.42,-.07,.51,.46,.89)
 draw('rock','#38bbcf',0,.61,-.19,.36,.29,.58)
 draw('block',ink,0,.18,.89,1.04,.34,.57)
 for(let i=0;i<4;i++)draw('block',steel,0,.36,.65+i*.12,.73,.08,.07)
 for(const s of [-1,1]){
  draw('block',red,s*.75,.04,.38,1.1,.18,.82,0,-s*.32)
  draw('drum',ink,s*.91,.05,.36,.31,1.97,.31,flat)
  draw('drum',gold,s*.91,.06,.01,.33,1.29,.33,flat)
  draw('drum',shell,s*.91,.06,.48,.336,.2,.336,flat)
  draw('cone',shell,s*.91,.04,-.93,.31,.71,.31,-flat)
  draw('hoop','!#4affff',s*.91,.05,1.36,.26,.26,.26)
  draw('drum','!#e9ffff',s*.91,.05,1.36,.19,.05,.19,flat)
  draw('cone','!#52ffff',s*.91,.05,1.42+speed*.43,.16,.21+speed*.86,.16,flat)
  draw('block',gold,s*.82,.51,1.09,.11,.96,.47,.45,0,-s*.29)
  draw('block',shell,s*.94,.89,1.26,.13,.13,.47,.45,0,-s*.29)
 }
}

function particles(scene){
 const geo=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(180*3),3)
 geo.setAttribute('position',a)
 const foam=new T.Points(geo,new T.PointsMaterial({color:0xbaffff,size:.115,transparent:true,opacity:.86,depthWrite:false}))
 foam.frustumCulled=false;scene.add(foam)
 let cursor=0,life=new Float32Array(a.count)
 return (p,dt,v,storm)=>{
  const n=Math.min(36,Math.floor(v*170*dt+storm*130*dt))
  for(let i=0;i<n;i++){
   const j=cursor++%a.count,s=(j%2?1:-1)*(.8+Math.random()*.6),b=1.3+Math.random()*.65
   if(i<storm*130*dt){
    a.setXYZ(j,p.x+Math.random()*36-18,7+Math.random()*6,p.z+Math.random()*36-22);life[j]=1
   }else{
    a.setXYZ(j,p.x+s*Math.cos(p.yaw)+b*Math.sin(p.yaw),.3+Math.random()*.75,p.z+b*Math.cos(p.yaw)-s*Math.sin(p.yaw));life[j]=.62
   }
  }
  for(let j=0;j<a.count;j++){
   life[j]-=dt
   const y=a.getY(j)
   a.setY(j,life[j]<0?-2:y-dt*(y>1.1?14:1.25))
  }
  a.needsUpdate=true
 }
}
export function bay(scene){
 const assets=new Assets(scene),u=ocean(scene),batch=assets.batch(),put=batch.put
 scene.fog=new T.FogExp2('#ffdfbd',.017)
 const key=new T.DirectionalLight('#fff1d3',2.35)
 key.position.set(7,13,4)
 scene.add(key,new T.HemisphereLight('#e5faff','#89bccc',1.86))
 islands(assets)
 const spray=particles(scene)
 let storm=0
 function animate(m,dt,reduced){
  const p=m.p,t=m.time*(reduced?.18:1),speed=Math.hypot(p.vx,p.vz)/11
  storm+=(m.g.level-storm)*Math.min(1,dt*.8)
  u.storm.value=storm;u.time.value=t;u.boat.value.set(p.x,0,p.z)
  key.intensity=2.35-storm*1.17
  scene.fog.color.set('#ffdfbd').lerp(new T.Color('#927aab'),storm)
  batch.clear();craft(batch,p,t,speed);spray(p,dt,reduced?0:speed,reduced?0:storm)
  for(const [x,z,h] of mills)for(let i=0;i<3;i++){
   const a=t*.8+i*2*pi/3
   put('taper',shell,x-2.81*Math.sin(a),h+2.81*Math.cos(a),z+1.1,.38,5.7,.14,0,0,a)
   put('block',red,x-5.4*Math.sin(a),h+5.4*Math.cos(a),z+1.1,.49,.56,.23,0,0,a)
  }
  for(let j=0;j<8;j++)put('block',j%2?steel:ink,0,.6+j*.98-m.open*9,-25,10.8,.96,.56)
  for(const side of [-1,1])for(let i=0;i<3;i++){
   put('block',m.open?'!#6cffa1':gold,side*.57,2.2+1.5*i-m.open*9,-24.6,1.48,.27,.09,0,0,-side*.61)
  }
  for(let i=0;i<6;i++){
   const x=((i*5+t*2)%32)-16,z=-36+Math.sin(i)*4
   for(const s of [-1,1])put('block',ink,x+s*.44,11+i*.66,z,.96,.09,.29,0,0,s*(.28+.38*Math.sin(4*t+i)))
  }
  if(m.mode==='won'){
   for(let i=0;i<48;i++){
    const a=i*2.4,b=(t*.7+i*.033)%1
    put('rock',i%2?'!#ffcd45':'!#aaffef',p.x+5*Math.sin(a)*b,6*b*(1-b)+1,p.z+4*Math.cos(a)*b,.07,.14,.07,0,t,i)
   }
  }
  for(const s of [-1,1])put('block',m.open?'!#84ffad':'!#ff7049',s*6.6,5.44,-23.19,.32,4.1,.12)
  const send=m.mode==='pulse'
  const pos=i=>vec(sites[i].x,1.15,sites[i].z)
  for(let i=0;i<5;i++){
   const {x,z,color}=sites[i],j=i<2?i:i===4?2:m.g.links.indexOf(i-2)
   const c='!'+(j===-1?color:sites[j===2?4:j].color)
   const h=1.11+.12*Math.sin(t*2+i)
   put('hoop',c,x,h,z,.57,.57,.57,flat,0,t)
   if(j>=0){
    put('rock',c,x,h,z,.27,.44,.27,0,t)
    for(let k=0;k<Math.abs(m.g.weights[j]);k++)
     put('hoop',m.g.weights[j]<0?'!#ff5c77':'!#aeff87',x,h+.43+k*.16,z,.33,.33,.33,flat)
   }
   for(let k=0;k<3;k++){
    const a=t+i+k*2*pi/3
    put('block',gold,x+Math.sin(a)*.79,.72,z+Math.cos(a)*.79,.27,.43,.22,0,a)
   }
   if(i===m.dest||i===m.near)put('hoop',c,x,.12,z,2.19,2.19,2.19,flat)
  }
  for(let i=0;i<2;i++){
   const port=m.g.links[i]
   if(port<0&&m.hook!==i)continue
   const origin=pos(i),end=port<0?vec(p.x,1,p.z):pos(2+port)
   const c='!'+sites[i].color
   const point=r=>origin.clone().lerp(end,r).add(vec(0,(i?.64:-.64)*Math.sin(pi*r),0))
   for(let k=0;k<12;k++)batch.beam(c,point(k/12),point((k+1)/12),.069)
   if(port>=0)batch.beam(c,end,pos(4),.045)
   if(send&&(m.stage===i||m.stage===2)){
    const r=1-m.wait/phaseTime
    const b=m.stage===2?end.clone().lerp(pos(4),r):point(r)
    put('rock','!#ffffff',b.x,b.y,b.z,.4,.4,.4)
    put('hoop',c,b.x,b.y,b.z,.6,.6,.6,0,t*2)
   }
  }
  if(send&&m.stage>=3){
   const k=m.stage===5&&!m.line.ok?'!#ff604f':'!#faffb7'
   batch.beam(k,pos(4),vec(0,8,-25),.11)
   for(let i=0;i<m.line.y;i++)put('hoop',k,0,2+i*.32,-15,1,1,1,flat)
  }
  batch.commit()
 }
 return {animate,dispose:()=>assets.dispose()}
}
