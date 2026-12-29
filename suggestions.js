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
// --- Colour rules -----------------------------------------------------------
// A "piece" is {g, hex, pattern, cut}: group 0 top, 1 trousers, 2 shoes, 3 coat, 4 mid layer.
// Every reason shown to the user comes from the rule that fired; nothing is scored in public.
const nouns=['áo','quần','giày','áo khoác','lớp giữa']
const harmonies=[['all','Tất cả'],['neutral','Trung tính'],['tonal','Cùng tông'],['contrast','Tương phản']]
// Who a piece is compared with: top with trousers, shoes with trousers, mid layer with top,
// and the coat with the mid layer when one is worn, else with the top.
const counterpart=[1,0,1,0,0]
const partnerOf=(g,pieces)=>(g===3&&pieces.find(p=>p.g===4))||pieces.find(p=>p.g===counterpart[g])
// Only a cardigan (2) or an overshirt (5) goes over the turtleneck (top cut 3).
const clashes=(top,mid)=>!!top&&!!mid&&top.cut===3&&mid.cut!==2&&mid.cut!==5

function describe(hex,pattern='plain',cut=0,g=0){
 const {L,C,h}=colorInfo(hex)
 const hue=(h+360)%360
 const denim=(g===1&&cut===2)||(g===3&&cut===0)
 // Menswear neutrals: white to black, navy and denim blues, beige to brown.
 const neutral=C<.03||(hue>=225&&hue<=280&&C<.075&&(L<.7||denim))||(hue>=45&&hue<=85&&C<.1&&L<.8)
 return {g,hex,pattern,cut,L,C,hue,neutral,strong:!neutral&&C>=.095}
}
function hueGap(a,b){return Math.abs(((a.hue-b.hue+540)%360)-180)}
const sameHue=(a,b)=>a.C>=.03&&b.C>=.03&&hueGap(a,b)<=30
function toneName(piece){
 const label=family(piece.hex)
 return label?label.toLowerCase():''
}
const named=piece=>nouns[piece.g]+' '+toneName(piece)
const sentence=text=>text.charAt(0).toUpperCase()+text.slice(1)

// Judges a set of pieces: whether it breaks a hard rule, how it ranks, and which harmonies it is.
function judge(pieces){
 const by=[]
 pieces.forEach(p=>{by[p.g]=p})
 const [top,bottom,shoes,coat,mid]=by
 // The upper half is read by its mid layer when there is one.
 const upper=mid||top
 const colored=pieces.filter(p=>!p.neutral)
 const patterned=pieces.filter(p=>p.pattern!=='plain')
 const busy=pieces.filter(p=>p.strong||p.pattern!=='plain').length
 let veto=busy>2
 let rank=0
 const pairs=[[top,bottom],[mid,top],[mid,bottom],[coat,upper]].filter(([a,b])=>a&&b)
 // Tone on tone needs a step in lightness, otherwise the two read as a failed match.
 for(const [a,b] of pairs){
  if(!a.neutral&&!b.neutral&&sameHue(a,b)&&Math.abs(a.L-b.L)<.1)veto=true
 }
 const gap=upper&&bottom?Math.abs(upper.L-bottom.L):0
 rank+=Math.min(gap,.45)
 if(gap<.1&&!(upper.L<.35&&bottom.L<.35))rank-=.2
 // A mid layer as light as the shirt under it loses the layering.
 if(mid&&top&&Math.abs(mid.L-top.L)<.1)rank-=.1
 for(let i=0;i<colored.length;i++)for(let j=i+1;j<colored.length;j++){
  const diff=hueGap(colored[i],colored[j])
  if(diff>50&&diff<130)rank-=colored[i].strong||colored[j].strong?.3:.12
 }
 for(const p of [shoes,coat]){
  if(!p)continue
  if(p.strong)rank-=.3
  else if(p.neutral)rank+=.08
 }
 if(shoes&&bottom&&shoes.L<=bottom.L+.05)rank+=.05
 if(colored.length===1)rank+=.15
 if(colored.length>2)rank-=.15
 if(patterned.length>1)rank-=.25
 const tonalPair=pieces.some((a,i)=>pieces.some((b,j)=>j>i&&sameHue(a,b)&&Math.abs(a.L-b.L)>=.12))
 const tags={
  neutral:!colored.length,
  tonal:tonalPair&&colored.every(a=>colored.every(b=>a===b||hueGap(a,b)<=30)),
  contrast:gap>=.3||colored.some(a=>colored.some(b=>hueGap(a,b)>=130))
 }
 return {veto,rank,tags,colored,patterned,gap,by}
}

