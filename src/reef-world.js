import {Mesh,camera} from './reef-gpu.js'
import {ease,clamp,elapsed,bearing,destination} from './reef-core.js'

const steel='234355',dark='102733',rubber='081923',orange='fa772c',ivory='eee8d1'
const yellow='ffc45b',mint='60fff0',pink='ff8a60',tau=Math.PI*2
const pair=[-1,1]
const windmills=[[-18,-16,11],[22,-29,15],[-25,-45,14],[17,-62,11]]
function pine(m,x,y,z,h){
 m.drum(x,y,z,h*.05,h*.04,h*.58,'705440',5)
 m.drum(x,y+h*.15,z,h*.26,0,h*.59,'12625a',6)
 m.drum(x,y+h*.4,z,h*.21,0,h*.62,'208e70',6)
}
function lighthouse(m,x,y,z){
 m.drum(x,y,z,3,2.7,1.2,steel)
 m.drum(x,y+1.2,z,2.2,1.8,4,ivory)
 m.drum(x,y+5.2,z,1.8,1.5,3,'ee5537')
 m.drum(x,y+8.2,z,1.5,1.3,2.4,ivory)
 m.drum(x,y+10.6,z,1.5,2,.6,dark)
 m.drum(x,y+11.2,z,1.1,1.1,1.8,'ffeaae')
 m.drum(x,y+13,z,1.8,.1,1.5,'e84a31')
 m.rod([x,y+14,z],[x,y+16,z],.07,dark)
 for(let i=0;i<10;i++){
   const p=x+1.21*Math.sin(i*tau/10),q=z+1.21*Math.cos(i*tau/10)
   m.rod([p,y+11,q],[p,y+13,q],.055,dark)
 }
}
function crane(m,x,z,s){
 m.drum(x,-1,z,1.9,1.7,1.55,dark)
 m.drum(x,.55,z,1.65,1.55,.25,orange)
 m.box(x,1.6,z,1.8,1.7,1.8,steel)
 m.box(x,2.4,z,2.1,.4,2.1,ivory)
 for(const k of pair){
   const zz=z+.55*k
   m.rod([x,2.45,zz],[x+s*2,5.45,zz],.19,orange)
   m.rod([x+s*.65,2.45,zz],[x+s*2.5,5.45,zz],.12,ivory)
   m.rod([x+s*1.9,5.45,zz],[x-s*4.9,7,zz],.18,orange)
   m.rod([x+s*2.5,5.45,zz],[x-s*4.9,7.65,zz],.12,yellow)
   m.rod([x+s*2.5,5.45,zz],[x+s*1.9,7.7,zz],.08,steel)
   m.rod([x+s*1.9,7.7,zz],[x-s*4.9,7.65,zz],.04,dark)
 }
 m.box(x+2.05*s,5.35,z,1.9,.95,1.75,orange)
 m.box(x+1.95*s,5.6,z,2,.4,1.84,dark)
 m.box(x-4.9*s,7.24,z,.6,1.05,1.6,steel)
 m.rod([x-4.9*s,7.35,z],[x-4.9*s,3.4,z],.045,dark)
 m.box(x-4.9*s,3.35,z,.49,.52,.49,yellow)
}

