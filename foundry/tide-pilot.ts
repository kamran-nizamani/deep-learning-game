import {Clock,clamp,tau,type Part} from './tide-clock.ts'
import {stair,arc} from './tide-tower.ts'
const mix=(x:number,t:number,dt:number)=>x+(t-x)*(1-Math.exp(-dt*6))
const turn=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export class Keeper{
 clock:Clock
 angle=-arc;radius=2.2;stairs=true;climbing=false
 x=0;z=0;y=0;yaw=0;pitch=0;look=0;tilt=0
 path:{x:number,z:number}[]=[];pending:Part|null=null
 stride=0;moving=0;still=false;portrait=false;aiming=0;targetYaw=0;targetPitch=0
 constructor(c:Clock){this.clock=c;this.climb(0,0);this.yaw=-this.angle-.54;this.pitch=.08}
 get outside(){return !this.stairs&&this.z< -5.36}
 get bench(){return this.z>1.63&&this.z<4&&Math.abs(this.x+1)<2.66&&!this.stairs}
 climb(d:number,side:number){
  this.radius=clamp(this.radius+side,1.79,2.84)
  this.angle=clamp(this.angle+d/2.2,-arc,0)
  const p=stair(this.angle,this.radius)
  this.x=p.x;this.y=p.y;this.z=p.z
  if(this.angle===0){
   this.stairs=false;this.climbing=false;this.z=3.78;this.yaw=0
   this.look=this.tilt=0;this.face(0,0)
   this.path=[{x:-1,z:this.portrait?3.72:3.32}]
  }
 }
 face(yaw:number,pitch:number){
  this.targetYaw=yaw;this.targetPitch=pitch;this.aiming=1.08
 }
 orbit(dx:number,dy:number){
  this.aiming=0
  if(this.stairs){this.look=clamp(this.look-dx,-1.38,1.38);this.tilt=clamp(this.tilt-dy,-.93,.99)}
  else {this.yaw-=dx;this.pitch=clamp(this.pitch-dy,-1.21,1.15)}
 }
 cancel(){this.pending=null;this.path=[];this.climbing=false}
 use(id:Part){
  this.cancel()
  if(this.stairs){this.climbing=true;this.look=this.tilt=0;return}
  if(id==='walk'){
   if(this.z>1.69)this.path.push({x:1.98,z:2.76})
   else if(this.x<1.3)this.path.push({x:1.98,z:-2.77})
   this.path.push({x:1.98,z:-4.3},{x:1.98,z:-8.36})
   this.pending=id;return
  }
  if(id==='return'||!this.bench){
   if(this.z< -4.75)this.path.push({x:1.98,z:-5.38},{x:1.98,z:-3.79})
   if(this.z<1.69){if(this.x<1.15||this.z< -2.51)this.path.push({x:1.98,z:-2.51});this.path.push({x:1.98,z:2.76})}
   this.path.push({x:-1,z:this.portrait?3.72:3.32})
   this.pending=id;return
  }
  this.clock.act(id)
 }
 approach(x:number,z:number){
  this.cancel()
  if(this.stairs){this.climbing=true;return}
  if(z< -4.8&&!this.outside)return this.use('walk')
  if(this.outside&&z> -5.1)return this.use('return')
  this.path.push({x:clamp(x,-4.91,4.91),z:clamp(z,-9.14,3.75)})
 }
 can(x:number,z:number){
  if(z>3.83||z< -9.38||Math.abs(x)>5.14)return false
  if(z< -4.39&&z> -5.37&&(x<1.13||x>2.79))return false
  if(x> -3.17&&x<1.15&&z> -1.26&&z<2.12)return false
  if(x< -3&&z> -.36&&z<2.3)return false
  return true
 }
 travel(dt:number,forward:number,right:number,fast:boolean){
  const c=this.clock,v=(fast?4.38:2.8)*dt,manual=!!(forward||right)
  if(manual)this.cancel()
  let distance=0
  if(this.stairs){
   const d=(this.climbing?1:forward)*v*.86
   this.climb(d,right*v)
   this.yaw=mix(this.yaw,-this.angle-Math.min(.54,-this.angle*.6)+this.look,dt*2)
   this.pitch=mix(this.pitch,(this.angle>-.65?.02:.085)+this.tilt,dt)
   distance=Math.abs(d)
  }else{
   let dx=0,dz=0
   if(manual){
    this.aiming=0
    const len=Math.max(1,Math.hypot(forward,right))
    dx=(right*Math.cos(this.yaw)-forward*Math.sin(this.yaw))*v/len
    dz=(-forward*Math.cos(this.yaw)-right*Math.sin(this.yaw))*v/len
    if(this.bench&&this.x<.92&&this.z>=3.28&&this.z+dz<3.28)dz=3.28-this.z
   }else if(this.path.length){
    const a=this.path[0],len=Math.hypot(a.x-this.x,a.z-this.z)
    if(len<.075){
     this.path.shift()
     if(!this.path.length){
      const part=this.pending;this.pending=null
      if(part==='walk')this.face(0,-.092)
      else if(part){
       this.face(0,0)
       if(part!=='return')c.act(part)
      }
     }
    }else{
     dx=(a.x-this.x)/len*v;dz=(a.z-this.z)/len*v
     if(this.pending==='walk')this.face(0,-.08)
     else if(this.pending)this.face(this.z<1.7?Math.PI:0,0)
    }
   }
   const oldX=this.x,oldZ=this.z
   if(this.can(this.x+dx,this.z))this.x+=dx
   if(this.can(this.x,this.z+dz))this.z+=dz
   distance=Math.hypot(this.x-oldX,this.z-oldZ)
   if(this.path.length&&distance===0&&(dx||dz))this.cancel()
   if(this.aiming>0){
    this.yaw+=turn(this.yaw,this.targetYaw)*(1-Math.exp(-dt*6))
    this.pitch=mix(this.pitch,this.targetPitch,dt);this.aiming-=dt
   }
  }
  this.moving=mix(this.moving,distance>0?1:0,dt)
  const previous=this.stride
  this.stride+=distance*(this.stairs?1.98:1.42)
  if(Math.floor(this.stride)>Math.floor(previous))c.cue('step')
  // Keep the horizon inside the narrowest zoom even when entering on foot.
  if(this.outside)this.pitch=clamp(this.pitch,-.29,.24)
  c.step(dt,this.outside&&this.z< -6.6)
 }
}