// One line for one candidate colour in its slot, given the other pieces.
function candidateReason(piece,others){
 const colored=others.filter(p=>!p.neutral)
 const partner=partnerOf(piece.g,others)||others[0]
 if(!partner)return piece.neutral?'Màu trung tính':'Điểm màu của bộ'
 const tonal=[partner,...others].find(p=>sameHue(piece,p)&&Math.abs(piece.L-p.L)>=.1)
 if(tonal)return 'Cùng tông '+named(tonal)+', '+(piece.L>tonal.L?'sáng':'đậm')+' hơn nên vẫn tách lớp'
 if(piece.neutral){
  if(colored.length)return 'Trung tính, làm nền cho '+named(colored[0])
  if(piece.g===2&&piece.L<partner.L-.1)return 'Trung tính, đậm hơn '+nouns[partner.g]+' ở dưới chân'
  if(Math.abs(piece.L-partner.L)>=.25)return (piece.L>partner.L?'Sáng':'Đậm')+' hơn hẳn '+named(partner)+', tách rõ hai phần'
  return 'Trung tính, liền mạch với '+named(partner)
 }
 if(!colored.length){
  if(piece.strong)return 'Điểm nhấn rõ, các món còn lại đều trung tính'
  if(piece.L>=.75)return 'Màu nhạt, làm sáng bộ trên nền '+named(partner)
  return 'Màu dịu, đi êm với '+named(partner)+' trung tính'
 }
 const opposite=colored.find(p=>hueGap(piece,p)>=130)
 if(opposite)return 'Đối màu với '+named(opposite)+', tạo tương phản'
 const near=colored.find(p=>hueGap(piece,p)<=60)
 if(near)return 'Gần tông '+named(near)+', chuyển màu êm'
 return 'Hai màu khác tông, hợp khi muốn nổi bật'
}

// One line for a whole outfit.
function outfitReason(result){
 const {colored,patterned,tags,by}=result
 const bottom=by[1],top=by[4]||by[0]
 let text
 if(!colored.length){
  if(Math.abs(top.L-bottom.L)>=.25)text='Toàn trung tính, '+named(top)+' và '+named(bottom)+' sáng tối tách rõ'
  else if(Object.values(by).every(p=>!p||p.L<.45))text='Toàn trung tính đậm, liền một khối từ trên xuống'
  else text='Toàn trung tính, không màu nào tranh nhau'
 }else if(colored.length===1)text='Một điểm màu ở '+named(colored[0])+', còn lại trung tính'
 else if(tags.tonal)text='Cùng tông '+toneName(colored[0])+', khác độ đậm nhạt'
 else{
  const [a,b]=colored
  const rest=colored.length===2?', phần còn lại làm nền':''
  if(hueGap(a,b)>=130)text=sentence(named(a))+' đối màu '+named(b)+rest
  else if(hueGap(a,b)<=60)text=sentence(named(a))+' và '+named(b)+' gần tông, chuyển màu êm'
  else text=sentence(named(a))+' đi với '+named(b)+', bộ nhiều màu'
 }
 if(patterned.length===1)text+='. Chỉ một món có họa tiết'
 return text
}

// --- Panel ------------------------------------------------------------------
const suggestionLocks=[false,false,false,false,false]
const colorPanel=document.getElementById('colorsPanel')
let harmony='all'
let colorSignature=''

function make(tag,className,text){
 const node=document.createElement(tag)
 if(className)node.className=className
 if(text)node.textContent=text
 return node
}
function section(id,title){
 const box=make('section','ideas')
 const heading=make('h2','',title)
 heading.id=id
 box.setAttribute('aria-labelledby',id)
 box.append(heading)
 return box
}

