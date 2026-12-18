import {lessons,regions,region} from './lessons.js'
import {world} from './world.js'
import {sound,cue} from './audio.js'
import {key,decode,fresh} from './save.js'
import {check} from './stop.js'
import {problem} from './problems.js'
import {visual} from './visual.js'

const tips=[
  "Label ho to supervised, groups dhoondne hon to unsupervised, reward mile to reinforcement.",
  "Pehle dekho asal label kya hai, phir prediction se milao.",
  "Stop wala index shamil nahi hota. Har axis alag gino.",
  "Ek image ke pixels gino. Aakhri adhoora batch bhi gino.",
  "Har input ko us ke weight se multiply karo, phir bias joro.",
  "Bias aisa rakho ke sirf sahi inputs par light jale.",
  "Pehle dono hidden neurons ka ReLU nikalo, phir output.",
  "Output aur slope alag hain. Slope batata hai output kitni tezi se badalta hai.",
  "Har score ka exponential lo aur sab ke sum se divide karo.",
  "Pehle har example ki cost nikalo, phir average lo.",
  "Gradient ke ulat chalo. Minus sign ka khayal rakho.",
  "Loss se wapas aao aur har raaste ki derivative multiply karo.",
  "Choti derivatives baar baar multiply hon to pehle layer ka gradient kam hota hai.",
  "Training se seekho, validation se chuno, test se aakhir mein check karo.",
  "Har neuron ke liye bias bhi gino.",
  "Lafz dobara aaye to bhi us ka bit ek hi rahega.",
  "Threshold ke sab se qareeb probability dekho.",
  "L1 mein absolute value, L2 mein square lo.",
  "Validation loss jab behtar ho to wait zero karo. Best epoch aur stop epoch alag ho sakte hain.",
  "Filter ko grid pe rakho aur saamne wali values multiply karke joro.",
  "Padding dono taraf lagti hai. Stride batata hai kitna aage jana hai.",
  "Har chote box ka maximum ya average alag nikalo.",
  "Convolution ke baad negative values zero karo, phir pooling karo.",
  "Har lafz ko ID milti hai. Frozen rows update nahi hotin.",
  "Pichla hidden state aglay step mein use karo.",
  "Har gate mein input, purani memory aur bias ke weights gino.",
  "Pehle h ke dono numbers phir x likho. Har row ka dot product lo.",
  "Purani memory ka bacha hissa aur nayi memory joro. Har step ko round karo.",
  "Ek engine ki windows ko alag sets mein mat baanto.",
  "Validation loss sab se kam kahan hai? Us model ki predictions asal labels se milao."
]
const $=s=>document.querySelector(s)
const app=$('#app'),sheet=$('#sheet')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(act,label,cls='',disabled=false)=>`<button type="button" class="${cls}" data-act="${act}" ${disabled?'disabled':''}>${label}</button>`
const mark=`<div class="mark"><svg viewBox="0 0 42 42" aria-hidden="true"><path d="M21 2L40 21 21 40 2 21Z" stroke="#ffdb92" fill="none" stroke-width="2"/><path d="M21 6L24 18 35 21 24 24 21 36 18 24 7 21 18 18Z" fill="#ffdb92"/></svg><span>Signal Isles</span></div>`
let state=fresh(),screen='home',current=null,timer=null,speed=1,undo=[],preview=false,chapter=0,lastSky='',error='',blocked=false
function warn(text){$('#notice').textContent=text}
try{state=decode(localStorage.getItem(key))}catch{warn('Storage unavailable. Progress lasts for this tab.')}
let prefs=state.prefs
function restoreCampaign(){
 if(!state.campaign)return false
 state.active=state.campaign;state.campaign=null;undo=[];error='';save()
 return true
}
function save(){
 if(blocked)return
 try{
   const old=localStorage.getItem(key)
   if(old&&decode(old).revision>state.revision){blocked=true;warn('A newer save exists in another tab. Reload to continue saving.');return}
   state.revision++
   localStorage.setItem(key,JSON.stringify(state))
 }catch{warn('Progress is in memory only. Check browser storage.')}
}
function stop(){clearInterval(timer);timer=null}
function prefsUI(){
 document.documentElement.className=['low','still'].filter(k=>prefs[k]).join(' ')
 document.documentElement.style.fontSize=prefs.large?'20px':''
}
const completed=()=>Object.keys(state.done).length
const mute=()=>btn('mute',prefs.mute?'Sound off':'Sound on','plain')
function draw(page=screen){
 const changed=screen!==page
 screen=page;document.body.className=screen;prefsUI()
 const sky=[completed(),prefs.low].join()
 if(sky!==lastSky){$('#sky').innerHTML=world(completed(),prefs.low);lastSky=sky}
 if(page==='home'){
   app.innerHTML=`<header>${mark}<nav>${mute()}${btn('settings','Settings')}${btn('help','Help','plain')}</nav></header>
   <main class="intro arrive"><small>Deep learning adventure</small><h1>Signal<br> <i>Isles</i></h1>
   <p>Light the beacons across five islands. Trace a signal from a single neuron to a working classifier.</p>
   <nav>${btn('play',state.active?'Continue →':completed()===30?'Review voyage →':'Set sail →','primary')}${btn('map','Island map')}</nav></main>
   <footer><nav>${btn('rules','How to play','plain')}${btn('book','Field guide','plain')}${btn('practice','Practice','plain')}</nav>
   <nav>${btn('about','About','plain')}${btn('credits','Credits','plain')}${btn('privacy','Privacy','plain')}${btn('terms','Terms','plain')}</nav></footer>`
 }else if(page==='mission')mission()
 else map()
 if(changed){window.scrollTo(0,0);$('main')?.setAttribute('tabindex','-1');$('main')?.focus({preventScroll:true})}
}
function start(id,practice=false,v=0,round=0){
 if(id<0||id>=30||(!practice&&id>completed()))return
 stop();undo=[];error=''
 if(practice&&state.active&&!state.active.practice)state.campaign=state.active
 if(!practice)state.campaign=null
 state.active={id,practice,round,v,params:{},answers:[],hint:0,step:-1,solved:false,assisted:false}
 save();draw('mission')
}
function mission(){
 const a=state.active,{id,v,params,practice,round,step,hint,solved}=a
 const q=current=problem(id,v,params), l=lessons[id]
 const name=practice?'Practice':round?'Independent run':'Guided run'
 const fields=q.labels.map((s,i)=>`<label>${s}<input name="a${i}" autocomplete="off" maxlength="40" inputmode="text" value="${esc(a.answers[i]||'')}" ${solved?'readonly':''}></label>`).join('')
 const controls=q.options.map((o,i)=>`<label>${o.label}<select data-choice="${i}" ${solved?'disabled':''}>${o.values.map((x,j)=>`<option value="${j}" ${x===o.value?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`).join('')
 const steps=step>=0?`<section class="trace"><small>Operation ${step+1} / ${q.steps.length}</small><p aria-live="polite">${esc(q.steps[step]||q.steps.at(-1))}</p>
 <div class="row">${btn('prev','← Back','',!step)}${btn('auto',timer?'Pause trace':'Replay')}${btn('next','Step →','',step>=q.steps.length-1)}${btn('speed',speed+'×','plain')}${btn('hide','Hide','plain')}</div>
 <code>${q.code.split('\n').map((line,i,lines)=>`<span class="${i===Math.min(lines.length-1,Math.floor(step*lines.length/q.steps.length))?'current-line':''}">${esc(line)}</span>`).join('')}</code></section>`:''
 app.innerHTML=`<header><nav>${btn(practice?'practice':'map','‹ Map')}<small>${regions[region(id)]} · ${id+1}/30</small></nav><nav>${mute()}${btn('pause','Ⅱ Pause')}</nav></header>
 <main class="mission surface">
 <div class="visual"><div id="art">${visual(q,step,a)}</div><div class="controls">${controls}</div>${steps}</div>
 <section class="task"><div class="brief"><small>${name} · Case ${v+1}</small><h1>${l.title}</h1><p>${q.prompt}</p>${prefs.urdu?`<p class="urdu" lang="ur-Latn">${tips[id]}</p>`:""}</div>
 ${solved?`<div class="help arrive"><h3 class="gold">${practice?'Practice solved':round?'Beacon lit!':'Signal received'}</h3><p>${q.why}</p><p class="muted">${q.labels.map((s,i)=>s+' '+Number(q.answers[i].toFixed(5))).join(' · ')}</p>
 <div class="row">${btn('advance',practice?'New case':round?id===29?'Finish voyage':'Next mission →':'Try a new case →','primary')}${btn('inspect','Trace')}</div></div>`:
 `<form><div class="fields">${fields}</div><small class="dim">${q.precision||'Use numbers · round decimals to 2 places'}</small>
 <div class="row"><button class="primary" type="submit">Check signal</button>${btn('hint',hint<3?'Hint '+(hint+1)+'/3':'Worked trace')}${btn('inspect','Inspect','plain')}</div>
 <div role="status" class="error">${error}</div></form>
 ${hint?`<div class="help"><strong>Hint ${hint}</strong> · ${q.hints[hint-1]}</div>`:''}
 ${a.assisted&&step>=0?btn('variant','Try without help →','plain'):''}`}
 </section></main>
 <footer><nav>${btn('undo','↶ Undo','plain',!undo.length)}${btn('reset','Restart','plain')}${btn('variant','Change case','plain')}</nav><nav>${btn('book','Field guide','plain')}${btn('rules','Rules','plain')}${btn('home','Title','plain')}</nav></footer>`
}
function snapshot(){
 undo.push(structuredClone(state.active));if(undo.length>40)undo.shift()
}
function change(params){
 const a=state.active
 if(a.solved)return
 stop();snapshot();Object.assign(a.params,params)
 a.answers=[];a.step=-1;a.hint=0;error='';save();mission()
}
app.addEventListener('input',e=>{
 if(e.target.name?.startsWith('a')&&screen==='mission'){
   const i=Number(e.target.name.slice(1))
   snapshot();state.active.answers[i]=e.target.value;save()
 }
})
app.addEventListener('change',e=>{
 if(e.target.dataset.choice===undefined)return
 const o=current.options[+e.target.dataset.choice];change({[o.key]:o.values[+e.target.value]})
 $('[data-choice="'+e.target.dataset.choice+'"]')?.focus({preventScroll:true})
})
app.addEventListener('submit',e=>{
 e.preventDefault()
 const a=state.active,q=current
 if(a.solved)return
 stop()
 const ix=q.answers.findIndex((n,i)=>!check(a.answers[i],n,q.tol??(Number.isInteger(n)?0:.00501)))
 if(ix>=0||q.issue){
   state.tries[a.id]=(state.tries[a.id]||0)+1
   error=q.issue||`Check ${q.labels[ix]}. ${a.answers[ix]?.trim()?q.hints[0]:'Enter a number first.'}`
   cue(false);save();mission();$('[name=a'+ix+']')?.focus();return
 }
 a.solved=true;error='';undo=[]
 if(!a.practice&&a.round===1&&state.done[a.id]!=='solo')state.done[a.id]=a.assisted?'guided':'solo'
 cue(true);save();mission();$('[data-act=advance]').focus()
})
function modal(title,content){
 stop()
 sheet.innerHTML=btn('close','✕','close')+`<h2 id="sheettitle">${title}</h2>`+content
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
function close(){if(sheet.open)sheet.close()}
function tick(step){
 const a=state.active
 a.step=Math.min(step,current.steps.length-1)
 if(a.step===current.steps.length-1)stop()
 save();mission()
}
function dispatch(action){
 const [act,num]=action.split(':'),n=Number(num)
 const a=state.active
 if(act!=='auto'&&act!=='speed')stop()
 if(sheet.open&&act!=='pause')sound(prefs)
 if(act==='close'){close();if(screen==='mission')mission();sound(prefs);return}
 close()
 switch(act){
 case 'cell':
   if(!a.solved){
     snapshot();a.params.cell=n;a.step=a.step<0?-1:n;save();mission()
     $('[data-act="cell:'+n+'"]')?.focus({preventScroll:true})
   }break
 case 'bit':
   change({['bit'+n]:current.input[n]?0:1})
   $('[data-act="bit:'+n+'"]')?.focus({preventScroll:true});break
 case 'home':draw('home');break
 case 'play':restoreCampaign();if(state.active)draw('mission');else if(!state.seen)dispatch('tutorial');else if(completed()===30)dispatch('practice');else start(completed());break
 case 'mute':prefs.mute=!prefs.mute;sound(prefs);save();draw();break
 case 'pause':sound(prefs,true);modal('Paused',`<p>The current signal is saved on this device when browser storage is available.</p><nav>${btn('close','Resume','primary')}${btn('settings','Settings')}${btn('reset','Restart')}${btn('home','Title')}</nav>`);break
 case 'advance':
   if(!a.solved)return
   if(a.practice)start(a.id,true,a.v+1)
   else if(!a.round)start(a.id,false,a.v+1,1)
   else if(a.id===29){state.active=null;state.campaign=null;save();draw('home');modal('Every beacon is lit',`<p>You restored all 30 signals. Review the missions you solved with help, or experiment with new data.</p>${btn('practice','Review voyage','primary')}`)}
   else start(a.id+1)
   break
 case 'reset':case 'variant':start(a.id,a.practice,a.v+(act==='variant'?1:0),a.round)
   if(act==='reset'&&a.assisted){state.active.assisted=true;save()}break
 case 'undo':if(undo.length){const helped=a.assisted;state.active=undo.pop();state.active.assisted||=helped;save();error='';mission()}break
 case 'epoch':{
   if(a.id!==18||a.solved)return
   snapshot()
   const i=a.params.pick==='Restore'?1:0
   a.answers[i]=String(n);error='';save();mission()
   $('[data-act="epoch:'+n+'"]')?.focus({preventScroll:true})
   break
 }
 case 'pick':a.params.pick=n?'Restore':'Stop';save();mission();$('[data-act="pick:'+n+'"]')?.focus({preventScroll:true});break
 case 'hint':if(a.hint<3){a.assisted=true;a.hint++;save();mission();break}
 case 'inspect':a.assisted=true;tick(current.kind==='grid'?current.index:0);$('#art').scrollIntoView({block:'nearest'});break
 case 'prev':tick(Math.max(0,a.step-1));break
 case 'next':tick(a.step+1);break
 case 'hide':tick(-1);break
 case 'speed':speed=speed===1?2:speed===2?.5:1;if(timer){stop();dispatch('auto')}else mission();break
 case 'auto':if(timer){stop();mission();break}
   timer=setInterval(()=>tick(a.step+1),2200/speed);tick(a.step===current.steps.length-1?0:a.step);break
 default:pages(act,n)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(b&&!b.disabled)dispatch(b.dataset.act)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();sound(prefs,document.hidden||sheet.open);if(screen==='mission')mission()})
sheet.addEventListener('cancel',()=>{sound(prefs);if(screen==='mission')mission()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.open&&screen==='mission'){e.preventDefault();dispatch('pause')}})
draw()

function map(){
 const entries=lessons.map((l,i)=>{
   const locked=!preview&&i>completed()
   if(chapter===5?!(state.tries[i]||state.done[i]==='guided'):region(i)!==chapter)return ''
   return btn('go:'+i,`<b>${(i+1).toString().padStart(2,'0')}</b><span>${l.title}</span><small>${locked?'After '+i:state.done[i]==='solo'?'✓ Solo':state.done[i]==='guided'?'✓ Guided':preview?'Try →':'Open →'}</small>`,'route',locked)
 }).join('')
 app.innerHTML=`<header>${btn('home','‹ Title')}<small>${completed()} / 30 beacons lit</small>${btn('settings','Settings')}</header>
 <main class="atlas surface arrive"><small>${preview?'Free practice · no locks':'Campaign · follow the signal'}</small><h1>${chapter===5?'Try again':regions[chapter]}</h1>
 <nav>${[...regions,'Try again'].map((s,i)=>btn('chapter:'+i,s,chapter===i?'on':'plain')).join('')}</nav>
 <div class="trail">${entries||'<p>Missed signals and assisted runs appear here.</p>'}</div></main>
 <footer>${btn(preview?'map':'practice',preview?'Campaign map':'Practice any mission')}${btn('book','Field guide')}</footer>`
}
const contact='<a href="https://github.com/kamran-nizamani/deep-learning-game/issues" target="_blank" rel="noopener">Project feedback</a>'
const people='<p><a href="https://kamrandev.me">Kamran Khan</a> · primary developer · <a href="https://github.com/kamran-nizamani">GitHub</a></p><p><a href="https://amarjaleel.me">Amar Jaleel</a> · co-creator, curriculum and project brief · <a href="https://github.com/amarjaleelbanbhan">GitHub</a></p>'
function pages(act,n){
 switch(act){
 case 'map':case 'practice':preview=act==='practice';chapter=region(state.active?.id??Math.min(completed(),29));draw('map');break
 case 'chapter':chapter=n;draw('map');break
 case 'go':if(!preview&&state.campaign?.id===n)restoreCampaign();if(state.active?.id===n&&state.active.practice===preview)draw('mission');else start(n,preview);break
 case 'tutorial':modal('Your first beacon',`<p>Read the signal, then adjust the instruments. A change resets your prediction.</p><p>Make a prediction and check it. Choose Inspect to walk through the calculations, one step at a time.</p><p>Each beacon takes a guided run and a fresh case. Practice lets you jump to any topic.</p><nav>${btn('begin','Start voyage','primary')}${btn('begin','Skip','plain')}</nav>`);break
 case 'begin':state.seen=true;restoreCampaign();save();if(state.active)draw('mission');else start(Math.min(completed(),29));break
 case 'settings':modal('Settings',`${Object.entries({mute:'Mute all sound',low:'Low graphics',still:'Reduced motion',large:'Large text',urdu:'Roman Urdu tips'}).map(([k,v])=>`<label class="row"><input type="checkbox" data-pref="${k}" ${prefs[k]?'checked':''}>${v}</label>`).join('')}
 ${Object.entries({music:'Music',fx:'Effects',air:'Ambience'}).map(([k,v])=>`<label>${v}<input type="range" min="0" max="100" value="${prefs[k]}" data-pref="${k}"></label>`).join('')}
 <nav>${btn('access','Accessibility')}${btn('erase','Clear progress','plain')}</nav>`);break
 case 'erase':modal('Clear this voyage?',`<p>This removes all saved checkpoints, results and settings in this browser.</p>${btn('wipe','Clear everything')} ${btn('close','Cancel')}`);break
 case 'wipe':{let rev=state.revision;state=fresh();state.revision=rev;prefs=state.prefs;save();sound(prefs);draw('home');break}
 case 'rules':modal('How to play',`<p>Choose a signal. Use the controls to change inputs, then solve every field. Round only at the end unless a task says otherwise. Use a minus sign for negative values.</p><p>Hints and Inspect mark a case as guided. Restart or try a fresh case to work independently. A completed second case lights a beacon and opens the next mission. No points are lost on retries.</p><p>Practice is open from the start. Practice preserves your campaign checkpoint. Continue resumes the campaign first. Starting a different campaign mission replaces the previous checkpoint. Completed beacons stay lit. Code examples illustrate equivalent operations. The browser runs JavaScript.</p>${btn('tutorial','Replay tutorial')} ${btn('help','Help')}`);break
 case 'help':modal('Help & feedback',`<p>Use Tab and Enter or tap the controls. Escape pauses the mission or closes a dialog. Restart clears this case. Undo steps back through edits before submission.</p><p>Use a recent browser with JavaScript. If a page fails to load, reconnect and reload. Keep one tab open to save progress. Turn sound on after a click.</p>${btn('access','Accessibility')} ${contact}`);break
 case 'access':modal('Accessibility',`<p>Use keyboard controls or touch, with no timers on answers. Numeric labels accompany plots. Pause or step through any trace. Large text, reduced motion, graphics and audio controls are in Settings.</p>${btn('settings','Settings')} ${contact}`);break
 case 'about':modal('About Signal Isles','<p>Repair a chain of beacons while learning to trace neural networks. For beginners and students revising deep learning. An independent project.</p>'+people);break
 case 'credits':modal('Credits',people+'<p>Original procedural island scenery, diagrams and synthesized audio. System fonts. Sculta was a modeling reference. No outside models, game assets or recordings are included.</p>');break
 case 'privacy':modal('Privacy','<p>This game saves your checkpoint, attempts, progress and preferences in this browser until cleared in Settings or browser storage. There is no account, cloud sync or in-game analytics.</p><p>Your hosting provider may process connection and request logs. External links open other services. GitHub issues are public. Keep personal details private.</p>'+contact);break
 case 'terms':modal('Terms of use','<p>Draft for owner review. Use this learning game for personal study. Check work against your instructor’s conventions. Examples use small illustrative datasets. No grade or certification is offered.</p><p>Rights remain with the creators. No permission to redistribute course files is granted. Follow your school’s rules for assignments.</p>'+contact);break
 case 'book':modal('Field guide','<label>Search by concept or formula<input id="find" type="search"></label>'+lessons.map((l,i)=>`<section class="help"><small>${regions[region(i)]} · ${i+1}</small><h3>${l.title}</h3><p>${l.action} · <code>${l.formula}</code></p><p>${problem(i,0).why}</p>${btn('try:'+i,'Open in practice')}</section>`).join(''));break
 case 'try':start(n,true);break
 }
}
sheet.addEventListener('input',e=>{
 const k=e.target.dataset.pref
 if(k){prefs[k]=e.target.type==='checkbox'?e.target.checked:+e.target.value;save();sound(prefs);draw()}
 if(e.target.id==='find')for(const section of sheet.querySelectorAll('section'))section.hidden=!section.textContent.toLowerCase().includes(e.target.value.toLowerCase())
})

function practiceLink(){
 const match=location.hash.match(/^#practice\/([1-9]|[12]\d|30)$/)
 if(!match)return
 const id=Number(match[1])-1
 if(state.active?.practice&&state.active.id===id)draw('mission')
 else start(id,true)
 history.replaceState(null,'',location.pathname+location.search)
}
practiceLink()
window.addEventListener('hashchange',practiceLink)
