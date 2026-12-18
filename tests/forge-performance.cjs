const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH})
 try{
 for(const [width,height] of [[1280,720],[390,844]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:width<500})
  await p.addInitScript(()=>{
    window.framesMs=[]
    requestAnimationFrame(function frame(t){
      window.framesMs.push(t);requestAnimationFrame(frame)
    })
    window.addEventListener('click',e=>{window.touchStart=performance.now()},true)
  })
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:4173/forge.html')
  await p.waitForSelector('[data-id=source0]',{state:'attached'})
  const ready=await p.evaluate(()=>performance.now())
  for(const id of ['source0','port0','source1','port1','inc0','inc0','dec1','inc2','run']){
    const el=p.locator('[data-id="'+id+'"]')
    if(width<500)await el.tap()
    else await el.click()
  }
  await p.waitForSelector('main[data-running=true]',{state:'attached'})
  const lag=await p.evaluate(()=>({start:performance.now()-window.touchStart,index:window.framesMs.length}))
  await p.waitForSelector('main[data-clear=true]',{state:'attached',timeout:24000})
  const a=await p.evaluate(i=>window.framesMs.slice(i),lag.index)
  const dt=a.slice(1).map((x,i)=>x-a[i]).sort((a,b)=>a-b)
  console.log(JSON.stringify({width,ready,lag,fps:1000*(a.length-1)/(a.at(-1)-a[0]),n:a.length,median:dt[Math.floor(dt.length*.5)],p95:dt[Math.floor(dt.length*.95)],duration:a.at(-1)-a[0]}))
  await p.close()
 }
 }finally{await b.close()}
})()