// Static part, built now: closet.js reads #favorite while it loads.
const harmonyBar=make('div','segmented ideas__harmony')
harmonyBar.setAttribute('role','group')
harmonyBar.setAttribute('aria-label','Kiểu phối')
for(const [value,label] of harmonies){
 const chip=make('button','',label)
 chip.type='button'
 chip.dataset.harmony=value
 chip.dataset.key='harmony-'+value
 chip.setAttribute('aria-pressed',String(value===harmony))
 chip.onclick=()=>{
  harmony=value
  for(const other of harmonyBar.children)other.setAttribute('aria-pressed',String(other===chip))
  renderColors()
 }
 harmonyBar.append(chip)
}
// Two views, so each stays short: whole outfits, or one piece at a time.
let ideaView='outfits',aroundPiece=true,outfitCount=12
const viewBar=make('div','chips ideas__views')
viewBar.setAttribute('role','group')
viewBar.setAttribute('aria-label','Loại đề xuất')
for(const [value,label] of [['outfits','Bộ đồ từ tủ'],['pieces','Từng món']]){
 const chip=make('button','chip',label)
 chip.type='button'
 chip.dataset.view=value
 chip.dataset.key='view-'+value
 chip.onclick=()=>{ideaView=value;renderColors()}
 viewBar.append(chip)
}
const ownedSection=section('ownedIdeasTitle','Món trong tủ hợp với bộ này')
const ownedHint=make('p','ideas__hint')
const ownedList=make('ul','ownedIdeas')
ownedSection.append(ownedHint,ownedList)
const slotSection=section('slotIdeasTitle','Màu nên thêm vào tủ')
const ideaHint=make('p','ideas__hint')
const ideaList=make('ul','colorIdeas')
slotSection.append(ideaHint,ideaList)
const outfitSection=section('outfitIdeasTitle','Phối từ tủ của bạn')
const outfitList=make('ul','outfitIdeas')
const outfitHint=make('p','ideas__hint')
const aroundLabel=make('label','toggle-chip ideas__around')
const aroundBox=make('input')
aroundBox.type='checkbox'
aroundBox.dataset.key='ideas-around'
aroundBox.onchange=()=>{aroundPiece=aroundBox.checked;renderColors()}
const aroundText=make('span')
aroundLabel.append(aroundBox,aroundText)
const moreOutfits=make('button','btn ideas__more','Xem thêm bộ')
moreOutfits.type='button'
moreOutfits.dataset.key='ideas-more-outfits'
moreOutfits.onclick=()=>{outfitCount+=12;renderColors()}
outfitSection.append(outfitHint,aroundLabel,outfitList,moreOutfits)

const favoriteSection=section('favoriteTitle','Màu bạn thích')
const favoriteRow=make('div','favoriteColors')
const favorite=make('input')
favorite.type='color'
favorite.id='favorite'
favorite.value='#456480'
favorite.dataset.key='favorite'
favorite.setAttribute('aria-label','Chọn màu khác')
const presets=[['Trắng ngà','#f6f3e9'],['Be cát','#c1a47c'],['Xám','#858889'],['Đen','#18191c'],['Xanh navy','#25354e'],['Xanh denim','#456480'],['Xanh rêu','#65704b'],['Nâu da bò','#805438'],['Đỏ rượu','#742e3c']]
for(const [label,hex] of presets){
 const button=make('button','favoriteColors__item')
 button.type='button'
 button.title=label
 button.value=hex
 button.dataset.key='favorite-'+hex
 button.setAttribute('aria-label','Thích màu '+label)
 const dot=make('span','swatch')
 dot.style.background=hex
 button.append(dot)
 button.onclick=()=>{favorite.value=hex;favoriteChanged()}
 favoriteRow.append(button)
}
const customLabel=make('label','favoriteColors__custom')
customLabel.append(favorite,'Màu khác')
favoriteRow.append(customLabel)
favoriteSection.append(make('p','ideas__hint','Màu gần với màu này được xếp lên trước.'),favoriteRow)
favorite.oninput=favoriteChanged
colorPanel.append(viewBar,harmonyBar,ownedSection,slotSection,favoriteSection,outfitSection)

function syncFavorite(){
 for(const button of favoriteRow.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.value===favorite.value))
}
function favoriteChanged(){
 persist()
 renderColors()
}
const nearFavorite=hex=>colorDistance(hex,favorite.value)<.09
const favoriteBonus=hex=>Math.max(0,.12-colorDistance(hex,favorite.value)*.6)

const wornPiece=g=>{
 const item=wornItem(g)
 if(!item||item.color==='transparent')return null
 return {...describe(item.color,item.pattern||'plain',item.cut,g),item}
}

