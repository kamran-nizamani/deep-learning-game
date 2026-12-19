import * as T from '../engine/three.module.min.js'
import {Assets} from '../src/relay-kit.js'
import {dist,clamp,hot,leaf,ice,iris,rose,type Pilot,type Room,type Station} from './engine.ts'

const pi=Math.PI,flat=pi/2,vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const abyss='#081329',metal='#254365',slate='#19304c',pearl='#e7f4ff',orange='#fc650e'
const glow=c=>'!'+c
export const palette=[ice,'#ffae59','#ff82ad','#9ca1ff','#6bfdc9','#ffe075','#ea98ff','#4deaff']
function cosmos(scene,accent){
 const sky=new T.Mesh(new T.SphereGeometry(138,42,30),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{accent:{value:new T.Color(accent)}},
  vertexShader:`varying vec3 v;
   void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;
   uniform vec3 accent;
   float hash(vec2 p){return fract(sin(dot(p,vec2(87.4,171.9)))*48753.238);}
   void main(){
    vec3 d=normalize(v-cameraPosition);
    float y=d.y;
    vec3 col=mix(vec3(.49,.205,.45)+accent*.19,vec3(.011,.018,.09),smoothstep(-.15,.32,y));
    float cloud=sin(d.x*18.+d.z*8.+3.*sin(d.y*7.))+sin(d.y*33.+d.z*12.);
    col+=.095*(accent+vec3(.4,.12,.55))*exp(-7.*abs(y-.07-.09*cloud));
    vec2 uv=vec2(atan(d.x,d.z),asin(d.y))*104.;
    float r=hash(floor(uv));
    col+=step(.953,r)*(1.-smoothstep(.02,.14,length(fract(uv)-.5)))*vec3(.68,.86,1.);
    vec3 axis=normalize(vec3(-.44,.19,-1.));
    vec2 p=vec2(dot(d,normalize(cross(axis,vec3(0,1,0)))),dot(d,normalize(cross(normalize(cross(axis,vec3(0,1,0))),axis))));
    float rad=length(p)/.207;
    float belt=length(vec2(p.x-p.y*.23,(p.y+p.x*.25)*5.));
    if(dot(d,axis)>.5){
     col+=vec3(.27,.14,.38)*exp(-3.*abs(rad-1.));
     if(rad<1.){
      float h=sqrt(1.-rad*rad);
      float l=max(0.,dot(normalize(vec3(p/.207,h)),normalize(vec3(.8,.7,-.22))));
      float clouds=.03*sin(p.y*176.+3.*sin(p.x*13.))+.13*sin(p.y*31.+2.*sin(p.x*4.));
      col=mix(vec3(.065,.046,.173),vec3(.96,.41,.25)+clouds,sqrt(l))+pow(1.-h,3.)*vec3(1.,.78,.61);
     }
     if((rad>1.||p.y+p.x*.25<0.)&&belt>.28&&belt<.44)
      col=mix(col,vec3(1.,.72,.49),.34+.17*sin(410.*belt)+.06*sin(671.*belt));
    }
    gl_FragColor=vec4(col,1.);
   }`
 }))
 sky.renderOrder=-1;scene.add(sky)
}

