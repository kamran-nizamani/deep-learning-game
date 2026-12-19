const {chromium,firefox,webkit}=require('playwright')
const assert=require('node:assert/strict')
const target=process.env.GAME_URL||'http://127.0.0.1:4173/practice.html'
const engine=process.env.ENGINE||'chromium'
async function run(){
 const b=await ({chromium,firefox,webkit})[engine].launch({executablePath:process.env.CHROME_PATH||undefined})
 const {problem}=await import('../src/problems.js')
 const {region}=await import('../src/lessons.js')
 const errors=[]
 try{
 const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const shot=async name=>{
   if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/'+name+'.png',fullPage:true})
 }
 const act=async a=>p.locator('[data-act="'+a+'"]').last().click()
 const fit=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow: '+await p.locator('h1').innerText())
 await p.goto(target)
 await p.locator('h1').waitFor()
 console.log(engine,b.version(),await p.evaluate(()=>({ms:performance.now(),bytes:performance.getEntriesByType('resource').reduce((sum,t)=>sum+t.transferSize,0)})))
 await shot('opening')
 await act('map');assert.ok(await p.locator('[data-act="go:1"]').isDisabled());await act('home')
 await act('settings');await p.locator('[data-pref="urdu"]').check();await act('close')
 await act('play');await act('begin')
 await p.locator('form button').first().click()
 assert.ok(await p.locator('.error').innerText())
 await act('hint');await act('inspect');await act('next');await act('prev');await act('hide')
 await act('pause');await act('close');await p.reload();await act('play')
 assert.match(await p.locator('main').innerText(),/Hint 1/)
 const names=['Supervised','Unsupervised','Reinforcement']
 for(let id=0;id<30;id++){
   for(let v=0;v<2;v++){
     const opts={}
     if(!id)for(let i=0;i<3;i++)opts['route'+i]=names[(v+i)%3]
     if(id===5)opts.bias=v?-.5:-1.5
     if(id===13)opts.use='Validation'
     if(id===28)opts.cut='Engine ID'
     if(id===29)Object.assign(opts,{head:'Sigmoid',loss:'BCE',report:'Validation'})
     if(id===15)for(const bit of (v?[0,3,5]:[1,2,4]))opts['bit'+bit]=1
     const q=problem(id,v,opts)
     assert.equal(q.issue||'','')
     for(const [i,o] of q.options.entries())if(o.key in opts)await p.locator('[data-choice="'+i+'"]').selectOption(String(o.values.indexOf(opts[o.key])))
     if(id===15)for(const bit of (v?[0,3,5]:[1,2,4]))await act('bit:'+bit)
     if(id===18){
       await act('pick:0');await act('epoch:'+q.answers[0])
       await act('pick:1');await act('epoch:'+q.answers[1])
       assert.deepEqual(await p.locator('form input').evaluateAll(xs=>xs.map(x=>Number(x.value))),q.answers)
     }
     if(id===19){await act('cell:1');await act('undo');await act('cell:2')}
     if(v===0){
       await fit()
       if([0,2,6,10,18,19,22,26,27,29].includes(id))await shot('mission'+(id+1))
     }
     await p.locator('form input').evaluateAll((inputs,values)=>{
       if(inputs.length!==values.length)throw Error('wrong number of entries')
       inputs.forEach((x,i)=>{x.value=String(values[i]);x.dispatchEvent(new Event('input',{bubbles:true}))})
     },q.answers)
     await p.locator('form button').first().click()
     if(!await p.locator('[data-act=advance]').count())throw Error('Failed mission '+id+' round '+v+' '+await p.locator('main').innerText())
     await act('advance')
   }
   console.log('Cleared',id+1)
 }
 assert.match(await p.locator('dialog').innerText(),/Every beacon/)
 await shot('victory');await act('close')
 for(const s of ['credits','about','help','rules','terms','privacy','book']){
   await act(s);assert.ok(await p.locator('dialog').isVisible());await p.keyboard.press('Escape')
 }
 await p.goto(target+'#practice/19')
 // Same-document navigation can resolve before the hashchange handler runs.
 await p.locator('h1').filter({hasText:/^Early stopping$/}).waitFor({state:'visible'})
 assert.equal(await p.locator('h1').innerText(),'Early stopping')
 await act('home')
 await act('settings');await p.locator('[data-pref="low"]').check();await act('close')
 await act('practice')
 for(const [width,height] of [[360,780],[844,390],[768,1024],[1920,1080]]){
   await p.setViewportSize({width,height})
   for(const id of (width===360?Array.from({length:30},(_,i)=>i):[2,10,18,19,20,27,29])){
     await act('chapter:'+region(id));await act('go:'+id);await fit()
     await act('inspect');await fit()
     if(width===360&&[18,19,27].includes(id))await shot('phone'+id)
     await act('practice')
   }
 }
 await act('home');await act('settings');await act('erase');await act('wipe')
 assert.equal(await p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('signal-isles-v1')).done).length),0)
 assert.deepEqual(errors,[])
 console.log('PASS: campaign, persistence, responsive practice, reset')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
