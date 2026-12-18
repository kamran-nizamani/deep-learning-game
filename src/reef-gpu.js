// The CPU and shader use the same camera basis for perspective and picking.
export function camera(w,h,eye,yaw,pitch,fov){
 const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch)
 const right=[cy,0,-sy], up=[-sy*sp,cp,-cy*sp], forward=[-sy*cp,-sp,-cy*cp]
 const focal=.5*h/Math.tan(fov*.5)
 function project(x,y,z){
   x-=eye[0];y-=eye[1];z-=eye[2]
   const depth=x*forward[0]+y*forward[1]+z*forward[2]
   const scale=focal/Math.max(.001,depth)
   return [w*.5+(x*cy-z*sy)*scale,h*.5-(x*up[0]+y*cp+z*up[2])*scale,depth,scale]
 }
 function pick(x,y,level){
   const a=(x-w*.5)/focal,b=(h*.5-y)/focal
   const t=(level-eye[1])/(b*cp-sp)
   if(t<0)return null
   return [eye[0]+(forward[0]+a*cy+b*up[0])*t,eye[2]+(forward[2]-a*sy+b*up[2])*t]
 }
 return {right,up,forward,eye,focal,w,h,project,pick}
}

const uniforms=`
uniform vec3 eye;
uniform vec3 rightV;
uniform vec3 upV;
uniform vec3 frontV;
uniform vec2 scale;
uniform float time;
`
const skyVertex=`
attribute vec2 pos;
varying vec2 uv;
void main(){
  uv=pos;
  gl_Position=vec4(pos,0.99999,1.);
}`
const skyPixel=`precision highp float;
${uniforms}
varying vec2 uv;
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*.1031);
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec4 n=vec4(hash(i),hash(i+vec2(1.,0.)),hash(i+vec2(0.,1.)),hash(i+1.));
 return mix(mix(n.x,n.y,f.x),mix(n.z,n.w,f.x),f.y);
}
float waves(vec2 p){
 return sin(p.x+p.y*1.2+time)*.31+sin(p.y*2.7-p.x*.8+time*1.2)*.29
  +sin(5.6*p.y+2.1*p.x+sin(p.x*1.4-time)*1.8-time*1.8)*.18
  +sin(7.5*p.y-3.5*p.x+time*1.3)*.12;
}
void main(){
 vec3 dir=normalize(frontV+rightV*uv.x/scale.x+upV*uv.y/scale.y);
 vec3 sun=normalize(vec3(-.42,.254,-1.));
 vec3 haze=vec3(1.,.78,.55);
 float s=max(0.,dot(dir,sun));
 vec3 col;
 if(dir.y>-.002){
   float t=pow(clamp(dir.y*1.9,0.,1.),.6);
   col=mix(haze,vec3(.14,.51,.72),t);
   vec2 p=dir.xz/(max(.015,dir.y)+.03)*1.45;
   float n=noise(p+time*.011)*.6+noise(p*2.73)*.3+noise(p*6.1)*.1;
   col=mix(col,vec3(1.,.9,.78),smoothstep(.49,.77,n)*.78);
   col+=vec3(.9,.56,.21)*(pow(s,18.)*.53+pow(s,230.)*.68);
   col=mix(col,vec3(1.,1.,.9),smoothstep(.9986,.9991,s));
 }else{
   float d=(-.85-eye.y)/dir.y;
   vec2 p=eye.xz+dir.xz*d;
   float ripple=waves(p*vec2(.58,1.55));
   float reef=sin(p.x*.42+sin(p.y*.29))+cos(p.y*.43)+sin((p.x-p.y)*.83)*.45;
   float depth=clamp(.58+.24*reef+sin(p.x*1.4+p.y*.49)*.06+ripple*.13,0.,1.);
   col=mix(vec3(.025,.205,.305),vec3(.035,.63,.64),depth);
   float near=1.-smoothstep(16.,80.,d);
   float light=pow(max(0.,1.-abs(waves(p*.95))),25.)*.067;
   col+=vec3(.4,1.,.88)*(ripple*.11+light)*near;
   float shine=max(0.,dot(normalize(vec3(dir.x+ripple*.074,-dir.y+waves(p.yx)*.19,dir.z)),sun));
   col+=vec3(1.,.77,.48)*(pow(shine,34.)*.41+pow(shine,590.)*1.65);
   col+=vec3(.64,.96,1.)*smoothstep(.76,.88,ripple)*near*.48;
   float shade=1.-smoothstep(5.3,7.4,max(abs(p.x+.38),abs(p.y-.22)));
   vec2 marker=vec2(abs(p.x-.23)-10.,mod(p.y+11.7,5.8)-2.9);
   float pier=(1.-smoothstep(.38,1.68,length(marker)))*step(-57.,p.y)*step(p.y,-7.);
   float bank=smoothstep(8.7,13.3,abs(p.x)+ripple*.5);
   col*=1.-shade*.45-pier*.56-bank*.47;
   float foam=1.-smoothstep(.01,.16,abs(max(abs(p.x),abs(p.y))-5.88-ripple*.21));
   col+=foam*vec3(.35,.59,.56);
   col=mix(col,haze,1.-exp(-max(d-21.,0.)*.008));
 }
 gl_FragColor=vec4(col,1.);
}`