// Colours for one slot, taken from the real catalog colours of the cut on the body.
function slotCut(g){
 const item=wornItem(g)
 if(item&&item.color!=='transparent')return item.cut
 // Nothing worn there: offer the first piece already owned, else a bomber or a crew neck.
 const owned=colors[g].findIndex(c=>c!=='transparent')
 return owned>=0?itemMeta[g][owned].cut:g===3?1:0
}
function slotIdeas(g){
 const others=groupOrder.filter(o=>o!==g).map(wornPiece).filter(Boolean)
 const top=others.find(p=>p.g===0),mid=others.find(p=>p.g===4)
 let cut=slotCut(g)
 // Over a turtleneck the mid layer ideas are cardigans.
 if(g===4&&clashes(top,{cut}))cut=2
 const style=catalog.find(s=>s.group===g&&s.cut===cut)
 if(!style||(g===0&&clashes({cut},mid)))return {style:null,ideas:[]}
 const current=wornItem(g)
 const pattern=current&&current.color!=='transparent'?current.pattern||'plain':'plain'
 const found=[]
 for(const [label,hex] of style.colors){
  const piece=describe(hex,pattern,style.cut,g)
  const result=judge([...others,piece])
  if(result.veto)continue
  const partner=partnerOf(g,others)
  if(harmony==='neutral'&&!piece.neutral)continue
  if(harmony==='tonal'&&!others.some(p=>sameHue(piece,p)&&Math.abs(piece.L-p.L)>=.12))continue
  if(harmony==='contrast'&&!(partner&&Math.abs(piece.L-partner.L)>=.3)&&!others.some(p=>!p.neutral&&!piece.neutral&&hueGap(piece,p)>=130))continue
  let reason=candidateReason(piece,others)
  if(nearFavorite(hex))reason+='. Gần màu bạn thích'
  found.push({label,hex,pattern,reason,neutral:piece.neutral,rank:result.rank+favoriteBonus(hex),owned:ownedIndex({group:g,cut:style.cut,color:hex,pattern})>=0})
 }
 found.sort((a,b)=>b.rank-a.rank||Number(b.owned)-Number(a.owned))
 // Keep the list varied: no near-identical shades, no one reason or family taking over.
 const ideas=[],families={},said={},kinds={true:0,false:0}
 for(const share of [1,2])for(const idea of found){
  if(ideas.length===12)break
  const name=family(idea.hex)
  if((families[name]||0)>=share||ideas.some(x=>colorDistance(x.hex,idea.hex)<.06))continue
  if(harmony==='all'&&(kinds[idea.neutral]>=7||said[idea.reason]>=3))continue
  said[idea.reason]=(said[idea.reason]||0)+1
  families[name]=(families[name]||0)+1
  kinds[idea.neutral]++
  ideas.push(idea)
 }
 return {style,ideas}
}

// Same as tapping a colour on a catalog card: cut, fit, pattern and the other pieces stay.
function tryColor(g,style,idea){
 const current=wornItem(g)
 activeTrial=g
 nextPattern='plain'
 const owned=ownedIndex({group:g,cut:style.cut,color:idea.hex,pattern:idea.pattern})
 if(owned>=0&&owned===selected[g]){
  if(trials[g])endTrial(g)
 }else{
  const base=style.name+' · '+idea.label
  const fit=current&&current.cut===style.cut?{...current.fit}:{}
  trials[g]={group:g,cut:style.cut,name:patternName(base,idea.pattern),baseName:base,color:idea.hex,pattern:idea.pattern,fit}
  draw()
 }
 announce('Đang thử '+style.name.toLowerCase()+' '+idea.label.toLowerCase()+'.')
}

