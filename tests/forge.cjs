const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.GAME_URL||'http://127.0.0.1:4173/forge.html'

async function run(){
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined})
 const errors=[]
 try{
   for(const phone of [false,true]){
     const page=await b.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:720},hasTouch:phone,reducedMotion:phone?'reduce':'no-preference'})
     page.setDefaultTimeout(6000)
     page.on('pageerror',e=>errors.push(e.message))
     await page.addInitScript(()=>{
       const queue=[]
       window.requestAnimationFrame=fn=>queue.push(fn)
       let now=10
       window.forward=ms=>{
         do{
           const dt=Math.min(100,ms);ms-=dt;now+=dt
           for(const fn of queue.splice(0))fn(now)
         }while(ms>0)
         return {...document.getElementById('game').dataset}
       }
     })
     await page.goto(url)
     const tick=(ms=0)=>page.evaluate(t=>window.forward(t),ms)
     const get=id=>page.locator('[data-id="'+id+'"]')
     const pos=async id=>{
       const r=await get(id).boundingBox()
       return [r.x+r.width/2,r.y+r.height/2]
     }
     const use=async id=>{
       if(phone)await page.touchscreen.tap(...await pos(id))
       else{await get(id).focus();await page.keyboard.press('Enter')}
       return tick(16)
     }
     const shot=async name=>{
       if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/'+(phone?'small':'large')+name+'.png'})
     }
     console.log('Ready',phone,await page.evaluate(()=>Math.round(performance.now())))
     assert.equal(await page.locator('form,input,select').count(),0)
     assert.equal((await use('run')).running,'false')
     if(phone){
       await use('source0');await use('port1')
     }else{
       await page.mouse.move(...await pos('source0'));await page.mouse.down()
       await page.mouse.move(...await pos('port1'),{steps:8});await page.mouse.up()
     }
     assert.equal((await tick()).links,'1,-1')
     await use('source1')
     assert.equal((await use('port1')).links,'1,-1')
     await use('port0');assert.equal((await tick()).links,'1,0')
     await use('source1');assert.equal((await tick()).links,'1,-1')
     await use('undo')
     await use('run')
     assert.equal((await tick(2400)).clear,'false')
     await use('inc0');await use('inc0');await use('dec1');await use('inc2')
     await page.reload()
     assert.equal((await tick()).gains,'2,-1,1')
     await use('inspect')
     assert.match(await page.locator('dialog').innerText(),/Signal microscope/)
     await page.keyboard.press('Escape')
     await use('tide2')
     await use('next');await use('next')
     assert.equal((await use('back')).phase,'0')
     await shot('trace')
     await use('run');await tick(800)
     await use('pause')
     assert.equal((await tick(8000)).clear,'false')
     await page.keyboard.press('Escape')
     await use('run')
     assert.equal((await tick(8000)).clear,'true')
     await shot('clear')
     assert.equal((await use('run')).level,'1')
     await use('source1');await use('port1');await use('source0');await use('port0')
     for(const k of ['dec0','dec0','inc1','inc1','inc1'])await use(k)
     await use('run')
     assert.equal((await tick(9600)).clear,'true')
     await page.reload()
     assert.equal((await tick()).clear,'true')
     assert.equal((await use('run')).level,'0')
     await use('mute');await use('hint')
     assert.ok(await page.locator('dialog').isVisible())
     await page.keyboard.press('Escape')
     for(const [width,height] of [[360,640],[844,390],[768,1024],[1366,768]]){
       await page.setViewportSize({width,height})
       await page.evaluate(()=>window.dispatchEvent(new Event('resize')))
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
       await shot(width)
     }
     console.log('Passed',phone?'touch':'keyboard and mouse')
     await page.close()
   }
   assert.deepEqual(errors,[])
 }finally{await b.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