const solidVertex=`
${uniforms}
attribute vec3 pos;
attribute vec3 rgb;
varying vec3 tint;
void main(){
 vec3 d=pos-eye;
 float z=dot(d,frontV);
 gl_Position=vec4(dot(d,rightV)*scale.x,dot(d,upV)*scale.y,1.00125*z-.200125,z);
 float fog=1.-exp(-max(0.,length(d)-19.)*.014);
 vec3 base=rgb*mix(vec3(.55,.7,.78),vec3(1.),smoothstep(-1.25,.38,pos.y));
 tint=mix(base,vec3(.88,.815,.69),fog);
}`
const solidPixel=`precision mediump float;
varying vec3 tint;
void main(){gl_FragColor=vec4(tint,1.);}`

const palette=new Map()
function color(c,shade){
 if(!palette.has(c)){
   const k=parseInt(c,16)
   palette.set(c,[(k>>16)/255,(k>>8&255)/255,(k&255)/255])
 }
 const rgb=palette.get(c)
 return [rgb[0]*shade,rgb[1]*(.95*shade+.05),rgb[2]*(.84*shade+.16)]
}
export class Mesh{
 constructor(){this.arr=[];this.origin=null}
 group(x,y,z,yaw,roll,fn){
   const old=this.origin
   this.origin=[x,y,z,Math.cos(yaw),Math.sin(yaw),Math.cos(roll),Math.sin(roll)]
   fn();this.origin=old
 }
 point(p,c){
   let [x,y,z]=p
   if(this.origin){
     const [ox,oy,oz,cy,sy,cr,sr]=this.origin
     const r=x*cr-y*sr
     y=x*sr+y*cr+oy;x=ox+r*cy+z*sy;z=oz+z*cy-r*sy
   }
   this.arr.push(x,y,z,c[0],c[1],c[2])
 }
 tri(a,b,c,tone,k=1){
   const col=color(tone,k)
   this.point(a,col);this.point(b,col);this.point(c,col)
 }
 quad(a,b,c,d,tone,k=1){
   this.tri(a,b,c,tone,k);this.tri(a,c,d,tone,k)
 }
 box(x,y,z,w,h,d,c,glow=false){
   const a=x-w/2,b=x+w/2,l=y-h/2,r=y+h/2,u=z-d/2,v=z+d/2
   const tl=[a,r,u],tr=[b,r,u],bl=[a,r,v],br=[b,r,v]
   const T=[a,l,u],R=[b,l,u],B=[a,l,v],C=[b,l,v]
   this.quad(tl,tr,br,bl,c,1.04)
   this.quad(tl,bl,B,T,c,glow?1:.86)
   this.quad(tr,br,C,R,c,glow?1:.52)
   this.quad(tl,tr,R,T,c,glow?1:.74)
   this.quad(bl,br,C,B,c,glow?1:.63)
   this.quad(T,R,C,B,c,glow?1:.4)
 }
 // A capped frustum in world space. Both y values refer to actual end planes.
 drum(x,y,z,r,t,h,c,n=12,start=0){
   for(let i=0;i<n;i++){
     const a=start+i*6.283185/n,b=start+(i+1)*6.283185/n
     const ax=Math.cos(a),az=Math.sin(a),bx=Math.cos(b),bz=Math.sin(b)
     const A=[x+r*ax,y,z+r*az],B=[x+r*bx,y,z+r*bz]
     const C=[x+t*bx,y+h,z+t*bz],D=[x+t*ax,y+h,z+t*az]
     this.quad(A,B,C,D,c,.68-.19*ax-.125*az)
     if(t>0)this.tri(C,D,[x,y+h,z],c,1.06)
     if(r>0)this.tri(A,B,[x,y,z],c,.37)
   }
 }
 // Cables, guardrails, struts and ring segments.
 rod(a,b,r,c,n=5,lit=false){
   let [x,y,z]=b.map((k,i)=>k-a[i])
   const len=Math.hypot(x,y,z)
   if(len<1e-5)return
   x/=len;y/=len;z/=len
   const d=Math.hypot(x,z)
   const ux=d>1e-4?z/d:1,uz=d>1e-4?-x/d:0
   const vx=y*uz,vy=z*ux-x*uz,vz=-y*ux
   const p=(center,i)=>{
     const t=i*6.283185/n,co=r*Math.cos(t),si=r*Math.sin(t)
     return [center[0]+ux*co+vx*si,center[1]+vy*si,center[2]+uz*co+vz*si]
   }
   for(let i=0;i<n;i++)this.quad(p(a,i),p(a,i+1),p(b,i+1),p(b,i),c,lit?1:.74+.24*Math.sin(i*6.283185/n))
 }
}

