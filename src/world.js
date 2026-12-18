// Orthographic low-poly terrain. The same island mesh is projected at several scales.
export function world(count,low=false){
  let seed=47
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const poly=(p,c)=>`<polygon points="${p.map(x=>x.join(',')).join(' ')}" fill="${c}"/>`
  const group=(x,y,s,inner,cl='')=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="${cl}">${inner}</g></g>`
  const star=`<path d="M0 -9L2 -2 7 0 2 2 0 9 -2 2 -7 0 -2 -2Z" fill="#fff2af"/>`
  const tree=`<path d="M-3 3v-19h6V3" fill="#4c4349"/><path d="M0 -70L-19 -17H-12L-23 -6H22L13 -17H18Z" fill="#12565b"/><path d="M0 -70L-6 -25L0 -28L-2 -6H22L13 -17H18Z" fill="#0b3548"/><path d="M0 -70L-19 -17L-11 -20Z" fill="#69b18d"/>`
  const tower=`<ellipse cx="12" cy="3" rx="62" ry="13" fill="#145264"/>
  <path d="M-38 0L-24 -166H24L38 0Q0 19 -38 0" fill="#ffedc2"/>
  <path d="M5 -166H24L38 0 6 8Z" fill="#ac7690"/><path d="M-30 -85L30 -116 33 -82 -34 -47Z" fill="#f05d46"/>
  <path d="M-15 6V-21Q-6 -39 3 -21V8" fill="#163445"/><path d="M-11 -130v12M-13 -54v11" stroke="#12334a" stroke-width="7"/>
  <path d="M-44 -169H44L31 -154H-31Z" fill="#212d49"/>
  <path d="M-43 -169v-18h86v18M-38 -169v-18m13 0v18m50 0v-18m14 0v18" stroke="#1a344b" stroke-width="3" fill="none"/>
  <circle cy="-197" r="98" fill="url(#light)"/>
  <path d="M-22 -219H22V-172H-22Z" fill="#ffbf51" stroke="#162e46" stroke-width="5"/>
  <path d="M-10 -216H8V-174H-10Z" fill="#ffffcb"/><path d="M0 -250V-278" stroke="#1b354a" stroke-width="5"/>
  <path d="M-36 -218L0 -253 36 -218Z" fill="#ea5844"/><path d="M0 -253L36 -218H8Z" fill="#993850"/>
  <circle cy="-278" r="6" fill="#ffcf70"/><path d="M1 -270Q26 -281 47 -269L39 -260 45 -251Q20 -260 1 -253Z" fill="#ff7955"/>`
  function isle(big){
    const n=16,ring=Array.from({length:n},(_,i)=>{
      let a=Math.PI*2*i/n, r=.83+.17*rand()
      return [Math.round(232*Math.cos(a)*r),Math.round(77*Math.sin(a)*r)]
    })
    const base=ring.map(([x,y])=>[x*.7,y*.8+70+rand()*75])
    const rock=repeat(n/2,i=>{
      const a=ring[i],b=ring[i+1],c=base[i],d=base[i+1]
      return poly([a,b,c],['#33445f','#233853','#283b56','#423f5b'][i%4])+poly([b,c,d],i<5?'#172944':'#4d5068')+poly([c,d,[20,230]],i%3?'#172c46':'#273351')+poly([a,b,[b[0],b[1]+12],[a[0],a[1]+18]],'#25867b')
    })
    return rock+repeat(n,i=>poly([ring[i],ring[(i+1)%n],[0,4]],['#62bb93','#6ec39a','#57b197','#7bc699'][i%4]))+
      `<path d="M30 -10Q-95 12 -40 31T-68 68" stroke="#ffcf85" stroke-width="19" fill="none"/>`+
      repeat(14,i=>group((i%2?-1:1)*(64+rand()*114),-20+rand()*42,.55+rand()*.94,tree))+
      (big?group(10,5,1,tower):group(5,4,.9,tree))+
      repeat(6,i=>group((i%2?-1:1)*(93+rand()*46),29+rand()*12,.35+rand()*.44,tree))+
      `<path d="M-144 46l28 8 -15 113 -13 41Z" fill="#81eee1" opacity=".81"/><path d="M-129 54l12 1 -7 91 -8 22Z" fill="#ecffff" opacity=".86"/>`
  }
  const cloud=`<path d="M-150 0Q-153 -10 -107 -13Q-98 -47 -61 -35Q-27 -102 27 -42Q65 -61 79 -23Q110 -28 112 -10Q161 -9 166 0Z" fill="currentColor"/>`
  const balloon=`<path d="M-9 30L-6 52H6L9 30" stroke="#302b43" fill="none" stroke-width="2"/><path d="M-10 44H10L7 56H-7Z" fill="#5a3341"/><path d="M-9 33C-98 -67 98 -67 9 33Z" fill="#ed6046"/><path d="M-6 33C-64 -67 64 -67 6 33Z" fill="#ffe0a1"/><path d="M-3 33C-29 -67 29 -67 3 33Z" fill="#e14b43"/>`
  return `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
    <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#102444"/><stop offset=".38" stop-color="#286582"/><stop offset=".67" stop-color="#ea9281"/><stop offset=".78" stop-color="#ffc482"/><stop offset="1" stop-color="#60446c"/></linearGradient>
    <radialGradient id="light"><stop stop-color="#fff7a9"/><stop offset="1" stop-color="#ffad48" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1440" height="900" fill="url(#dusk)"/>
    ${repeat(low?34:140,()=>group(rand()*1440,rand()*447,.08+rand()**5*.83,star))}
    <circle cx="1160" cy="459" r="291" fill="url(#light)" opacity=".6"/><circle cx="1160" cy="459" r="165" fill="#ffe29b"/>
    <g color="#ffd9ae" opacity=".66">${repeat(11,()=>group(rand()*1500,475+rand()*225,.4+rand()*.92,cloud))}</g>
    ${group(677,534,.33,isle(false))}${group(1360,523,.36,isle(false))}
    <g color="#bc7380">${repeat(11,i=>group(i*160,766+rand()*50,1.52,cloud))}</g>
    <path d="M700 535Q767 347 982 490T1360 513" stroke="#ffdf92" fill="none" stroke-width="3" stroke-dasharray="6 10"/>
    ${group(988,501,1.08,isle(true))}
    ${group(733,260,.86,balloon,'float')}

    <g stroke="#20314a" fill="none" stroke-width="3">${repeat(6,i=>group(1150+rand()*150,300+rand()*70,.55+rand()*.6,'<path d="M-15 -5Q-6 -6 0 0Q6 -8 16 -9"/>'))}</g>
    <path fill="#213753" d="M0 900V691L130 650 214 717 320 699 501 824 811 866 934 844 1100 777 1198 782 1376 641 1440 620V900Z"/>
    ${repeat(13,i=>group(1063+i*37,836-(i*10),1.2+rand()*1.9,tree))}
    <path fill="#10263d" d="M0 839L274 777 576 870 942 900 1217 817 1440 776V900H0Z"/>
    ${repeat(count,i=>group(800+i*14,125-22*Math.sin(i*.25),.65,star))}
  </svg>`
}
