export const key='signal-isles-v1'
export const defaults={mute:true,music:32,fx:55,air:25,still:false,low:false,large:false,urdu:false}
export const fresh=()=>({version:1,revision:0,prefs:{...defaults},done:{},active:null,campaign:null,seen:false,tries:{}})
export function decode(raw){
 const s=fresh()
 try{
   const a=JSON.parse(raw)
   if(!a||a.version!==1)return s
   const clamp=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m?x:0
   s.revision=clamp(a.revision,Number.MAX_SAFE_INTEGER)
   s.seen=a.seen===true
   for(const [k,v] of Object.entries(defaults)){
     const x=a.prefs?.[k]
     if(typeof v===typeof x)s.prefs[k]=typeof x==='number'?clamp(x,100):x
   }
   for(let i=0;i<30;i++){
     if(['solo','guided'].includes(a.done?.[i])&&(i===0||s.done[i-1]))s.done[i]=a.done[i]
     s.tries[i]=clamp(a.tries?.[i],10000)
   }
   if(a.campaign&&a.campaign.practice===false){
     s.campaign=decode(JSON.stringify({version:1,active:a.campaign,done:s.done})).active
   }
   const x=a.active
   if(x&&Number.isInteger(x.id)&&x.id>=0&&x.id<30&&(x.practice===true||!x.id||s.done[x.id-1])){
     s.active={id:x.id,practice:x.practice===true,v:clamp(x.v,100000),round:clamp(x.round,1),hint:clamp(x.hint,3),step:typeof x.step==='number'&&Number.isInteger(x.step)&&x.step>=0&&x.step<500?x.step:-1,assisted:x.assisted===true,solved:x.solved===true,
       params:x.params&&typeof x.params==='object'?x.params:{},answers:Array.isArray(x.answers)?x.answers.slice(0,40).map(v=>typeof v==='string'?v.slice(0,40):''):[]}
   }
 }catch{}
 return s
}
