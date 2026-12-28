let selected=[0,0,0,1],archiveData=[],settings={}
let trials={}
const key='phoi-v2'
const cuts=[
 ['Áo thun','Sơ mi','Polo','Áo len','Oxford','Sơ mi cổ trụ','Sơ mi ngắn tay','Áo thun dài tay','Áo thun cổ V'],
 ['Quần âu','Chino','Jeans','Quần ống rộng','Quần short'],
 ['Sneaker','Loafer','Sneaker cổ cao','Boot'],
 ['Denim','Bomber','Áo khoác dài','Harrington','Blouson','Áo gió','Blazer']
]
const defaults=[[0,1,0],[0,1,2],[0,1,0],[0,0,1]]
const itemMeta=names.map((a,g)=>a.map((n,i)=>({cut:defaults[g][i],favorite:false})))
let editing=null,filterGroup='0',query='',favoritesOnly=false
function validColor(c){
 if(/^#[0-9a-f]{3}$/i.test(c))return '#'+c.slice(1).split('').map(v=>v+v).join('')
 return /^#[0-9a-f]{6}$/i.test(c)?c:c==='transparent'?c:'#777777'
}
colors.forEach(a=>a.forEach((c,i)=>{a[i]=validColor(c)}))
function normalizedSelection(s){
 return names.map((a,g)=>Number.isInteger(s?.[g])&&s[g]>=0&&s[g]<a.length?s[g]:0)
}
function insert(item){
 const g=item.group
 if(!Number.isInteger(g)||g<0||g>3||typeof item.name!=='string'||!item.name.trim())return
 names[g].push(item.name.trim().slice(0,80))
 colors[g].push(validColor(item.color))
 itemMeta[g].push({pattern:item.pattern||'plain',cut:item.cut??(g===0&&item.shirt?1:0),favorite:!!item.favorite})
}
// Stored try-ons may be missing or damaged; keep only entries the page can draw.
function normalizedTrials(raw){
 const result={}
 groups.forEach((group,g)=>{
  const item=raw?.[g]
  if(!item||!cuts[g][item.cut]||!/^#[0-9a-f]{6}$/i.test(item.color))return
  const pattern=Object.hasOwn(fabrics,item.pattern)?item.pattern:'plain'
  const baseName=typeof item.baseName==='string'&&item.baseName?item.baseName:String(item.name||cuts[g][item.cut])
  result[g]={group:g,cut:item.cut,name:patternName(baseName,pattern),baseName,color:item.color,pattern,fit:{...item.fit}}
 })
 return result
}
function normalizedOutfits(list){
 return (Array.isArray(list)?list:[]).filter(o=>Array.isArray(o?.selected)).map(o=>({selected:normalizedSelection(o.selected),settings:o.settings||{},trials:normalizedTrials(o.trials)}))
}
function persist(){
 try{
 localStorage.setItem(key,JSON.stringify({trials,names,colors,itemMeta,archiveData,preference:favorite.value,selected,settings}))
 }catch{
 if(!document.querySelector('[role="alert"]')){
 const warning=document.createElement('p')
 warning.setAttribute('role','alert')
 warning.textContent='Trình duyệt không lưu được dữ liệu. Các thay đổi chỉ có trong phiên này.'
 document.querySelector('header').after(warning)
 }
 }
}
try{
 const data=JSON.parse(localStorage.getItem(key)||'null')
 if(data){
 if(Array.isArray(data.names)&&Array.isArray(data.colors)&&Array.isArray(data.itemMeta)&&names.every((a,g)=>data.names[g]?.length>=1&&data.colors[g]?.length===data.names[g].length&&data.itemMeta[g]?.length===data.names[g].length)){
 names.forEach((a,g)=>{
 a.splice(0,a.length,...data.names[g])
 colors[g].splice(0,colors[g].length,...data.colors[g].map(validColor))
 itemMeta[g]=data.itemMeta[g]
 })
 }else (data.items||[]).forEach(insert)
 archiveData=normalizedOutfits(data.archiveData)
 trials=normalizedTrials(data.trials)
 selected=normalizedSelection(data.selected)
 settings=data.settings||{}
 if(/^#[0-9a-f]{6}$/i.test(data.preference))favorite.value=data.preference
 }else{
 const old=JSON.parse(localStorage.getItem('phoi-v1')||'null')
 if(old){
 ;(old.custom||[]).forEach(insert)
 archiveData=normalizedOutfits(old.archiveData)
 selected=normalizedSelection(old.selected)
 settings=old.settings||{}
 if(/^#[0-9a-f]{6}$/i.test(old.preference))favorite.value=old.preference
 persist()
 }
 }
 }catch{ /* Keep the built-in wardrobe if stored data is unreadable. */ }
itemMeta.forEach((group,g)=>group.forEach((item,i)=>{
 if(!cuts[g][item.cut]){
  const original=productPhotosForMigration(g,names[g][i])
  item.cut=g===0?Number(!!item.shirt):original
 }
 delete item.shirt
 if(item.pattern&&!Object.hasOwn(fabrics,item.pattern))delete item.pattern
}))
function productPhotosForMigration(g,name){
 const known=[[],['Quần âu navy','Chino be','Jeans đen'],['Sneaker trắng','Loafer nâu'],['Denim xanh','Bomber nâu']]
 return Math.max(0,known[g].indexOf(name))
}
function isShirt(i){return [1,4,5].includes(itemMeta[0][i]?.cut)}
function itemFit(g,i){
 return {...itemMeta[g][i].fit}
}
const entryTitle=entry.querySelector('h2')
const submitItem=entry.querySelector('button:not([type="button"])')
const typeGroups=cuts.flatMap((group,g)=>group.map(()=>g))
const types=cuts.flat()
function showTypes(group){
 kind.replaceChildren(...(group===null?types:cuts[group]).map(t=>new Option(t)))
}
const typeLabel=document.createElement('label')
typeLabel.append('Loại đồ ',kind)
itemName.before(typeLabel)
const swatches=document.createElement('div')
swatches.className='row'
const shadeNames=['Trắng','Kem','Be','Xám','Đen','Navy','Rêu','Nâu']
for(const [index,c] of ['#ffffff','#f3e8d1','#bca583','#787878','#242424','#25354e','#65704b','#805438'].entries()){
 const b=document.createElement('button')
 b.type='button'
 b.title=shadeNames[index]
 b.setAttribute('aria-label','Màu '+shadeNames[index])
 const dot=document.createElement('span')
 dot.className='swatch'
 dot.style.background=c
 b.append(dot,shadeNames[index])
 b.onclick=()=>{shade.value=c}
 swatches.append(b)
}
shade.closest('label').after(swatches)
function openEditor(group=null,index=null){
 editing=group!==null&&index!==null?{group,index}:null
 showTypes(editing?group:null)
 entry.reset()
 entryTitle.textContent=editing?'Sửa món đồ':'Thêm vào tủ đồ'
 submitItem.textContent=editing?'Lưu':'Thêm'
 kind.disabled=false
 if(editing){
 const g=editing.group,i=editing.index

 itemName.value=names[g][i]
 shade.value=colors[g][i]==='transparent'?'#ffffff':validColor(colors[g][i])
 kind.selectedIndex=itemMeta[g][i].cut
 }else if(group!==null)kind.selectedIndex=typeGroups.indexOf(group)
 itemFabric.value=editing?itemMeta[group][index].pattern||'plain':'plain'
 itemFabric.dispatchEvent(new Event('change'))
 editor.showModal()
}
entry.onsubmit=e=>{
 e.preventDefault()
 const name=itemName.value.trim()
 if(!name)return
 if(editing){
 const {group:g,index:i}=editing
 if(g===3&&i===0)return
 names[g][i]=name
 colors[g][i]=shade.value
 itemMeta[g][i].cut=kind.selectedIndex
 itemMeta[g][i].pattern=itemFabric.value
 }else{
 const g=typeGroups[kind.selectedIndex]
 delete trials[g]
 insert({group:g,name,color:shade.value,pattern:itemFabric.value,cut:kind.selectedIndex-typeGroups.indexOf(g)})
 selected[g]=names[g].length-1
 filterGroup=String(g)
 selectedCut=selectedColor=''
 query=''
 favoritesOnly=false
 settings[g]={}
 }
 editor.close()
 persist()
 draw()
 renderArchive()
}
function deleteItem(g,i){
 if(names[g].length<=1||(g===3&&i===0))return
 const affected=archiveData.filter(o=>!o.trials?.[g]&&o.selected[g]===i).length
 if(!confirm('Xóa '+names[g][i]+'?'+(affected?' '+affected+' bộ đã lưu có món này cũng sẽ bị xóa.':'')))return
 names[g].splice(i,1)
 colors[g].splice(i,1)
 itemMeta[g].splice(i,1)
 const adjust=(s,st)=>{
 if(s[g]===i){s[g]=0;st[g]=itemFit(g,0)}
 else if(s[g]>i)s[g]--
 }
 adjust(selected,settings)
 archiveData=archiveData.filter(o=>o.trials?.[g]||o.selected[g]!==i)
 archiveData.forEach(o=>adjust(o.selected,o.settings))
 persist()
 draw()
 renderArchive()
 closetList.querySelector('[data-key="item-'+g+'-'+Math.min(i,names[g].length-1)+'"]')?.focus({preventScroll:true})
}
const closetList=rack
const search=searchBox
const category=categoryBox
const fav=onlyFav
let browsing=false

let selectedCut=''
let selectedColor=''
const colorFamilies=[
 ['Trắng','#ffffff'],['Kem','#f2e8d1'],['Be','#c1a580'],['Nâu','#794934'],
 ['Đen','#18191c'],['Xám','#838487'],['Navy','#243653'],['Xanh dương','#4776ae'],
 ['Xanh nhạt','#adcde4'],['Xanh lá','#39644d'],['Rêu','#777646'],['Đỏ','#ab3333'],
 ['Đỏ đô','#692839'],['Hồng','#e8acba'],['Tím','#9071ad'],['Vàng','#d9ad45'],['Cam','#c86939']
]
const namedColors=new Map(catalog.flatMap(sample=>sample.colors.map(([label,hex])=>[hex,label])))
function family(hex){
 const label=namedColors.get(hex)
 if(label){
  if(label==='Xanh đen'||label==='Xanh navy'||label==='Xanh chàm')return 'Navy'
  if(label==='Xanh ô liu'||label==='Xanh rêu')return 'Rêu'
  if(label==='Xanh bạc hà'||label==='Xanh xô thơm'||label.startsWith('Xanh lá'))return 'Xanh lá'
  if(label.startsWith('Xanh'))return /nhạt|phấn|băng|trời|bạc màu/.test(label)?'Xanh nhạt':'Xanh dương'
  if(label==='Đỏ rượu')return 'Đỏ đô'
  if(label==='Kaki'||label==='Yến mạch')return 'Be'
  return label.split(' ')[0]
 }
 if(hex==='transparent')return ''
 const rgbValue=rgb(hex)
 const spread=Math.max(...rgbValue)-Math.min(...rgbValue)
 if(spread<15)return rgbValue[0]<55?'Đen':rgbValue[0]>230?'Trắng':'Xám'
 return colorFamilies.reduce((best,c)=>colorDistance(hex,c[1])<colorDistance(hex,best[1])?c:best)[0]
}
function normalize(text){
 return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
}
function matches(g,cut,name,color){
 if(selectedCut&&selectedCut!==g+'-'+cut)return false
 if(selectedColor&&family(color)!==selectedColor)return false
 const modelName=catalog.find(s=>s.group===g&&s.cut===cut)?.name
 const haystack=normalize([name,cuts[g][cut],family(color),modelName,namedColors.get(color),g===0?'áo':'',g===0&&[0,7,8].includes(cut)?'áo phông':''].join(' '))
 return normalize(query.trim()).split(/\s+/).every(word=>haystack.includes(word))
}
function switchMode(value){
 browsing=value
 setGroup('all')
}
fabricPicker(fabric)
fabricPicker(itemFabric)
// The picker edits one named target: the active try-on, or else the next card tapped.
let activeTrial=null,nextPattern='plain'
const fabricLabel=fabricTools.querySelector('label')
const cardColors=new Map()
function activeItem(){
 if(!trials[activeTrial])activeTrial=null
 return trials[activeTrial]
}
function aim(group){
 if(group!=='all')activeTrial=trials[group]?Number(group):null
}
function syncPicker(){
 const item=activeItem()
 const title=item?'Họa tiết · '+item.baseName:'Họa tiết cho món tiếp theo'
 const picker=fabric.nextElementSibling
 fabricTools.hidden=!browsing&&!item
 fabricLabel.textContent=title
 fabric.setAttribute('aria-label',title)
 picker.setAttribute('aria-label',title)
 fabric.value=item?item.pattern:nextPattern
 for(const button of picker.children){
  const pressed=button.value===fabric.value
  button.setAttribute('aria-pressed',String(pressed))
  // Keep the chosen swatch visible when the picker scrolls sideways on phones.
  if(pressed&&(button.offsetLeft<picker.scrollLeft||button.offsetLeft+button.offsetWidth>picker.scrollLeft+picker.clientWidth))picker.scrollLeft=button.offsetLeft
 }
}
fabric.addEventListener('change',()=>{
 const item=activeItem()
 if(!item){
  nextPattern=fabric.value
  renderCloset()
  return
 }
 item.pattern=fabric.value
 item.name=patternName(item.baseName,item.pattern)
 draw()
})
function patternName(name,pattern){
 return pattern==='plain'?name:name+' · '+fabrics[pattern]
}
// Rebuilt controls share a data-key: give focus back and keep the control where it was on screen.
function keepPlace(render){
 const active=document.activeElement
 const key=active?.dataset.key
 const top=key?active.getBoundingClientRect().top:0
 render()
 const next=key&&document.querySelector('[data-key="'+key+'"]')
 if(!next)return
 if(next!==document.activeElement)next.focus({preventScroll:true})
 if(next.closest('dialog'))return
 const shift=next.getBoundingClientRect().top-top
 if(Math.abs(shift)<1)return
 const panel=next.closest('aside')
 const scroller=panel&&getComputedStyle(panel).overflowY==='auto'?panel:document.scrollingElement
 scroller.scrollTop+=shift
}
// Some browsers do not focus a tapped button, which keepPlace relies on.
document.addEventListener('click',e=>e.target.closest('button[data-key]')?.focus({preventScroll:true}),true)
let noticeTimer
function announce(message){
 notice.textContent=message
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>notice.textContent='',4000)
}
function focusAfterTrial(group){
 const rows=Array.from(trialList.children)
 const row=rows.find(r=>Number(r.dataset.group)>group)||rows.at(-1)
 ;(row?row.querySelector('button'):worn.children[group??0]).focus({preventScroll:true})
}
function endTrial(group){
 const inFitting=fitting.contains(document.activeElement)
 if(group===undefined)trials={}
 else delete trials[group]
 draw()
 if(inFitting)focusAfterTrial(group)
}
function ownedIndex({group,cut,color,pattern}){
 return colors[group].findIndex((v,i)=>v.toLowerCase()===color.toLowerCase()&&itemMeta[group][i].cut===cut&&(itemMeta[group][i].pattern||'plain')===pattern)
}
function addTrial(group){
 const item=trials[group]
 if(!item)return
 const inFitting=fitting.contains(document.activeElement)
 let index=ownedIndex(item)
 const owned=index>=0
 if(!owned){
  insert(item)
  index=names[group].length-1
  itemMeta[group][index].fit={width:item.fit.width||0,length:item.fit.length||0}
 }
 selected[group]=index
 settings[group]={...item.fit}
 delete trials[group]
 draw()
 announce(owned?'Đã mặc '+names[group][index]+' từ tủ.':'Đã thêm '+names[group][index]+' vào tủ.')
 if(inFitting)focusAfterTrial(group)
}
function renderTrials(){
 const items=Object.values(trials)
 fitting.hidden=!items.length
 const count='Đang thử '+items.length+' món'
 if(trying.textContent!==count)trying.textContent=count
 trialList.replaceChildren()
 for(const item of items){
  const row=document.createElement('div')
  row.dataset.group=item.group
  const select=document.createElement('button')
  select.dataset.key='trial-'+item.group
  const name=document.createElement('span')
  name.textContent=item.name
  select.append(illustration(item.group,item.cut,item.color,item.pattern),name)
  select.setAttribute('aria-pressed',String(activeTrial===item.group))
  select.onclick=()=>{
   activeTrial=item.group
   keepPlace(()=>{renderTrials();renderCloset()})
   fabricTools.scrollIntoView({block:'nearest'})
  }
  const add=document.createElement('button')
  add.dataset.key='trialadd-'+item.group
  add.textContent=ownedIndex(item)<0?'Thêm vào tủ':'Mặc từ tủ'
  add.setAttribute('aria-label',add.textContent+': '+item.name)
  add.onclick=()=>addTrial(item.group)
  const remove=document.createElement('button')
  remove.dataset.key='trialdrop-'+item.group
  remove.textContent='Bỏ'
  remove.setAttribute('aria-label','Bỏ thử '+item.name)
  remove.onclick=()=>endTrial(item.group)
  row.append(select,add,remove)
  trialList.append(row)
 }
}
function renderSamples(){
 const grid=document.createElement('div')
 grid.className='samples'
 let count=0
 for(const sample of catalog){
  const {group,cut,name}=sample
  if(filterGroup!=='all'&&Number(filterGroup)!==group)continue
  const variants=sample.colors.filter(([label,color])=>matches(group,cut,name+' '+label,color))
  if(!variants.length)continue
  count+=variants.length
  const card=document.createElement('article')
  const picture=document.createElement('button')
  picture.className='tryLook'
  const label=document.createElement('b')
  const choices=document.createElement('div')
  choices.className='choices'
  const action=document.createElement('button')
  const current=trials[group]
  const id=group+'-'+cut
  const matching=current?.cut===cut&&variants.find(v=>v[1]===current.color)
  let variant=matching||variants.find(v=>v[1]===cardColors.get(id))||variants[0]
  // What the thumbnail shows is exactly what a tap applies.
  const active=activeItem()
  const pattern=!active?nextPattern:current?.pattern??'plain'
  if(matching)card.classList.add('trying')
  picture.dataset.key='try-'+id
  action.dataset.key='add-'+id
  function update(){
   const [shade,color]=variant
   label.textContent=patternName(name+' · '+shade,pattern)
   picture.replaceChildren(illustration(group,cut,color,pattern))
   picture.setAttribute('aria-label','Thử '+label.textContent)
   Array.from(choices.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(variants[i]===variant)))
   action.textContent=ownedIndex({group,cut,color,pattern})>=0?'Mặc từ tủ':'Thêm vào tủ'
  }
  function tryOn(){
   activeTrial=group
   nextPattern='plain'
   cardColors.set(id,variant[1])
   trials[group]={group,cut,name:label.textContent,baseName:name+' · '+variant[0],color:variant[1],pattern,fit:current?.cut===cut?current.fit:{}}
   draw()
  }
  for(const option of variants){
   const b=document.createElement('button')
   b.title=option[0]
   b.dataset.key='choice-'+id+'-'+option[1]
   b.setAttribute('aria-label',name+' '+option[0])
   b.append(swatch(option[1]))
   b.onclick=()=>{variant=option;update();tryOn()}
   choices.append(b)
  }
  picture.onclick=tryOn
  action.onclick=()=>{tryOn();addTrial(group)}
  update()
  card.append(picture,label,choices,action)
  grid.append(card)
 }
 resultCount.textContent=count+' lựa chọn'
 closetList.append(grid)
 if(!count)closetList.append('Không có mẫu phù hợp.')
}
category.append(new Option('Tất cả','all'),...groups.map((g,i)=>new Option(g,String(i))))
category.onchange=()=>{filterGroup=category.value;aim(filterGroup);selectedCut='';renderCloset()}
search.oninput=()=>{query=search.value;renderCloset()}
fav.onchange=()=>{favoritesOnly=fav.checked;renderCloset()}
cutFilter.onchange=()=>{selectedCut=cutFilter.value;renderCloset()}
colorFilter.onchange=()=>{selectedColor=colorFilter.value;renderCloset()}
manual.onclick=()=>openEditor(filterGroup==='all'?null:Number(filterGroup))
function swatch(color){
 const dot=document.createElement('span')
 dot.className='swatch'
 dot.style.background=color
 return dot
}
function setGroup(value){
 selectedCut=selectedColor=''
 filterGroup=value
 aim(value)
 query=''
 favoritesOnly=false
 renderCloset()
}
const productPhotos=[
 [['Áo thun kem','#fffaf0',0],['Sơ mi rêu','#65704b',3]],
 [['Quần âu navy','#25354e',1],['Chino be','#c1a47c',4],['Jeans đen','#26282b',7]],
 [['Sneaker trắng','#ffffff',2],['Loafer nâu','#754329',5]],
 [['Denim xanh','#456480',6]]
]
const previews=new Map()
function illustration(g,cut,color,pattern='plain'){
 const image=document.createElement('span')
 image.className='product illustration'
 const key=[g,cut,color,pattern].join(':')
 if(!previews.has(key))previews.set(key,garmentPreview(g,cut,color,pattern))
 image.style.backgroundImage='url('+previews.get(key)+')'
 return image
}
function thumbnail(g,i){
 const color=colors[g][i]
 const photo=productPhotos[g].find(([name,shade])=>names[g][i]===name&&color===shade)
 const image=document.createElement('span')
 image.className='product'
 if(photo && (!itemMeta[g][i].pattern||itemMeta[g][i].pattern==='plain') && itemMeta[g][i].cut===[0,0,0,1,1,1,0,2][photo[2]]){
  const pos=photo[2]
  image.classList.add('photo')
  image.style.backgroundPosition=pos%3*50+'% '+Math.floor(pos/3)*50+'%'
 }else if(color!=='transparent'){
  return illustration(g,itemMeta[g][i].cut,color,itemMeta[g][i].pattern)
 }else image.textContent='—'
 return image
}
function renderCloset(){
 keepPlace(buildCloset)
 syncPicker()
}
function buildCloset(){
 personal.setAttribute('aria-pressed',String(!browsing))
 samples.setAttribute('aria-pressed',String(browsing))
 manual.hidden=browsing
 favoriteLabel.hidden=browsing
 cutFilter.replaceChildren(new Option('Mọi kiểu',''))
 cuts.forEach((list,g)=>{
  if(filterGroup==='all'||Number(filterGroup)===g)list.forEach((name,i)=>cutFilter.add(new Option(name,g+'-'+i)))
 })
 cutFilter.value=selectedCut
 const allowed=(g,cut)=>(filterGroup==='all'||Number(filterGroup)===g)&&(!selectedCut||selectedCut===g+'-'+cut)
 const available=browsing?catalog.filter(s=>allowed(s.group,s.cut)).flatMap(s=>s.colors.map(v=>v[1])):colors.flatMap((list,g)=>list.filter((v,i)=>allowed(g,itemMeta[g][i].cut)))
 const families=new Set(available.map(family))
 colorFilter.replaceChildren(new Option('Mọi màu',''),...colorFamilies.filter(v=>families.has(v[0])).map(v=>new Option(v[0],v[0])))
 if(!families.has(selectedColor))selectedColor=''
 colorFilter.value=selectedColor
 category.value=filterGroup
 renderFit()

 if(search.value!==query)search.value=query
 fav.checked=favoritesOnly
 worn.querySelectorAll('button').forEach((b,g)=>b.setAttribute('aria-pressed',String(filterGroup===String(g))))
 closetList.replaceChildren()
 if(browsing)return renderSamples()
 let count=0
 groups.forEach((g,gi)=>{
 if(filterGroup!=='all'&&Number(filterGroup)!==gi)return
 const grid=document.createElement('div')
 grid.className='grid'
 names[gi].forEach((name,i)=>{
 if((gi===3&&i===0&&(selectedCut||selectedColor))||!matches(gi,itemMeta[gi][i].cut,name,colors[gi][i])||(favoritesOnly&&!itemMeta[gi][i].favorite))return
 count++
 const card=document.createElement('div')
 const pick=document.createElement('button')
 pick.className=!trials[gi]&&selected[gi]===i?'selected':''
 pick.setAttribute('aria-pressed',String(!trials[gi]&&selected[gi]===i))
 const dot=swatch(colors[gi][i])
 if(colors[gi][i]!=='transparent')pick.title=cuts[gi][itemMeta[gi][i].cut]+' · '+colors[gi][i].toUpperCase()
 const text=document.createElement('span')
 text.className='productName'
 text.append(dot,name)
 pick.append(thumbnail(gi,i),text)
 pick.dataset.key='item-'+gi+'-'+i
 pick.onclick=()=>choose(gi,i)
 if(gi===3&&i===0){card.append(pick);grid.append(card);return}
 const heart=document.createElement('button')
 heart.dataset.key='heart-'+gi+'-'+i
 heart.textContent=itemMeta[gi][i].favorite?'♥':'♡'
 heart.setAttribute('aria-label','Yêu thích '+name)
 heart.setAttribute('aria-pressed',String(itemMeta[gi][i].favorite))
 heart.onclick=()=>{itemMeta[gi][i].favorite=!itemMeta[gi][i].favorite;persist();renderCloset()}
 card.append(pick,heart)
 const edit=document.createElement('button')
 edit.textContent='Sửa'
 edit.dataset.key='edit-'+gi+'-'+i
 edit.onclick=()=>openEditor(gi,i)
 card.append(edit)
 if(names[gi].length>1){
 const del=document.createElement('button')
 del.textContent='Xóa'
 del.dataset.key='del-'+gi+'-'+i
 del.onclick=()=>deleteItem(gi,i)
 card.append(del)
 }
 grid.append(card)
 })
 if(grid.childElementCount){
 const h=document.createElement('h2')
 h.textContent=g
 if(filterGroup==='all')closetList.append(h)
 closetList.append(grid)
 }
 })
 resultCount.textContent=count+' mục'
 if(!count)closetList.append('Không tìm thấy món đồ.')
}
