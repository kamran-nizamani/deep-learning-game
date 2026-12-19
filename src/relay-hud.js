import {sites,signed,operation} from './relay-model.js'
import {tides,linked,trace} from './forge-core.js'
const dark='rgba(5,25,38,.92)',white='#f6fff9',ice='#9fc4d3',mint='#6ffff1',gold='#ffd568',red='#ff947e'
export class Instruments{
 constructor(canvas){this.canvas=canvas;this.c=canvas.getContext('2d');this.hits=[]}
 pick(x,y){return this.hits.findLast(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h)?.id}
 draw(m,cam,w,h,touch){
  const c=this.c,small=w<560,low=h<490||w<700,pad=small||low?10:22
  const compact=small||low,run=m.mode==='pulse',won=m.mode==='won',g=m.g
  c.setTransform(this.canvas.width/w,0,0,this.canvas.height/h,0,0);c.clearRect(0,0,w,h)
  const hits=this.hits=[]
  const rect=(x,y,b,d,r=10,fill=dark,border='')=>{
   c.beginPath();c.roundRect(x,y,b,d,r);c.fillStyle=fill;c.fill()
   if(border){c.lineWidth=1;c.strokeStyle=border;c.stroke()}
  }
  const type=(str,x,y,size=14,color=white,align='left',max=540,weight=700)=>{
   c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
   c.font=weight+' '+size+'px system-ui, sans-serif'
   c.fillText(str,x,y,max)
  }
  const btn=(id,str,x,y,b,d,color=white,fill=dark,size=15)=>{
   rect(x,y,b,d,Math.min(d/2,13),fill,'#c8ffff44')
   type(str,x+b/2,y+d/2,size,color,'center',b-8)
   hits.push({x,y,w:b,h:d,id})
  }
  const title=small?Math.min(w-166,230):low?270:331,th=compact?54:71
  const list=tides(g)
  const targets=(linked(g)||run)&&!won&&m.mode!=='exit'
  const fw=compact?147:202,fx=w-pad-fw,fy=pad+51,fh=compact?20:25
  const limit=h-(small?154:102)
  if(!won){
   for(let j=0;j<6;j++){
    const site=sites[j],p=cam.project(site,w,h)
    if(!p||j===5&&m.mode!=='exit'||j!==5&&m.mode==='exit')continue
    const [x,py]=p,y=py-(cam.map&&!run?36:run?21:0)
    if(y<pad+th+12||y>limit+12||targets&&x>fx-24&&y<fy+(list.length+1)*fh+22)continue
    const active=m.near===j||m.dest===j||j===5
    const r=compact?15:19
    const k=j<2?j:j===4?2:g.links.indexOf(j-2)
    const col=j===5?site.color:k===-1?ice:sites[k===2?4:k].color
    const label=site.name+(k>=0&&j<5?'  '+signed(g.weights[k]):'')
    const b=label.length>2?r*3.3:r*2
    rect(x-b/2,y-r,b,2*r,r,active?col:dark,col)
    type(label,x,y,compact?13:15,active?dark:col,'center',b-6)
    type('▼',x,y+r+6,10,col,'center')
    if(!run)hits.push({id:String(j+1),x:x-b/2,y:y-22,w:b,h:44})
   }
  }
  rect(pad,pad,title,th,13)
  rect(pad+10,pad+10,3,th-20,2,g.level?gold:mint)
  type('STORM RELAY   /   0'+(g.level+1)+'   '+(g.level?'SQUALL':'DAWN'),pad+22,pad+(compact?15:20),compact?10:12,g.level?gold:mint,'left',title-30,800)
  type(m.job,pad+22,pad+(compact?35:46),compact?15:21,white,'left',title-31)
  for(const [j,id] of ['escape','f','h'].entries())
   btn(id,j===0?'Ⅱ':j===1?(cam.map?'3D':'Map'):'?',w-pad-44-j*48,pad,44,44,j===2?gold:white)
  if(targets){
   const bh=(list.length+1)*fh+12
   rect(fx,fy,fw,bh)
   const cells=(a,row,col)=>a.forEach((v,i)=>type(String(v),fx+fw*[.12,.32,.59,.85][i],fy+6+fh*(row+.5),compact?11:14,i===3?gold:col,'center',fw*.29))
   cells(['A','B','ReLU','Goal'],0,ice)
   list.forEach(([a,b,y],i)=>{
    const tr=trace(g,i),on=run&&m.tide===i
    if(on)rect(fx+3,fy+6+(i+1)*fh,fw-6,fh,5,'#287285')
    cells([a,b,run&&(i>m.tide||on&&m.stage<4)?'·':tr.y,y],i+1,tr.ok?mint:red)
   })
  }
  if(won){
   const b=Math.min(w-28,440),y=h/2-83
   rect((w-b)/2,y,b,186,22,dark,'#6ffff180')
   type('CHANNEL   /   07     •     ONLINE',w/2,y+31,13,mint,'center')
   type('Harbor secured',w/2,y+68,32,white,'center',b-22)
   type('2 forecasts  •  7 lights  •  '+(g.attempts+m.first.attempts)+' transmissions',w/2,y+103,14,ice,'center',b-16)
   btn(' ','Replay  /  swap inputs',w/2-104,y+127,208,45,dark,gold)
   return
  }
  const by=h-pad-52
  if(run&&h<620&&w>=515){
   // A stacked trace would cover the lower pair of sensors in landscape.
   const b=Math.min(w-pad*2-254,418),x=(w-b-254)/2
   rect(x,by,b,52,11)
   type('TIDE '+(m.tide+1)+' / '+list.length+'     •     '+(m.held?'HELD':'IN TRANSIT')+'     •     TARGET '+m.line.goal,x+b/2,by+14,11,gold,'center',b-16)
   type(operation(g,m.line,m.stage),x+b/2,by+35,17,white,'center',b-16)
   btn('q',touch?'‹':'Q   ‹',x+b+8,by,59,52)
   btn(' ',m.action,x+b+74,by,114,52,dark,mint,16)
   btn('e',touch?'›':'›   E',x+b+195,by,59,52)
   return
  }
  if(run){
   const b=Math.min(w-2*pad,470)
   rect((w-b)/2,by-84,b,76,13)
   type('TIDE  '+(m.tide+1)+' / '+list.length+'     •     '+(m.held?'HELD':'IN TRANSIT')+'     •     TARGET  '+m.line.goal,w/2,by-64,12,gold,'center',b-14)
   type(operation(g,m.line,m.stage),w/2,by-33,compact?19:23,white,'center',b-14)
   btn('q',touch?'‹':'Q   ‹',w/2-142,by,65,52)
   btn(' ',m.action,w/2-70,by,140,52,dark,mint,17)
   btn('e',touch?'›':'›   E',w/2+77,by,65,52)
   return
  }
  const navY=small?by-55:by,bw=small?Math.min(59,(w-2*pad)/5):low?49:61
  if(m.mode==='sail'){
   const start=small?(w-bw*5)/2:pad
   for(let j=0;j<5;j++){
    const s=sites[j],active=m.dest===j||m.near===j,x=start+j*bw
    btn(String(j+1),s.name,x,navY,bw-4,48,active?dark:s.color,active?s.color:dark,18)
    if(!touch&&!small)type(j+1,x+10,navY+11,10,active?dark:ice)
    if(j<2&&g.links[j]>=0)type('✓',x+bw-14,navY+11,11,active?dark:mint)
   }
   if(!compact){
    rect(start,navY-33,bw*5-4,28,9)
    type(touch?'Tap a beacon to steer':'WASD   Pilot    /    1–5   Dock    /    F   Map',start+12,navY-19,13,white)
   }
  }
  const near=m.near,collar=m.collar,able=collar>=0&&m.mode==='sail'
  const aw=compact?116:159,ax=w-pad-aw
  const byAction=small?by+2:by
  if(m.mode==='exit'||near!==-1){
   btn(' ',(touch||small?'':'Space   ')+m.action,ax,byAction,aw,48,dark,gold,16)
   if(able){
    const bx=ax-118
    btn('q',touch?'−':'Q  −',bx,byAction,54,48)
    btn('e',touch?'+':'E  +',bx+59,byAction,54,48)
    const label=['Gain A','Gain B','Bias'][collar]+'   '+signed(g.weights[collar])
    if(small){rect(6,byAction,Math.max(45,bx-10),48);type(label,Math.max(32,bx/2),byAction+24,13,white,'center',Math.max(41,bx-15))}
    else {rect(bx,byAction-33,113,28);type(label,bx+56,byAction-19,14,mint,'center')}
   }
  }else{
   const b=small?w-pad*2:compact?267:337
   rect(w-pad-b,byAction,b,48)
   type(m.dest>=0?'Approaching  /  '+sites[m.dest].title:touch?'Tap a beacon  •  Drag sea to orbit':'Click a beacon   •   Drag to orbit   •   Wheel to zoom',w-pad-b/2,byAction+24,13,white,'center',b-20)
  }
  if(m.ttl>0){
   const b=Math.min(w-pad*2,480),words=m.notice.split(' '),lines=['']
   c.font='700 14px system-ui'
   for(const word of words){
    if(c.measureText(lines.at(-1)+' '+word).width>b-28)lines.push('')
    lines[lines.length-1]+=' '+word
   }
   const y=navY-(small?9:42)-lines.length*20-14
   rect((w-b)/2,y,b,lines.length*20+14,12)
   lines.forEach((line,i)=>type(line,w/2,y+17+i*20,14,white,'center',b-12))
  }
 }
}
