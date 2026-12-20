import * as T from '../engine/three.module.min.js'
import {V,box,ring,cyl,rod,glow,group,shadow,batch,mesh,iron,white,light,hemp,brass,green,red,rim,black} from './tide-kit.ts'
import {Clock,tau,clamp} from './tide-clock.ts'

function wheel(parent:any,n:number,broken=false){
 const g=group(parent),r=n*.019,c=broken?'metal:995432':brass
 ring(g,c,0,0,0,r-.044,.044,false,64)
 ring(g,rim,0,0,.043,r-.065,.009)
 for(let i=0;i<n;i++){
  const a=i*tau/n
  const crack=broken&&i===0
  const q=group(g);q.rotation.z=a
  box(q,crack?red:c,0,r-.005,0,.054,crack?.012:.077,.092)
  if(crack){box(q,'metal:dd260e',0,r-.052,.048,.095,.069,.024);box(q,black,.018,r-.042,.064,.013,.083,.01).rotation.z=.36}
  if(!crack)box(q,broken?'metal:be7141':rim,0,r+.035,0,.044,.012,.074)
 }
 for(let i=0;i<6;i++){
  const q=group(g);q.rotation.z=i*tau/6
  box(q,c,0,(r-.025)/2,0,.053,r-.075,.066)
  cyl(q,rim,0,r-.058,.047,.014,.017,true,8)
 }
 ring(g,c,0,0,0,.079,.034);ring(g,rim,0,0,.042,.079,.012)
 if(!broken)box(g,light,0,r-.064,.058,.047,.073,.016)
 batch(g);return g
}
function dial(g:any,x:number,y:number,z:number,r:number){
 const a=group(g,x,y,z)
 cyl(a,black,0,0,0,r,.075,true)
 ring(a,rim,0,0,.046,r,.017)
 for(let j=0;j<32;j++){
  const b=group(a);b.rotation.z=j*tau/32
  box(b,j%8?brass:white,0,r*.83,.05,j%8?.008:.022,j%4?r*.1:r*.19,.012)
 }
 return a
}
function bob(g:any,x:number,y:number,z:number){
 const p=group(g,x,y,z)
 cyl(p,brass,0,0,0,.122,.32)
 for(const j of [-1,1])cyl(p,iron,0,.137*j,0,.134,.047)
 cyl(p,rim,0,.18,0,.055,.06)
 return p
}
const ease=(x:number)=>x*x*(3-2*x)
export class Machine{
 rope:any[]=[];lastGrip=0;gripTime=-1;start=V();lastShaft=12;lastSpare=24;previousHand=0;transfer=0
 door;drive;output;spares;held;rotor;crank;weight;cable;idle;light;guide;grip;flash;tick
 pendulum;lamp;driveMount;low;post;spindle;beacon;lit;ghost
 constructor(scene:any,camera:any){
  const g=group(scene),cx=-1
  shadow(g,cx,.019,.25,5.9,3.15)
  for(const x of [-2.59,.47]){
   cyl(g,iron,x,1.12,.34,.101,2.24)
   for(const h of [.14,.61,1.95,2.12])cyl(g,brass,x,h,.34,.145,.086)
  }
  box(g,'oak:573023',-1,.29,.26,3.6,.58,1.09)
  box(g,iron,-1,.56,.25,3.7,.14,1.19)
  box(g,brass,-1,.605,.83,3.73,.038,.05)
  for(let i=0;i<19;i++)cyl(g,brass,-2.68+.184*i,.3,.82,.024,.03,true,6)
  cyl(g,green,cx,1.41,0,.83,2.36)
  for(const y of [.66,1.96,2.27,2.41])cyl(g,brass,cx,y,0,.861,.072)
  for(let i=0;i<24;i++){
   const a=i*tau/24
   cyl(g,iron,cx+.829*Math.cos(a),1.51,.829*Math.sin(a),.035,1.69,false,8)
  }
  const back=group(g,cx,1.32,.8)
  cyl(back,green,0,0,0,.891,.23,true,56)
  cyl(back,black,0,0,.114,.811,.035,true,64)
  ring(back,brass,0,0,.12,.853,.044)
  ring(back,iron,0,0,.159,.797,.032)
  for(let i=0;i<32;i++){
   const p=group(back);p.rotation.z=i*tau/32
   cyl(p,i%4?iron:rim,0,.853,.165,.023,.026,true,6)
   box(p,brass,0,.728,.139,.01,.081,.015)
  }
  for(const h of [.566,.579])ring(back,iron,0,.17,.149,h,.009)
  this.spindle=cyl(g,brass,-1,1.49,1.08,.049,.31,true,10)
  cyl(g,iron,-1,1.49,1.241,.032,.019,true,8)
  this.post=group(scene,-1,1.49,1.254)
  box(this.post,white,0,0,0,.044,.008,.008)
  this.output=[wheel(scene,12,true),wheel(scene,24)]
  this.driveMount=group(scene,-1,.862,1.06)
  this.drive=wheel(this.driveMount,12)
  cyl(this.driveMount,iron,0,0,.03,.061,.19,true,10)
  cyl(this.driveMount,brass,0,0,.135,.036,.033,true,6)
  // Hinged, glass-fronted hatch with a polished crescent handle.
  this.door=group(scene,-1,.41,1.305)
  const door=group(this.door,0,.91,0)
  for(let i=0;i<6;i++)ring(door,i<4?green:brass,0,0,.012*i,.691+i*.032,.036)
  ring(door,rim,0,0,.068,.678,.014)
  const glass=mesh(door,new T.CircleGeometry(.684,64),new T.MeshPhongMaterial({transparent:true,color:0x355951,opacity:.53,depthWrite:false,side:T.DoubleSide,shininess:68}),0,0,.028)
  for(const s of [-1,1]){
   box(door,brass,s*.34,-.75,0,.135,.3,.14)
   box(door,iron,s*.485,0,.062,.033,1.02,.048)
   cyl(door,brass,s*.185,.44,.108,.066,.2,true)
  }
  for(let i=0;i<6;i++){
   const h=group(door);h.rotation.z=i*tau/6
   box(h,brass,0,.762,.094,.052,.115,.034)
   cyl(h,rim,0,.75,.124,.024,.04,true,6)
  }
  rod(door,rim,V(-.19,.44,.203),V(.19,.44,.203),.038)
  rod(g,brass,V(-1.58,.41,1.305),V(-.42,.41,1.305),.064)
  this.grip=glow(door,.14,.476,.25,.34,0xffdf82)
  batch(this.door)
  // A spare hangs on the left of the case. The rack can take the removed wheel.
  box(g,'oak:784727',-2.45,1.34,.56,1.01,1.48,.18)
  for(const x of [-2.9,-2.0])box(g,brass,x,1.34,.658,.03,1.48,.033)
  for(const y of [.68,1.98])box(g,iron,-2.45,y,.66,1,.075,.035)
  shadow(g,-2.45,1.4,.682,1.16,1.18,true)
  cyl(g,iron,-2.45,1.42,.864,.043,.45,true,12)
  this.spares=[wheel(scene,12,true),wheel(scene,24)]
  this.held=[wheel(camera,12,true),wheel(camera,24)]
  this.ghost=glow(scene,-2.68,1.7,1.035,.43,0xffd582)
  // Winding winch, brass weight, grooved sheave and count cable.
  for(const x of [.067,.58])cyl(g,iron,x,1.49,.58,.041,1.87)
  box(g,green,.36,1.24,.53,.74,1.11,.31)
  dial(g,.355,1.28,.777,.386)
  this.crank=group(scene,.355,1.28,1.04)
  ring(this.crank,brass,0,0,0,.309,.034)
  ring(this.crank,rim,0,0,.017,.331,.009)
  for(let i=0;i<5;i++){
   const r=group(this.crank);r.rotation.z=i*tau/5
   box(r,brass,0,.151,0,.039,.31,.04)
  }
  cyl(this.crank,rim,0,0,0,.075,.14,true,12)
  cyl(this.crank,iron,0,0,.082,.04,.05,true,6)
  cyl(this.crank,'metal:ef3613',0,.304,.179,.055,.381,true)
  cyl(this.crank,rim,0,.304,.378,.064,.046,true)
  batch(this.crank)
  this.tick=glow(this.crank,0,.304,.417,.26,0xff9d41)
  cyl(g,brass,.83,2.6,.53,.209,.082,true)
  cyl(g,iron,.83,2.6,.53,.16,.131,true,12)
  box(g,iron,.83,1.64,.42,.087,2.55,.092)
  box(g,brass,.68,2.6,.42,.39,.08,.1)
  for(let i=0;i<10;i++)box(g,brass,.906,.62+i*.18,.435,i%3?.08:.145,.025,.035)
  rod(g,hemp,V(.625,1.44,.53),V(.625,2.6,.53),.014)
  this.weight=bob(scene,1.04,.62,.53)
  this.cable=cyl(scene,hemp,1.04,1.6,.53,.015,1)
  this.cable.visible=false
  for(let i=0;i<12;i++)this.rope.push(cyl(scene,i%3?hemp:brass,1.04,1.2,.53,.017,1,false,8))
  this.low=group(scene,.355,1.28,.95)
  for(let i=0;i<10;i++)ring(this.low,hemp,0,0,-.012*i,.161,.013)
  // Reference regulator swings through a complete cycle every four seconds.
  this.pendulum=group(scene,-2.42,3.42,.51)
  rod(this.pendulum,brass,V(),V(0,-1.156,0),.019)
  cyl(this.pendulum,brass,0,-1.11,0,.124,.045,true)
  cyl(this.pendulum,light,0,-1.11,.025,.083,.012,true)
  box(g,iron,-2.42,3.52,.51,.077,4.5,.096)
  this.guide=glow(scene,-2.42,2.31,.59,.81,0xffcb65,.36)
  // Annular Fresnel lens, rotating reflector and narrow outward-facing aperture.
  for(const y of [2.5,3.6]){
   cyl(g,iron,-1,y,0,.806,.111,false,48)
   cyl(g,rim,-1,y+.034,0,.812,.023,false,48)
  }
  cyl(g,green,-1,4.65,0,.211,2.24)
  for(const y of [3.74,3.91,5.39])cyl(g,brass,-1,y,0,.32,.116)
  this.rotor=group(scene,-1,3.05,0)
  this.lit=new T.MeshBasicMaterial({color:0xffd78d})
  this.beacon=mesh(this.rotor,new T.CylinderGeometry(.51,.51,1,48),this.lit)
  for(let j=-6;j<=6;j++){
   ring(this.rotor,brass,0,j*.075,0,.547+.045*Math.cos(j*.59),.023,true)
  }
  for(let i=0;i<16;i++){
   const a=i*tau/16,r=group(this.rotor);r.rotation.y=a
   box(r,iron,0,0,.637,.041,1.02,.042)
   if(i<6||i>10)box(r,i===0?brass:green,0,0,.632,.257,.985,.046)
  }
  ring(this.rotor,rim,0,0,-.665,.426,.03)
  this.flash=glow(this.rotor,0,0,-.71,3.88,0xffc46a)
  this.lamp=glow(scene,-1,3.05,0,4,0xffaf40,.2)
  this.light=new T.PointLight(0xffc46b,0,6)
  this.light.position.set(0,0,-1.02);this.rotor.add(this.light)
  batch(this.rotor)
  this.idle=glow(scene,-1,1.49,1.304,.23,0xffbc58,.22)
  batch(g)
 }
 update(c:Clock,t:number,still:boolean){
  this.door.rotation.x=ease(c.lid)*1.72
  const rattle=c.shaft===12&&!c.running&&!still?.16*Math.sin(t*12)*Math.exp(-(t%(1/1.4))*5):0
  const spin=c.lens*tau+rattle
  this.post.rotation.z=spin
  if(this.lastGrip!==c.hand){
   this.gripTime=t
   this.previousHand=this.lastGrip
   this.transfer=this.lastShaft===c.shaft?1:0
   this.lastGrip=c.hand;this.lastShaft=c.shaft;this.lastSpare=c.spare
  }
  const drop=1-ease(clamp((t-this.gripTime)/.33,0,1))
  for(let i=0;i<2;i++){
   const n=i?24:12,out=this.output[i],sp=this.spares[i],hand=this.held[i]
   out.visible=n===c.shaft;sp.visible=n===c.spare;hand.visible=n===c.hand
   out.position.set(-1,1.49,1.117);out.rotation.z=spin
   sp.position.set(-2.45,1.42,.98);sp.rotation.z=.19
   hand.position.set(-.21/Math.max(1,1.2/(hand.parent.aspect||1)),-.213,-.47)
   hand.rotation.set(-.33,.49,.23+Math.sin(t*2)*.02)
   const small=i?.30:.48,cam=hand.parent,at=cam.localToWorld(hand.position.clone())
   hand.scale.setScalar(small)
   if(drop&&hand.visible){
    const from=(this.transfer?sp:out).position
    hand.position.copy(cam.worldToLocal(at.clone().lerp(from,drop)))
    hand.scale.setScalar(small+(1-small)*drop)
    hand.rotation.y*=1-drop
   }
   if(this.previousHand===n&&drop){
    const target=this.transfer?sp:out
    target.position.lerp(at,drop)
    target.scale.setScalar(1+(small-1)*drop)
    target.rotation.y=drop*.46
   }else{sp.scale.setScalar(1);out.scale.setScalar(1);sp.rotation.y=out.rotation.y=0}
  }
  this.driveMount.position.y+=(1.49-((c.shaft||24)+12)*.019-this.driveMount.position.y)*.4
  this.drive.rotation.z=-c.drive*tau+tau/24-rattle
  this.crank.rotation.z=-c.turns*tau-.83
  this.low.rotation.z=c.drive*tau
  const h=.62+c.charge*.042
  this.weight.position.y=h
  this.cable.position.y=(2.6+h)/2;this.cable.scale.y=2.6-h
  const ropeAt=(u:number)=>V(1.04+(1-clamp(c.charge,0,1))*.139*Math.sin(u*Math.PI),h+.17+(2.43-h)*u,.53)
  this.rope.forEach((m,j)=>{
   const a=ropeAt(j/12),b=ropeAt((j+1)/12)
   m.position.lerpVectors(a,b,.5);m.scale.y=a.distanceTo(b)+.005
   m.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize())
  })
  this.pendulum.rotation.z=.358*Math.sin(t*tau/4)
  this.rotor.rotation.y=spin-.0545
  this.guide.material.opacity=.08+.7*Math.exp(-(t%4)*3.4)
  this.grip.material.opacity=.38+.28*Math.cos(4*t)
  this.ghost.material.opacity=!c.shaft&&c.spare===24?.56+.34*Math.sin(t*4):.03
  this.idle.material.opacity=c.shaft?0:.5+.24*Math.cos(t*5)
  this.tick.material.opacity=c.shaft&&c.shaft===24&&!c.running?.61+.32*Math.cos(3*t):.14
  this.lit.color.setRGB(.39+c.power,.135+.68*c.power,.043+.22*c.power)
  this.flash.material.opacity=c.power*.88;this.lamp.material.opacity=c.power*.14
  this.light.intensity=.64+c.power*8
 }
}
