const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.GAME_URL||'http://127.0.0.1:4173/relay.html'

;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']})
 const errors=[]
 try{
  for(const phone of [false,true]){
   const width=phone?390:960,height=phone?844:540
   const p=await b.newPage({viewport:{width,height},hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'})
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push(m.text().slice(0,320))})
   await p.addInitScript(()=>{
    let now=1
    const queue=[]
    window.requestAnimationFrame=f=>queue.push(f)
    window.tick=t=>{
     do{
      const dt=Math.min(100,t);now+=dt;t-=dt
      for(const f of queue.splice(0))f(now)
     }while(t>0)
     return {...document.querySelector('#hud').dataset}
    }
   })
   const tick=t=>p.evaluate(n=>window.tick(n),t)
   const input=async(k,t=34)=>{
    if(!phone)await p.keyboard.press(k===' '?'Space':k==='escape'?'Escape':k)
    else{
     const nav=Number(k)
     const [x,y]=nav?[48+(nav-.5)*59,748]:
      ({q:[173,808],e:[229,808],' ':[324,808],f:[310,29],escape:[358,29]})[k]
     await p.touchscreen.tap(x,y)
    }
    return tick(t)
   }
   await p.goto(url)
   await p.evaluate(()=>localStorage.setItem('other-game','untouched'))
   assert.equal((await tick(0)).mode,'sail',errors.join())
   if(!phone){
    await p.keyboard.down('w')
    assert.ok(Number((await tick(300)).z)<10)
    await p.keyboard.up('w')
    await p.mouse.move(372,191);await p.mouse.down();await p.mouse.move(449,211);await p.mouse.up()
    await p.mouse.wheel(0,117)
    assert.equal((await input(' ')).hook,'-1')
   }
   assert.equal((await input('f')).map,'true')
   await input('f')
   await input('escape')
   assert.equal(await p.locator('dialog').isVisible(),true)
   await p.locator('#resume').click({force:true})
   await tick(0)
   const travel=async(k,ms=2000)=>{
    const s=await input(k,ms)
    assert.equal(s.near,String(Number(k)-1),JSON.stringify(s))
   }
   await travel('1')
   await input('e');await input('e')
   assert.equal((await input(' ')).hook,'0')
   await travel('3');await input(' ')
   await travel('2',2350);await input('q');await input(' ')
   await travel('4',2100)
   assert.equal((await input(' ')).links,'0,1')
   await travel('5',1450)
   await input('e')
   assert.equal((await input(' ')).mode,'pulse')
   if(phone){
    await p.setViewportSize({width:844,height:390})
    await tick(500)
    await p.touchscreen.tap(592,352)
    assert.equal((await tick(100)).held,'true')
    await p.touchscreen.tap(592,352)
    assert.equal((await tick(100)).held,'false')
    await p.setViewportSize({width,height});await tick(120)
   }
   if(!phone){
    await input(' ');await input('e')
    assert.equal((await input('q')).frame,'0')
    await input(' ')
   }
   assert.equal((await tick(12400)).level,'1')
   await p.reload();assert.equal((await tick(0)).level,'1')
   await travel('3',2450)
   for(let i=0;i<4;i++)await input('q')
   await travel('4',1550)
   for(let i=0;i<4;i++)await input('e')
   await travel('5',1450)
   assert.equal((await input('q')).gains,'-2,3,0')
   await input(' ')
   assert.equal((await tick(16500)).mode,'exit')
   assert.equal((await input(' ',3300)).mode,'won')
   if(phone)await p.touchscreen.tap(width/2,height/2+64)
   else await input(' ')
   assert.equal((await tick(60)).mode,'sail')
   assert.equal(await p.evaluate(()=>localStorage.getItem('other-game')),'untouched')
   console.log(phone?'Touch victory':'Keyboard victory')
   await p.close()
  }
  const noGPU=await b.newPage()
  await noGPU.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:get.call(this,k,...a)}
  })
  await noGPU.goto(url)
  assert.match(await noGPU.locator('#boot').textContent(),/WebGL 2/)
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
