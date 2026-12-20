import * as T from '../engine/three.module.min.js'
import {tau} from './tide-clock.ts'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
let seed=847
export function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
export function group(parent:any,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
export function mesh(parent:any,geo:any,mat:any,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m
}
export function canvas(n:number){
 const c=document.createElement('canvas');c.width=c.height=n
 return c.getContext('2d')!
}
function finish(ctx:CanvasRenderingContext2D){
 const tex=new T.CanvasTexture(ctx.canvas);tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex
}
// Seeded grain, saw marks, worn edges and mineral flecks on individual parts.
function texture(kind:string){
 const c=canvas(512),n=512,im=c.createImageData(n,n)
 const fields=Array.from({length:7},(_,i)=>Float32Array.from({length:4**(i+1)},rand))
 function noise(x:number,y:number,k:number){
  const t=fields[k],w=2<<k
  x*=w;y*=w
  const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v
  const at=(i:number,j:number)=>t[(i&(w-1))+w*(j&(w-1))]
  return (at(u,v)*(1-a)+at(u+1,v)*a)*(1-b)+(at(u,v+1)*(1-a)+at(u+1,v+1)*a)*b-.5
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,p=4*(x+y*n),d=Math.min(x,y,n-x,n-y)
  const h=noise(u,v,1)+noise(u,v,3)*.5+noise(u,v,5)*.25
  let f=210+h*66+noise(u,v,6)*40+(rand()-.5)*30
  if(kind==='oak'){
   const a=v+h*.029
   f+=noise(u*.32,a*6,5)*78+12*Math.sin(a*820+noise(u,v,2)*8)
  }else if(kind==='stone')f+=noise(u,v,4)*56+55*h
  else f+=noise(u*.16,v*7,5)*33+noise(u,v,4)*30
  f*=.58+.42*Math.min(1,d/9)
  im.data.set([f,f,f,255],p)
 }
 c.putImageData(im,0,0)
 for(let i=0;i<1250;i++){
  c.fillStyle=rand()>.5?'#1c100f40':'#fff7cf45'
  c.fillRect(rand()*n,rand()*n,rand()*(kind==='stone'?4:kind==='oak'?95:17),rand()*2)
 }
 return finish(c)
}
function reflection(){
 const sides:HTMLCanvasElement[]=[]
 for(let i=0;i<6;i++){
  const c=canvas(128),gradient=c.createLinearGradient(0,0,0,128)
  for(const [k,v] of [[0,'#334a56'],[.36,'#a1babc'],[.51,'#223136'],[.57,'#0c1113'],[1,'#634024']] as const)gradient.addColorStop(k,v)
  c.fillStyle=gradient;c.fillRect(0,0,128,128)
  c.fillStyle=i%2?'#ffb85a':'#ffe8a6';c.fillRect(18,22,6,80);c.fillRect(32,22,2,77)
  c.fillStyle='#fff2ce';c.fillRect(76,36,23,21)
  sides.push(c.canvas)
 }
 const tex=new T.CubeTexture(sides);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;return tex
}
function radial(dark:boolean){
 const c=canvas(128),fill=c.createRadialGradient(64,64,0,64,64,64)
 for(const [s,v] of (dark?[[0,'#000f'],[.55,'#0009'],[1,'#0000']]:[[0,'#ffff'],[.1,'#fff9'],[.38,'#fff4'],[1,'#fff0']]) as [number,string][])fill.addColorStop(s,v)
 c.fillStyle=fill;c.fillRect(0,0,128,128);return finish(c)
}
const shade=radial(true),bloom=radial(false)
export function glow(g:any,x:number,y:number,z:number,size:number,color:number,opacity=1){
 const v=new T.Sprite(new T.SpriteMaterial({map:bloom,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 v.position.set(x,y,z);v.scale.setScalar(size);g.add(v);return v
}
const shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.88})
const plane=new T.PlaneGeometry()
export function shadow(g:any,x:number,y:number,z:number,w:number,d:number,vertical=false){
 const m=mesh(g,plane,shadowMat,x,y,z);m.scale.set(w,d,1);m.rotation.x=vertical?0:-Math.PI/2;return m
}
const geo=new Map<string,any>(),materials=new Map<string,any>()
const maps:Record<string,any>={stone:texture('stone'),oak:texture('oak'),metal:texture('metal')}
const env=reflection()
export function mat(id:string){
 if(materials.has(id))return materials.get(id)
 const [kind,c]=id.split(':')
 const color=parseInt(c,16)
 const m=kind==='lit'?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,map:maps[kind]||null,shininess:kind==='metal'?36:6,specular:kind==='metal'?0xa16f39:kind==='oak'?0x4a3321:0x192129,
  ...(kind==='metal'?{envMap:env,combine:T.MixOperation,reflectivity:.135}:{})})
 materials.set(id,m);return m
}
function shape(k:string,build:()=>any){
 if(!geo.has(k))geo.set(k,build())
 return geo.get(k)
}
export const brass='metal:d39a4c',rim='metal:ffcf77',iron='metal:283333',black='flat:111719',green='metal:397065',red='metal:ba441c',hemp='oak:c09458',light='lit:ffde8d',white='lit:fffbe1'
export function box(g:any,c:string,x:number,y:number,z:number,w:number,h:number,d:number,ry=0){
 const m=mesh(g,shape('box',()=>new T.BoxGeometry()),mat(c),x,y,z);m.scale.set(w,h,d);m.rotation.y=ry;return m
}
export function cyl(g:any,c:string,x:number,y:number,z:number,r:number,h:number,front=false,n=32){
 const m=mesh(g,shape('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),mat(c),x,y,z)
 m.scale.set(r,h,r);if(front)m.rotation.x=Math.PI/2;return m
}
export function ring(g:any,c:string,x:number,y:number,z:number,r:number,t:number,flat=false,n=48){
 const m=mesh(g,shape('r'+r+'-'+t+'-'+n,()=>new T.TorusGeometry(r,t,7,n)),mat(c),x,y,z)
 if(flat)m.rotation.x=Math.PI/2;return m
}
export function rod(g:any,c:string,a:any,b:any,r:number){
 const m=cyl(g,c,...V().addVectors(a,b).multiplyScalar(.5).toArray() as [number,number,number],r,a.distanceTo(b),false,8)
 m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return m
}
// Collapse each rigid assembly to one draw per geometry and finish.
export function batch(g:any){
 const bins=new Map<string,any[]>()
 g.updateWorldMatrix(true,true)
 const inverse=g.matrixWorld.clone().invert()
 g.traverse((m:any)=>{
  if(!m.isMesh||m.isInstancedMesh||m.material.transparent||m.userData.keep)return
  const k=m.geometry.uuid+m.material.uuid
  if(!bins.has(k))bins.set(k,[])
  bins.get(k)!.push(m)
 })
 for(const a of bins.values()){
  if(a.length<2)continue
  const m=new T.InstancedMesh(a[0].geometry,a[0].material,a.length)
  a.forEach((v,i)=>{m.setMatrixAt(i,inverse.clone().multiply(v.matrixWorld));v.removeFromParent()})
  g.add(m)
 }
}
export function lamp(g:any,x:number,y:number,z:number,s=1){
 const a=group(g,x,y,z);a.scale.setScalar(s)
 cyl(a,light,0,0,0,.103,.32,false,12)
 for(const sign of [-1,1]){
  cyl(a,iron,0,sign*.185,0,.145,.055)
  cyl(a,brass,0,sign*.22,0,.092,.05)
 }
 for(let j=0;j<6;j++)cyl(a,iron,.115*Math.cos(j*tau/6),0,.115*Math.sin(j*tau/6),.009,.36,false,6)
 glow(a,0,0,.07,1.5,0xff9b34,.64)
}
