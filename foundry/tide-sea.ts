import * as T from '../engine/three.module.min.js'
import {Clock,tau,clamp} from './tide-clock.ts'
import {mesh,group,box,cyl,glow,rand,batch,black,white} from './tide-kit.ts'
const common=`
varying vec3 pos;
uniform float time,bolt,beam,power,reply,dawn;
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 f=fract(p),u=f*f*(3.-2.*f),i=floor(p);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float fbm(vec2 p){
 float s=0.,a=.52;
 for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.51;}
 return s;
}
`
const vert=`varying vec3 pos;void main(){
 vec4 w=modelMatrix*vec4(position,1.);pos=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
}`
const sky=common+`void main(){
 vec3 d=normalize(pos-cameraPosition);
 float h=max(.0,d.y);
 vec2 uv=d.xz/(.29+h)*1.7+vec2(.023*time,0.);
 float c=fbm(uv+1.4*fbm(uv*1.6-time*.012));
 float m=distance(d,normalize(vec3(-.46,.31,-1.)));
 float a=exp(-m*3.);
 vec3 base=mix(vec3(.25,.39,.45),vec3(.018,.046,.083),min(h*1.8,1.));
 vec3 col=base*(.55+.84*c)+a*vec3(.41,.54,.59);
 col+=vec3(.78,.87,.9)*(1.-smoothstep(.043,.045,m))+.28*exp(-19.*m);
 col*=1.-smoothstep(.27,.73,c)*.74;
 col+=bolt*vec3(.45,.64,.82)*(.7-c)*2.2;
 col=mix(vec3(.21,.33,.38)+bolt*.17,col,smoothstep(-.15,.14,d.y));
 col+=dawn*vec3(1.,.48,.19)*exp(-5.*h)*(.18+c*.78);
 gl_FragColor=vec4(col,1.);
}`
const water=common+`void main(){
 vec3 d=normalize(pos-cameraPosition);
 vec2 p=pos.xz;
 float w=fbm(p*vec2(.6,2.2)+vec2(time*.35,time*.77));
 float v=noise(p*vec2(2.,8.)+time+w*3.);
 float crest=smoothstep(.72,.91,.45*v+.65*w);
 float moon=pow(max(0.,dot(normalize(d.xz),normalize(vec2(-.46,-1.)))),30.);
 float sweep=pow(max(0.,dot(normalize(p-vec2(-1.,0.)),vec2(-sin(beam),-cos(beam)))),120.)*power;
 vec3 col=vec3(.027,.075,.094)+vec3(.16,.32,.36)*w*w+(moon+.16+bolt)*crest*vec3(.56,.76,.87)+vec3(1.,.79,.42)*sweep*(crest+.14);
 col+=vec3(1.,.64,.23)*reply*pow(max(0.,-d.z),150.)*(crest+w*w*.63);
 col=mix(col,vec3(.21,.33,.38),smoothstep(28.,160.,length(p)));
 col+=dawn*vec3(.64,.33,.16)*(.22+crest+w*.19);
 gl_FragColor=vec4(col,1.);
}`
const shaft=common+`varying_unused
void main(){
 vec3 delta=pos-vec3(-1.,3.05,0.);
 float l=length(delta);
 vec3 dir=vec3(-sin(beam),-.095,-cos(beam));
 vec3 v=normalize(pos-cameraPosition);
 float side=abs(dot(normalize(cross(dir,v)+vec3(.00001)),delta))/(.26+l*.077);
 float soft=(1.-smoothstep(.1,1.,side))*smoothstep(.2,1.1,l)*(1.-smoothstep(32.,84.,l));
 gl_FragColor=vec4(vec3(1.,.86,.55),power*soft*(.32+.62*exp(-l*.065))*(.61+.55*noise(pos.xz*.44+time*.64)));
}`.replace('varying_unused','')
export class Sea{
 u={dawn:{value:0},reply:{value:0},time:{value:0},bolt:{value:0},beam:{value:0},power:{value:0}}
 shaft;lamp;halo;heart;rain;rainPositions;fog:any[]=[];blink;sun;windows:any[]=[]
 constructor(scene:any){
  const shader=(fragmentShader:string,extra={})=>new T.ShaderMaterial({uniforms:this.u,vertexShader:vert,fragmentShader,...extra})
  const skybox=mesh(scene,new T.SphereGeometry(192,40,24),shader(sky,{side:T.BackSide,depthWrite:false}))
  skybox.renderOrder=10
  const sea=mesh(scene,new T.PlaneGeometry(360,360),shader(water),0,-10.5,0);sea.rotation.x=-Math.PI/2;sea.renderOrder=5
  this.shaft=group(scene,-1,3.05,0)
  const cone=new T.CylinderGeometry(.24,6.7,84,32,1,true)
  cone.translate(0,-42,0);cone.rotateX(Math.PI/2)
  const ray=mesh(this.shaft,cone,shader(shaft,{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}))
  ray.rotation.x=-.095;ray.renderOrder=2
  const village=group(scene)
  const far=new T.MeshBasicMaterial({color:0x203c48}),mid=new T.MeshBasicMaterial({color:0x122833}),near=new T.MeshBasicMaterial({color:0x0c1b23})
  const rock=new T.DodecahedronGeometry(1,1)
  const position=rock.getAttribute('position')
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
   const scale=1+.113*Math.sin(24*x+y*18+z*14)
   position.setXYZ(i,x*scale,y*scale,z*scale)
  }
  rock.computeVertexNormals()
  for(let i=0;i<96;i++){
   const x=rand()*210-105,d=rand()*60+61,y=rand()*8+Math.min(14,Math.abs(x)*.35)
   const m=mesh(village,rock,d>94?far:mid,x,-13,-d);m.scale.set(3+rand()*10,y,7);m.rotation.z=rand()*.6
  }
  const roofGeo=new T.ConeGeometry(1.9,1.25,4)
  for(let i=0;i<50;i++){
   const x=rand()*50-25
   const m=mesh(village,rock,near,x,-11,-61+rand()*9)
   m.scale.set(3+rand()*4,3.6+rand()*1.6,3+rand()*3)
   const rise=rand()*1.56
   const roof=mesh(village,roofGeo,near,x,-4.68+rise,-61-i%3)
   roof.rotation.y=.785
   box(village,'flat:34434a',x,-6+rise*.5,-61-i%3,2.35,2.55+rise,2.35)
   if(i%3===0)this.windows.push(box(scene,'lit:ffb34b',x,-5.55+rise,-59.75-i%3,.28,.38,.15))
  }
  for(let i=0;i<26;i++){
   const a=(i%2?1:-1)*(10+rand()*23)
   const m=mesh(village,rock,near,a,-13,-15-rand()*29);m.scale.set(1+rand()*4,5+rand()*8,4);m.rotation.z=a*.013
  }
  cyl(village,'flat:7c827e',2,-5.1,-55,.84,6.6,false,10)
  cyl(village,black,2,-1.94,-55,1.32,.23)
  cyl(village,black,2,-.44,-55,1.16,.24)
  cyl(village,black,2,.12,-55,.09,1.2)
  for(const x of [-.72,.72])cyl(village,black,2+x,-1.2,-55,.07,1.47)
  this.lamp=cyl(scene,white,2,-1.2,-55,.72,1.12)
  this.heart=glow(scene,2,-1.2,-53.7,8,0xffe9a8)
  this.halo=glow(scene,2,-1.2,-53.6,26,0xff922a)
  this.blink=glow(scene,2,.7,-54.7,2.7,0xff5920)
  batch(village)
  this.sun=new T.DirectionalLight(0xa4dfff,1.38);this.sun.position.set(-6,8,-10);scene.add(this.sun)
  for(let i=0;i<12;i++)this.fog.push(glow(scene,rand()*95-47,-6+rand()*7,-28-rand()*38,35+rand()*26,0x86aab2,.12))
  const geometry=new T.BufferGeometry(),a=new Float32Array(1200*6)
  for(let i=0;i<a.length;i+=6){
   a[i]=rand()*40-20;a[i+1]=rand()*22-11;a[i+2]=rand()*22-26
   a[i+3]=a[i]-.13;a[i+4]=a[i+1]+.54;a[i+5]=a[i+2]-.04
  }
  this.rainPositions=new T.BufferAttribute(a,3)
  geometry.setAttribute('position',this.rainPositions)
  this.rain=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xc1def6,transparent:true,opacity:.24,depthWrite:false}))
  this.rain.frustumCulled=false;scene.add(this.rain)
 }
 update(c:Clock,dt:number,reduce:boolean){
  const t=c.time,since=t-c.answer
  this.u.time.value=t
  const f=t%14.9
  const strike=reduce?0:Math.max(0,1-Math.abs(f-4)*6, .6-Math.abs(f-4.31)*8)
  this.u.bolt.value=strike;this.sun.intensity=1.48+strike*4
  this.u.beam.value=this.shaft.rotation.y=c.lens*tau-.0545
  this.u.power.value=c.power
  this.shaft.visible=c.power>.012
  const fire=c.won?clamp(since*4,0,1)*(since<2.5?(.14+.86*Math.pow(Math.cos(since*3),2)):.84+.12*Math.cos(t*3)):0
  this.u.reply.value=fire;this.lamp.visible=!!fire;this.heart.material.opacity=fire*2;this.halo.material.opacity=fire
  this.blink.material.opacity=0
  this.windows.forEach((w,i)=>w.visible=c.won&&since>1+i*.095)
  this.fog.forEach((m,i)=>m.position.x+=dt*.62*(i%2?1:-1)*Math.cos(t*.11+i))
  const a=this.rainPositions.array
  for(let i=0;i<a.length;i+=6){
   a[i+1]-=dt*12;a[i]+=dt*3
   if(a[i+1]<-11){a[i+1]+=22;a[i]=rand()*40-20}
   a[i+3]=a[i]-.13;a[i+4]=a[i+1]+.54
  }
  this.rainPositions.needsUpdate=true
 }
}