export function terrain(){
 const m=new Mesh()
 let seed=416
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 function rock(x,z,r,h,green){
   const a=rnd()*.7
   m.drum(x,-1.5,z,r*1.21,r,h*.7+1.5,'324e59',7,a)
   m.drum(x,.7*h,z,r,r*.89,h*.29,'536862',7,a)
   if(green){
     m.drum(x,h*.98,z,r*.96,r*.83,.37,'6ca363',7,a)
     for(let j=0;j<3;j++)pine(m,x+(rnd()-.5)*r,h+.25,z+(rnd()-.5)*r,1.25+rnd()*3)
   }
 }
 for(let i=0;i<57;i++){
   const a=i*tau/57,d=78+rnd()*33
   m.drum(Math.sin(a)*d,-3,Math.cos(a)*d-18,13+rnd()*11,1+rnd()*6,10+rnd()*32,'526784',6,a)
 }
 for(const s of pair){
   for(let i=0;i<32;i++){
     const z=19-rnd()*96
     const x=s*(19+rnd()*16),r=3+rnd()*5
     rock(x,z,r,1.5+(Math.abs(x)-17)*rnd()*1.35,true)
   }
   for(let i=0;i<24;i++){
     const z=10-rnd()*64
     rock(s*(12.5+rnd()*5),z,1+rnd()*1.8,.25+rnd()*2.5,rnd()>.55)
   }
   // Guard the flight corridor with striped channel markers.
   for(let i=0;i<9;i++){
     const z=-9-i*5.8,x=10*s
     m.drum(x,-1.2,z,.69,.47,.96,dark)
     m.drum(x,-.24,z,.47,.31,.66,orange)
     m.drum(x,.42,z,.31,.21,.27,ivory)
     m.drum(x,.69,z,.115,.115,.72,steel)
     m.drum(x,1.41,z,.15,.15,.21,mint)
   }
   for(const z of [-18,-40]){
     m.box(11.55*s,2.5,z,2.1,7.5,2.8,steel)
     m.box(11.55*s,5.6,z,2.14,1,2.84,orange)
     m.box(11.55*s,6.46,z,2.5,.37,3.25,ivory)
     m.box(11.55*s,7.04,z,1.2,.8,1.8,dark)
     for(let j=0;j<4;j++)m.box(11.55*s,1+j*.8,z+1.44,1.35,.15,.1,'73848a')
   }
 }
 for(const [x,z,h] of windmills){
   m.drum(x,-1,z,1.6,.57,h+1,ivory)
   m.drum(x,h-1.4,z,.68,.63,.55,orange)
   m.box(x,h,z,1.8,1.4,3,ivory)
 }
 rock(4,-70,6,3.2,false);lighthouse(m,4,3.2,-70)
 crane(m,-14,-6,-1);crane(m,15,-10,1)
 // Floating pontoons, mounting ribs, brass corner caps and torqued bolts.
 m.box(0,-.53,0,11.15,1.18,11.15,dark)
 m.box(0,.015,0,10.42,.21,10.42,rubber)
 for(const s of pair){
   m.box(5.42*s,-.06,0,.77,1,10.28,steel)
   m.box(0,-.06,5.42*s,10.28,1,.77,steel)
   for(let i=-4;i<=4;i+=2){
     for(const lateral of [true,false]){
       const x=lateral?5.42*s:i,z=lateral?i:5.42*s
       m.box(x,.46,z,lateral?.68:1.86,.13,lateral?1.86:.68,i===0?orange:'657a7b')
       m.box(x,.535,z,lateral?.26:1.25,.07,lateral?1.25:.26,dark)
       m.box(x,.58,z,lateral?.075:.7,.015,lateral?.7:.075,i===0?'ffdda0':'5adbd3',true)
     }
   }
   for(const k of pair){
     const x=5.4*s,z=5.4*k
     m.drum(x,-1.15,z,.97,.85,1.73,steel,8,.39)
     m.drum(x,.58,z,.85,.85,.21,orange,8,.39)
     m.drum(x,.79,z,.61,.6,.17,dark,8)
     m.drum(x,.96,z,.34,.32,.035,ivory,8)
     for(let i=0;i<8;i++)m.drum(x+Math.sin(i*tau/8)*.49,.96,z+Math.cos(i*tau/8)*.49,.055,.05,.05,'81979a',5)
   }
 }
 return m
}