function dock(kit,r:Room,c:string,seed:number){
 const layer=kit.batch(1800),put=layer.put
 let n=seed*577+109
 const rand=()=>((n=n*16807%2147483647)/2147483647)
 for(let k=0;k<104;k++){
  const a=k*2.4,d=30+rand()*60,x=Math.cos(a)*d,z=Math.sin(a)*d,h=rand()*18-5
  if(z<0&&Math.abs(x)<25)continue
  put('block',abyss,x,h/2-16,z,3+rand()*6,h+32,4,0,a)
  put('block',metal,x,h,z,4.2,1.1,4.7,0,a)
  for(let j=0;j<4;j++)put('block',glow(j?c:hot),x,h-.2-j*.79,z,4.36,.08,4.79,0,a)
  put('drum',slate,x,h+2,z,.14,4,.14)
  put('rock',glow(rose),x,h+4,z,.17,.17,.17)
 }
 put('block',abyss,0,-.51,0,22,.76,21)
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
  const x=i*2,z=j*2,y=r.height(x,z)
  const surface=r.data.track?new T.Color('#125270').lerp(new T.Color('#cc5b38'),y/2.4):new T.Color((i+j)%2?'#182a46':'#142640').lerp(new T.Color(c),.035)
  put('block','#'+surface.getHexString(),x,(y-.38)/2,z,1.976,.36+y,1.976)
  put('block','#2d4861',x-.73,y,z-.88,.33,.014,.047)
  if(i%3===0&&j%2===0)for(let a=0;a<4;a++)put('block',abyss,x+.47+a*.1,y,z+.53,.057,.016,.45)
 }
 for(const s of [-1,1]){
  for(let j=-4;j<=4;j++){
   const z=j*2
   put('block',metal,s*10.57,.31,z,.75,.64,1.94)
   put('block',glow(c),s*10.54,.66,z,.1,.04,1.8)
   put('block',glow('#598197'),s*9.87,.012,z,.032,.02,1.8)
   if(Math.abs(j)>1){
    put('block',metal,z,.38,-10.48,1.96,.76,.8)
    put('block',glow(c),z,.8,-10.43,1.8,.06,.21)
   }
   if(j%3===0&&j!==3){
    const x=s*12.6
    put('block',slate,x,2.4,z,1.6,6,1.7)
    put('block',metal,x,5.5,z,2.1,.56,2)
    put('block',glow(c),x-s*.84,2.73,z,.14,3.8,.4)
    put('block',abyss,x,6.4,z,1.49,1.4,1.38)
    put('block',glow(hot),x,7.2,z,1.36,.15,1.27)
   }
  }
  const x=s*2.7
  put('block',metal,x,2.5,-10,1.1,5,1.6)
  put('block',abyss,x,2.1,-9,.68,4,.5)
  for(let k=0;k<8;k++)put('block',glow(c),x,1+.4*k,-8.73,.39,.09,.03)
  put('block',metal,x*.9,5.05,-10,1.5,.91,1.6,0,0,-s*.5)
  for(let j=0;j<7;j++)put('block',j%2?hot:abyss,s*(3.7+j*.37),.025,-8.89,.29,.03,.57,0,.36)
  for(let j=0;j<3;j++){
   const a=3.75+j*.48
   put('hoop',j===2?glow(c):metal,s*18,2,-11,a,a,a,0,s*-.85)
  }
  put('block',glow(c),s*2.25,.018,8,.026,.024,5.6)
 }
 put('block',slate,0,5.29,-10,4.87,.54,1.6)
 put('block',glow(c),0,5,-9.36,4.3,.06,.24)
 for(let i=-1;i<=1;i++)for(const s of [-1,1])put('block',glow(c),s*.29,.024,8.6+i*.56,.7,.036,.1,0,-s*.48)

 for(const side of [-1,1]){
  if(r.zone==='Optics array'){
   for(let i=0;i<15;i++)for(let j=0;j<5;j++)put('block',glow((i+j+seed)%4===0?hot:c),side*14,1+j*1.2,i*1.4-10,.23,.86,1)
  }else if(r.zone==='Gradient range'){
   for(let j=0;j<20;j++)put('rock',j%2?'#74344b':'#57417d',side*(11+rand()*11),-1,j*1.6-17,2,3+rand()*10,2,0,rand(),.35)
  }else if(r.zone==='Training works'||r.zone==='Data intake'){
   for(let j=0;j<3;j++){
    put('block',metal,side*8.91,.24+j*.42,0,.31,.35,18)
    put('block',glow(j?c:hot),side*8.7,.34+j*.42,0,.14,.085,18)
   }
  }else if(r.zone==='Memory bank'||r.zone==='Attention city'){
   for(let j=0;j<7;j++){
    const z=-9+j*3
    put('drum',slate,side*11.5,2,z,1,4,1)
    for(let k=0;k<6;k++)put('hoop',glow(k%3?c:ice),side*11.5,.8+k*.51,z,1.02,1.02,1.02,flat)
   }
  }
 }
 layer.commit()
}
function engineer(batch,p,t,y,still){
 const v=Math.min(1,Math.hypot(p.vx,p.vz)/6),step=still?0:Math.sin(t*14)*v
 const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(v*.14,p.yaw,0,'YXZ'))
 m.setPosition(p.x,y+p.y+.04*Math.abs(step),p.z)
 const draw=(k,c,x,h,z,a,b,d,rx=0,ry=0,rz=0)=>batch.put(k,c,x,h,z,a,b,d,rx,ry,rz,m)
 draw('block',abyss,0,.67,0,.59,.55,.4)
 draw('taper',pearl,0,1,0,.45,.58,.32,pi)
 draw('block',orange,0,1.13,.22,.56,.19,.2)
 draw('block',metal,0,.98,-.37,.54,.56,.27)
 for(let j=0;j<3;j++)draw('block',glow(ice),0,.88+j*.11,-.516,.27,.04,.02)
 draw('rock',orange,0,1.58,0,.55,.5,.5)
 draw('rock',abyss,0,1.59,.17,.52,.36,.48)
 draw('block',glow(ice),0,1.64,.615,.41,.062,.06)
 draw('block',pearl,0,1.92,-.19,.19,.125,.36,-.36)
 draw('line',abyss,.38,2,-.15,.023,.56,.023)
 draw('rock',glow(hot),.38,2.29,-.15,.063,.063,.063)
 for(const s of [-1,1]){
  draw('drum',pearl,s*.48,1.54,0,.18,.11,.18,0,0,flat)
  draw('rock',orange,s*.46,1.11,0,.22,.21,.25)
  draw('block',slate,s*.5,.91,-s*.21*step,.2,.46,.22,-s*step*.72)
  draw('rock',pearl,s*.51,.71,-s*.33*step,.16,.18,.16)
  draw('block',metal,s*.18,.43,s*.13*step,.23,.48,.24,s*step*.82)
  draw('block',orange,s*.18,.23+Math.max(0,s*step*.26),s*.28*step,.26,.27,.27)
  draw('block',abyss,s*.18,.1+Math.max(0,s*step*.26),.055+s*.28*step,.3,.18,.44)
  if(p.y>.01)draw('cone',glow(ice),s*.18,-.19,0,.14,.41,.14,pi)
 }
}
export class Stage{
 scene=new T.Scene(); camera=new T.PerspectiveCamera(57,1,.1,220)
 kit;batch;shader;cloud;dust;focus=vec();yaw=0;pitch=.48;zoom=1;view=0;ready=false
 head=vec(-4,.75,0)
 c:string; bursts:{p:any,t:number,hue:string}[]=[]
 constructor(r:Room,i:number){
  this.kit=new Assets(this.scene);this.batch=this.kit.batch(500)
  this.c=palette[i%palette.length]
  cosmos(this.scene,this.c);dock(this.kit,r,this.c,i)
  this.scene.fog=new T.FogExp2('#4c4278',.021)
  const sun=new T.DirectionalLight('#fff3da',2.65)
  sun.position.set(-7,13,6)
  const back=new T.DirectionalLight(this.c,1.2);back.position.set(5,6,-4)
  this.scene.add(sun,back,new T.HemisphereLight('#e4f6ff','#a48eff',1.65))
  this.dust=new T.BufferAttribute(new Float32Array(360*3),3)
  const g=new T.BufferGeometry();g.setAttribute('position',this.dust)
  this.shader=new T.PointsMaterial({color:this.c,transparent:true,opacity:.8,size:.06,depthWrite:false})
  this.cloud=new T.Points(g,this.shader);this.cloud.frustumCulled=false;this.scene.add(this.cloud)
 }
 project(p,h=1){
  const q=vec(p.x,h,p.z).project(this.camera)
  if(q.z< -1||q.z>1||Math.abs(q.x)>1.1||Math.abs(q.y)>1.1)return
  return [(q.x+1)*innerWidth/2,(1-q.y)*innerHeight/2]
 }
 pick(m:Pilot,x:number,y:number){
  // Logical volumes stay stable as the visible mesh bobs or its rotor spins.
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),this.camera)
  let best=Infinity,hit=''
  for(const s of m.objects){
   if(m.hand&&s.kind!=='socket'||s.kind==='gate'&&!m.won)continue
   const core=s.kind==='core',gate=s.kind==='gate'
   const pos=vec(s.x,m.room.height(s.x,s.z)+(gate?2:core?1.46:(s.kind==='part'||m.room.at(s.id)) ? .9 : .43),s.z)
   const contact=ray.ray.intersectSphere(new T.Sphere(pos,gate?2:core?1.4:.83),vec())
   if(!contact)continue
   const dist=ray.ray.origin.distanceToSquared(contact)
   if(dist<best){hit='@'+s.id;best=dist}
  }
  return hit
 }
 floor(x,y){
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),this.camera)
  return ray.ray.intersectPlane(new T.Plane(vec(0,1,0),0),vec())
 }
 orbit(dx,dy){this.view=0;this.yaw-=dx*.006;this.pitch=clamp(this.pitch+dy*.005,.18,1.29)}
 burst(s,t,hue){this.bursts.push({p:s,t,hue});if(this.bursts.length>12)this.bursts.shift()}
 track(m:Pilot,dt:number,still:boolean,menu:boolean){
  const a=this.camera.aspect,p=m.p,r=m.room,e=m.event
  const eye=vec(),at=vec(),cs=Math.cos(this.yaw),sn=Math.sin(this.yaw)
  let mode=this.view
  if(m.playing&&mode===0)mode=2
  if(menu){
   const d=still?0:Math.sin(m.time*.24)
   eye.set(-6+d,4.15,14);at.set(-1.2,1.88,0)
  }else if(mode===1){
   eye.set(0,Math.max(24.5,22/a),2);at.set(0,0,0)
  }else if(mode>=2){
   const b=m.playing&&e?r.get(e.to):m.focus?r.get(m.focus):m.near??r.items[0]
   const f=m.playing&&e?r.get(e.from):b
   const u=mode===2?.5:0
   at.set(b.x+(f.x-b.x)*u,.85+r.height(b.x,b.z),b.z+(f.z-b.z)*u)
   const d=(mode===2?Math.max(7,dist(f,b)*1.45+3):4.4)*Math.max(1,.84/a)
   eye.set(at.x+d*.21,at.y+d*.76,at.z+d*.78)
  }else{
   const d=(a<.8?12:9.1)*this.zoom
   eye.set(p.x+sn*d*Math.cos(this.pitch),1.38+d*Math.sin(this.pitch)+r.height(p.x,p.z),p.z+cs*d*Math.cos(this.pitch))
   at.set(p.x-sn*d*.48,1.76+r.height(p.x,p.z),p.z-cs*d*.48)
  }
  const f=!this.ready||still?1:1-Math.exp(-dt*(m.playing?7:10))
  this.camera.position.lerp(eye,f);this.focus.lerp(at,f)
  this.camera.lookAt(this.focus);this.camera.updateMatrixWorld();this.ready=true
  this.scene.fog.density=.018*Math.min(1,10/eye.y)
 }
 animate(m:Pilot,dt:number,still:boolean,menu:boolean){
  this.track(m,dt,still,menu)
  const t=still?0:m.time,r=m.room,p=m.p,b=this.batch,add=b.put,c=this.c
  b.clear()
  const pos=(s:Station,h=.19)=>vec(s.x,h+r.height(s.x,s.z),s.z)
  const base=(s:Station)=>pos(s,s.kind==='core'?1.55:.88)
  for(let j=0;j<360;j++){
   const u=j*6.78+t*.09
   this.dust.setXYZ(j,Math.cos(u)*((j*47)%32),((j*15.37+t*.34)%23)-2,Math.sin(u)*((j*23)%30))
  }
  this.dust.needsUpdate=true
  for(const s of [-1,1]){
   const x=s*(1.08+m.door*2.24)
   add('block',metal,x,2.52,-10,2.13,5,.36)
   add('block',abyss,x,2.55,-9.79,1.83,4.65,.08)
   for(let j=0;j<3;j++)add('block',glow(m.won?leaf:hot),x-s*.5,1.78+j*.7,-9.7,.96,.13,.1,0,0,-s*.51)
   add('block',glow(m.won?leaf:rose),x-s*1.006,2.45,-9.72,.057,4.86,.11)
  }
  for(const [a,d] of r.wires){
   const f=r.get(a),g=r.get(d)
   if(f.hidden||g.hidden)continue
   const on=(f.kind!=='socket'||r.at(a))&&(g.kind!=='socket'||r.at(d))
   b.beam(abyss,pos(f,.06),pos(g,.06),.115)
   b.beam(glow(on?m.won?leaf:f.hue:'#485a77'),pos(f,.15),pos(g,.15),on?.047:.027)
  }
  for(const s of m.objects){
   if(s.kind==='gate')continue
   const part=r.at(s.id),hue=part?.hue??s.hue,x=s.x,z=s.z,y=r.height(x,z),k=s.kind
   const live=m.playing&&m.event?.to===s.id
   const light=glow(live?'#ffffff':s.on?leaf:hue)
   const rad=k==='core'?1.23:k==='tile'?.71:.74
   add('drum',abyss,x,y+.045,z,rad,.16,rad)
   add('drum',metal,x,y+.151,z,rad*.89,.16,rad*.89)
   add('hoop',light,x,y+.227,z,rad*.87,rad*.87,rad*.87,flat)
   if(k==='socket'&&!part){
    for(let i=0;i<4;i++){
     const a=i*flat
     add('block',hue,x+.49*Math.sin(a),y+.38,z+.49*Math.cos(a),.25,.36,.14,0,a)
    }
   }
   if(k==='part'||part)this.module(part??s,x,y+.92+.085*Math.sin(t*2+x),z,t)
   if(k==='core'){
    const h=y+1.72+.12*Math.sin(t*2)
    add('rock',m.won?glow(leaf):live?light:abyss,x,h,z,.89,.92,.89,t*.32,t*.2)
    for(let i=0;i<3;i++){
     const a=1.07+i*.19
     add('hoop',i===1?pearl:light,x,h,z,a,a,a,i*1.08+t*.36,t*.66+i)
    }
    for(let j=0;j<9;j++){
     const a=2*pi*j/9+t*.5,d=m.won?1.05:1.53
     add('rock',j%3?metal:light,x+Math.cos(a)*d,h+.4*Math.sin(a*3),z+d*Math.sin(a),.16,.19,.16,0,a)
    }
   }
   if(k==='rotor'){
    add('drum',slate,x,y+.52,z,.44,.58,.44)
    add('hoop',light,x,y+.78,z,.51,.51,.51,flat)
    const a=2*pi*s.turn/s.faces.length
    add('block',pearl,x+.27*Math.sin(a),y+.86,z+.27*Math.cos(a),.18,.2,.5,0,a)
   }
   if(k==='pad'||k==='tile'||k==='cache'){
    add('block',s.on?leaf:hue,x,y+.31,z,.76,.2,.76,0,pi/4)
    if(k==='tile'&&s.faces.length)add('block',light,x,y+.48,z,.52,.24,.52)
    if(k==='cache')add('rock',light,x,y+.96,z,.22,.41,.22,0,t)
   }
   if(m.near===s||m.target?.id===s.id||live){
    const a=rad+.24+.06*Math.sin(t*6)
    add('hoop','!#fcffdc',x,y+.06,z,a,a,a,flat)
   }
  }

  const data=r.data
  if(data.track){
   const line=data.track as number[][]
   const pt=([a,d]:number[])=>{
    const x=clamp(a*6,-9.5,9.5),z=clamp(d*7,-8,8)
    return vec(x,r.height(x,z)+.57,z)
   }
   const n=m.playing?Math.min(m.frame+1,line.length-1):line.length-1
   for(let i=1;i<=n;i++){
    const a=pt(line[i-1]),v=pt(line[i])
    if(m.playing&&i===n)v.lerp(a,1-m.phase)
    b.beam(glow(hot),a,v,.062)
    add('rock',glow(i===n?leaf:hot),v.x,v.y,v.z,.24,.24,.24)
   }
  }
  if(data.image){
   const image:number[][]=data.image,span=data.span,L=image.length
   for(let y=0;y<L;y++)for(let j=0;j<L;j++){
    const color=new T.Color('#162742').lerp(new T.Color('#c0faff'),image[y][j]/(L===5?3:9))
    add('block',glow('#'+color.getHexString()),-4+(j-(L-1)/2)*2,.05,(y-(L-1)/2)*2,1.94,.09,1.94)
   }
   const point=r.get('t'+Math.max(0,data.head))
   this.head.lerp(vec(point.x,.91+.07*Math.sin(t*4),point.z),still?1:Math.min(1,dt*7))
   const {x,y,z}=this.head
   for(const k of [-1,1]){
    add('block',glow(hot),x+k*span,y,z,.11,.13,2*span)
    add('block',glow(hot),x,y,z+k*span,2*span,.13,.11)
   }
   for(let j=0;j<span;j++)for(let d=0;d<span;d++){
    const light=span===2?ice:j===0?rose:j===1?'#758aa1':leaf
    add('drum',glow(light),x+j*2-(span-1),y,z+d*2-(span-1),.14,.17,.14)
   }
   if(m.playing&&m.frame<span)add('block','!#fff4c2',x,y+.13,z+m.frame*2-span+1,span*2,.055,.12)
   for(let j=0;j<4;j++){
    const q=r.get('f'+j),v=data.features[j]
    if(v!==null){
     const h=Math.abs(v)*.14+.07
     add('block',glow(v<0?rose:leaf),q.x+1.08,h/2,q.z,.37,h,.37)
    }
   }
  }
  if(data.layers){
   const layers:number[]=data.layers
   let previous:any[]=[]
   for(let j=0;j<layers.length;j++){
    const pts=Array.from({length:layers[j]},(_,k)=>vec(-6+12*j/(layers.length-1),1.45+k*.83,-6.9))
    for(const v of pts){
     add('rock',glow(j%2?hot:c),v.x,v.y,v.z,.24,.24,.24)
     for(const w of previous)b.beam(glow(j%2?iris:ice),w,v,.025)
    }
    previous=pts
   }
  }
  if(data.curve){
   const values=data.curve as number[]
   values.slice(-16).forEach((v,j)=>{
    const h=.1+Math.min(4,v*3.7)
    add('block',glow(v>values[Math.max(0,values.length-16)+j-1]?rose:leaf),-6+j*.78,h/2,-7.7,.55,h,.43)
   })
  }
  if(r.zone==='Data intake'||r.zone==='Training works'){
   for(const side of [-1,1])for(let i=0;i<6;i++)
    add('block',i%2?hot:c,side*8.91,1.65,((i*3+t*2)%18)-9,.72,.62,.76)
  }
  if(r.zone==='Inference hall'||r.zone==='Attention city'){
   for(const side of [-1,1])for(let i=0;i<6;i++){
    const a=i*pi/3+t*.22
    const q=vec(side*8,2.2+Math.sin(a)*1.4,Math.cos(a)*4)
    add('rock',glow(i%2?iris:c),q.x,q.y,q.z,.17,.17,.17)
    b.beam(metal,vec(side*9,2.2,0),q,.045)
   }
  }
  const ground=r.height(p.x,p.z)
  add('drum','#080f23',p.x,ground+.017,p.z,.71,.028,.52)
  engineer(b,p,t,ground,still)
  if(m.hand)this.module(r.get(m.hand),p.x,ground+p.y+2.94,p.z,t)
  if(m.target&&!m.target.id)add('hoop',glow(c),m.target.x,.1,m.target.z,.56,.56,.56,flat)
  if(m.playing&&m.event){
   const e=m.event,a=base(r.get(e.from)),to=base(r.get(e.to))
   const hue=e.value<0?rose:e.value===0?pearl:leaf
   const scale=.14+.06*Math.log1p(Math.abs(e.value))
   if(a.distanceTo(to)>.1)b.beam(glow(hue),a,to,.021)
   for(let j=0;j<13;j++){
    const u=clamp(m.phase*1.45-j*.024,0,1),v=a.clone().lerp(to,u)
    const d=scale*(1-j/14)
    add('rock',j?glow(hue):'!#ffffff',v.x,v.y,v.z,d,d,d)
   }
  }
  this.bursts=this.bursts.filter(s=>m.time-s.t<.68)
  if(!still)for(const v of this.bursts){
   const a=(m.time-v.t)/.68
   for(let j=0;j<12;j++){
    const u=j*2.4,d=.098*(1-a)
    add('block',glow(v.hue),v.p.x+a*Math.cos(u)*2,.6+a*(6+j%4)-7*a*a,v.p.z+a*Math.sin(u)*2,d,d*2,d,u,a*9)
   }
  }
  b.commit()
 }
 module(s:Station,x:number,y:number,z:number,t:number){
  const put=this.batch.put,a=s.turn*pi*.5+.12*Math.sin(t*2),h=s.hue
  if(s.tag==='weight'){
   put('drum',abyss,x,y,z,.45,.88,.45,0,a,flat)
   for(let i=-1;i<=1;i++)put('hoop',glow(h),x,y+i*.2,z,.44,.44,.44,flat)
  }else if(s.tag==='gate'||s.tag==='node'){
   put('rock',h,x,y,z,.51,.55,.51,a,t)
   put('hoop','!#ffffff',x,y,z,.63,.63,.63,pi/3,a)
  }else{
   put('block',h,x,y,z,.73,.74,.73,0,a)
   put('block',abyss,x,y,z,.8,.33,.8,0,a)
   put('block',glow(h),x,y,z,.83,.103,.83,0,a)
  }
  put('block',pearl,x+.25*Math.sin(a),y+.43,z+.25*Math.cos(a),.13,.11,.25,0,a)
 }
 dispose(){this.kit.dispose()}
}
