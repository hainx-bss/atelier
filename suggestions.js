function rgb(hex){
 if(!/^#[0-9a-f]{6}$/i.test(hex||''))return [0,0,0]
 return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
}
function colorInfo(hex){
 const [r,g,b]=rgb(hex).map(v=>{
  v/=255
  return v<=.04045?v/12.92:((v+.055)/1.055)**2.4
 })
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b)
 const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b)
 const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b)
 const L=.2104542553*l+.793617785*m-.0040720468*s
 const a=1.9779984951*l-2.428592205*m+.4505937099*s
 const bb=.0259040371*l+.7827717662*m-.808675766*s
 return {L,C:Math.hypot(a,bb),h:Math.atan2(bb,a)*180/Math.PI}
}
function colorDistance(a,b){
 const x=colorInfo(a),y=colorInfo(b)
 const angle=(x.h-y.h)*Math.PI/180
 return Math.sqrt((x.L-y.L)**2+x.C*x.C+y.C*y.C-2*x.C*y.C*Math.cos(angle))
}
function score(hex){
 return Math.max(0,1-colorDistance(hex,favorite.value)/.65)
}
const suggestionLocks=[false,false,false,false]
let suggestionControlsReady=false
let suggestionSignature=''
function initSuggestions(){
 if(suggestionControlsReady)return
 suggestionControlsReady=true
 const panel=document.createElement('div')
 panel.id='suggestionControls'
 const paletteLabel=document.createElement('label')
 paletteLabel.append('Bảng màu nhanh ')
 const palette=document.createElement('select')
 palette.setAttribute('aria-label','Bảng màu nhanh')
 const presets=[['Chọn màu',''],['Trắng ngà','#fffaf0'],['Be cát','#c1a47c'],['Xám đá','#777873'],['Đen than','#242529'],['Xanh navy','#25354e'],['Xanh rêu','#65704b'],['Nâu đất','#805438']]
 presets.forEach(([label,value])=>palette.add(new Option(label,value)))
 palette.onchange=()=>{
  if(!palette.value)return
  favorite.value=palette.value
  persist()
  suggest()
 }
 favorite.addEventListener('input',()=>{palette.value='';suggest()})
 paletteLabel.append(palette)
 panel.append(paletteLabel)
 const lockText=document.createElement('p')
 lockText.textContent='Giữ món đang mặc'
 panel.append(lockText)
 groups.forEach((group,g)=>{
  const label=document.createElement('label')
  const box=document.createElement('input')
  box.type='checkbox'
  box.onchange=()=>{suggestionLocks[g]=box.checked;suggest()}
  label.append(box,group+' ')
  panel.append(label)
 })
 suggestions.before(panel)
 const explanation=document.createElement('p')
 explanation.id='suggestionExplanation'
 suggestions.after(explanation)
}
function suggest(){
 document.getElementById('shuffle').disabled=suggestionLocks.every((locked,g)=>locked||names[g].length===1)
 initSuggestions()
 const signature=JSON.stringify([favorite.value,selected,suggestionLocks,colors,names])
 if(signature===suggestionSignature)return
 suggestionSignature=signature
 const infos=new Map()
 function info(c){
  if(!infos.has(c))infos.set(c,colorInfo(c))
  return infos.get(c)
 }
 const candidates=colors.map((group,g)=>{
  let indices=group.map((c,i)=>i).filter(i=>g===3||group[i]!=='transparent')
  if(suggestionLocks[g]&&indices.includes(selected[g]))return [selected[g]]
  if(indices.length>12){
   indices.sort((a,b)=>{
    const merit=i=>group[i]==='transparent'?0:score(group[i])+(info(group[i]).C<.07?.15:0)
    return merit(b)-merit(a)
   })
   indices=indices.slice(0,12)
  }
  return indices.sort((a,b)=>score(group[b])-score(group[a])).slice(0,8)
 })
 const results=[]
 function evaluate(outfit){
  const palette=outfit.map((v,g)=>colors[g][v]).filter(c=>c!=='transparent')
  const target=Math.max(...palette.map(score))
  const chromatic=palette.map(info).filter(c=>c.C>.085)
  let clash=0
  for(let i=0;i<chromatic.length;i++)for(let j=i+1;j<chromatic.length;j++){
   const diff=Math.abs(((chromatic[i].h-chromatic[j].h+540)%360)-180)
   if(diff>45&&diff<135)clash+=.07
  }
  const neutral=palette.map(info).filter(c=>c.C<.07).length
  const rank=target*.65+neutral*.045-clash
  results.push({outfit,rank})
 }
 function visit(outfit){
  if(outfit.length===4){evaluate(outfit);return}
  for(const i of candidates[outfit.length])visit([...outfit,i])
 }
 visit([])
 results.sort((a,b)=>b.rank-a.rank)
 const chosen=[]
 while(chosen.length<3&&results.length){
  let best=-1,bestRank=-Infinity
  for(let i=0;i<results.length;i++){
   const entry=results[i]
   if(chosen.some(x=>x.outfit.every((v,g)=>v===entry.outfit[g])))continue
   const similarity=chosen.length?Math.max(...chosen.map(x=>entry.outfit.reduce((n,v,g)=>n+(v===x.outfit[g]?1:0),0))):0
   const rank=entry.rank-.075*similarity
   if(rank>bestRank){bestRank=rank;best=i}
  }
  if(best<0)break
  chosen.push(results.splice(best,1)[0])
 }
 suggestions.replaceChildren()
 chosen.forEach(({outfit},i)=>{
  const button=document.createElement('button')
  button.title=outfit.map((v,g)=>names[g][v]).join(' · ')
  button.setAttribute('aria-label','Gợi ý '+(i+1)+': '+button.title)
  const label=document.createElement('div')
  label.textContent='Bộ '+(i+1)
  button.append(label)
  outfit.forEach((v,g)=>{
   const color=colors[g][v]
   if(color==='transparent')return
   const dot=document.createElement('span')
   dot.className='swatch'
   dot.style.background=color
   button.append(dot)
  })
  const namesList=document.createElement('span')
  namesList.className='lookNames'
  namesList.textContent=outfit.map((v,g)=>names[g][v]).filter((_,g)=>g!==3||outfit[g]).join(' · ')
  button.append(namesList)
  button.onclick=()=>apply(outfit)
  suggestions.append(button)
 })
 document.getElementById('suggestionExplanation').textContent='Món đã chọn sẽ được giữ khi đổi bộ hoặc thử gợi ý.'
}