function rotor(m,x,y,z,t,s){
 m.drum(x,y-.3,z,.26,.36,.28,dark,10)
 m.drum(x,y-.05,z,.4,.41,.18,orange,12)
 m.drum(x,y+.13,z,.38,.37,.06,ivory,12)
 m.drum(x,y+.19,z,.33,.33,.012,rubber,12)
 for(let i=0;i<3;i++){
   const a=t*20*s+i*tau/3,u=Math.sin(a)*.315,v=Math.cos(a)*.315
   m.tri([x,y+.21,z],[x+u,y+.21,z+v],[x+u*.81+v*.38,y+.21,z+v*.81-u*.38],'809ca9')
 }
 m.drum(x,y+.21,z,.092,.055,.07,steel,8)
 m.drum(x,y-.34,z,.21,.24,.08,mint,10)
}
function vehicle(m,g,t,y,opening,flight){
 const d=2.94-opening*2.09
 const lean=clamp(g.vx*.014,-.1,.1)
 m.group(g.x,y,g.z,flight?-lean*1.3:0,-lean,()=>{
   for(const s of pair){
     m.box(s*d,0,0,.135,.18,d*2,ivory)
     m.box(0,0,s*d,d*2,.18,.135,ivory)
     m.box(s*d,.102,0,.067,.04,d*1.42,s===1?mint:pink,true)
     m.box(0,.102,s*d,d*1.42,.04,.067,yellow,true)
     if(opening<.9){
       m.box(d*s/3,-.03,0,.048,.076,d*2,'477688')
       m.box(0,-.03,d*s/3,d*2,.076,.048,'477688')
     }
     for(const b of pair){
       m.box(s*d,0,b*(d-.45),.25,.26,.62,steel)
       m.box(s*(d-.42),0,b*d,.59,.26,.26,steel)
       m.box(s*d,.14,b*(d-.49),.19,.05,.33,orange)
       rotor(m,d*s,0,d*b,t,b*s)
     }
   }
   if(opening>.01){
     const k=opening
     m.box(0,0,0,k*1.04,k*.44,k*2.24,dark)
     m.box(0,.23*k,0,k*.95,k*.41,k*1.7,orange)
     m.box(0,.47*k,-.13,k*.66,k*.17,k*.9,'153f52')
     m.box(0,.565*k,-.07,k*.4,.04,k*.25,mint,true)
     m.box(0,.11,1.13,k*.66,.12,.05,mint,true)
     for(const s of pair){
       m.box(.56*s,.12,0,.16,.16,k*1.7,ivory)
       m.rod([.36*s,.27,.72],[.57*s,.79,.98],.052,steel)
     }
   }else{
     // Control pod sits on the near edge. The optical aperture remains clear.
     m.box(0,.04,d,.96,.25,.35,steel)
     m.box(0,.2,d,.78,.09,.32,orange)
     m.box(0,.26,d,.54,.05,.09,mint,true)
   }
 })
}
const tiles=['1a3142','29465a','355569','45687e','577e91','7095a3','86abb1','a2c3c2','c1dcd0','e1edcf']
export function heightFor(g,i){
 return .39+Math.abs(g.cells[i]||0)*.042
}
function board(m,g,t,lift){
 const sw=g.pulse?g.pulse.t:0
 for(let r=0;r<5;r++)for(let c=0;c<5;c++){
   const x=(c-2)*2,z=(r-2)*2
   const ix=(r-1)*3+c-1,inner=r>0&&r<4&&c>0&&c<4
   const response=inner?g.cells[ix]:0
   const h=lift?(inner?.33+(heightFor(g,ix)-.33)*lift:.33-.18*lift):.33
   const col=lift?(inner?(response>0?'177b78':response<0?'a7462d':'506871'):dark):tiles[g.image[r][c]]
   m.box(x,.1+h/2,z,1.95,h-.13,1.95,steel)
   m.box(x,h,z,1.86,.095,1.86,col)
   for(const a of pair)for(const b of pair){
     m.box(x+.8*a,h+.052,z+.8*b,.081,.015,.081,'a8c7bd')
   }
   if(lift&&inner){
     const light=response>0?mint:response<0?pink:ivory
     m.box(x,h+.055,z+.79,1.22,.016,.045,light,true)
     if(g.relays.includes(ix)){
       m.drum(x,h+.05,z,.65,.45,.26,orange,8)
       m.drum(x,h+.31,z,.28,.18,1.34,steel,8)
       m.drum(x,h+1.65,z,.31,.31,.44,light,8)
       m.drum(x,h+2.09,z,.32,.19,.18,dark,8)
     }
   }
 }
 if(g.pulse){
   const z=g.z-2.92+Math.min(1,sw/1.05)*5.84
   m.box(g.x,.47,z,5.85,.07,.063,'c8fff7',true)
 }
}
function hoop(m,x,y,z,light){
 for(let i=0;i<32;i++){
   const a=i*tau/32,b=(i+1)*tau/32
   const p=(t,r)=>[x+r*Math.cos(t),y+r*Math.sin(t),z]
   m.rod(p(a,2.63),p(b,2.63),.25,i%4===0?orange:steel,6)
   m.rod(p(a,2.36),p(b,2.36),.09,light,5,true)
 }
 for(const s of pair){
   m.box(x+s*2.6,y-1.8,z,.46,3.6,.72,steel)
   m.box(x+s*2.6,y-.8,z,.51,.25,.75,ivory)
   m.box(x+s*2.6,y-2.77,z,.96,.43,1.4,orange)
 }
}
export function scene(g,view,w,h){
 const t=g.time,m=new Mesh()
 const intro=view.skip?1:ease(t/2.1)
 const lift=g.mode==='survey'?0:g.mode==='lift'?ease(elapsed(g)/1.35):1
 const launch=g.mode==='launch'?ease(elapsed(g)/2.5):['flight','clear'].includes(g.mode)?1:0
 const fly=launch>.999
 const idle=view.still?0:Math.sin(t*2.6)*.065
 const altitude=.98+lift*1.58+idle+(g.pulse?.18*Math.sin(g.pulse.t*4):0)
 const aspect=w/h,dist=Math.max(16.6,15.8/aspect)*view.zoom
 const yaw=view.yaw+(1-intro)*.47
 const pitch=.31+(view.pitch-.31)*intro
 const biasX=aspect>1.22?-.45:0
 const focusZ=1.03+(aspect<.78?-.38:0)
 const launchZ=g.z+7.5
 const blend=(a,b)=>a+(b-a)*launch
 const eye=[blend(biasX+Math.sin(yaw)*Math.cos(pitch)*dist,g.x*.89),
   blend(.45+Math.sin(pitch)*dist,4.6),
   blend(focusZ+Math.cos(yaw)*Math.cos(pitch)*dist,launchZ)]
 const cam=camera(w,h,eye,yaw*(1-launch),blend(pitch,.235),blend(.94,aspect<.85?1.32:1.02))
 if(g.z>-15)board(m,g,t,lift)
 for(const [x,z,height] of windmills){
   const h=height
   for(let i=0;i<3;i++){
     const a=t*.42+i*tau/3+z
     const u=Math.cos(a),v=Math.sin(a)
     m.tri([x,h,z+1.71],[x+u*5.2,h+v*5.2,z+1.71],[x+u*1.5-v*.59,h+v*1.5+u*.59,z+1.71],ivory)
   }
   m.box(x,h,z+1.68,.66,.66,.5,orange)
 }
 for(let i=0;i<2;i++){
   const gate=destination(g,i)
   if(!gate)continue
   const y=2.56-(i===1?1-launch:0)*6
   hoop(m,gate.x,y,gate.z,i<g.pass?'fff39e':i===0?mint:pink)
   if(launch&&i>=g.pass){
     for(let j=-4;j<=4;j++){
       const a=j*.21+t*1.9
       m.box(gate.x+Math.cos(a)*2.93,y+Math.sin(a)*2.93,gate.z,.14,.14,.14,'ffe598',true)
     }
   }
 }
 vehicle(m,g,t,altitude,lift,fly)
 if(launch>.5){
   for(const s of pair){
     const len=clamp(-g.vz*.24,.3,3)
     m.rod([g.x+s*.84,altitude-.11,g.z+.94],[g.x+s*.84,altitude-.2,g.z+.94+len],.042,mint,5,true)
   }
 }
 return {cam,m,altitude,lift,launch}
}
