export function chart({train,val},active=-1) {
  const n=train.length, peak=Math.max(...train,...val,0.1)*1.05
  const X=i=>46+440*i/Math.max(1,n-1), Y=v=>230-200*v/peak
  const path=(vs,c,dash)=>`<polyline fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round" stroke-dasharray="${dash}" points="${vs.map((y,i)=>[X(i),Y(y)].join(',')).join(' ')}"/>${vs.map((y,i)=>`<circle cx="${X(i)}" cy="${Y(y)}" r="${i===active?8:4}" fill="${c}"/>`).join('')}`
  return `<div class="legend"><span>━ Training</span><span>┅ Validation</span></div>
    <svg class="plot" viewBox="0 0 510 270" aria-label="Loss by epoch" role="img">
    ${[0,1,2,3,4].map(i=>`<path d="M41 ${230-i*50}h450" stroke="#46707a" opacity=".6"/><text x="4" y="${235-i*50}">${(i*peak/4).toFixed(2)}</text>`).join('')}
    ${active>=0?`<path d="M${X(active)} 25v210" stroke="white"/>`:''}
    ${path(train,'#81e5d2','none')}${path(val,'#ffbe6a','7 4')}
    ${val.map((_,i)=>`<text x="${X(i)}" text-anchor="middle" y="255">${i+1}</text>`).join('')}</svg>
    <div class="readings">${val.map((y,i)=>`<span class="${active===i?'lit':''}" aria-label="Epoch ${i+1}, training ${train[i]}, validation ${y}"><small>E${i+1}</small>${y.toFixed(2)}</span>`).join('')}</div>`
}
