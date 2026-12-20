import * as T from '../engine/three.module.min.js'
import {V,box,rod,group,cyl,lamp,rand,iron,brass,green,hemp,batch,ring,shadow} from './tide-kit.ts'
import {tau} from './tide-clock.ts'
export const arc=4.48,rise=1.06
export const stair=(a:number,r=2.2,h=0)=>V(1.1-r*Math.cos(a),a*rise+h,3.85-r*Math.sin(a))
export function tower(scene:any){
 const g=group(scene),base=group(scene)
 const warm=(x:number,y:number,z:number,p:number,d:number)=>{const l=new T.PointLight(0xffad5e,p,d,1.5);l.position.set(x,y,z);scene.add(l);return l}
 const woods=['oak:72412a','oak:825337','oak:67412f','oak:764932']
 const stone=['stone:606469','stone:706e65','stone:66655e','stone:5a6261']
 function plank(x1:number,x2:number,z:number,y=0){
  const n=Math.ceil((x2-x1)/3.6),step=(x2-x1)/n
  for(let i=0;i<n;i++){
   const x=x1+(i+.5)*step
   box(g,woods[Math.floor(rand()*4)],x,y-.104,z,step-.009,.2,.322)
   for(const s of [-1,1])cyl(g,iron,x+s*(step*.5-.08),y,z,.015,.008,false,6)
  }
 }
 for(let i=0;i<42;i++){
  const z=3.68-i*.33
  plank(-5.8,5.8,z)
 }
 for(let i=0;i<10;i++){
  const z=4.01+i*.33
  plank(-5.8,-2.25,z);plank(4.42,5.8,z)
 }
 // Cut a circular stairwell out of the upper landing. The last course is open to the lantern room.
 for(let j=0;j<18;j++){
  const y=-.23-j*.43
  for(let i=0;i<28;i++){
   const a=tau*(i+j%2*.5)/28
   if(Math.abs(a-3.815)<.225&&j>=3&&j<=6)continue
   const v=stair(a,3.58)
   box(base,stone[Math.floor(rand()*4)],v.x,y,v.z,.48,.424,.808,-a)
  }
 }
 // Recessed, riveted porthole and a storm-lit, curved handrail.
 const port=group(base,...stair(3.815,3.175).setY(-2.165).toArray() as [number,number,number])
 port.rotation.y=Math.PI/2-3.815
 const plate=new T.Shape()
 plate.moveTo(-1.24,-.9);plate.lineTo(-1.24,.9);plate.lineTo(1.24,.9);plate.lineTo(1.24,-.9);plate.closePath()
 const hole=new T.Path();hole.absarc(0,0,.615,0,tau,false);plate.holes.push(hole)
 port.add(new T.Mesh(new T.ShapeGeometry(plate,36),new T.MeshPhongMaterial({color:0x263333,side:T.DoubleSide})))
 ring(port,iron,0,0,0,.76,.15)
 ring(port,brass,0,0,.11,.664,.055)
 ring(port,green,0,0,.068,.599,.034)
 for(let i=0;i<16;i++)cyl(port,brass,.789*Math.sin(i*tau/16),.789*Math.cos(i*tau/16),.154,.03,.04,true,6)
 for(const d of [-1,1])box(port,iron,d*.22,0,0,.026,1.2,.046)
 box(port,brass,0,.02,0,1.34,.03,.036)
 for(let i=0;i<36;i++){
  const a=-arc*i/36
  rod(base,hemp,stair(a,3.03,.88),stair(a-arc/36,3.03,.88),.041)
  if(i%3===0)rod(base,iron,stair(a,3.03,.88),stair(a,3.38,.8),.038)
 }
 cyl(base,'stone:303636',1.1,-4.1,3.85,1.08,8.14)
 for(let j=0;j<12;j++)cyl(base,j%3?iron:brass,1.1,-.21-j*.54,3.85,1.11,.064)
 const steps=32
 for(let i=0;i<=steps;i++){
  const a=-arc*i/steps,p=stair(a)
  if(i){
   box(base,woods[i%4],p.x,p.y-.105,p.z,2.21,.2,.43,-a)
   const e=stair(a-.063)
   box(base,brass,e.x,p.y-.013,e.z,2.22,.035,.044,-a)
  }
  const v=stair(a,1.31)
  if(i%2===0){
   cyl(base,iron,v.x,v.y+.48,v.z,.035,1)
   cyl(base,brass,v.x,v.y+.91,v.z,.058,.083)
  }
  if(i){
   const b=-arc*(i-1)/steps
   for(const h of [.45,1])rod(base,h===1?brass:iron,stair(a,1.31,h),stair(b,1.31,h),h===1?.055:.023)
  }
 }
 for(const a of [-3.17,-1.48,-.22]){
  const v=stair(a,3.01,1.95)
  lamp(base,v.x,v.y,v.z,1.38)
  const u=stair(a,3.31,1.93)
  rod(base,iron,u,v.clone().add(V(0,.21,0)),.04)
  warm(v.x,v.y,v.z,5,5.4)
 }
 // Rough masonry courses, storm shutters and a ring of bolted lintels.
 for(const side of [-1,1]){
  for(let j=0;j<12;j++)for(let i=0;i<10;i++){
   if(j>=3&&j<9&&i>=2&&i<=6)continue
   box(g,stone[(j+i)%4],side*5.91,j*.49+.23,-4.5+i*1.23,.42,.48,1.22)
  }
  for(let i=0;i<8;i++){
   box(g,iron,side*5.69,3,-2.7+i*.88,.115,3.2,.072)
   box(g,woods[1],side*5.55,2.89,-4.65+i*1.54,.33,5.82,.25)
  }
  for(const y of [1.49,3.13,4.45])box(g,green,side*5.61,y,.28,.17,.12,6.35)
  for(let j=0;j<13;j++)for(let i=0;i<5;i++)box(g,stone[(j+i)%4],side*(.61+i*1.21),j*.48+.23,7.35,1.2,.474,.45)
  for(let i=0;i<4;i++)box(g,woods[i],side*(.82+i*1.56),2.9,7.03,.24,5.8,.35)
 }
 for(let i=0;i<19;i++){
  const x=(i-9)*.66
  if(x>.64&&x<3.25)continue
  box(g,green,x,2.93,-4.89,.065,5.9,.113)
  box(g,iron,x,.36,-4.91,.66,.73,.19)
  for(const y of [.79,1.95,3.7,5.01])box(g,brass,x,y,-4.89,.68,.057,.105)
 }
 for(const x of [-5.54,-3.5,-.28,.72,3.20,5.57]){
  box(g,woods[2],x,2.85,-4.77,.26,5.8,.32)
  for(const y of [.25,2.72,4.52])box(g,brass,x,y,-4.77,.31,.14,.38)
 }
 box(g,woods[2],1.96,3.48,-4.8,2.27,.26,.41)
 for(const x of [.85,3.08])rod(g,woods[2],V(x,2.72,-4.8),V(x+(x<1?.52:-.52),3.4,-4.8),.108)
 for(let i=0;i<20;i++)box(g,woods[2],0,5.94,-4.72+i*.626,12,.18,.62)
 for(let i=0;i<8;i++)box(g,woods[1],0,5.68,-4.62+i*1.53,12,.4,.26)
 for(const x of [-3.87,.38,3.82]){
  const z=x<0?-.3:-4.2
  cyl(g,iron,x,4.31,z,.014,2.67,false,8)
  lamp(g,x,2.79,z,1.42)
 }
 warm(.38,2.69,-3.96,7,6)
 warm(-3.87,2.8,-.28,10,5.8)
 // Balcony rails and the rear stairwell guard.
 function rail(x1:number,z1:number,x2:number,z2:number,n:number,h=.92){
  for(let i=0;i<=n;i++){
   const x=x1+(x2-x1)*i/n,z=z1+(z2-z1)*i/n
   cyl(g,iron,x,h*.5,z,.047,h)
   cyl(g,brass,x,h,z,.071,.084)
   cyl(g,iron,x,.08,z,.09,.16)
  }
  for(const y of [.33,h])rod(g,y===h?brass:iron,V(x1,y,z1),V(x2,y,z2),y===h?.049:.026)
 }
 rail(.2,3.86,4.52,3.86,5);rail(-2.22,3.85,-2.22,7,4)
 rail(-5.62,-9.88,5.62,-9.88,10)
 for(const side of [-1,1])rail(side*5.62,-9.88,side*5.62,-4.86,5)
 for(let i=0;i<3;i++){
  const x=-4.78+i*.74,z=1.36-i*.4
  cyl(g,woods[i],x,.61,z,.49,1.21,false,14)
  for(const y of [.12,.93,1.16])cyl(g,iron,x,y,z,.5,.08,false,14)
  for(let j=0;j<5;j++)ring(g,hemp,x,1.22+j*.048,z,.3-j*.009,.03,true,24)
  shadow(g,x,.01,z,1.72,1.72)
 }
 for(const x of [-3.45,3.52]){
  for(let i=0;i<15;i++)ring(g,iron,x,5.55-i*.142,1.72,.094,.014,i%2===1,12)
 }
 batch(base);batch(g)
 scene.add(new T.HemisphereLight(0xa6d0ff,0x93826c,.79))
 return warm(-.8,2.38,2.3,5.2,4.8)
}
