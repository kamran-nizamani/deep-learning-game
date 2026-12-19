import {type Pilot,type Station,ice,hot,leaf,rose,clamp,face,fmt} from './engine.ts'
import type {Stage} from './stage.ts'
type Hit={x:number,y:number,w:number,h:number,id:string}
const ink='#081327ed',white='#f4fcff',pale='#b9cede',sun='#ffcc74'
export class Overlay {
 ctx:CanvasRenderingContext2D;hits:Hit[]=[]
 constructor(canvas:HTMLCanvasElement){this.ctx=canvas.getContext('2d')!}
 pick(x:number,y:number){
  return this.hits.findLast(h=>Math.abs(h.x-x)<h.w/2&&Math.abs(h.y-y)<h.h/2)?.id??''
 }
 draw(m:Pilot,stage:Stage,i:number,total:number,title:boolean,resume:boolean,fade:number,keys:string[],big:boolean,stick:number[]|null,award:string){
  const w=innerWidth,h=innerHeight,c=this.ctx,r=m.room
  const phone=w<640,low=h<500,pad=phone||low?10:22,small=phone||low
  const scale=big?1.17:1
  c.setTransform(c.canvas.width/w,0,0,c.canvas.height/h,0,0)
  c.clearRect(0,0,w,h);this.hits=[]
  const box=(x,y,b,d,color=ink,stroke='',rad=11)=>{
   c.beginPath();c.roundRect(x,y,b,d,rad);c.fillStyle=color;c.fill()
   if(stroke){c.lineWidth=1;c.strokeStyle=stroke;c.stroke()}
  }
  const txt=(s,x,y,size=15,color=white,align:CanvasTextAlign='left',max=w-12,weight=670)=>{
   c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
   c.font=weight+' '+size+'px system-ui,sans-serif';c.fillText(String(s),x,y,Math.max(1,max))
  }
  const hit=(id,x,y,w,h)=>this.hits.push({id,x,y,w,h})
  const btn=(id,s,x,y,b,d=45,bright=false)=>{
   box(x,y,b,d,bright?sun:ink,bright?'#ffffb1':'#92def33d')
   txt(s,x+b/2,y+d/2,small?13:15,bright?ink:white,'center',b-9,750)
   hit(id,x+b/2,y+d/2,b,d)
  }
  function shade(y,end,alpha){
   const g=c.createLinearGradient(0,y,0,end)
   g.addColorStop(0,alpha);g.addColorStop(1,'#03071900');c.fillStyle=g;c.fillRect(0,y,w,end-y)
  }
  if(title){
   const grad=c.createLinearGradient(0,0,w*.78,0)
   grad.addColorStop(0,'#050b20f7');grad.addColorStop(1,phone?'#050b2099':'#090e2600')
   c.fillStyle=grad;c.fillRect(0,0,w,h)
   const x=w*.075,y=h*(low?.195:.31),size=Math.min(h*.129,w*.135,104)
   txt('S I G N A L   I S L E S    /    0 1',x,y-21,13,ice)
   txt('NEURAL',x,y+size*.58,size,white,'left',w*.85,930)
   txt('FOUNDRY',x,y+size*1.53,size,ice,'left',w*.85,930)
   txt('Wake a dead station. Build its mind.',x,y+size*2.31,small?15:19,white,'left',w*.86)
   const u=y+size*2.45+(low?17:36)
   btn('start',resume?'Continue    ›':'New game    ›',x,u,phone?152:200,51,true)
   btn('settings','Settings',x+(phone?162:212),u,107,51)
   if(resume&&u+103<h)btn('world','World map',x,u+58,145,42)
   if(!low)txt('DECK  '+String(i+1).padStart(2,'0')+'    /    '+r.title,x,h-34,14,pale,'left',w*.85)
   return
  }
  shade(0,low?90:147,'#040b20ef');shade(h,h-(low?82:140),'#02091ae8')
  const headW=phone?w-161:w-278
  txt('0'+(Math.floor(i/5)+1)+'    /    '+r.zone.toUpperCase(),pad, pad+7,small?10:12,ice,'left',headW,800)
  txt(r.title,pad,pad+(small?31:37),small?19:25,white,'left',headW,810)
  btn('menu','Ⅱ',w-pad-45,pad,45)
  btn('map',stage.view===1?'3D':'Map',w-pad-96,pad,46)
  btn('hint','?',w-pad-147,pad,46)
  if(!phone)btn('bag','Tab  /  Kit',w-pad-242,pad,90)
  const cargo=m.hand?r.get(m.hand):undefined
  const fits=cargo?r.open().filter(s=>s.tag===cargo.tag):[]
  const target=cargo&&fits.length?'Install '+cargo.name+'  →  '+fits.map(s=>s.name).join(' or '):m.objective
  const msg=(s,y,color=white,bold=false)=>{
   const b=Math.min(w-pad*2,Math.max(142,Math.min(820,s.length*8.4*scale+40)))
   const size=(small?13:15)*scale
   c.font='640 '+size+'px system-ui'
   const lines=['']
   for(const t of s.split(' ')){
    if(lines.at(-1)&&c.measureText(lines.at(-1)+' '+t).width>b-24)lines.push('')
    lines[lines.length-1]+=(lines.at(-1)?' ':'')+t
   }
   const d=14+lines.length*(size+4)
   box((w-b)/2,y-d/2,b,d,ink,bold?color:'#a7faff29')
   lines.forEach((l,j)=>txt(l,w/2,y+(j-(lines.length-1)/2)*(size+4),size,color,'center',b-18))
  }
  const goalY=low?70:phone?91:102
  if(!m.playing)msg(target,goalY,m.won?leaf:white)
  const map=stage.view===1,placed:Hit[]=[]
  const hand=m.hand?r.get(m.hand):undefined
  const eligible=m.objects.filter(s=>
   !(s.kind==='gate'&&!m.won||s.kind==='cache'&&m.near!==s||m.won&&!m.playing&&s.kind!=='gate'||
    (hand&&s.kind!=='socket')||(m.playing&&s.id!==m.event?.from&&s.id!==m.event?.to)))
  for(const s of eligible){
   const part=r.at(s.id),y0=r.height(s.x,s.z)
   const at=stage.project(s,y0+(map?.5:s.kind==='gate'?3.4:s.kind==='core'?2.9:s.kind==='part'||part?1.68:1.16))
   if(!at)continue
   const text=part?part.name+' '+face(part):s.name+(face(s)?'  '+face(s):'')
   const color=s.on?leaf:(part??s).hue
   const active=m.near===s||m.target?.id===s.id||hand&&s.tag===hand.tag
   const b=Math.min(map&&small?90:144,Math.max(39,text.length*(small?6.9:7.9)+18))
   const d=small?26:31
   const x=clamp(at[0],b/2+4,w-b/2-4)
   const minY=m.playing?65:goalY+34
   let y=clamp(at[1]-(map?19:12),minY,h-(low?73:100))
   for(let n=0;n<10&&placed.some(p=>Math.abs(x-p.x)<(b+p.w)/2+3&&Math.abs(y-p.y)<d+3);n++)
    y=clamp(at[1]+(n%2?1:-1)*Math.ceil((n+1)/2)*(d+4),minY,h-(low?71:90))
   placed.push({x,y,w:b,h:d,id:s.id})
   c.strokeStyle=color;c.globalAlpha=.68;c.beginPath();c.moveTo(x,y);c.lineTo(at[0],at[1]+(map?3:14));c.stroke();c.globalAlpha=1
   box(x-b/2,y-d/2,b,d,active?color:ink,color,7)
   txt(text,x,y,small?12:14,active?ink:color,'center',b-8,770)
   if(!m.playing)hit('@'+s.id,x,y,b,d+6)
  }
  const by=h-pad-46
  if(m.playing&&m.event){
   const e=m.event
   const line=e.line
   msg(line,by-(phone?59:40),e.value<0?rose:ice,true)
   const x=w/2-149
   btn('prev','‹',x,by,48);btn('hold',m.held?'Play':'Hold',x+52,by,93,45,true)
   btn('next','›',x+149,by,48);btn('zoom','Lens',x+201,by,91)
   txt((m.frame+1)+' / '+m.last!.events.length+'    •    '+r.get(e.from).name+'  →  '+r.get(e.to).name,w/2,small?80:92,13,sun,'center',w-20)
  }else{
   const right=w-pad
   if(m.won){
    btn('exit',i===total-1?'Exit station  ›':'Transit  ›',right-142,by,142,45,true)
    if(!low)msg(award||'Station online',h*.28,leaf,true)
   }else{
    const s=m.near
    const interaction=hand?'Install':s?.kind==='part'||s&&r.at(s.id)?'Lift':s?.kind==='rotor'?'Turn':'Use'
    btn('use',(small?'':keys[4].toUpperCase()+'  ')+interaction,right-89,by,89,45,true)
    btn('grab',small?keys[5].toUpperCase():keys[5].toUpperCase()+'  Carry',right-(small?140:176),by,small?46:81)
    btn('rotate',small?keys[6].toUpperCase()+' ↻':keys[6].toUpperCase()+'  Turn',right-(small?196:264),by,small?51:82)
    if(phone)btn('bag','Kit',pad,by,49)
    else if(!low)txt(keys.slice(0,4).join('').toUpperCase()+'   Move     /     Drag   Orbit     /     M   Survey     /     H   Hint',pad,h-pad-20,13,pale,'left',w-334)
    if(small)btn('jump','↑',phone?pad+54:pad,by,44)
   }
   if(m.ttl>0)msg(m.note,by-(small?37:43),sun)
   else if(hand)msg('Holding   '+hand.name+'   '+face(hand)+'    •    F to release',by-34,hand.hue)
   if(m.last&&!low)btn('replay','Replay',pad,h-pad-104,77,43)
  }
  if(stick){
   const [x,y,dx,dy]=stick
   box(x-38,y-38,76,76,'#07192a89',ice,38)
   box(x+dx*29-16,y+dy*29-16,32,32,ice,'',16)
  }
  if(fade>0){c.fillStyle='rgba(3,9,24,'+fade+')';c.fillRect(0,0,w,h)}
 }
}
