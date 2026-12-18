import {clamp} from './forge-core.js'
const tau=Math.PI*2
export const pale='#fff4d2'
export const ink='#092433'
export const gold='#ffcc79'
export const ice='#77f4d8'
export const rust='#ff9066'
export const sign=n=>n<0?'−'+(-n):n>0?'+'+n:'0'
export const tone=n=>n>0?ice:n<0?rust:pale
export function pens(c){
 const fill=v=>{c.fillStyle=v;c.fill()}
 function rect(x,y,w,h,col,r=0){
   if(!r){c.fillStyle=col;c.fillRect(x,y,w,h);return}
   c.beginPath();c.roundRect(x,y,w,h,r);fill(col)
 }
 function line(ps,color,width=1,closed=false){
   c.beginPath();for(const [x,y] of ps)c.lineTo(x,y)
   if(closed){c.closePath();fill(color)}
   else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 }
 const shape=(ps,color)=>line(ps,color,1,true)
 function arc(x,y,r,col,stroke=0,a=0,b=tau){
   c.beginPath();c.arc(x,y,Math.max(.1,r),a,b)
   if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else fill(col)
 }
 function grad(y,h,...colors){
   const p=c.createLinearGradient(0,y,0,y+h)
   colors.forEach((s,i)=>p.addColorStop(i/(colors.length-1),s))
   return p
 }
 function glow(x,y,r,col){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');arc(x,y,r,g)
 }
 function text(str,x,y,sz,col=pale,bold=650,align='center',cap=1500,mono=false){
   c.font=bold+' '+sz+'px '+(mono?'Consolas, monospace':'"Segoe UI",system-ui,sans-serif')
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(str,x,y,cap)
 }
 return {rect,line,shape,arc,grad,glow,text}
}

