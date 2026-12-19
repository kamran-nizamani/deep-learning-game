import * as T from '../engine/three.module.min.js'

export class Assets {
 constructor(scene){
  this.scene=scene
  this.shapes={
   block:new T.BoxGeometry(),
   rock:new T.DodecahedronGeometry(1),
   drum:new T.CylinderGeometry(1,1,1,12),
   taper:new T.CylinderGeometry(.68,1,1,9),
   cone:new T.ConeGeometry(1,1,7),
   hoop:new T.TorusGeometry(1,.065,5,32),
   line:new T.CylinderGeometry(1,1,1,6)
  }
  this.light=new T.MeshBasicMaterial()
  this.hull=new T.MeshLambertMaterial({flatShading:true})
 }
 batch(count=320){
  const scene=this.scene,items=new Map(),node=new T.Object3D(),color=new T.Color()
  const up=new T.Vector3(0,1,0),dir=new T.Vector3()
  const put=(kind,paint,x,y,z,w,h,d,rx=0,ry=0,rz=0,base=null)=>{
   const lit=paint[0]==='!'
   const key=kind+(lit?'+':'')
   let mesh=items.get(key)
   if(!mesh){
    mesh=new T.InstancedMesh(this.shapes[kind],lit?this.light:this.hull,count)
    mesh.count=0;mesh.frustumCulled=false
    scene.add(mesh);items.set(key,mesh)
   }
   node.position.set(x,y,z);node.scale.set(w,h,d)
   if(rx?.isQuaternion)node.quaternion.copy(rx)
   else node.rotation.set(rx,ry,rz,'YXZ')
   node.updateMatrix()
   if(base)node.matrix.premultiply(base)
   if(mesh.count>=count)throw Error('Scene batch full')
   mesh.setColorAt(mesh.count,color.set(lit?paint.slice(1):paint))
   mesh.setMatrixAt(mesh.count++,node.matrix)
  }
  const beam=(color,a,b,r)=>{
   dir.subVectors(b,a)
   put('line',color,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,dir.length(),r,
    node.quaternion.setFromUnitVectors(up,dir.normalize()))
  }
  return {put,beam,clear(){for(const m of items.values())m.count=0},
   commit(){for(const m of items.values()){
    for(const a of [m.instanceMatrix,m.instanceColor]){
     a.clearUpdateRanges();a.addUpdateRange(0,m.count*a.itemSize);a.needsUpdate=m.count>0
    }
   }}}
 }
 dispose(){
  const used=new Set([this.hull,this.light,...Object.values(this.shapes)])
  this.scene.traverse(o=>{
   if(o.isInstancedMesh)o.dispose()
   if(o.material)used.add(o.material)
   if(o.geometry)used.add(o.geometry)
  })
  for(const o of used)o.dispose()
  this.scene.clear()
 }
}

const vertexShader=`
varying vec3 v;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 v=p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const shared=`
varying vec3 v;
uniform float time;
uniform float storm;
uniform vec3 boat;
const vec3 sun=vec3(.394,.154,-.906);
vec3 haze(){return mix(vec3(1.,.79,.58),vec3(.77,.51,.64),storm);}
`
// These unlit shaders write display-referred gradients, including distance haze.
export function ocean(scene){
 const uniforms={time:{value:0},storm:{value:0},boat:{value:new T.Vector3()}}
 const sky=new T.Mesh(new T.SphereGeometry(190,32,18),new T.ShaderMaterial({
  uniforms,side:T.BackSide,depthWrite:false,vertexShader,fragmentShader:shared+`
  void main(){
   vec3 ray=normalize(v-cameraPosition);
   float h=max(0.,ray.y);
   vec3 top=mix(vec3(.066,.39,.70),vec3(.06,.09,.27),storm);
   vec3 mid=mix(vec3(.42,.81,.91),vec3(.31,.29,.57),storm);
   vec3 c=mix(haze(),mid,smoothstep(.0,.32,h));
   c=mix(c,top,smoothstep(.17,.82,h));
   float d=length(ray-sun);
   c+=vec3(.45,.23,.045)*exp(-6.*d);
   c=mix(c,vec3(1.,.98,.79),1.-smoothstep(.061,.064,d));
   gl_FragColor=vec4(c,1.);
  }`}))
 sky.renderOrder=-10;scene.add(sky)
 const sea=new T.Mesh(new T.PlaneGeometry(280,280),new T.ShaderMaterial({
  uniforms,vertexShader,fragmentShader:shared+`
  float wave(vec2 q){
   return sin(q.x*1.5+sin(q.y*3.-time)+time)*.36+sin(q.y*4.+q.x+time*1.4)*.31
    +sin(q.x*3.7-q.y*6.1-time*.8)*.18+sin(11.*q.y+sin(q.x*5.+time))*0.15;
  }
  void main(){
   vec2 p=v.xz;
   float d=length(cameraPosition-v);
   float s=wave(p*.67);
   float w=wave(p*1.8+vec2(.0,s*.56));
   vec3 view=normalize(cameraPosition-v);
   vec3 n=normalize(vec3(.12*s,1.,.17*w+.09*s));
   float light=pow(max(0.,dot(reflect(-view,n),sun)),90.);
   float depth=smoothstep(7.,37.,length(p*vec2(1.,.74))+s);
   vec3 c=mix(vec3(.05,.69,.72),vec3(.025,.27,.46),.24+.76*depth);
   c+=.043*floor(2.*s+.8*w);
   c+=.18*smoothstep(.69,.81,w+.18*s);
   float wall=1.-smoothstep(0.,9.,abs(p.y+25.)+w*1.8);
   c*=1.-.37*wall;
   float stripes=abs(abs(p.x+s*.9)-6.6);
   c+=vec3(.39,.16,.03)*(1.-smoothstep(.0,1.4,stripes))*wall;
   c*=.8+.2*smoothstep(0.,6.,18.-abs(p.x)+w);
   c*=mix(vec3(1.),vec3(.85,.65,.86),storm);
   c+=vec3(1.,.78,.32)*(light*1.08+.09*pow(1.-abs(view.y),3.));
   c=mix(c,haze(),smoothstep(30.,123.,d)*.94);
   vec2 delta=p-boat.xz;
   c*=1.-.42*(1.-smoothstep(.5,2.,length(delta)));
   gl_FragColor=vec4(c,1.);
  }`}))
 sea.rotation.x=-Math.PI/2;scene.add(sea)
 return uniforms
}