// Owned pieces for one slot, best match with the rest of the outfit first.
function ownedIdeas(g){
 const others=groupOrder.filter(o=>o!==g).map(wornPiece).filter(Boolean)
 const top=others.find(p=>p.g===0),mid=others.find(p=>p.g===4)
 return colors[g].flatMap((hex,index)=>{
  if(hex==='transparent')return []
  const meta=itemMeta[g][index]
  const piece=describe(hex,meta.pattern||'plain',meta.cut,g)
  const result=judge([...others,piece])
  if(result.veto||(harmony!=='all'&&!result.tags[harmony]))return []
  if((g===4&&clashes(top,piece))||(g===0&&clashes(piece,mid)))return []
  return [{index,reason:candidateReason(piece,others),rank:result.rank+(meta.favorite?.08:0)+favoriteBonus(hex)}]
 }).sort((a,b)=>b.rank-a.rank)
}
function renderOwnedIdeas(g){
 const locked=suggestionLocks[g]
 const ideas=locked?[]:ownedIdeas(g)
 ownedHint.textContent=locked?'Đang khóa '+nouns[g]+'. Mở khóa ở ô '+groups[g]+' để đổi món.'
  :ideas.length?sentence(nouns[g])+' trong tủ, hợp nhất đứng trước. Chọn ô khác để xem món khác.'
  :'Tủ chưa có '+nouns[g]+' hợp với bộ này'+(harmony==='all'?'.':' theo cách phối đã chọn.')
 ownedList.replaceChildren(...ideas.map(({index,reason})=>{
  const row=make('li')
  const button=make('button','ownedIdea')
  button.type='button'
  button.dataset.key='owned-'+g+'-'+index
  button.setAttribute('aria-pressed',String(!trials[g]&&selected[g]===index))
  button.setAttribute('aria-label',names[g][index]+'. '+reason)
  button.title=names[g][index]+'. '+reason
  button.append(thumbnail(g,index),make('span','ownedIdea__name',names[g][index]))
  button.onclick=()=>choose(g,index)
  row.append(button)
  return row
 }))
}

function renderSlotIdeas(g){
 const locked=suggestionLocks[g]
 const {style,ideas}=locked?{ideas:[]}:slotIdeas(g)
 if(!ideas.length){
  ideaHint.textContent=locked?'Đang khóa '+nouns[g]+'. Mở khóa ở ô '+groups[g]+' để thử màu khác.'
   :harmony==='all'?'Chưa có màu nào hợp. Đổi món khác rồi thử lại.':'Kiểu này không có màu đúng cách phối đã chọn. Chọn Tất cả để xem thêm.'
  ideaList.replaceChildren()
  return
 }
 const worn=wornItem(g)?.color.toLowerCase()
 ideaHint.textContent=style.name+'. Chạm một màu để thử, các món khác giữ nguyên.'
 ideaList.replaceChildren(...ideas.map(idea=>{
  const row=make('li')
  const button=make('button','colorIdea')
  button.type='button'
  button.dataset.key='color-'+g+'-'+idea.hex
  const chosen=idea.hex.toLowerCase()===worn
  button.setAttribute('aria-pressed',String(chosen))
  button.setAttribute('aria-label',idea.label+(idea.owned?', có trong tủ':'')+'. '+idea.reason)
  button.title=idea.reason
  const chip=make('span','colorIdea__chip')
  chip.style.background=idea.hex
  button.append(chip,make('span','colorIdea__name',idea.label))
  if(idea.owned){
   const owned=make('span','colorIdea__owned')
   owned.append(icon('hanger'))
   button.append(owned)
  }
  // One line of advice, for the colour on the body, in a space that is always there.
  if(chosen)ideaHint.textContent=style.name+' '+idea.label.toLowerCase()+': '+idea.reason.charAt(0).toLowerCase()+idea.reason.slice(1)+'.'
  button.onclick=()=>tryColor(g,style,idea)
  row.append(button)
  return row
 }))
}

