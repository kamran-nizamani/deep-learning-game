const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.TIDE_URL||'http://127.0.0.1:4173/'
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']})
 try{
 for(const phone of [false,true]){
  const width=phone?390:1152,height=phone?844:720
  const p=await b.newPage({viewport:{width,height},hasTouch:phone,deviceScaleFactor:process.env.CI ? .5 : 1})
  // Software WebGL on CI can take several seconds to drain a batch of frames.
  p.setDefaultTimeout(90000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.addInitScript(()=>{
   const q=[];let time=1
   window.requestAnimationFrame=f=>q.push(f)
   window.advance=s=>{
    for(let i=0;i<s;i++){time+=120;q.splice(0).forEach(f=>f(time))}
    return {...document.querySelector('canvas').dataset}
   }
  })
  const tick=async seconds=>{
   // Yield between short bursts so software rendering can keep up with input.
   let state
   for(let frames=Math.ceil(seconds/.12);frames>0;frames-=6)
    state=await p.evaluate(n=>window.advance(n),Math.min(frames,6))
   return state
  }
  const click=async(x,y,t=.69)=>{
   if(phone)await p.touchscreen.tap(x,y)
   else await p.mouse.click(x,y)
   return tick(t)
  }
  const shot=async n=>{
   assert.equal(await p.evaluate(()=>document.querySelector('#hint').innerText),'')
   if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/tw'+(phone?'P':'D')+n+'.png'})
  }
  const entry=phone&&new URL(url).pathname==='/'?new URL('/tidewright.html',url).href:url
  await p.goto(entry)
  assert.match(await p.title(),/Tidewright/)
  let s=await tick(.3)
  const title=await p.locator('#hint').evaluate(el=>getComputedStyle(el,'::before').content)
  assert.match(title,/Tidewright/)
  assert.ok(await p.locator('#hint').isVisible())
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
  console.log('Opened',entry,'at',p.url(),width,height,title)
  if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/tw'+(phone?'P':'D')+'Entry.png'})
  await p.keyboard.press('h');await tick(.13)
  assert.equal(s.zone,'spiral',JSON.stringify(errors))
  await shot('First')
  if(phone)s=await click(225,476,5.5)
  else{
   await p.keyboard.down('w');await tick(4.16);await p.keyboard.up('w')
   s=await tick(1.1)
  }
  await shot('Bench')
  assert.equal(s.zone,'bench')
  const crank=()=>phone?click(346,461,1.65):click(962,419,1.65)
  const travel=()=>phone?click(309,231,5.6):click(1055,242,5.6)
  s=await crank();console.log('Wound',phone,s)
  assert.equal(s.lit,'true')
  s=await travel();await shot('Fast')
  assert.equal(s.zone,'balcony')
  s=await tick(4)
  assert.equal(s.reply,'false')
  assert.ok(Number(s.gaps.split(',')[0])<3&&s.gaps)
  console.log('Too fast',phone,s.gaps)
  if(phone)s=await click(183,742,6.45)
  else {await p.keyboard.press('r');s=await tick(6.45)}
  await shot('Return')
  assert.equal(s.zone,'bench')
  const center=()=>phone?click(185,446):click(537,477)
  s=await center()
  await shot('Open')
  assert.equal(s.lid,'true')
  s=await center();assert.equal(s.hand,'12')
  await shot('Removed')
  s=await crank();assert.equal(s.lit,'false')
  s=phone?await click(40,444):await click(204,418)
  await shot('Held')
  assert.equal(s.hand,'24')
  s=phone?await click(193,438):await click(571,399)
  assert.equal(s.shaft,'24')
  s=await crank()
  await shot('Wind')
  assert.equal(s.lit,'true')
  s=await travel();await shot('Sea')
  assert.equal(s.zone,'balcony')
  // Look away before the signal. The keeper should turn to see the reply.
  await p.keyboard.down('ArrowDown');await p.keyboard.down('ArrowLeft')
  await tick(1.4);await p.keyboard.up('ArrowDown');await p.keyboard.up('ArrowLeft')
  s=await tick(5.4);await shot('Reply')
  assert.equal(s.reply,'true')
  assert.equal(s.gaps,'4.00,4.00')
  console.log('Answered',phone,s.gaps)
  await p.keyboard.press('h');await tick(.13)
  assert.ok(await p.locator('#pause').isVisible())
  await p.keyboard.press('Escape')
  assert.ok(await p.getByRole('button',{name:/Look toward the harbor/}).isVisible())
  assert.equal(await p.getByRole('link',{name:'Play Neural Foundry'}).getAttribute('href'),'./index.html')
  await p.getByRole('button',{name:/Look toward the harbor/}).press('Enter')
  assert.equal(await p.locator('dialog').isVisible(),false)
  await tick(1.2)
  if(!phone){
   await p.keyboard.press('Escape')
   await p.getByRole('link',{name:'Play Neural Foundry'}).press('Enter')
   await p.waitForURL('**/index.html')
   assert.match(await p.title(),/Neural Foundry/)
   console.log('Campaign link opened',p.url())
  }
  assert.deepEqual(errors,[])
  await p.close()
 }
 }finally{await b.close()}
})()
