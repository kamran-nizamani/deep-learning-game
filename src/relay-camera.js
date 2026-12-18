import * as T from '../engine/three.module.min.js'
import {clamp} from './forge-core.js'

export class PilotCamera {
 constructor(){
  this.lens=new T.PerspectiveCamera(61,1,.15,260)
  this.target=new T.Vector3()
  this.yaw=0;this.pitch=.39;this.zoom=1;this.map=false;this.ready=false
 }
 orbit(x,y){
  this.map=false;this.yaw-=x*.006
  this.pitch=clamp(this.pitch+y*.004,.24,1.34)
 }
 update(m,dt,instant){
  const lens=this.lens,{x,z}=m.p,short=lens.aspect<.85
  const focus=new T.Vector3(),eye=new T.Vector3()
  const survey=m.mode==='pulse'||this.map
  if(survey){
   const tx=m.mode==='pulse'?-6:-7
   focus.set(0,0,tx)
   eye.set(0,Math.max(m.mode==='pulse'?26:43,(this.map?26:23)/lens.aspect),tx+(m.mode==='pulse'?14:.2))
  }else{
   const r=(short?12:9.6)*this.zoom,cs=Math.cos(this.yaw),sn=Math.sin(this.yaw)
   const ahead=m.mode==='won'?-1:Math.min(5,r*.48)
   eye.set(x+sn*r*Math.cos(this.pitch),r*Math.sin(this.pitch)+1.1,z+cs*r*Math.cos(this.pitch))
   focus.set(x-sn*ahead,1.98,z-cs*ahead)
  }
  const f=instant||!this.ready?1:1-Math.exp(-dt*7)
  lens.position.lerp(eye,f);this.target.lerp(focus,f)
  lens.lookAt(this.target);lens.updateMatrixWorld();this.ready=true
 }
 project(s,w,h){
  const v=new T.Vector3(s.x,2.45,s.z).project(this.lens)
  if(Math.abs(v.z)>1||Math.abs(v.x)>.93||Math.abs(v.y)>.94)return
  return [(v.x+1)*w/2,(1-v.y)*h/2]
 }
}