export function renderDevice(canvas,terrain){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false})
 if(!gl)throw Error('WebGL is unavailable. Enable browser graphics acceleration and reload the level.')
 function shader(type,source){
   const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   return s
 }
 function program(v,f){
   const p=gl.createProgram()
   gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f))
   gl.bindAttribLocation(p,0,'pos');gl.bindAttribLocation(p,1,'rgb')
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   const u={}
   for(const k of ['eye','rightV','upV','frontV','scale','time'])u[k]=gl.getUniformLocation(p,k)
   return (c,t)=>{
     gl.useProgram(p)
     gl.uniform3fv(u.eye,c.eye);gl.uniform3fv(u.rightV,c.right);gl.uniform3fv(u.upV,c.up)
     gl.uniform3fv(u.frontV,c.forward);gl.uniform2f(u.scale,2*c.focal/c.w,2*c.focal/c.h)
     gl.uniform1f(u.time,t)
   }
 }
 const sky=program(skyVertex,skyPixel),solid=program(solidVertex,solidPixel)
 function buffer(arr){
   const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b)
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);return b
 }
 const back=buffer([-1,-1,3,-1,-1,3]),land=buffer(terrain.arr),moving=gl.createBuffer()
 const count=terrain.arr.length/6
 terrain.arr=[]
 function geometry(buf,n){
   gl.bindBuffer(gl.ARRAY_BUFFER,buf)
   gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12)
   gl.drawArrays(gl.TRIANGLES,0,n)
 }
 return (c,frame,t)=>{
   gl.viewport(0,0,canvas.width,canvas.height)
   gl.clear(gl.DEPTH_BUFFER_BIT)
   gl.disable(gl.DEPTH_TEST);sky(c,t)
   gl.bindBuffer(gl.ARRAY_BUFFER,back);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1)
   gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3)
   gl.enable(gl.DEPTH_TEST);gl.enableVertexAttribArray(1)
   solid(c,t);geometry(land,count)
   gl.bindBuffer(gl.ARRAY_BUFFER,moving)
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(frame.arr),gl.STREAM_DRAW)
   geometry(moving,frame.arr.length/6)
 }
}
