let selected=[0,0,0,1,0],archiveData=[],settings={}
let trials={}
const key='phoi-v2'
const cuts=[
 ['Áo thun','Sơ mi','Polo','Áo len','Oxford','Sơ mi cổ trụ','Sơ mi ngắn tay','Áo thun dài tay','Áo thun cổ V'],
 ['Quần âu','Chino','Jeans','Quần ống rộng','Quần short'],
 ['Sneaker','Loafer','Sneaker cổ cao','Boot'],
 ['Denim','Bomber','Áo khoác dài','Harrington','Blouson','Áo gió','Blazer'],
 ['Áo len cổ tròn','Áo len cổ V','Cardigan','Gile len','Áo len khóa kéo','Sơ mi khoác']
]
const defaults=[[0,1,0],[0,1,2],[0,1,0],[0,0,1],[0,0,2]]
const itemMeta=names.map((a,g)=>a.map((n,i)=>({cut:defaults[g][i],favorite:false})))
let editing=null,filterGroup='0',query='',favoritesOnly=false
let panel='closet',browsing=false,selectedCut='',selectedColor=''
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
 if(!Number.isInteger(g)||g<0||g>=names.length||typeof item.name!=='string'||!item.name.trim())return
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
  result[g]={group:g,cut:item.cut,name:pattern==='plain'?baseName:baseName+' · '+fabrics[pattern],baseName,color:item.color,pattern,fit:{...item.fit}}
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
 const complete=g=>data.names[g]?.length>=1&&data.colors[g]?.length===data.names[g].length&&data.itemMeta[g]?.length===data.names[g].length
 // Wardrobes saved before the mid layer hold groups 0..3 only; group 4 then keeps the starter pieces.
 if(Array.isArray(data.names)&&Array.isArray(data.colors)&&Array.isArray(data.itemMeta)&&[0,1,2,3].every(complete)){
 names.forEach((a,g)=>{
 if(!complete(g))return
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
 const known=[[],['Quần âu navy','Chino be','Jeans đen'],['Sneaker trắng','Loafer nâu'],['Denim xanh','Bomber nâu'],[]]
 return Math.max(0,known[g].indexOf(name))
}
function isShirt(i){return [1,4,5].includes(itemMeta[0][i]?.cut)}
function itemFit(g,i){
 return {...itemMeta[g][i].fit}
}
// ---- shared helpers ----
function el(tag,className,...children){
 const node=document.createElement(tag)
 if(className)node.className=className
 node.append(...children)
 return node
}
function keyButton(className,key,...children){
 const node=el('button',className,...children)
 node.type='button'
 if(key)node.dataset.key=key
 return node
}
function swatch(color){
 const dot=el('span','swatch')
 dot.style.background=color
 return dot
}
function ownedIndex({group,cut,color,pattern}){
 return colors[group].findIndex((v,i)=>v.toLowerCase()===color.toLowerCase()&&itemMeta[group][i].cut===cut&&(itemMeta[group][i].pattern||'plain')===pattern)
}

// ---- garment pictures ----
const productPhotos=[
 [['Áo thun kem','#fffaf0',0],['Sơ mi rêu','#65704b',3]],
 [['Quần âu navy','#25354e',1],['Chino be','#c1a47c',4],['Jeans đen','#26282b',7]],
 [['Sneaker trắng','#ffffff',2],['Loafer nâu','#754329',5]],
 [['Denim xanh','#456480',6]],
 []
]
const previews=new Map()
function illustration(g,cut,color,pattern='plain'){
 const image=el('span','product illustration')
 const key=[g,cut,color,pattern].join(':')
 if(!previews.has(key))previews.set(key,garmentPreview(g,cut,color,pattern))
 image.style.backgroundImage='url('+previews.get(key)+')'
 return image
}
function thumbnail(g,i){
 const color=colors[g][i]
 const photo=productPhotos[g].find(([name,shade])=>names[g][i]===name&&color===shade)
 if(photo&&(!itemMeta[g][i].pattern||itemMeta[g][i].pattern==='plain')&&itemMeta[g][i].cut===[0,0,0,1,1,1,0,2][photo[2]]){
  const image=el('span','product photo')
  image.dataset.photo=photo[2]
  return image
 }
 if(color!=='transparent')return illustration(g,itemMeta[g][i].cut,color,itemMeta[g][i].pattern)
 return el('span','product product--none',icon('close'))
}

// ---- colour names and search ----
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
// Extra words the mid layer answers to.
const midWords=cut=>'lớp giữa layer layering '+['áo len','áo len','áo len khoác len','áo len gi lê vest','áo len quarter zip','overshirt áo khoác nhẹ'][cut]
const haystacks=new Map()
function searchable(g,cut,name,color){
 const key=[g,cut,name,color].join('|')
 let text=haystacks.get(key)
 if(text===undefined){
  const modelName=catalog.find(s=>s.group===g&&s.cut===cut)?.name
  text=normalize([name,cuts[g][cut],family(color),modelName,namedColors.get(color),g===0?'áo':'',g===0&&[0,7,8].includes(cut)?'áo phông':'',g===4?midWords(cut):''].join(' '))
  haystacks.set(key,text)
 }
 return text
}
function matchesQuery(entry,words){
 const text=searchable(entry.g,entry.cut,entry.name,entry.color)
 return words.every(word=>text.includes(word))
}

// ---- panels, group chips and filters ----
const inGroup=g=>filterGroup==='all'||Number(filterGroup)===g
const hasFilter=()=>!!(query.trim()||selectedCut||selectedColor||(!browsing&&favoritesOnly))
// Everything the current panel could show in the chosen group, before filters.
function candidates(){
 if(browsing)return catalog.filter(s=>inGroup(s.group)).flatMap(s=>s.colors.map(([label,color])=>({g:s.group,cut:s.cut,name:s.name+' '+label,color,label})))
 return names.flatMap((list,g)=>inGroup(g)?list.map((name,i)=>({g,i,cut:itemMeta[g][i].cut,name,color:colors[g][i],favorite:itemMeta[g][i].favorite})):[])
  .filter(e=>e.color!=='transparent')
}
const groupChips=[['all','Tất cả','hanger'],...groupOrder.map(g=>[String(g),groups[g],groupIcons[g]])].map(([value,label,mark])=>{
 const chip=keyButton('chip','group-'+value,icon(mark),label)
 chip.dataset.group=value
 chip.onclick=()=>{
  filterGroup=value
  selectedCut=''
  aim(value)
  renderCloset()
 }
 groupTabs.append(chip)
 return chip
})
function showPanel(name){
 panel=name
 if(name!=='colors')browsing=name==='catalog'
 wardrobePanel.hidden=name==='colors'
 colorsPanel.hidden=name!=='colors'
 markTabs()
 if(name==='colors')renderColors()
 else renderCloset()
}
function markTabs(){
 for(const [tab,name] of [[personal,'closet'],[samples,'catalog'],[colorIdeas,'colors']])tab.setAttribute('aria-pressed',String(panel===name))
}
function clearFilterState(){
 selectedCut=selectedColor=query=''
 favoritesOnly=false
}
function setGroup(value){
 clearFilterState()
 filterGroup=value
 aim(value)
 renderCloset()
}
// The group is where the user is, not a filter: clearing keeps it.
clearFilters.onclick=()=>{
 clearFilterState()
 renderCloset()
 groupChips.find(c=>c.dataset.group===filterGroup).focus({preventScroll:true})
}
searchBox.oninput=()=>{query=searchBox.value;renderCloset()}
onlyFav.onchange=()=>{favoritesOnly=onlyFav.checked;renderCloset()}
cutFilter.onchange=()=>{selectedCut=cutFilter.value;renderCloset()}
colorFilter.onchange=()=>{selectedColor=colorFilter.value;renderCloset()}
manual.onclick=()=>openEditor(filterGroup==='all'?null:Number(filterGroup))
manual.prepend(icon('plus'))
// Shares the result line, so the clothes start one row higher.
clearFilters.parentElement.append(manual)

function setOptions(select,options,value){
 const signature=JSON.stringify(options)
 if(select.dataset.options!==signature){
  select.dataset.options=signature
  select.replaceChildren(...options.map(([text,id])=>new Option(text,id)))
 }
 select.value=value
}
// Rebuilds both dropdowns with the number of results each choice would give.
function syncFilters(){
 const all=candidates()
 const cutKey=e=>e.g+'-'+e.cut
 const families=new Set(all.filter(e=>!selectedCut||cutKey(e)===selectedCut).map(e=>family(e.color)))
 if(!families.has(selectedColor))selectedColor=''
 const words=normalize(query.trim()).split(/\s+/)
 const found=all.filter(e=>(browsing||!favoritesOnly||e.favorite)&&matchesQuery(e,words))
 const perCut=new Map(),perColor=new Map()
 for(const e of found){
  if(!selectedColor||family(e.color)===selectedColor)perCut.set(cutKey(e),(perCut.get(cutKey(e))||0)+1)
  if(!selectedCut||cutKey(e)===selectedCut)perColor.set(family(e.color),(perColor.get(family(e.color))||0)+1)
 }
 const cutOptions=[['Mọi kiểu','']]
 groupOrder.forEach(g=>inGroup(g)&&cuts[g].forEach((name,i)=>{
  const id=g+'-'+i,count=perCut.get(id)||0
  if(count||id===selectedCut)cutOptions.push([name+' ('+count+')',id])
 }))
 setOptions(cutFilter,cutOptions,selectedCut)
 setOptions(colorFilter,[['Mọi màu',''],...colorFamilies.filter(([name])=>perColor.get(name)||name===selectedColor).map(([name])=>[name+' ('+(perColor.get(name)||0)+')',name])],selectedColor)
 if(searchBox.value!==query)searchBox.value=query
 onlyFav.checked=favoritesOnly
}

function renderCloset(){
 if(panel==='colors')return
 keepPlace(buildCloset)
 syncPicker()
}
function buildCloset(){
 markTabs()
 for(const chip of groupChips)chip.setAttribute('aria-pressed',String(chip.dataset.group===filterGroup))
 manual.hidden=browsing
 favoriteLabel.hidden=browsing
 syncFilters()
 clearFilters.hidden=!hasFilter()
 if(browsing)renderSamples()
 else renderWardrobe()
}
// Moves and replaces only what differs, so untouched cards stay in the page.
function syncChildren(parent,nodes){
 nodes.forEach((node,i)=>{
  if(parent.children[i]!==node)parent.insertBefore(node,parent.children[i]||null)
 })
 while(parent.children.length>nodes.length)parent.lastElementChild.remove()
}
function emptyState(text,actions){
 const box=el('div','empty',el('p','',text))
 for(const [label,key,run] of actions){
  const action=keyButton('btn',key,label)
  action.onclick=run
  box.append(action)
 }
 return box
}
function resetFilters(){
 clearFilters.onclick()
}

// ---- catalog ----
// A typical colour per cut, so the catalog opens as a varied rail instead of all white.
const startColors={
 '0-0':'Trắng','0-1':'Xanh phấn','0-2':'Xanh navy','0-3':'Yến mạch','0-4':'Xanh da trời','0-5':'Xanh xô thơm','0-6':'Xanh rêu','0-7':'Xám than','0-8':'Xám nhạt',
 '1-0':'Xám than','1-1':'Kaki','1-2':'Xanh denim đậm','1-3':'Xám đá','1-4':'Be cát',
 '2-0':'Trắng','2-1':'Nâu da bò','2-2':'Đen','2-3':'Nâu sô-cô-la',
 '3-0':'Xanh denim','3-1':'Xanh ô liu','3-2':'Nâu camel','3-3':'Be cát','3-4':'Nâu xám','3-5':'Xanh lá đậm','3-6':'Xanh navy',
 '4-0':'Xanh đen','4-1':'Đỏ rượu','4-2':'Nâu camel','4-3':'Xanh lá đậm','4-4':'Xám nhạt','4-5':'Xanh ô liu'
}
const chosenColors=new Map(),expanded=new Set(),cardCache=new Map()
const sampleGrid=el('div','samples')
const narrow=matchMedia('(max-width: 760px)')
narrow.addEventListener('change',()=>renderCloset())
// Ready layerings: one tap tries an inner top and a mid layer together. [cut, colour name]
const recipes=[
 ['Sơ mi + len cổ tròn',[1,'Trắng'],[0,'Xanh navy']],
 ['Sơ mi + len cổ V',[1,'Xanh phấn'],[1,'Xám than']],
 ['Sơ mi + cardigan',[1,'Trắng'],[2,'Nâu camel']],
 ['Sơ mi + gile len',[1,'Xanh da trời'],[3,'Xanh navy']],
 ['Áo thun + sơ mi khoác',[0,'Trắng'],[5,'Xanh ô liu']],
 ['Cổ lọ + cardigan',[3,'Yến mạch'],[2,'Xám than']]
]
function recipePiece(g,[cut,shade]){
 const style=catalog.find(s=>s.group===g&&s.cut===cut)
 const color=style.colors.find(([label])=>label===shade)[1]
 const current=wornItem(g)
 const name=style.name+' · '+shade
 return {group:g,cut,name,baseName:name,color,pattern:'plain',fit:current?.cut===cut?{...current.fit}:{}}
}
const wears=piece=>{
 const item=wornItem(piece.group)
 return !!item&&item.cut===piece.cut&&item.color===piece.color&&(item.pattern||'plain')==='plain'
}
// Trousers and shoes as worn, without the coat, so both layers show.
function recipeLook(top,mid){
 return {
  selected:[selected[0],selected[1],selected[2],0,0],
  settings:{1:{...settings[1]},2:{...settings[2]}},
  trials:{...(trials[1]&&{1:trials[1]}),...(trials[2]&&{2:trials[2]}),0:top,4:mid}
 }
}
function tryRecipe([label,inner,outer]){
 const pieces=[recipePiece(0,inner),recipePiece(4,outer)].filter(p=>!suggestionLocks[p.group])
 if(!pieces.length)return announce('Đang giữ áo và lớp giữa. Bỏ giữ một ô để thử kiểu phối.')
 const before=beforeClick||snapshot()
 for(const piece of pieces){
  const owned=ownedIndex(piece)
  if(owned>=0&&owned===selected[piece.group])delete trials[piece.group]
  else trials[piece.group]=piece
 }
 activeTrial=trials[4]&&!suggestionLocks[4]?4:null
 nextPattern='plain'
 draw()
 const kept=[0,4].filter(g=>suggestionLocks[g]).map(g=>groups[g].toLowerCase())
 const coat=wornItem(3)?' Cởi áo khoác để thấy rõ hơn.':''
 announce('Đang thử '+label.charAt(0).toLowerCase()+label.slice(1)+'.'+(kept.length?' Giữ nguyên '+kept.join(', ')+'.':'')+coat,{label:'Hoàn tác',action:()=>{
  for(const {group} of pieces){
   if(before.trials[group])trials[group]=before.trials[group]
   else delete trials[group]
  }
  activeTrial=before.activeTrial
  nextPattern=before.nextPattern
  draw()
  announce('Đã hoàn tác.')
 }})
}
const recipeCards=recipes.map((recipe,i)=>{
 const picture=el('img','recipe__figure')
 picture.alt=''
 const button=keyButton('recipe','recipe-'+i,picture,el('span','recipe__name',recipe[0]))
 button.onclick=()=>tryRecipe(recipe)
 return {recipe,button,picture}
})
const recipeTitle=el('h2','grid__title','Kiểu phối lớp')
recipeTitle.id='recipeTitle'
const recipeBox=el('section','recipes',recipeTitle,el('div','recipes__row',...recipeCards.map(c=>c.button)))
recipeBox.setAttribute('aria-labelledby','recipeTitle')
function renderRecipes(){
 for(const {recipe,button,picture} of recipeCards){
  const top=recipePiece(0,recipe[1]),mid=recipePiece(4,recipe[2])
  const image=lookImage(recipeLook(top,mid),160)
  if(picture.getAttribute('src')!==image)picture.src=image
  button.setAttribute('aria-pressed',String(wears(top)&&wears(mid)))
 }
}
function renderSamples(){
 const words=normalize(query.trim()).split(/\s+/)
 const cards=[]
 let count=0
 for(const sample of catalog){
  const {group,cut,name}=sample
  if(!inGroup(group)||(selectedCut&&selectedCut!==group+'-'+cut))continue
  const variants=sample.colors.filter(([label,color])=>(!selectedColor||family(color)===selectedColor)&&matchesQuery({g:group,cut,name:name+' '+label,color},words))
  if(!variants.length)continue
  count+=variants.length
  cards.push(sampleCard(sample,variants))
 }
 resultCount.textContent=count+' màu · '+cards.length+' kiểu'
 if(!count){
  rack.replaceChildren(emptyState('Không có mẫu phù hợp.',[['Xóa bộ lọc','empty-clear',resetFilters]]))
  return
 }
 const layering=filterGroup==='4'
 if(layering)renderRecipes()
 syncChildren(rack,layering?[recipeBox,sampleGrid]:[sampleGrid])
 syncChildren(sampleGrid,cards)
}
function sampleCard(sample,variants){
 const {group,cut,name}=sample
 const id=group+'-'+cut
 const current=trials[group]
 const matching=current?.cut===cut&&variants.find(v=>v[1]===current.color)
 const variant=matching||variants.find(v=>v[1]===chosenColors.get(id))||variants.find(v=>v[0]===startColors[id])||variants[0]
 // What the thumbnail shows is exactly what a tap applies.
 const pattern=!activeItem()?nextPattern:current?.pattern??'plain'
 const [shade,color]=variant
 const owned=ownedIndex({group,cut,color,pattern})
 const worn=owned>=0&&!current&&selected[group]===owned
 const limit=narrow.matches?5:7
 const open=expanded.has(id)
 const signature=JSON.stringify([variants.map(v=>v[1]),color,pattern,!!matching,owned,worn,open,limit])
 const cached=cardCache.get(id)
 if(cached?.signature===signature)return cached.card

 const title=patternName(name+' · '+shade,pattern)
 const tryOn=(choice=variant)=>{
  const [tone,hex]=choice
  const trial=trials[group]
  activeTrial=group
  nextPattern='plain'
  chosenColors.set(id,hex)
  const base=name+' · '+tone
  trials[group]={group,cut,name:patternName(base,pattern),baseName:base,color:hex,pattern,fit:trial?.cut===cut?trial.fit:{}}
  draw()
 }
 const picture=keyButton('tryLook','try-'+id,illustration(group,cut,color,pattern))
 picture.setAttribute('aria-label','Thử '+title)
 picture.onclick=()=>tryOn()

 const choices=el('div','choices')
 choices.setAttribute('role','group')
 choices.setAttribute('aria-label','Màu '+name)
 const collapsible=variants.length>limit+1
 const shown=!collapsible||open?variants:variants.slice(0,limit)
 // The chosen colour takes the last place, so the row length stays the same.
 if(!shown.includes(variant))shown[limit-1]=variant
 for(const option of shown){
  const choice=keyButton('choice','choice-'+id+'-'+option[1],swatch(option[1]))
  choice.title=option[0]
  choice.setAttribute('aria-label',name+' '+option[0])
  choice.setAttribute('aria-pressed',String(option===variant))
  choice.onclick=()=>tryOn(option)
  choices.append(choice)
 }
 if(collapsible){
  const more=keyButton('choices__more','more-colors-'+id,open?icon('chevron'):'+'+(variants.length-shown.length))
  more.setAttribute('aria-expanded',String(open))
  more.setAttribute('aria-label',open?'Thu gọn màu '+name:'Xem thêm '+(variants.length-shown.length)+' màu '+name)
  more.onclick=()=>{
   if(open)expanded.delete(id)
   else expanded.add(id)
   renderCloset()
  }
  choices.append(more)
 }

 const label=owned>=0?'Đã có trong tủ':'Thêm vào tủ'
 const add=keyButton('btn card__add'+(owned>=0?' card__add--owned':''),'add-'+id,icon(owned>=0?'check':'plus'),el('span','',label))
 add.setAttribute('aria-label',label+': '+title)
 // addTrial (look.js) wears it, keeps the other try-ons and offers the undo.
 add.onclick=()=>{
  if(owned>=0)return wearOwned(group,owned)
  tryOn()
  addTrial(group)
 }

 const card=el('article',matching?'card trying':'card',picture,el('h3','card__name',name),el('p','card__shade',patternName(shade,pattern)),choices,add)
 cardCache.set(id,{signature,card})
 return card
}
function wearOwned(g,i){
 const worn=selected[g]===i&&!trials[g]
 choose(g,i)
 announce((worn?'Đang mặc ':'Đã mặc ')+names[g][i]+'.')
}
// ---- my wardrobe ----
function renderWardrobe(){
 const words=normalize(query.trim()).split(/\s+/)
 const sections=[]
 let count=0
 groupOrder.forEach(g=>{
  const group=groups[g]
  if(!inGroup(g))return
  const items=names[g].map((name,i)=>({g,i,cut:itemMeta[g][i].cut,name,color:colors[g][i]})).filter(e=>{
   const none=optional(g)&&e.i===0
   if(none&&(selectedCut||selectedColor))return false
   if(selectedCut&&selectedCut!==g+'-'+e.cut)return false
   if(selectedColor&&family(e.color)!==selectedColor)return false
   return (!favoritesOnly||itemMeta[g][e.i].favorite)&&matchesQuery(e,words)
  })
  if(!items.length)return
  count+=items.filter(e=>e.color!=='transparent').length
  if(filterGroup==='all')sections.push(el('h2','grid__title',group))
  sections.push(el('div','grid',...items.map(e=>itemCard(g,e.i))))
 })
 resultCount.textContent=count+' món'
 if(!sections.length){
  const catalogAction=['Tìm trong kho mẫu','empty-catalog',()=>{favoritesOnly=false;showPanel('catalog')}]
  sections.push(favoritesOnly&&!query.trim()&&!selectedCut&&!selectedColor
   ?emptyState('Chưa có món yêu thích ở đây. Bấm hình trái tim trên món đồ để đánh dấu.',[['Xem tất cả món','empty-clear',resetFilters]])
   :emptyState('Không tìm thấy món đồ trong tủ.',[['Xóa bộ lọc','empty-clear',resetFilters],catalogAction]))
 }
 rack.replaceChildren(...sections)
}
function itemCard(g,i){
 const name=names[g][i]
 const worn=!trials[g]&&selected[g]===i
 const pick=keyButton('item__pick','item-'+g+'-'+i,thumbnail(g,i))
 pick.setAttribute('aria-pressed',String(worn))
 const title=el('span','productName',name)
 if(colors[g][i]!=='transparent'){
  title.prepend(swatch(colors[g][i]))
  pick.title=cuts[g][itemMeta[g][i].cut]+' · '+colors[g][i].toUpperCase()
 }
 pick.append(title)
 if(worn)pick.append(el('span','item__worn',icon('check'),'Đang mặc'))
 pick.onclick=()=>choose(g,i)
 const card=el('div',worn?'item item--worn':'item',pick)
 if(optional(g)&&i===0)return card
 const favorite=itemMeta[g][i].favorite
 const heart=keyButton('btn btn--icon btn--quiet item__fav','heart-'+g+'-'+i,icon(favorite?'heart-filled':'heart'))
 heart.setAttribute('aria-label','Yêu thích '+name)
 heart.setAttribute('aria-pressed',String(favorite))
 heart.onclick=()=>{itemMeta[g][i].favorite=!favorite;persist();renderCloset()}
 card.append(heart,...itemMenu(g,i))
 return card
}
function itemMenu(g,i){
 const id='menu-'+g+'-'+i
 const more=keyButton('btn btn--icon btn--quiet item__more','more-'+g+'-'+i,icon('more'))
 more.setAttribute('aria-label','Tùy chọn cho '+names[g][i])
 more.setAttribute('popovertarget',id)
 const menu=el('div','menu item__menu')
 menu.id=id
 menu.popover='auto'
 const action=(className,key,mark,label,run)=>{
  const node=keyButton(className,key+'-'+g+'-'+i,icon(mark),label)
  node.onclick=()=>{
   menu.hidePopover()
   more.focus({preventScroll:true})
   run(g,i)
  }
  menu.append(node)
 }
 action('','edit','edit','Sửa',openEditor)
 if(names[g].length>1)action('btn--danger','del','trash','Xóa',deleteItem)
 menu.addEventListener('toggle',e=>{
  if(e.newState==='open')menu.firstElementChild.focus({preventScroll:true})
 })
 menu.addEventListener('keydown',e=>{
  const step={ArrowDown:1,ArrowUp:-1}[e.key]
  if(!step)return
  e.preventDefault()
  const list=Array.from(menu.children)
  list[(list.indexOf(document.activeElement)+step+list.length)%list.length].focus()
 })
 menu.addEventListener('focusout',e=>{
  if(e.relatedTarget&&e.relatedTarget!==more&&!menu.contains(e.relatedTarget)&&menu.matches(':popover-open'))menu.hidePopover()
 })
 return [more,menu]
}
// Removes an owned item and keeps every index that pointed past it correct.
function removeItem(g,i){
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
}
function deleteItem(g,i){
 if(names[g].length<=1||(optional(g)&&i===0))return
 const name=names[g][i]
 const affected=archiveData.filter(o=>!o.trials?.[g]&&o.selected[g]===i).length
 if(!confirm('Xóa '+name+'?'+(affected?' '+affected+' bộ đã lưu có món này cũng sẽ bị xóa.':'')))return
 removeItem(g,i)
 persist()
 draw()
 renderArchive()
 announce('Đã xóa '+name+'.'+(affected?' Đã xóa kèm '+affected+' bộ đã lưu.':''))
 ;(rack.querySelector('[data-key="item-'+g+'-'+Math.min(i,names[g].length-1)+'"]')||groupChips.find(c=>c.dataset.group===filterGroup)).focus({preventScroll:true})
}

// ---- editor: add or change an owned item ----
const typeGroups=cuts.flatMap((group,g)=>group.map(()=>g))
const types=cuts.flat()
const cutOf=index=>index-typeGroups.indexOf(typeGroups[index])
const editorColors=['#ffffff','#fffaf0','#c1a47c','#805438','#18191c','#858889','#43464b','#25354e','#4279b6','#acd1ed','#244f3f','#65704b','#bb3338','#742e3c','#efc9d0','#765288','#e9bf43','#db743a']
 .map(hex=>[namedColors.get(hex),hex])
let nameTouched=false
const entryTitle=el('h2','editor__title')
entryTitle.id='editorTitle'
editor.setAttribute('aria-labelledby','editorTitle')
const dismiss=keyButton('btn btn--icon btn--quiet editor__close','',icon('close'))
dismiss.setAttribute('aria-label','Đóng')
dismiss.onclick=()=>editor.close()

const preview=el('span','product illustration editor__image')
preview.setAttribute('role','img')
const itemName=el('input','field')
Object.assign(itemName,{id:'itemName',required:true,maxLength:80,autocomplete:'off'})
itemName.pattern='.*\\S.*'
const nameLabel=el('label','',"Tên món đồ")
nameLabel.htmlFor='itemName'
const nameError=el('p','editor__error')
nameError.id='nameError'
nameError.setAttribute('role','alert')
itemName.setAttribute('aria-describedby','nameError')

const kind=el('select','visually-hidden',...cuts.map((list,g)=>{
 const set=el('optgroup','',...list.map(name=>new Option(name)))
 set.label=groups[g]
 return set
}))
kind.id='kind'
kind.tabIndex=-1
kind.setAttribute('aria-hidden','true')
const kindGroups=el('div','chips')
kindGroups.setAttribute('role','group')
kindGroups.setAttribute('aria-label','Nhóm đồ')
const groupButtons=groups.map((group,g)=>{
 const chip=keyButton('chip','',icon(groupIcons[g]),group)
 chip.onclick=()=>pickType(typeGroups.indexOf(g))
 return chip
})
kindGroups.append(...groupOrder.map(g=>groupButtons[g]))
const tiles=types.map((name,index)=>{
 const radio=el('input','visually-hidden')
 radio.type='radio'
 radio.name='cutTile'
 radio.value=index
 radio.onchange=()=>pickType(index)
 const picture=el('span','product illustration')
 return {radio,picture,node:el('label','tile',radio,picture,el('span','',name))}
})
const tileGrid=el('div','tiles',...tiles.map(t=>t.node))

const shade=el('input','')
shade.type='color'
shade.id='shade'
const palette=el('div','palette')
const paletteButtons=editorColors.map(([name,hex])=>{
 const node=keyButton('palette__color','',swatch(hex),el('span','',name))
 node.onclick=()=>{shade.value=hex;syncEditor()}
 palette.append(node)
 return node
})
const custom=el('label','palette__custom',shade,el('span','','Màu khác'))
palette.append(custom)

const itemFabric=el('select','')
itemFabric.id='itemFabric'
const fabricLabelNode=el('label','editor__legend','Họa tiết')
fabricLabelNode.htmlFor='itemFabric'
const submitItem=el('button','btn btn--primary')
submitItem.type='submit'
const cancel=keyButton('btn','','Hủy')
cancel.onclick=()=>editor.close()
const legend=text=>el('legend','editor__legend',text)
const set=(...children)=>el('fieldset','editor__set',...children)
entry.append(
 el('div','editor__head',entryTitle,dismiss),
 el('div','editor__summary',preview,el('div','editor__name',nameLabel,itemName,nameError)),
 set(legend('Loại đồ'),kindGroups,tileGrid,kind),
 set(legend('Màu'),palette),
 el('div','editor__set',fabricLabelNode,itemFabric),
 el('div','editor__actions',cancel,submitItem)
)
fabricPicker(itemFabric)

function colorName(hex){
 return namedColors.get(hex)||family(hex)
}
function autoName(){
 const fabric=itemFabric.value
 return [types[kind.selectedIndex],colorName(shade.value),fabric==='plain'?'':fabrics[fabric]].filter(Boolean).join(' · ').slice(0,80)
}
function clearNameError(){
 nameError.textContent=''
 itemName.setCustomValidity('')
 itemName.removeAttribute('aria-invalid')
}
function syncEditor(){
 const index=kind.selectedIndex
 const g=typeGroups[index]
 groupButtons.forEach((chip,i)=>{
  chip.setAttribute('aria-pressed',String(i===g))
  chip.hidden=!!editing&&i!==g
 })
 tiles.forEach((tile,i)=>{
  tile.node.hidden=typeGroups[i]!==g
  tile.radio.checked=i===index
  if(!tile.node.hidden&&!tile.picture.style.backgroundImage)tile.picture.style.backgroundImage=illustration(typeGroups[i],cutOf(i),'#858889').style.backgroundImage
 })
 paletteButtons.forEach((node,i)=>node.setAttribute('aria-pressed',String(editorColors[i][1]===shade.value)))
 custom.classList.toggle('palette__custom--chosen',!editorColors.some(c=>c[1]===shade.value))
 // Not cached: dragging the custom picker would fill the cache with one-off colours.
 preview.style.backgroundImage='url('+garmentPreview(g,cutOf(index),shade.value,itemFabric.value)+')'
 preview.setAttribute('aria-label','Xem trước: '+autoName())
 if(!nameTouched){
  itemName.value=autoName()
  clearNameError()
 }
}
function pickType(index){
 kind.selectedIndex=index
 syncEditor()
}
kind.onchange=syncEditor
shade.oninput=syncEditor
itemFabric.addEventListener('change',syncEditor)
itemName.oninput=()=>{
 clearNameError()
 nameTouched=!!itemName.value
}
// Leaving an emptied field brings the suggestion back.
itemName.onchange=()=>{if(!itemName.value)syncEditor()}
itemName.oninvalid=e=>{
 e.preventDefault()
 itemName.setCustomValidity('Nhập tên món đồ.')
 nameError.textContent='Nhập tên món đồ.'
 itemName.setAttribute('aria-invalid','true')
 itemName.focus()
}
function openEditor(group=null,index=null){
 editing=group!==null&&index!==null?{group,index}:null
 entry.reset()
 clearNameError()
 entryTitle.textContent=editing?'Sửa món đồ':'Thêm vào tủ đồ'
 submitItem.replaceChildren(icon(editing?'check':'plus'),editing?'Lưu':'Thêm vào tủ')
 nameTouched=!!editing
 if(editing){
  itemName.value=names[group][index]
  shade.value=colors[group][index]==='transparent'?'#ffffff':validColor(colors[group][index]).toLowerCase()
  kind.selectedIndex=typeGroups.indexOf(group)+itemMeta[group][index].cut
 }else{
  shade.value='#25354e'
  kind.selectedIndex=typeGroups.indexOf(group??0)
 }
 itemFabric.value=editing?itemMeta[group][index].pattern||'plain':'plain'
 editor.showModal()
 itemFabric.dispatchEvent(new Event('change'))
 editor.scrollTop=0
}
entry.onsubmit=e=>{
 e.preventDefault()
 const name=itemName.value.trim()
 if(!name)return
 if(editing){
  const {group:g,index:i}=editing
  if(optional(g)&&i===0)return
  names[g][i]=name
  colors[g][i]=shade.value
  itemMeta[g][i].cut=cutOf(kind.selectedIndex)
  itemMeta[g][i].pattern=itemFabric.value
  editor.close()
  persist()
  draw()
  renderArchive()
  announce('Đã lưu '+name+'.')
  return
 }
 const g=typeGroups[kind.selectedIndex]
 const before={meta:itemMeta[g][selected[g]],settings:settings[g],trial:trials[g]}
 delete trials[g]
 insert({group:g,name,color:shade.value,pattern:itemFabric.value,cut:cutOf(kind.selectedIndex)})
 selected[g]=names[g].length-1
 settings[g]={}
 clearFilterState()
 filterGroup=String(g)
 aim(filterGroup)
 editor.close()
 persist()
 draw()
 renderArchive()
 offerUndo(g,name,before)
}
function offerUndo(g,name,before){
 const meta=itemMeta[g][selected[g]]
 const pattern=meta.pattern||'plain',suffix=pattern==='plain'?'':' · '+fabrics[pattern]
 const item={group:g,cut:meta.cut,name,baseName:suffix&&name.endsWith(suffix)?name.slice(0,-suffix.length):name,color:colors[g][selected[g]],pattern,fit:{}}
 announce('Đã thêm '+name+' vào tủ.',{label:'Hoàn tác',action(){
  const wearing=itemMeta[g][selected[g]]===meta&&!trials[g]
  removeAdded(g,meta,item,before.meta)
  if(wearing){
   selected[g]=Math.max(0,itemMeta[g].indexOf(before.meta))
   settings[g]=before.settings||{}
   if(before.trial)trials[g]=before.trial
  }
  draw()
  renderArchive()
  announce('Đã bỏ '+name+' khỏi tủ.')
 }})
}
