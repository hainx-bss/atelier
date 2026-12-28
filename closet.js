let selected=[0,0,0,1],archiveData=[],settings={}
const key='phoi-v2'
const cuts=[
 ['Áo thun','Sơ mi','Polo','Áo len'],
 ['Quần âu','Chino','Jeans','Quần ống rộng','Quần short'],
 ['Sneaker','Loafer','Sneaker cổ cao','Boot'],
 ['Denim','Bomber','Áo khoác dài']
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
 names[g].push(item.name.trim().slice(0,40))
 colors[g].push(validColor(item.color))
 itemMeta[g].push({cut:item.cut??(g===0&&item.shirt?1:0),favorite:!!item.favorite})
}
function persist(){
 try{
 localStorage.setItem(key,JSON.stringify({names,colors,itemMeta,archiveData,preference:favorite.value,selected,settings}))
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
 archiveData=Array.isArray(data.archiveData)?data.archiveData.filter(o=>Array.isArray(o.selected)).map(o=>({selected:normalizedSelection(o.selected),settings:o.settings||{}})):[]
 selected=normalizedSelection(data.selected)
 settings=data.settings||{}
 if(/^#[0-9a-f]{6}$/i.test(data.preference))favorite.value=data.preference
 }else{
 const old=JSON.parse(localStorage.getItem('phoi-v1')||'null')
 if(old){
 ;(old.custom||[]).forEach(insert)
 archiveData=(old.archiveData||[]).filter(o=>Array.isArray(o.selected)).map(o=>({selected:normalizedSelection(o.selected),settings:o.settings||{}}))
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
}))
function productPhotosForMigration(g,name){
 const known=[[],['Quần âu navy','Chino be','Jeans đen'],['Sneaker trắng','Loafer nâu'],['Denim xanh','Bomber nâu']]
 return Math.max(0,known[g].indexOf(name))
}
function isShirt(i){return itemMeta[0][i]?.cut===1}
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
 }else{
 const g=typeGroups[kind.selectedIndex]
 insert({group:g,name,color:shade.value,cut:kind.selectedIndex-typeGroups.indexOf(g)})
 selected[g]=names[g].length-1
 filterGroup=String(g)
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
 const affected=archiveData.filter(o=>o.selected[g]===i).length
 if(!confirm('Xóa '+names[g][i]+'?'+(affected?' '+affected+' bộ đã lưu có món này cũng sẽ bị xóa.':'')))return
 names[g].splice(i,1)
 colors[g].splice(i,1)
 itemMeta[g].splice(i,1)
 const adjust=(s,st)=>{
 if(s[g]===i){s[g]=0;st[g]=itemFit(g,0)}
 else if(s[g]>i)s[g]--
 }
 adjust(selected,settings)
 archiveData=archiveData.filter(o=>o.selected[g]!==i)
 archiveData.forEach(o=>adjust(o.selected,o.settings))
 persist()
 draw()
 renderArchive()
}
let closetBuilt=false,closetList,category,search,fav
function swatch(color){
 const dot=document.createElement('span')
 dot.className='swatch'
 dot.style.background=color
 return dot
}
function setGroup(value){
 filterGroup=value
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
function thumbnail(g,i){
 const color=colors[g][i]
 const photo=productPhotos[g].find(([name,shade])=>names[g][i]===name&&color===shade)
 const image=document.createElement('span')
 image.className='product'
 if(photo && itemMeta[g][i].cut===[0,0,0,1,1,1,0,2][photo[2]]){
  const pos=photo[2]
  image.classList.add('photo')
  image.style.backgroundPosition=pos%3*50+'% '+Math.floor(pos/3)*50+'%'
 }else if(color!=='transparent'){
  const cut=itemMeta[g][i].cut
  const key=[g,cut,color].join(':')
  if(!previews.has(key))previews.set(key,garmentPreview(g,cut,color))
  image.classList.add('illustration')
  image.style.backgroundImage='url('+previews.get(key)+')'
 }else image.textContent='—'
 return image
}
function renderCloset(){
 if(!closetBuilt){
 options.replaceChildren()
 const heading=document.createElement('h2')
 heading.textContent='Tủ đồ'
 search=document.createElement('input')
 search.type='search'
 search.placeholder='Tìm món đồ'
 search.setAttribute('aria-label','Tìm món đồ')
 search.oninput=()=>{query=search.value;renderCloset()}
 category=document.createElement('select')
 category.setAttribute('aria-label','Lọc loại đồ')
 category.append(new Option('Tất cả','all'),...groups.map((g,i)=>new Option(g,String(i))))
 category.onchange=()=>{filterGroup=category.value;renderCloset()}
 fav=document.createElement('input')
 fav.type='checkbox'
 fav.onchange=()=>{favoritesOnly=fav.checked;renderCloset()}
 const label=document.createElement('label')
 label.append(fav,' Yêu thích')
 const tools=document.createElement('div')
 tools.className='row'
 tools.append(search,category,label)
 closetList=document.createElement('div')
 const section=document.createElement('section')
 const add=document.createElement('button')
 add.textContent='＋ Thêm đồ'
 add.onclick=()=>openEditor(filterGroup==='all'?null:Number(filterGroup))
 section.append(heading,add)
 options.append(section,tools,closetList)
 closetBuilt=true
 }
 category.value=filterGroup
 renderFit()
 if(search.value!==query)search.value=query
 fav.checked=favoritesOnly
 worn.querySelectorAll('button').forEach((b,g)=>b.setAttribute('aria-pressed',String(filterGroup===String(g))))
 const active=document.activeElement
 const focusKey=active.matches('button:focus-visible')&&closetList.contains(active)?active.dataset.key:null
 closetList.replaceChildren()
 let count=0
 groups.forEach((g,gi)=>{
 if(filterGroup!=='all'&&Number(filterGroup)!==gi)return
 const grid=document.createElement('div')
 grid.className='grid'
 names[gi].forEach((name,i)=>{
 if(!name.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'))||(favoritesOnly&&!itemMeta[gi][i].favorite))return
 count++
 const card=document.createElement('div')
 const pick=document.createElement('button')
 pick.className=selected[gi]===i?'selected':''
 pick.setAttribute('aria-pressed',String(selected[gi]===i))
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
 edit.onclick=()=>openEditor(gi,i)
 card.append(edit)
 if(names[gi].length>1){
 const del=document.createElement('button')
 del.textContent='Xóa'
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
 if(focusKey)closetList.querySelector('[data-key="'+focusKey+'"]')?.focus({preventScroll:true})
 if(!count){
 const reset=document.createElement('button')
 reset.textContent='Xóa bộ lọc'
 reset.onclick=()=>setGroup('all')
 closetList.append('Không tìm thấy món đồ. ',reset)
 }
}
