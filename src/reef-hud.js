import {clamp,ease,signed,mapped,elapsed,destination,bearing,docked,duration} from './reef-core.js'
import {heightFor} from './reef-world.js'

const white='#fff8e6',blue='#70f4e0',gold='#ffca6d',red='#ff9567',gray='#b4cfd7',dark='#071b27'
const mono='Consolas, "Courier New", monospace'
const sans='"Segoe UI", system-ui, sans-serif'
const tau=Math.PI*2
export function paint(ctx,g,frame,ui){
 const {cam,lift,launch,altitude}=frame,{w,h}=cam
 const small=w<900||h<620||w<h*.92,portrait=w<h*.92
 const m=small?15:Math.min(40,w*.031)
 const touch=ui.touch||portrait||w<650
 const t=g.time,mode=g.mode,fly=launch>.97
 const span=portrait?Math.min(135,w*.35,h*.165):small?103:Math.min(w*.16,194,h*.27)
 const rx=w-span-m, ry=portrait?134:small?78:Math.round(h*.225)
 const hit=ui.hits=[]
 const text=(str,x,y,size=14,col=white,weight=600,align='left',font=sans,max=w)=>{
   ctx.font=weight+' '+size+'px '+font;ctx.fillStyle=col
   ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y,max)
 }
 const rect=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,a,b)}
 const path=(pts,c,thick=1,fill=false)=>{
   ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y)
   if(fill){ctx.closePath();ctx.fillStyle=c;ctx.fill()}
   else {ctx.strokeStyle=c;ctx.lineWidth=thick;ctx.stroke()}
 }
 const circle=(x,y,r,c,fill=true,width=1,a=0,b=tau)=>{
   ctx.beginPath();ctx.arc(x,y,Math.max(0,r),a,b)
   if(fill){ctx.fillStyle=c;ctx.fill()}else{ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke()}
 }
 const glow=(x,y,r,c)=>{
   const p=ctx.createRadialGradient(x,y,0,x,y,r)
   p.addColorStop(0,c);p.addColorStop(1,c.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,p)
 }
 const fade=(x,y,X,Y,c,a=0,b=0,width=w,height=h)=>{
   const p=ctx.createLinearGradient(x,y,X,Y)
   p.addColorStop(0,c);p.addColorStop(1,c.slice(0,7)+'00');rect(a,b,width,height,p)
 }
 const action=(id,x,y,w,h)=>hit.push({id,x,y,w,h})
 const coord=(x,y,z)=>cam.project(x,y,z)
 const poly=(x,z,d,y,c)=>{
   const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>coord(x+a*d,y,z+b*d))
   path(pts,c,1,true)
 }
 const symbol=(x,y,r,c,id)=>{
   circle(x,y,r,'#081c29b8');circle(x,y,r,'#c7e1e174',false,1.3)
   if(id==='pause'){
     rect(x-6,y-7,4,14,c);rect(x+2,y-7,4,14,c)
   }else if(id==='sound'){
     path([[x-9,y-3],[x-5,y-3],[x,y-8],[x,y+8],[x-5,y+3],[x-9,y+3]],c,1,true)
     if(ui.mute){path([[x+4,y-3],[x+10,y+3]],c,2);path([[x+4,y+3],[x+10,y-3]],c,2)}
     else for(let j of [5,9])circle(x,y,j,c,false,1.6,-.8,.8)
   }else text(id==='help'?'?':id==='camera'?'◎':'i',x,y,18,c,700,'center')
   action(id,x-21,y-21,42,42)
 }
 const box=(x,y,W,H,color,cut=9)=>{
   path([[x+cut,y],[x+W,y],[x+W,y+H-cut],[x+W-cut,y+H],[x,y+H],[x,y+cut]],color,1,true)
 }
 const stamp=(s,x,y,col=blue,align='left')=>text(s,x,y,small?10:12,col,700,align,mono)
 const highlight=(col,blur=6)=>{ctx.shadowColor=col;ctx.shadowBlur=blur}
 const unlit=()=>{ctx.shadowBlur=0;ctx.shadowColor='transparent'}
 const tag=(x,y,label,col=white,sz=14)=>{
   highlight('#02121d',6);text(label,x,y,sz,col,700,'center',mono);unlit()
 }
 function trace(id,phase){
   const cell=g.field.cells[id]
   const row=phase<3?phase:3
   const x=m,y=portrait?116:small?107:ry+19
   const width=portrait?Math.min(w*.48,192):small?156:Math.min(243,w*.205)
   const step=small?22:31
   const dyn=ui.inspect||g.pulse
   const caption=dyn?'PRODUCTS':'EDGE KERNEL'
   const used=phase===3?9:(phase+1)*3
   const sum=cell.products.slice(0,used).reduce((a,b)=>a+b,0)
   const lo=small?9:13
   box(x-7,y-15,width+11,step*4+(small?34:55),'#061923cf')
   stamp(caption+'   3×3',x+5,y+1,gold)
   const sw=width/3
   for(let i=0;i<9;i++){
     const n=Math.floor(i/3),k=i%3
     const W=g.kernel[n][k],cx=x+sw*(k+.5),cy=y+step*(n+1.02)+2
     const col=k===0?red:k===1?gray:blue
     const active=dyn&&(row===n||row===3)
     if(active)rect(cx-sw*.48,cy-step*.43,sw*.96,step*.86,col+'30')
     const s=dyn?(cell.patch[i]+'×'+(W<0?'−1':W)):signed(W)
     text(s,cx,cy,dyn?lo+1:lo+4,active?white:col,700,'center',mono)
   }
   const by=y+step*4+3
   if(dyn){
     text((phase<3?'Σ so far   ':'Σ output   ')+signed(sum),x+width/2,by,small?13:17,gold,700,'center',mono)
   }else text('Right − left',x+width/2,by,small?12:15,gray,600,'center')
   if(!small)text(dyn?'Add the signed products':'Stride 1   /   No padding',x+width/2,by+24,13,gray,500,'center')
 }
 function featureMap(){
   const size=span/3
   const rr=portrait?10:small?8:14
   box(rx-7,ry-33,span+14,span+40,'#061b28db')
   stamp('FEATURE MAP',rx+2,ry-15,blue)
   text(mapped(g)+'/9',rx+span-2,ry-15,rr+1,white,700,'right',mono)
   for(let i=0;i<9;i++){
     const x=rx+i%3*size,y=ry+Math.floor(i/3)*size
     const a=g.cells[i],selected=i===g.pos&&docked(g)
     const col=a>0?blue:a<0?red:gray
     const alpha=a===null?'0d':Math.round(42+Math.min(1,Math.abs(a)/24)*92).toString(16)
     rect(x+1.5,y+1.5,size-3,size-3,col+alpha)
     if(selected||g.relays.includes(i)){
       ctx.strokeStyle=selected?gold:white;ctx.lineWidth=2
       ctx.strokeRect(x+1.5,y+1.5,size-3,size-3)
     }
     if(a===null){
       if(selected)text('⌖',x+size/2,y+size/2,small?19:26,gold,600,'center')
       else circle(x+size/2,y+size/2,2,'#8caeb7')
     }else{
       const scale=g.last===i?1+.32*(1-ease((t-g.hover)*2.1)):1
       text(signed(a),x+size/2,y+size/2,Math.min(size*.37*scale,24),white,700,'center',mono)
     }
   }
   if(!small){
     stamp('− FALL',rx,ry+span+23,red);stamp('RISE +',rx+span,ry+span+23,blue,'right')
   }
 }
 function surveyTiles(){
   const p=g.pulse
   const current=g.field.cells[g.pos],row=p?Math.min(3,Math.floor(p.t/.35)):ui.inspect?ui.row:-1
   for(let i=0;i<25;i++){
     const r=Math.floor(i/5),c=i%5,x=2*(c-2),z=2*(r-2)
     const [a,b,d,s]=coord(x,.41,z)
     const loc=r-current.r,k=c-current.c
     const active=loc>=0&&loc<3&&k>=0&&k<3
     const bright=active&&(loc===row||row===3)
     const col=k===0?red:k===1?gray:blue
     if(active){
       poly(x,z,.93,.39,col+(bright?'84':'21'))
       if(bright){
         const pts=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>coord(x+.88*u,.405,z+.88*v))
         path(pts,white,1.5)
       }
     }
     const v=g.image[r][c]
     const size=clamp(s*.59,portrait?14:16,30)
     if(bright){
       poly(x,z,.9,.41,'#02142266')
       const value=current.products[loc*3+k]
       const f=clamp(size*.64,10,18)
       tag(a,b,signed(value),white,size)
       if(s>33&&cam.forward[1]<-.63)tag(a,b-size*.8,v+' × '+signed(g.kernel[loc][k]),white,f)
     }else{
       const color=v>=5?'#102836':white
       text(String(v),a,b,size,color,700,'center',mono)
     }
   }
   for(const sx of [-1,1])for(const sz of [-1,1]){
     const x=g.x+2.94*sx,z=g.z+2.94*sz
     const a=coord(x,altitude-.28,z),b=coord(x,.4,z)
     const col=sx===1?blue:red
     path([a,b],col+'bf',2);glow(b[0],b[1],14,col+'b0')
   }
   if(p){
     const a=coord(g.x-2.93,.48,g.z-2.92+Math.min(1,p.t/1.05)*5.84)
     const b=coord(g.x+2.93,.48,g.z-2.92+Math.min(1,p.t/1.05)*5.84)
     if(p.t<=1.05){highlight(blue,14);path([a,b],white,2);unlit()}
     if(p.t>=1.05){
       const q=ease((p.t-1.05)/.4)
       const [sx,sy]=coord(g.x,1,g.z)
       const x=sx+(rx+(p.i%3+.5)*span/3-sx)*q
       const y=sy+(ry+(Math.floor(p.i/3)+.5)*span/3-sy)*q-Math.sin(q*Math.PI)*72
       glow(x,y,50,'#6afff299');circle(x,y,22,dark);circle(x,y,22,blue,false,2)
       tag(x,y,signed(current.value),white,19)
     }
   }
 }
 function relays(){
   for(let i=0;i<9;i++){
     const [x,z]=bearing(i),y=heightFor(g,i)
     const [a,b,d,s]=coord(x*2,y+.13,z*2)
     const col=g.cells[i]>0?blue:red
     if(g.relays.includes(i)){
       const top=coord(x*2,y+2.21,z*2)
       glow(top[0],top[1],32,col+'bd')
       tag(top[0],top[1]-20,'✓ '+signed(g.cells[i]),col,17)
     }else{
       const here=i===g.pos
       if(here)circle(a,b,Math.min(38,s*.77),gold,false,2)
       tag(a,here?b+Math.min(13,s*.28):b,signed(g.cells[i]),white,clamp(s*.48,14,26))
     }
   }
 }
 function gates(){
   const gate=destination(g)
   if(!gate)return
   const [x,y,d,s]=coord(gate.x,2.56,gate.z)
   const color=g.pass?red:blue
   if(d>7.6){
     const r=2.37*s
     highlight(color,16);circle(x,y,r,color,false,Math.max(2,s*.095));unlit()
     const tx=clamp(x,55,w-55),ty=clamp(y-r-23,80,h-80)
     box(tx-50,ty-14,100,28,'#051b2bee',5)
     text(Math.ceil(g.z-gate.z)+' m  '+signed(gate.value),tx,ty,15,color,700,'center',mono)
     const dir=Math.sign(gate.x-g.x)
     if(Math.abs(gate.x-g.x)>1.75){
       const ax=w/2+dir*74,ay=h*.67
       path([[ax-dir*8,ay-10],[ax+dir*3,ay],[ax-dir*8,ay+10]],gold,4)
     }
   }
   const px=w/2,py=touch?Math.min(h*.76,h-158):h*.77
   path([[px-92,py],[px+92,py]],'#07202ccf',9)
   for(const i of [-1,0,1])circle(px+i*54,py,3,gray)
   rect(px+gate.x*9-15,py-4,30,8,color)
   path([[px+g.x*9,py+4],[px+g.x*9-6,py+14],[px+g.x*9+6,py+14]],white,1,true)
 }

 function controls(){
   const y=h-(touch?65:40)
   const b=mode==='survey'?(g.cells[g.pos]!==null?'Inspect':'Pulse'):mode==='relay'?'Anchor':'Thrust'
   if(touch){
     const sx=small?42:48,cx=m+sx*1.5,cy=y-12
     for(const [key,dx,dy,glyph] of [['w',0,-1,'↑'],['a',-1,0,'←'],['s',0,1,'↓'],['d',1,0,'→']]){
       const x=cx+dx*sx,Y=cy+dy*sx
       box(x-sx/2+1,Y-sx/2+1,sx-2,sx-2,ui.keys.has(key)?'#427578':'#071c29dd',6)
       text(glyph,x,Y-2,23,white,700,'center')
       action(key,x-sx/2,Y-sx/2,sx,sx)
     }
     const x=w-m-50,r=40
     circle(x,cy,r+5,'#08222ada');circle(x,cy,r,gold,false,2)
     text(b.toUpperCase(),x,cy,14,gold,800,'center',mono)
     action('fire',x-45,cy-45,90,90)
     if(docked(g))symbol(x-79,cy-(w<345?55:0),20,white,'camera')
     if(g.pulse)circle(x,cy,r+3,blue,false,4,-Math.PI*.5,tau*(g.pulse.t/duration-.25))
   }else{
     const pairs=fly?[['W','Thrust'],['A D','Steer'],['S','Reverse']]:[['WASD','Pilot'],['SPACE',b],['DRAG','Orbit'],['F','Camera'],...(mode==='survey'&&b!=='Inspect'?[['I','Inspect']]:[])]
     let x=w/2-pairs.reduce((a,[k,v])=>a+k.length*8+v.length*7.6+58,0)/2
     for(const [k,v] of pairs){
       const dw=k.length*8+18
       const color=k==='SPACE'||k==='W'?gold:white
       box(x,y-14,dw,28,k==='SPACE'||k==='W'?gold:'#d1e9e91f',4)
       text(k,x+dw*.5,y,14,color===gold?dark:color,700,'center',mono)
       text(v,x+dw+9,y,14,color,650)
       const id=k==='SPACE'?'fire':k==='F'?'camera':k==='I'?'inspect':null
       if(id)action(id,x,y-22,dw+v.length*8+10,44)
       x+=dw+v.length*7.6+40
     }
   }
 }
 const overlay=(title,sub,lines,buttons)=>{
   rect(0,0,w,h,'#031521b3')
   const width=Math.min(w-28,552),hh=Math.min(h-16,158+lines.length*31+Math.max(0,buttons.length-2)*48)
   const x=(w-width)*.5,y=(h-hh)*.5
   box(x,y,width,hh,'#0b2430fa',18)
   rect(x+22,y,80,3,gold)
   stamp(sub,x+22,y+26,gold)
   text(title,x+22,y+58,portrait?26:32,white,760,'left',sans,width-42)
   lines.forEach((s,i)=>text(s,x+22,y+96+Math.min(30,(hh-150)/(lines.length||1))*i,portrait?14:16,gray,500,'left',sans,width-44))
   hit.length=0
   const dw=(width-52)/Math.min(2,buttons.length)
   buttons.forEach(([id,label],i)=>{
     const a=x+20+i%2*(dw+12),b=y+hh-62-Math.floor((buttons.length-1)/2)*48+Math.floor(i/2)*48
     box(a,b,dw,42,i===0?gold:'#335361',6)
     text(label,a+dw*.5,b+21,15,i===0?dark:white,700,'center',sans,dw-14);action(id,a,b,dw,42)
   })
 }
 ctx.save()
 // A lens vignette keeps the flight instruments readable over the water.
 const vig=ctx.createRadialGradient(w*.5,h*.47,h*.23,w*.5,h*.47,Math.hypot(w,h)*.55)
 vig.addColorStop(0,'#00152300');vig.addColorStop(.68,'#00152325');vig.addColorStop(1,'#0015239b')
 rect(0,0,w,h,vig)
 if(lift<.5)surveyTiles()
 else if(launch<.22)relays()
 if(mode==='flight')gates()
 fade(0,0,0,small?120:167,'#041520e9')
 fade(0,h,0,h-(touch?200:115),'#02141efa')
 if(g.miss)rect(0,0,w,h,'rgba(248,87,45,'+g.miss*.17+')')
 if(g.flash)rect(0,0,w,h,'rgba(150,255,225,'+g.flash*.16+')')
 const titleY=small?29:43
 for(let k=0;k<3;k++){
   const x=m+9*k
   path([[x,titleY+11],[x+8,titleY-10],[x+14,titleY-10],[x+6,titleY+11]],k===2?white:gold,1,true)
 }
 text('PRISM REEF',m+42,titleY,small?16:21,white,850)
 if(w>600)stamp('20     /     SIGNAL ISLES',m+185,titleY,gold)
 symbol(w-m-20,titleY,18,white,'pause');symbol(w-m-67,titleY,18,white,'sound');symbol(w-m-114,titleY,18,white,'help')
 const heading=mode==='survey'?'Chart the lock':mode==='lift'?'Map online':mode==='relay'?(g.relays.length?'Anchor the falling edge':'Anchor the rising edge'):mode==='launch'?'Passage open':mode==='flight'?'Run the channel':'Lock cleared'
 const hint=mode==='survey'?(mapped(g)===0?'Pulse all nine windows of the image.':'Move to an uncharted window and pulse.'):mode==='relay'?(g.relays.length?'Deploy on the lowest signed value.':'Deploy on the highest positive value.'):mode==='flight'?'Steer through the '+(g.pass?'orange':'turquoise')+' ring.':''
 const statusLine=g.message||hint
 if(mode!=='clear'){
   const y=small?63:93
   if(!small)fade(0,0,w*.37,0,'#041c28ad',0,55,w*.38,93)
   highlight('#071521',8)
   text(heading,m,y,small?19:28,white,720,'left',sans,portrait?w-2*m:w*.56)
   if(statusLine)text(statusLine,m,y+(small?21:29),small?13:16,g.message?gold:white,550,'left',sans,portrait?(mode==='flight'?w-112:w-2*m):w*.59)
   unlit()
 }
 if(docked(g)){
   featureMap()
   if(mode==='survey')trace(g.pos,ui.inspect?ui.row:g.pulse?Math.min(3,Math.floor(g.pulse.t/.35)):0)
   if(mode==='relay'){
     const x=m,y=portrait?135:ry+36
     stamp(g.relays.length?'02   /   FALL':'01   /   RISE',x,y,gold)
     const v=g.cells[g.pos]
     tag(x+44,y+39,signed(v),v>=0?blue:red,34)
   }
 }
 if(mode==='flight'){
   tag(w-m-(small?40:80),small?80:100,g.pass+' / 2  GATES',white,small?12:17)
 }
 if(docked(g)||mode==='flight')controls()
 if(ui.inspect){
   const row=ui.row,cell=g.field.cells[g.pos]
   const line=row===3?'Σ = '+signed(cell.value):cell.products.slice(row*3,row*3+3).map(signed).join('   +   ')+'    =    '+signed(cell.products.slice(row*3,row*3+3).reduce((a,b)=>a+b,0))
   const y=h-80
   rect(0,h-122,w,122,'#061c29f9');hit.length=0
   stamp(row===3?'WINDOW TOTAL':'ROW '+(row+1)+'   /   SIGNED PRODUCTS',w/2,y-21,blue,'center')
   text(line,w/2,y+4,19,white,700,'center',mono,w-24)
   for(const [i,id,label] of [[-1,'prev','‹ Back'],[0,'close','Close'],[1,'next','Next ›']]){
     box(w/2+i*95-44,y+25,88,42,i===0?gold:'#345361',6)
     text(label,w/2+i*95,y+46,15,i===0?dark:white,700,'center')
     action(id,w/2+i*95-44,y+25,88,42)
   }
 }else if(ui.menu==='help'){
   overlay('Pilot manual','FIELD NOTES   /   20',[
     'Move with WASD, arrows or tap a position on the deck.',
     'Space pulses the 3×3 window. Inspect it again with I.',
     'Each row multiplies by [−1, 0, +1]. Add all nine products.',
     'Anchor the highest positive, then the lowest negative.',
     'Fly through both rings with W, A and D. S reverses.',
     'Drag or Q / E to orbit. Scroll to zoom. F resets the view.'
   ],[['close','Back to game'],['sound',ui.mute?'Enable sound':'Mute sound']])
 }else if(ui.menu==='pause'){
   overlay('Mission paused','PRISM REEF',[
     'Your checkpoint is stored on this device when available.',
     'H opens the pilot manual. M toggles sound.'
   ],[['close','Resume'],['help','How to play'],['reset','Restart reef'],['sound',ui.mute?'Enable sound':'Mute sound']])
 }else if(mode==='clear'&&elapsed(g)>.75){
   overlay('Passage restored','MISSION 20    /    COMPLETE',[
     'You mapped nine windows and cleared both gates.',
     'Rise '+signed(g.cells[g.relays[0]])+'    /    Fall '+signed(g.cells[g.relays[1]])+'    /    Stride 1',
     'A positive response means the right column was brighter.',
     'The opposite contrast produced the negative beacon.'
   ],[['again','New reef'],['reset','Replay']])
 }
 ctx.restore()
}
