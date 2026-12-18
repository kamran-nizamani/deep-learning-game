import {chart} from './chart.js'
import {seq} from './stop.js'
const repeat=(n,f)=>seq(n,f).join('')
const svg=(h,x,label)=>`<svg viewBox="0 0 460 ${h}" aria-label="${label}" role="img" class="diagram">${x}</svg>`
const cell=(v,cls='')=>`<span class="${cls}">${v}</span>`
const matrix=(m,style=()=>'',caption='')=>`<div><small>${caption}</small><div class="matrix" style="--cols:${m[0].length}">${m.map((r,i)=>r.map((v,j)=>cell(v,style(i,j))).join('')).join('')}</div></div>`
function net(q,step){
 const cols=q.nodes
 const points=cols.map((c,i)=>c.map((v,j)=>[39+i*382/(cols.length-1),110+(j-(c.length-1)/2)*77,v]))
 let edges='',nodes=''
 points.forEach((col,i)=>col.forEach(([x,y,s],j)=>{
   for(const [x2,y2] of points[i+1]||[]){
     const w=i===0?q.weights?.[j]:null
     const f=step>=0&&(step%cols.length===i||step%col.length===j)
     edges+=`<path d="M${x} ${y}L${x2} ${y2}" stroke="${f?'#ffcf85':'#77bbae'}" stroke-width="${f?4:2}" class="${f?'pulse':''}"/>`
     if(w!=null)edges+=`<text x="${x+(x2-x)*.4}" y="${y+(y2-y)*.4-8}" text-anchor="middle">× ${w}</text>`
   }
   nodes+=`<circle cx="${x}" cy="${y}" r="29" stroke="#7de2cb" stroke-width="2" fill="#123e4d"/><text x="${x}" y="${y+6}" text-anchor="middle">${s}</text>`
 }))
 return svg(220,edges+nodes,'Connections from input to output. '+cols.map(a=>a.join(',')).join(' then '))
}
function curve(q,step){
 const lo=q.w!=null?-3:-4,hi=q.w!=null?10:4
 const xs=seq(161,i=>lo+(hi-lo)*i/160)
 const vals=xs.map(q.fn), bot=Math.min(-.2,...vals),top=Math.max(1,...vals)
 const X=x=>32+390*(x-lo)/(hi-lo),Y=y=>222-195*(y-bot)/(top-bot)
 const pt=(v,c)=>`<circle cx="${X(v)}" cy="${Y(q.fn(v))}" r="7" fill="${c}"/>`
 return svg(265,`<path d="M32 ${Y(0)}H428M${X(0)} 15V232" stroke="#89acbd"/>
 <polyline fill="none" stroke="#82e6cc" stroke-width="3" points="${xs.map((x,i)=>X(x)+','+Y(vals[i])).join(' ')}"/>
 ${repeat(hi-lo+1,i=>`<text x="${X(lo+i)}" y="251" text-anchor="middle">${lo+i}</text>`)}
 <text x="2" y="22">${top.toFixed(1)}</text>
 ${pt(q.x,'#ffbd64')}${step>=1&&q.w!=null?pt(q.w,'white'):''}`,'Function graph. Gold marks the selected input.')
}
function windowGrid(q,step,a){
 const {im,out,kernel,conv}=q,i=step>=0?Math.min(step,out.cells.length-1):q.index
 const {r,c,products}=out.cells[i]
 const landing=repeat(out.cells.length,j=>`<button type="button" data-act="cell:${j}" class="${j===i?'picked':''}" aria-label="Position ${Math.floor(j/out.m)},${j%out.m}">${step>=j||a.solved?out.output[j]:a.answers[j]?.trim()?'•':'?'}</button>`)
 const view=matrix(im,(y,x)=>y>=r&&y<r+out.k&&x>=c&&x<c+out.k?'picked':'','Input')
 const filter=conv?matrix(kernel,()=>'', 'Filter'):''
 const prod=conv&&step>=0?matrix(seq(3,j=>products.slice(3*j,3*j+3)),()=> 'picked','Products'):''
 return `<div class="arrays">${view}${filter}${prod}<div><small>Landings</small><div class="matrix" style="--cols:${out.m}">${landing}</div></div></div><p>Top left · row ${r}, column ${c} (zero-based)</p>`
}
function picture(q,step,a){
 switch(q.kind){
 case 'grid':return windowGrid(q,step,a)
 case 'net':return net(q,step)
 case 'curve':return curve(q,step)
 case 'vision':return `<div class="arrays">${matrix(q.im,()=>'', 'Image')}&nbsp;${matrix(q.filter,()=>'', 'Kernel')}${step>=0?matrix(q.map,()=> 'picked','ReLU'):''}${step>=1?matrix([q.flat],()=>'', 'Flatten'):''}</div>`
 case 'bits':return `<div class="row bits">${q.input.map((x,i)=>`<button data-act="bit:${i}" aria-pressed="${!!x}" class="${x?'picked':''}"><small>ID ${i}</small><br>${x}</button>`).join('')}</div>`
 case 'split':return `<div class="band"><i style="flex:${1-q.test-q.val}">Train</i><i style="flex:${q.val}">Val</i>${q.test?`<i style="flex:${q.test}">Test</i>`:''}</div>`
 case 'stack':return svg(240,repeat(q.shape[0],i=>`<g transform="translate(140 ${40+i*22}) skewX(-38) scale(1 .62)"><rect width="210" height="100" fill="#155668" stroke="#91ddcc"/>${repeat(q.shape[1],r=>repeat(q.shape[2],c=>`<rect x="${210*c/q.shape[2]}" y="${100*r/q.shape[1]}" width="${210/q.shape[2]}" height="${100/q.shape[1]}" stroke="#8ac7be" fill="#20716b"/>`))}</g>`),'Sliced stack of images')
 case 'digit':return `<div class="digit">${matrix(['0111100','1100110','0000110','0001100','0011000','0110000','1111110'].map(s=>[...s].map(()=>'')),(r,c)=>r===3&&c===3?'picked':['0111100','1100110','0000110','0001100','0011000','0110000','1111110'][r][c]==='1'?'white':'','Digit sketch · enlarged')}</div>`
 case 'pads':{
   const n=q.n+q.p*2
   return matrix(seq(n,i=>seq(n,j=>i<q.p||j<q.p||i>=n-q.p||j>=n-q.p?'0':'·')),(i,j)=>i%q.s===0&&j%q.s===0&&i<n-2&&j<n-2?'picked':'','Gold marks legal top-left corners')
 }
 case 'tokens':return `<div class="arrays">${q.set.map((w,i)=>cell(w,i<q.n?'token picked':'token')).join('')}</div>`
 case 'timeline':return `<div class="band"><i style="flex:${q.w}">W</i><i style="flex:${q.t-q.w}">→ T</i></div>`
 case 'gates':return `<div class="arrays">${q.names.map((g,i)=>cell(g,i===q.g?'token picked':'token')).join('')}</div>
 <p class="equation">c = f ⊙ c₀ + i ⊙ g<br>h = o ⊙ tanh(c)</p>
 ${q.g===-1&&step>=0?`<div class="arrays">${q.slots.map((s,i)=>cell('Slot '+(i+1)+' · '+s.keep+' + '+s.write,i===Math.floor(step/2)?'token picked':'token')).join('')}</div>`:''}`
 case 'train':{
   if(!q.ready)return net({nodes:[['A','B'],['Σ'],['p']]},step)
   const h=q.r.history
   return chart({train:h.map(x=>x.train),val:h.map(x=>x.val)},step)+`<details><summary>Read exact validation losses</summary><p>${h.map((x,i)=>'E'+(i+1)+' '+x.val.toFixed(6)).join(' · ')}</p></details><p>Restored model · test (p / label)</p><div class="readings">${q.r.results.map(row=>cell(row[3].toFixed(4)+' / '+row[2])).join('')}</div>`
 }
 default:return ''
 }
}
export function visual(q,step,a){
 if(q.kind==='chart'){
   const restore=a.params?.pick==='Restore'
   return chart(q.data,step<q.data.val.length&&step<q.steps.length-1?step:-1)+(a.solved?'':`<div class="epoch-picker"><span>Tap an epoch to set</span>
    <button class="${restore?'':'on'}" aria-pressed="${!restore}" data-act="pick:0">Stop</button>
    <button class="${restore?'on':''}" aria-pressed="${restore}" data-act="pick:1">Restore</button></div>
    <div class="epochs">${repeat(q.data.val.length,i=>`<button data-act="epoch:${i+1}" aria-label="Epoch ${i+1}" class="${Number(a.answers[restore?1:0])===i+1?'picked':''}">${i+1}</button>`)}</div>`)
 }
 return picture(q,step,a)+`<div class="facts ${q.rows.length>5?'many':''}">${q.rows.map(([k,v],i)=>`<div class="${step===i?'lit':''}"><span>${k}</span><strong>${v}</strong>${q.kind==='bars'?`<i style="width:${Math.min(100,Math.abs(+v)*30)}%"></i>`:''}</div>`).join('')}</div>`
}
