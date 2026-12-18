import {tides,trace,linked,clamp} from './forge-core.js'
import {coast,harbour,beacon,pens,pale,ink,gold,ice,rust,sign,tone} from './forge-art.js'

const tau=Math.PI*2
const knobs=['A','B','Bias']
export function layout(w,h){
 const phone=w<650,short=h<540
 const top=phone?178:short?100:150
 const bottom=h-(phone?159:short?100:151)
 const mid=(bottom+top)/2
 const span=Math.min(w,1300),x=p=>w/2+span*(p-.5)
 const d=bottom-top
 const r=Math.max(31,Math.min(72,d*.17,w*(phone?.108:.068)))
 const dy=Math.max(52,d*.231)
 const wheels=[[x(.156),mid-dy],[x(.156),mid+dy],[x(phone?.605:.525),mid+d*.29]]
 const ends=[0,1].map(i=>[x(phone?.343:.26),wheels[i][1]])
 const ports=[0,1].map(i=>[x(phone?.524:.446),mid+(i?0:-Math.max(51,d*.22))])
 const soma=[x(phone?.654:.527),mid-Math.max(25,d*.11)]
 const gate=[x(phone?.812:.686),soma[1]]
 const light=[x(phone?.89:.853),soma[1]-(phone?65:22)]
 return {w,h,phone,short,top,bottom,mid,x,r,d,wheels,ends,ports,soma,gate,light}
}
export function painter(canvas){
 const world=canvas.getContext('2d',{alpha:false})
 const overlay=document.createElement('canvas'),c=overlay.getContext('2d')
 let stream=null
 const brush=pens(world)
 const bg=document.createElement('canvas')
 const {rect,line,shape,arc,grad,glow,text}=pens(c)
 let geo
 function resize(w,h){
   geo=layout(w,h)
   const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(2350000/(w*h)))
   for(const sheet of [bg,canvas,overlay]){
     sheet.width=Math.round(w*scale);sheet.height=Math.round(h*scale)
     sheet.getContext('2d').setTransform(sheet.width/w,0,0,sheet.height/h,0,0)
   }
   coast(bg.getContext('2d'),w,h)
   return geo
 }
 function paint(g,ui,time,redraw){
   const {w,h,phone,short,r,wheels,ends,ports,soma,gate,light,d}=geo
   const sz=phone?13:short?14:16
   const now=ui.reduce?0:time
   const t=trace(g),phase=ui.phase,active=phase>=0
   const has=linked(g),power=has&&(!active||phase>=4)?t.y:0
   const hits=[]
   world.drawImage(bg,0,0,w,h)
   c.lineJoin='round';c.lineCap='round'
   harbour(world,w,h,now,g.cleared,ui.reduce)
   beacon(world,...light,Math.min(42,r*.62),power,now,ui.reduce)
   function composite(){
     world.drawImage(overlay,0,0,w,h)
     if(!stream)return
     const {x,y,u,v,span,bend,col}=stream
     const a=ui.reduce?.55:ui.fraction,b=1-a
     const cx=x*b**3+3*b*b*a*(x+.38*span)+3*b*a*a*(u-.35*span)+u*a**3
     const cy=y*b**3+3*b*b*a*(y+bend)+3*b*a*a*(v+bend)+v*a**3
     brush.glow(cx,cy,22,col);brush.arc(cx,cy,5,pale)
   }
   // Only rebuild the instrument plate when input or a trace step changes.
   if(!redraw&&has){composite();return null}
   stream=null
   c.clearRect(0,0,w,h)
   function hit(id,title,x,y,width,height,grab=false){
     hits.push({id,title,x:x-width/2,y:y-height/2,width,height,grab})
   }
   function pill(cx,cy,s,col=ink,fg=pale,size=sz,width=0,height=30){
     const len=width||s.length*size*.59+22
     rect(cx-len/2,cy-height/2,len,height,col,height*.35)
     text(s,cx,cy,size,fg,680,'center',len-8)
   }
   function btn(id,label,x,y,width,height=44,fg=pale,col='#112f40',title=label){
     if(ui.hover===id)col=col===gold?'#ffe1a0':'#295260'
     rect(x-width/2,y-height/2+3,width,height,'#02131fbb',10)
     pill(x,y,label,col,fg,sz,width,height)
     hit(id,title,x,y,width,Math.max(44,height))
   }
   const brass=(x,y,R)=>{
     arc(x,y+R*.1,R+2,'#061924bb')
     arc(x,y,R+1,ink)
     arc(x,y,R,grad(y-R,2*R,'#ffe7a9','#ad623e','#694036','#efab5d'))
     arc(x,y,R*.887,'#3d3330')
     arc(x,y,R*.843,grad(y-R,2*R,'#326275','#0e3344','#071d2c'))
     arc(x,y,R*.75,'#527080',1)
   }
   function cable(a,b,col,carrying){
     const [x,y]=a,[u,v]=b,span=Math.abs(u-x),bend=Math.min(46,span*.16)
     for(const [broad,paint,down] of [[14,'#06172299',4],[12,'#071924',0],[7,col,0],[1.6,'#ffffff7a',-2]]){
       c.beginPath();c.moveTo(x,y+down)
       c.bezierCurveTo(x+span*.38,y+bend+down,u-span*.35,v+bend+down,u,v+down)
       c.strokeStyle=paint;c.lineWidth=broad*(phone?.74:1);c.stroke()
     }
     if(carrying)stream={x,y,u,v,span,bend,col}
   }
   const [sx,sy]=soma,[gx,gy]=gate,[lx,ly]=light
   cable(soma,gate,phase===3?gold:'#a48561',phase===3)
   cable(gate,light,power?gold:'#445c65',phase===4&&power>0)
   cable(soma,wheels[2],phase===3?gold:'#aa8058',false)
   for(let i=0;i<2;i++){
     const [x,y]=wheels[i]
     const to=g.links[i]
     cable(wheels[i],ends[i],'#696253',false)
     cable(ports[i],soma,'#627e81',false)
     if(to>=0)cable(ends[i],ports[to],tone(g.weights[i]),phase===i)
     if(ui.drag?.source===i)cable(ends[i],[ui.drag.x,ui.drag.y],gold,false)
     const val=i?t.b:t.a
     if(phase===i||ui.highlight===i||ui.hover==='dial'+i)glow(x,y,r*1.7,'#ffdaa5')
     const pos=[(ends[i][0]+ports[to<0?i:to][0])/2,(y+ports[to<0?i:to][1])/2]
     if(to>=0)pill(pos[0],pos[1]+(to!==i?(i?22:-16):(phone?22:-16)),sign(i?t.q:t.p),phase===i?gold:ink,phase===i?ink:pale,sz,phone?36:60,phone?24:29)
     const [ax,ay]=ends[i]
     const [bx,by]=ports[i]
     if(ui.select===i||(!has&&ui.select<0&&to<0)){
       arc(ax,ay,20+2*Math.sin(now*4),gold,2)
     }
     if(!g.links.includes(i)&&ui.select>=0)arc(bx,by,20+2*Math.cos(now*4),ice,3)
     for(const [ex,ey,on,source] of [[ax,ay,to>=0,true],[bx,by,g.links.includes(i),false]]){
       brass(ex,ey,phone?13:17);arc(ex,ey,phone?8:10,on?ice:source?gold:'#03151d')
       if(!on&&!source)arc(ex,ey,7,ice,1.7)
       if(source)text(on?'✓':String.fromCharCode(65+i),ex,ey,13,ink,800)
     }
     hit('source'+i,(to>=0?'Disconnect ':'Take plug ')+knobs[i],ax,ay,44,44,true)
     hit('port'+i,'Sum socket '+(i+1)+(g.links.includes(i)?' connected':' empty'),bx,by,44,44)
     pill(x,y-r-(short?9:15),knobs[i]+'  =  '+val,ink,pale,sz,phone?78:108,26)
   }
   for(const [i,[x,y]] of wheels.entries()){
     const n=g.weights[i],col=tone(n)
     const R=i===2?r*.92:r
     if(i===2&&(phase===3||ui.highlight===i||ui.hover==='dial2'))glow(x,y,R*1.5,gold)
     c.save();c.translate(x,y)
     for(let j=0;j<16;j++){
       c.rotate(tau/16);rect(-R*.105,-R*1.052,R*.21,R*.24,'#624b3c',3)
     }
     c.restore()
     brass(x,y,R)
     for(let k=-3;k<=3;k++){
       const a=-Math.PI/2+k*.698
       const dx=Math.cos(a),dy=Math.sin(a)
       line([[x+dx*.68*R,y+dy*.68*R],[x+dx*.809*R,y+dy*.809*R]],n===k?gold:'#839695',n===k?4:2)
       if(n===k)arc(x+dx*.64*R,y+dy*.64*R,R*.082,gold)
     }
     text(sign(n),x,y,R*.58,col,790,'center',1.1*R,true)
     if(i===2)pill(x,y+R*.57,'BIAS',ink,gold,Math.max(10,R*.21),R*1.48,Math.max(16,R*.32))
     for(const k of [-1,1]){
       const dx=Math.max(22,R*.62)
       const tx=x+k*dx,ty=y+R*.61+(i===2?6:0)
       arc(tx,ty,phone?14:16,ink);arc(tx,ty,phone?13:15,'#c4975b',1.5)
       text(k<0?'−':'+',tx,ty-1,21,gold,700)
       hit((k===1?'inc':'dec')+i,(k===1?'Raise ':'Lower ')+knobs[i]+', currently '+n,tx,ty,44,44)
     }
     hit('dial'+i,knobs[i]+' '+n+'. Drag vertically or use arrow keys',x,y-R*.24,Math.max(44,R*1.5),Math.max(40,R*.86),true)
   }
   const rad=r*.73
   brass(sx,sy,rad)
   text('Σ',sx,sy,rad*1.07,phase===2?gold:pale,750)
   pill(sx,sy-rad-15,has?'Σ '+sign(t.s):'SUM',ink,phase===2?gold:pale,sz,phone?56:80,25)
   hit('inspect','Inspect a magnified calculation',sx,sy,Math.max(41,rad*1.5),Math.max(44,rad*1.6))
   const gateR=phone?16:Math.min(28,r*.47)
   rect(gx-gateR,gy-gateR,gateR*2,gateR*2,ink,6)
   line([[gx-gateR*.58,gy+7],[gx,gy+7],[gx+gateR*.62,gy-8]],power?ice:rust,3)
   if(!power)line([[gx-6,gy-9],[gx+6,gy-9]],rust,2)
   pill(gx,gy+gateR+14,'ReLU',ink,pale,phone?12:15,phone?48:64,24)
   pill(phone?lx:lx+4,phone?gy+gateR+45:ly+65,has?'Lamp '+power:'Off','#082333',power?gold:pale,sz,phone?69:96)
   // Station name and instruments.
   const pad=phone?12:Math.min(34,w*.035),top=short?23:31
   const f=phone?17:short?20:25
   for(let i=0;i<3;i++)line([[pad+i*7,top+9],[pad+6+i*7,top-8]],i===2?pale:gold,4)
   text('Beacon Forge',pad+30,top,f,pale,760,'left')
   if(w>850)text('SIGNAL ISLES    /    NEURON  01',pad+222,top,13,ice,700,'left',340,true)
   const unit=phone?46:75
   for(const [i,id,label,tiny] of [[0,'pause','Pause','Ⅱ'],[1,'mute',ui.muted?'Muted':'Sound',ui.muted?'Off':'♪'],[2,'help','Guide','?']]){
     btn(id,phone?tiny:label,w-pad-unit*(.5+i),top,unit-4,short?32:37,pale,'#0b293ae6',label)
   }
   const message=ui.message||(!has?'Connect A and B to the two empty rings.':'Tune both wheels and bias for every tide.')
   const msgY=short?58:phone?73:78
   const title=g.level?'Storm channel':'Harbour lights'
   if(!short){
     c.shadowBlur=8;c.shadowColor='#081621'
     text((g.level?'02':'01')+'  /  '+title,pad,msgY,phone?19:26,pale,770,'left',phone?w-40:w*.5)
     c.shadowBlur=0
   }
   const yy=short?msgY+9:msgY+28
   const max=phone?w-2*pad:w*.49
   rect(pad-5,yy-16,max+6,32,'#0b2839dd',7)
   text(message,pad+3,yy,phone?14:sz,ui.error?gold:pale,620,'left',max-9)
   const jobs=tides(g),gap=5
   const tw=Math.min(phone?83:111,((phone?w-2*pad:w*.46)/jobs.length)-gap)
   const off=phone?w/2-jobs.length*(tw+gap)*.5:w-pad-jobs.length*(tw+gap)
   for(const [i,[a,b,y]] of jobs.entries()){
     const x=off+(tw+gap)*(i+.5),cy=phone?148:short?66:102
     const selected=i===g.tide
     const mark=ui.marks[i]===true?'✓':ui.marks[i]===false?'×':String(i+1)
     const bg=selected?gold:'#0c2a3bf2'
     const fg=selected?ink:pale
     rect(x-tw/2,cy-22,tw,44,bg,8)
     text((mark===String(i+1)?'':mark+' ')+'A'+a+'  B'+b,x,cy-9,phone?12:13,selected?ink:ice,700,'center',tw-5,true)
     text('Goal '+y,x,cy+8,phone?14:16,fg,700)
     hit('tide'+i,'Tide '+(i+1)+'  A '+a+' B '+b+'  Target '+y,x,cy,tw,44)
   }
   const base=h-(short?77:phone?132:113),scale=phone?15:short?17:22
   const detail=has?['A  '+t.a+' × '+sign(g.weights[0])+' = '+sign(t.p),'B  '+t.b+' × '+sign(g.weights[1])+' = '+sign(t.q),'Sum  '+sign(t.p)+' + ('+sign(t.q)+') = '+sign(t.s),'Bias  '+sign(t.s)+' + ('+sign(g.weights[2])+') = '+sign(t.z),'ReLU('+t.z+') = '+t.y]:[]
   const eq=active?detail[phase]:has?'ReLU('+t.p+' '+(t.q<0?'− ':'+ ')+Math.abs(t.q)+' '+(g.weights[2]<0?'− ':'+ ')+Math.abs(g.weights[2])+') = '+t.y:'A × gain + B × gain + bias'
   pill(w/2,base,eq,'#061c29ef',active?ice:pale,scale,Math.min(w-22,480),short?32:43)
   if(g.cleared){pill(w/2,short?base:base-46,g.level?'CHANNEL RESTORED':'HARBOUR RESTORED',gold,ink,sz,phone?210:242,32)}
   const controls=[['undo','Undo'],['back','‹ Step'],['next','Step ›'],['hint','Hint'],['run',g.cleared?(g.level?'Replay':'Storm run'):ui.running?'Hold':active&&ui.marks.length?'Resume':'Send pulse']]
   const cy=h-(short?32:47)
   if(phone){
     const bw=(w-30)/4
     controls.slice(0,4).forEach(([id,s],i)=>btn(id,s,15+bw*(i+.5),h-86,bw-4,39))
     btn('run',controls[4][1],w/2,h-34,w-30,46,ink,gold)
   }else{
     const bw=Math.min(120,(w-160)/5),x=w/2-(bw*4+150)*.5
     controls.forEach(([id,s],i)=>btn(id,s,x+bw*i+(i===4?79:bw/2),cy,i===4?150:bw-7,short?40:48,i===4?ink:pale,i===4?gold:'#183f4e'))
   }
   composite()
   return hits
 }
 return {paint,resize}
}
