const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const url=process.env.GAME_URL||'http://127.0.0.1:4173/index.html'
const routes=require('./routes.json')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 for(const phone of [false,true]){
  const log=[]
  const width=phone?390:1080,height=phone?844:720
  const p=await b.newPage({viewport:{width,height},deviceScaleFactor:process.env.CI?0.65:1,hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'})
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,160))})
  await p.addInitScript(()=>{
   let now=400
   const queue=[]
   window.requestAnimationFrame=fn=>queue.push(fn)
   window.tick=ms=>{
    do{
     const t=Math.min(ms,100)
     now+=t;ms-=t;for(const fn of queue.splice(0))fn(now)
    }while(ms>0)
    return {...document.querySelector('#hud').dataset}
   }
  })
  // Observe screen hit rectangles only. The driver changes no game state.
  await p.route('**/foundry/main.js',async route=>{
   const r=await route.fetch()
   await route.fulfill({response:r,body:(await r.text()).replace('const status=','window.hits=ui.hits;const status=')})
  })
  const tick=(t=30)=>p.evaluate(t=>window.tick(t),t)
  const status=()=>p.evaluate(()=>({...document.querySelector('#hud').dataset}))
  const shot=async name=>{
   if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/'+(phone?'touch':'desk')+name+'.png'})
  }
  async function point(name){
   const hit=await p.evaluate(name=>window.hits?.find(v=>v.id===name),name)
   if(!hit)throw Error('No marker '+name+' '+JSON.stringify(await status()))
   return [hit.x,hit.y]
  }
  async function click(name){
   const [x,y]=await point(name)
   if(phone)await p.touchscreen.tap(x,y)
   else await p.mouse.click(x,y)
   log.push({name,x:Math.round(x),y:Math.round(y),state:await status()})
  }
  async function move(id){
   await click('@'+id)
   return settle()
  }
  async function settle(){
   const s=await p.evaluate(()=>{
    let s=window.tick(100)
    for(let i=0;i<60&&s.waypoint;i++)s=window.tick(100)
    return s
   })
   assert.equal(s.waypoint,'',JSON.stringify(s))
   return s
  }
  async function finish(){
   let s=await status()
   if(s.scene==='trace')s=await p.evaluate(()=>{
    let s=window.tick(100)
    for(let i=0;i<600&&s.scene==='trace';i++)s=window.tick(100)
    return s
   })
   return s
  }
  await p.goto(url)
  await tick(1000);await shot('Title')
  await click('start');await tick(900);await shot('Entry')
  if(!phone){
   await p.keyboard.down('w');await tick(250);await p.keyboard.up('w');await p.keyboard.press('Space')
   await tick(900)
   await p.mouse.move(225,302);await p.mouse.down();await p.mouse.move(330,320);await p.mouse.up()
   await p.mouse.wheel(0,80);await tick(300)
   await p.keyboard.press('Escape');assert.ok(await p.locator('dialog').isVisible())
   await p.getByRole('button',{name:'Resume'}).click({force:true});await tick()
  }
  await click('map');await tick(1200)
  await shot('Map')
  await move('core');assert.equal((await finish()).scene,'walk')
  const parts=[['a','x'],['b','y'],['u','w'],['v','q'],['bias','offset'],['gate','act']]
  for(const [a,d] of parts){
   if(a==='a'&&!phone){
    const u=await point('@a'),v=await point('@x')
    await p.mouse.move(...u);await p.mouse.down();await p.mouse.move(...v,{steps:6});await p.mouse.up()
    await settle()
   }else{
    await move(a);assert.equal((await status()).hand,a)
    if(a==='u')await shot('Carry')
    await move(d)
   }
   assert.equal((await status()).hand,'')
  }
  assert.equal((await status()).mounted,'6')
  await shot('Build')
  await move('core');await tick(1270);await click('hold');let s=await tick()
  assert.equal(s.hold,'true')
  await click('prev');await tick();await click('next');await tick();await shot('Trace')
  await click('hold');await tick()
  assert.equal((await finish()).scene,'walk')
  await shot('Miss')
  await p.reload();await tick(800);await click('start');await tick(700);await click('map');await tick(1200)
  assert.equal((await status()).mounted,'6')
  await move('w')
  if(phone)await click('rotate');else await p.keyboard.press('r')
  await tick(100)
  await move('w');await move('core')
  if(!phone){await click('zoom');await tick(1300);await shot('Lens');await click('map');await tick(500)}
  assert.equal((await finish()).scene,'clear')
  await tick(1000);await shot('Win')
  console.log('First light',phone?'touch':'mouse',JSON.stringify(await status()))
  if(process.env.CI){
   await click('menu')
   for(const name of ['Settings','Signal speed  ×1','Signal speed  ×2','Back','Resume'])
    await p.getByRole('button',{name,exact:true}).click({force:true})
   await tick(50)
  }
  for(let j=1;j<routes.length;j++){
   await click('exit');await settle();await tick(850)
   assert.equal((await status()).deck,String(j))
   await click('map');await tick(1100)
   await shot('Before'+j)
   for(const word of routes[j].split(' ')){
    if(word==='R'){await click('rotate');await tick()}
    else await move(word)
    const s=await status()
    if(s.scene==='trace'&&['core','t2','draw','o'].includes(word)){
     await tick(115)
     if((await status()).scene==='trace')await shot('Active'+j)
    }
    await finish()
   }
   const state=await status()
   if(state.scene!=='clear')await shot('Fail'+j)
   assert.equal(state.scene,'clear','deck '+j+' '+JSON.stringify(state))
   await tick(840);await shot('After'+j)
   console.log('Clear',phone?'touch':'mouse',j+1)
  }
  await click('exit');await tick(2800)
  assert.ok(await p.locator('#menu').isVisible())
  assert.match(await p.locator('#menu').innerText(),/Foundry online/)
  await shot('End')
  if(process.env.CAPTURE)fs.writeFileSync(process.env.CAPTURE+'/'+(phone?'touch':'mouse')+'-inputs.json',JSON.stringify(log))
  await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