// --- Whole outfits from owned pieces ---
// The chosen piece is the heart of the ideas, also when it is only being tried on.
const canHold=g=>!!wornPiece(g)
const held=g=>suggestionLocks[g]||(aroundPiece&&g===selectedSlot&&canHold(g))
// A big wardrobe stays quick: at most 10 choices a slot and 20 000 combinations in all.
function choiceLimits(){
 const limits=colors.map((list,g)=>held(g)?1:Math.min(list.length,10))
 while(limits.reduce((a,b)=>a*b,1)>20000){
  // Trim the longest list; on a tie shoes, coat and mid layer go before trousers and top.
  const longest=[2,3,4,1,0].reduce((best,g)=>limits[g]>limits[best]?g:best,2)
  limits[longest]--
 }
 return limits
}
function slotChoices(g,limit){
 if(held(g)){
  const piece=wornPiece(g)
  return [{index:selected[g],piece,locked:true}]
 }
 const all=colors[g].map((hex,i)=>({index:i,piece:hex==='transparent'?null:describe(hex,itemMeta[g][i].pattern||'plain',itemMeta[g][i].cut,g),liked:!!itemMeta[g][i].favorite}))
 if(all.length<=limit)return all
 const merit=c=>(c.liked?.3:0)+(c.piece?favoriteBonus(c.piece.hex)+(c.piece.neutral?.05:0):.1)
 all.sort((a,b)=>merit(b)-merit(a))
 const picked=[],seen=new Set()
 for(const c of all){
  const name=c.piece?family(c.piece.hex):''
  if(!seen.has(name)){seen.add(name);picked.push(c)}
 }
 for(const c of all)if(!picked.includes(c))picked.push(c)
 return picked.slice(0,limit)
}
function outfitIdeas(){
 const limits=choiceLimits()
 const choices=limits.map((limit,g)=>slotChoices(g,limit))
 const results=[]
 const sets=choices.reduce((list,options)=>list.flatMap(set=>options.map(option=>[...set,option])),[[]])
 for(const set of sets){
  // A knit over the turtleneck is only shown when the user holds both.
  if(clashes(set[0].piece,set[4].piece)&&!(set[0].locked&&set[4].locked))continue
  const outfit=set.map(x=>x.index)
  const result=judge(set.map(x=>x.piece).filter(Boolean))
  if(result.veto||(harmony!=='all'&&!result.tags[harmony]))continue
  let rank=result.rank
  for(const x of set)if(x.piece&&!x.locked)rank+=(x.liked?.08:0)+favoriteBonus(x.piece.hex)*.5
  results.push({outfit,rank,result})
 }
 results.sort((a,b)=>b.rank-a.rank)
 results.length=Math.min(results.length,5000)
 const chosen=[]
 const used=choices.map(()=>({}))
 while(chosen.length<outfitCount&&results.length){
  let best=-1,bestRank=-Infinity
  for(let i=0;i<results.length;i++){
   const {outfit,rank}=results[i]
   let penalty=0
   outfit.forEach((v,g)=>{if(!held(g))penalty+=(used[g][v]||0)*(g<2?.3:.08)})
   // Two ideas must differ in top or trousers while the wardrobe allows it.
   if(chosen.some(x=>x.outfit[0]===outfit[0]&&x.outfit[1]===outfit[1]))penalty+=1
   if(rank-penalty>bestRank){bestRank=rank-penalty;best=i}
  }
  const [next]=results.splice(best,1)
  next.outfit.forEach((v,g)=>{used[g][v]=(used[g][v]||0)+1})
  chosen.push(next)
 }
 return {ideas:chosen,more:results.length>0}
}

