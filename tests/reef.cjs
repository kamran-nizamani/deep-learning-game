// Drive the shipped game using browser input. Only the frame clock is controlled.
const { chromium }=require('playwright')
const assert=require('node:assert/strict')
const url=process.env.GAME_URL||'http://127.0.0.1:4173/reef.html'
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,args:['--enable-unsafe-swiftshader']})
 try{
   const errors=[]
   async function visit(width,height,touch=false){
     const page=await browser.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce'})
     page.on('pageerror',err=>errors.push(err.message))
     await page.addInitScript(()=>{
       let now=1000
       const queue=[]
       window.requestAnimationFrame=fn=>queue.push(fn)
       window.advance=ms=>{
         do{
           const dt=Math.min(ms,100)
           now+=dt;ms-=dt
           for(const fn of queue.splice(0))fn(now)
         }while(ms>0)
         return {...document.getElementById('hud').dataset}
       }
     })
     await page.goto(url)
     const tick=ms=>page.evaluate(ms=>window.advance(ms),ms)
     assert.equal((await tick(0)).mode,'survey',errors.join(' '))
     return {page,tick}
   }
   const {page,tick}=await visit(1024,640)
   const key=k=>page.keyboard.press(k)
   const shot=async name=>{
     if(process.env.REEF_SHOTS)await page.screenshot({path:process.env.REEF_SHOTS+'/'+name+'.png'})
   }
   await key('Escape');await key('Space')
   assert.equal((await tick(1600)).mapped,'0')
   await key('Escape')
   await key('Space');await tick(450);await key('d')
   assert.equal((await tick(1100)).mapped,'1')
   await key('i');await key('ArrowRight')
   assert.equal((await tick(100)).pos,'4')
   await shot('inspect')
   await key('Escape')
   await page.reload()
   assert.equal((await tick(0)).mapped,'1')
   await key('f')
   await tick(50)
   let count=1
   for(const k of 'wassddww'){
     await key(k);await key('Space')
     assert.equal((await tick(1850)).mapped,String(++count))
   }
   assert.equal((await tick(1800)).mode,'relay')
   await key('Space');await tick(100)
   await shot('relay')
   assert.equal((await tick(100)).relays,'0')
   for(const k of 'aas'){await key(k);await tick(350)}
   await key('Space')
   assert.equal((await tick(150)).relays,'1')
   for(const k of 'dd'){await key(k);await tick(350)}
   await key('Space')
   assert.equal((await tick(2650)).mode,'flight')
   await shot('takeoff')
   await page.keyboard.down('w')
   assert.equal((await tick(1900)).passed,'0')
   await page.keyboard.up('w')
   const steer=async(k,ms)=>{
     await page.keyboard.down(k);await tick(ms);await page.keyboard.up(k)
   }
   await steer('a',750)
   await page.keyboard.down('w')
   assert.equal((await tick(900)).passed,'1')
   await steer('d',1500)
   assert.equal((await tick(1200)).mode,'clear')
   await page.keyboard.up('w')
   await tick(1000);await shot('end')
   await key('Space')
   assert.equal((await tick(50)).mapped,'0')
   const phone=await visit(390,844,true)
   const tap=(x,y)=>phone.page.touchscreen.tap(x,y)
   await tap(325,767)
   assert.equal((await phone.tick(1600)).mapped,'1')
   await tap(78,725)
   assert.equal((await phone.tick(500)).pos,'1')
   await tap(325,767)
   assert.equal((await phone.tick(1600)).mapped,'2')
   if(process.env.REEF_SHOTS)await phone.page.screenshot({path:process.env.REEF_SHOTS+'/phone.png'})
   await phone.page.setViewportSize({width:844,height:390})
   await phone.tick(80);await tap(120,313)
   assert.equal((await phone.tick(500)).pos,'2')
   assert.deepEqual(errors,[])
   console.log('Prism Reef passed: pause, trace, save, scan, anchor, miss, both gates, replay and touch')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