// Build the distant coast once at display scale. Everything is geometric.
export function coast(c,w,h){
 const {rect,shape,arc,grad,glow,line}=pens(c)
 const horizon=h*.635,px=w*.73,py=h*.345
 let state=1848
 const rand=()=>((state=state*16807%2147483647)/2147483647)
 rect(0,0,w,horizon+1,grad(0,horizon,'#245373','#639498','#ffb579','#ffe3a1'))
 glow(px,py,h*.38,'#ffcf76e3')
 arc(px,py,Math.min(h*.098,w*.115),'#fff3bb')
 for(let j=0;j<30;j++){
   const x=w*rand(),y=h*(.15+.29*rand()),s=12+w*.12*rand()
   shape([[x-s,y],[x-s*.4,y-2],[x,y-4],[x+s*.39,y-3],[x+s,y],[x+.13*s,y+2]],'#ffe3b552')
 }
 for(let j=0;j<3;j++){
   const base=horizon-h*.052*(2-j)
   const ridge=[]
   const n=61
   for(let i=0;i<=n;i++){
     const x=i/n
     const ht=.025+.19*Math.pow(Math.abs(x-.7),1.3)+.08*(.5+.5*Math.sin(x*13+j*4))+.052*rand()
     ridge.push([w*x,base-h*ht*(1.38-j*.36)])
   }
   shape([[0,horizon],...ridge,[w,horizon]],['#aa8583','#776f78','#39586a'][j])
   if(j===2)for(let i=0;i<180;i++){
     const [x,y]=ridge[~~(rand()*n)]
     const s=h*(.006+.036*rand()),a=x+rand()*w/n
     shape([[a-s*.28,y+8],[a,y-s],[a+s*.27,y+8]],'#395869')
   }
 }
 rect(0,horizon,w,h-horizon,grad(horizon,h-horizon,'#549699','#12606b','#0c3548','#071c2b'))
 for(let i=0;i<620;i++){
   const y=rand(),x=rand()*w,b=Math.abs(x-px)<w*(.034+y*.16)
   rect(x,horizon+y*.36*h,1+rand()*w*.041,.7+y*1.8,b?'#ffd485aa':'#afdcd83b')
 }
 for(const [x,y,k] of [[w*.05,horizon,1],[w*.46,horizon,.46],[w*.99,horizon,.77]]){
   c.save();c.translate(x,y);c.scale(k*h/700,k*h/700)
   for(let i=-3;i<=3;i++)rect(i*27,-38,8,50,'#254859')
   rect(-116,-38,210,11,'#254859')
   shape([[-58,-38],[-41,-230],[-20,-230],[8,-38]],'#254859')
   for(let j=0;j<3;j++)line([[-33,-219+j*49],[-86,-40]],'#254859',3)
   line([[-119,-192],[122,-277],[-35,-249],[-119,-192]],'#234657',5)
   line([[92,-265],[92,-168]],'#334f5c',2);rect(85,-169,14,15,'#c68251')
   c.restore()
 }
 // Foreground gantry and side rails.
 for(const side of [0,1]){
   c.save();if(side){c.translate(w,0);c.scale(-1,1)}
   const thick=Math.min(35,w*.027)
   rect(0,0,thick,h,'#16313f')
   rect(thick*.79,0,thick*.12,h,'#a17c5d')
   for(let y=24;y<h;y+=53)arc(thick*.46,y,2.4,'#88a0a2')
   shape([[0,0],[w*.16,0],[0,h*.41]],'#163341')
   line([[0,h*.425],[w*.168,0]],'#1b4350',4)
   c.restore()
 }
 rect(0,0,w,h*.24,grad(0,h*.24,'#061c2a','#0a2632cc','#071c2900'))
 rect(0,h*.68,w,h*.32,grad(h*.68,h*.32,'#061b2600','#061d2b95','#041623'))
}
export function harbour(c,w,h,clock,won,quiet){
 const {line,shape,rect,arc,glow}=pens(c)
 const t=quiet?0:clock
 for(let i=0;i<42;i++){
   const x=((i*73.9+t*6)%w),y=h*(.646+i%12*.012)+Math.sin(i+t)*1.7
   rect(x,y,4+(i%15),1.2,i%2?'#f5eab56e':'#7ceed96b')
 }
 for(let i=0;i<6;i++){
   const x=w*(.5+(i%3)*.047)+Math.sin(.25*t+i)*19,y=h*(.26+i*.018)+Math.cos(i+t*.33)*6
   const d=4+Math.sin(t*3+i)*3
   line([[x-8,y-d],[x-3,y-2],[x,y],[x+4,y-d],[x+8,y-d-1]],'#534954',1.6)
 }
 c.save();c.translate(w*(won?.58+.22*Math.sin(t*.38):.72+.017*Math.sin(t*.48)),h*.728+Math.cos(t*2)*2)
 const scale=clamp(w/1060,.42,1.34)
 c.scale(scale,scale)
 shape([[-55,-12],[55,-12],[39,2],[-39,2]],'#102f41')
 rect(-29,-28,43,16,'#bc7e58');rect(-19,-39,16,11,'#183748')
 rect(-32,-30,49,4,'#183748');rect(-26,-24,8,6,gold);rect(-13,-24,8,6,gold)
 line([[24,-12],[24,-57],[43,-15]],ink,2)
 arc(24,-57,3,gold);glow(24,-57,10,'#ffe393cc')
 line([[-60,3],[43,3]],'#a5e2d9',2)
 c.restore()
}
export function beacon(c,x,y,r,output,t,quiet){
 const {shape,line,arc,rect,grad,glow}=pens(c)
 c.save();c.translate(x,y);c.scale(r/42,r/42)
 const col=output?gold:'#476979'
 if(output){
   const tilt=quiet?0:Math.sin(t*.77)*.085
   c.save();c.rotate(tilt)
   shape([[-9,-6],[-530,-110],[-530,-24],[-9,6]],'#fff59b35')
   c.restore()
   glow(0,0,72+output*17,'#ffca69b8')
 }
 shape([[-22,35],[22,35],[44,233],[-44,233]],grad(35,190,'#ffe1aa','#c68c65','#82625b'))
 for(let j=0;j<3;j++){
   const a=24+j*6,b=50+j*56
   shape([[-a,b],[a,b],[a+3,b+29],[-a-3,b+29]],'#c34e37')
   rect(-6,b+9,12,20,ink,5)
 }
 shape([[9,31],[22,35],[44,234],[21,234]],'#1a34454d')
 rect(-40,22,80,11,ink);rect(-36,19,72,4,'#ffc57a')
 rect(-29,-28,58,47,ink);rect(-23,-22,46,39,col,4)
 for(const dx of [-13,13])rect(dx-1,-24,3,44,'#273c45')
 shape([[-39,-26],[0,-54],[39,-26]],'#a34335')
 line([[-36,-28],[0,-54],[39,-28]],'#5d3432',3)
 rect(-2,-65,4,15,ink);arc(0,-65,4,gold)
 if(output){glow(0,0,44,'#fffcb2');arc(0,0,9,'#fff9cb')}
 c.restore()
}