// The look an idea would give: locked try-ons stay, changed pieces take their own saved fit.
function ideaLook(outfit){
 return {
  selected:outfit.slice(),
  settings:Object.fromEntries(outfit.map((v,g)=>[g,v===selected[g]?{...settings[g]}:itemFit(g,v)])),
  trials:Object.fromEntries(Object.entries(trials).filter(([g])=>held(Number(g))))
 }
}
function ideaNames(look){
 return groupOrder.map(g=>{
  const v=look.selected[g]
  return look.trials[g]?.name??(colors[g][v]==='transparent'?'':names[g][v])
 }).filter(Boolean)
}
function saveIdea(outfit){
 const look=structuredClone(ideaLook(outfit))
 const known=archiveData.some(o=>JSON.stringify(o)===JSON.stringify(look))
 if(!known){
  archiveData.push(look)
  persist()
  renderArchive()
 }
 announce(known?'Bộ này đã lưu trước đó.':'Đã lưu bộ.',{label:'Xem',action:()=>saved.showModal()})
}
function renderOutfitIdeas(){
 const group=typeof selectedSlot==='number'?selectedSlot:0
 aroundBox.disabled=!canHold(group)
 aroundBox.checked=aroundPiece&&!aroundBox.disabled
 aroundText.textContent=aroundBox.disabled?'Giữ món đang chọn':'Giữ '+wornItem(group).name
 const {ideas,more}=outfitIdeas()
 const rows=[]
 outfitHint.textContent=aroundBox.disabled?'Chọn một món đang mặc để phối quanh món đó.'
  :aroundBox.checked?ideas.length+' bộ quanh '+wornItem(group).name+', ghép từ đồ trong tủ.'
  :ideas.length+' bộ từ đồ trong tủ, không giữ món nào.'
 moreOutfits.hidden=!more||outfitCount>=60
 const onBody=Object.keys(trials).some(g=>!held(Number(g)))?'':selected.join()
 if(!ideas.some(idea=>idea.outfit.join()!==onBody)){
  outfitHint.textContent='Chỉ dùng đồ bạn đã có.'
  const row=make('li','empty')
  const locked=suggestionLocks.some(Boolean)
  row.append(make('p','',harmony!=='all'?'Tủ chưa có bộ nào đúng cách phối đã chọn. Chọn Tất cả hoặc thêm món.':locked?'Không còn bộ khác với các món đang khóa. Mở khóa bớt hoặc thêm món.':'Tủ chưa đủ món để ghép bộ khác.'))
  const more=make('button','btn','Thêm món từ kho mẫu')
  more.type='button'
  more.dataset.key='ideas-more'
  more.onclick=()=>showPanel('catalog')
  row.append(more)
  outfitList.replaceChildren(row)
  return
 }
 ideas.forEach(({outfit,result},i)=>{
  const look=ideaLook(outfit)
  const items=ideaNames(look)
  const why=outfitReason(result)
  const row=make('li','outfitIdea')
  const wear=make('button','outfitIdea__wear')
  wear.type='button'
  wear.dataset.key='idea-'+outfit.join('-')
  wear.setAttribute('aria-label','Mặc bộ '+(i+1)+': '+items.join(', ')+'. '+why)
  const figure=make('img','outfitIdea__figure')
  figure.alt=''
  figure.decoding='sync'
  figure.src=lookImage(look,240)
  wear.setAttribute('aria-pressed',String(outfit.join()===onBody))
  wear.title=items.join(' · ')+'. '+why
  wear.append(figure,make('span','outfitIdea__items',(aroundBox.checked?items.filter(name=>name!==wornItem(group).name):items).join(' · ')))
  wear.onclick=()=>{
   // apply() keeps locked slots; the piece the ideas are built around stays the same way.
   const locks=suggestionLocks.slice()
   outfit.forEach((v,g)=>{suggestionLocks[g]=!!held(g)})
   const wearing=ideaLook(outfit)
   apply(outfit)
   locks.forEach((v,g)=>{suggestionLocks[g]=v})
   trials=wearing.trials
   draw()
   announce('Đã mặc bộ gợi ý.')
  }
  const keep=make('button','btn btn--quiet btn--icon outfitIdea__save')
  keep.type='button'
  keep.dataset.key='idea-save-'+outfit.join('-')
  keep.setAttribute('aria-label','Lưu bộ '+(i+1))
  keep.title='Lưu bộ'
  keep.append(icon('bookmark'))
  keep.onclick=()=>saveIdea(outfit)
  row.append(wear,keep)
  rows.push(row)
 })
 outfitList.replaceChildren(...rows)
}

// Cheap to call often: nothing is computed while hidden or when nothing relevant changed.
function renderColors(){
 if(colorPanel.hidden)return
 syncFavorite()
 const slot=typeof selectedSlot==='number'?selectedSlot:0
 const signature=JSON.stringify([ideaView,aroundPiece,outfitCount,favorite.value,harmony,slot,suggestionLocks,selected,trials,settings,names,colors,itemMeta])
 if(signature===colorSignature)return
 colorSignature=signature
 const focused=colorPanel.contains(document.activeElement)?document.activeElement.dataset.key:null
 const pieces=ideaView==='pieces'
 for(const chip of viewBar.children)chip.setAttribute('aria-pressed',String(chip.dataset.view===ideaView))
 for(const box of [ownedSection,slotSection,favoriteSection])box.hidden=!pieces
 outfitSection.hidden=pieces
 if(pieces){
  renderOwnedIdeas(slot)
  renderSlotIdeas(slot)
 }else renderOutfitIdeas()
 if(focused){
  const again=colorPanel.querySelector('[data-key="'+focused+'"]')
  if(again&&again!==document.activeElement)again.focus({preventScroll:true})
 }
}
function suggest(){renderColors()}
