// The look: the mannequin, the five worn slots, the inspector of one slot, and saved outfits.
fabricPicker(fabric)
// The picker edits one named target: the active try-on, or else the next card tapped.
let activeTrial=null,nextPattern='plain',selectedSlot=0
const fabricLabel=fabricTools.querySelector('label')
const phone=matchMedia('(max-width:760px)')
function activeItem(){
 if(!trials[activeTrial])activeTrial=null
 return trials[activeTrial]
}
function aim(group){
 if(group==='all')return
 selectedSlot=Number(group)
 activeTrial=trials[selectedSlot]?selectedSlot:null
}
// One #fabricTools node: in the inspector for a tried item, otherwise above the catalog.
function placePicker(item){
 if(item){
  if(fabricTools.parentElement!==inspector)styles.before(fabricTools)
 }else if(browsing&&fabricTools.parentElement!==wardrobePanel)rack.before(fabricTools)
 fabricTools.hidden=!item&&!browsing
}
function syncPicker(){
 const item=activeItem()
 const title=item?'Họa tiết · '+item.baseName:'Họa tiết cho món tiếp theo'
 const picker=fabric.nextElementSibling
 placePicker(item)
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
 keepPlace(renderInspector)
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
function scrollerOf(el){
 for(let p=el.parentElement;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement){
  if(/auto|scroll/.test(getComputedStyle(p).overflowY)&&p.scrollHeight>p.clientHeight)return p
 }
 // The sticky look does not move with the page.
 return look.contains(el)&&getComputedStyle(look).position==='sticky'?null:document.scrollingElement
}
// Rebuilt controls share a data-key: give focus back and keep the control where it was on screen.
function keepPlace(render){
 const active=document.activeElement
 const key=active?.dataset.key
 const top=key?active.getBoundingClientRect().top:0
 render()
 const next=key&&document.querySelector('[data-key="'+key+'"]')
 if(!next||!next.checkVisibility())return
 if(next!==document.activeElement)next.focus({preventScroll:true})
 if(next.closest('dialog'))return
 const shift=next.getBoundingClientRect().top-top
 if(Math.abs(shift)<1)return
 const scroller=scrollerOf(next)
 if(scroller)scroller.scrollTop+=shift
}
// Some browsers do not focus a tapped button, which keepPlace relies on.
document.addEventListener('click',e=>e.target.closest('button[data-key]')?.focus({preventScroll:true}),true)
// Undo returns to how things were before the click, even when the click first tried the item on.
let beforeClick=null
function snapshot(){
 return structuredClone({selected,settings,trials,activeTrial,nextPattern})
}
document.addEventListener('click',()=>{
 beforeClick=snapshot()
 setTimeout(()=>beforeClick=null)
},true)

// Toast. It sits after the header, so it is early in the tab order; F6 jumps to its button.
let noticeTimer,noticeAction=null,noticeReturn=null
function dismissNotice(){
 clearTimeout(noticeTimer)
 const hadFocus=notice.contains(document.activeElement)
 noticeAction=null
 notice.replaceChildren()
 if(hadFocus&&noticeReturn?.isConnected)noticeReturn.focus({preventScroll:true})
}
function holdNotice(){
 clearTimeout(noticeTimer)
}
function releaseNotice(){
 clearTimeout(noticeTimer)
 if(notice.childNodes.length&&!notice.matches(':hover,:focus-within'))noticeTimer=setTimeout(dismissNotice,noticeAction?10000:4000)
}
function announce(message,action){
 const dialog=document.querySelector('dialog[open]')
 // A modal dialog makes everything outside it inert, so the toast moves inside.
 if(dialog)dialog.append(notice)
 else if(notice.previousElementSibling?.tagName!=='HEADER')document.querySelector('header').after(notice)
 const text=document.createElement('span')
 text.textContent=message
 notice.replaceChildren(text)
 noticeAction=null
 if(action){
  const button=document.createElement('button')
  button.type='button'
  button.className='btn notice__action'
  button.textContent=action.label
  button.setAttribute('aria-keyshortcuts',action.label==='Hoàn tác'?'F6 Control+Z Meta+Z':'F6')
  noticeAction={label:action.label,run:()=>{
   dismissNotice()
   action.action()
  }}
  button.onclick=noticeAction.run
  const hint=document.createElement('span')
  hint.className='visually-hidden'
  hint.textContent='Nhấn F6 để tới nút '+action.label+'.'
  notice.append(button,hint)
 }
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(dismissNotice,action?10000:4000)
}
notice.addEventListener('pointerenter',holdNotice)
notice.addEventListener('pointerleave',releaseNotice)
notice.addEventListener('focusin',e=>{
 holdNotice()
 if(e.relatedTarget&&!notice.contains(e.relatedTarget))noticeReturn=e.relatedTarget
})
notice.addEventListener('focusout',()=>setTimeout(releaseNotice))
document.addEventListener('keydown',e=>{
 if(!noticeAction)return
 if(e.key==='F6'){
  e.preventDefault()
  notice.querySelector('button').focus()
 }else if(e.key==='Escape'&&notice.contains(document.activeElement)){
  e.preventDefault()
  dismissNotice()
 }else if(e.key.toLowerCase()==='z'&&(e.ctrlKey||e.metaKey)&&!e.shiftKey&&noticeAction.label==='Hoàn tác'&&!e.target.matches('input:not([type=checkbox],[type=range]),textarea')){
  e.preventDefault()
  noticeAction.run()
 }
})
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('close',()=>{
 if(dialog.contains(notice))document.querySelector('header').after(notice)
})

function wornItem(group){
 const item=trials[group]
 if(item)return {name:item.name,color:item.color,cut:item.cut,pattern:item.pattern,fit:item.fit,owned:ownedIndex(item)>=0,trial:true}
 const i=selected[group]
 if(optional(group)&&!i)return null
 const meta=itemMeta[group][i]
 return {name:names[group][i],color:colors[group][i],cut:meta.cut,pattern:meta.pattern||'plain',fit:settings[group]||{},owned:true,trial:false}
}
// Removing a control must not drop the focus to the page.
function focusSlot(group){
 const sheet=inspectorSheet.open
 const target=sheet?inspectorSheet.querySelector('.inspector__close'):worn.querySelector('[data-key="slot-'+group+'"]')
 target?.focus({preventScroll:true})
}
function inLook(){
 return look.contains(document.activeElement)||inspectorSheet.contains(document.activeElement)
}
function endTrial(group){
 const refocus=inLook()
 if(group===undefined)trials={}
 else delete trials[group]
 draw()
 if(refocus&&!document.activeElement?.checkVisibility?.()||refocus&&document.activeElement===document.body)focusSlot(group??selectedSlot)
}
function addTrial(group){
 const item=trials[group]
 if(!item)return
 const before=beforeClick||snapshot()
 const previous=itemMeta[group][before.selected[group]]
 const tried=structuredClone(item)
 const refocus=inLook()
 let index=ownedIndex(item)
 const owned=index>=0
 let added=null
 if(!owned){
  insert(item)
  index=names[group].length-1
  added=itemMeta[group][index]
  added.fit={width:item.fit.width||0,length:item.fit.length||0}
 }
 selected[group]=index
 settings[group]={...item.fit}
 delete trials[group]
 draw()
 if(refocus)focusSlot(group)
 announce(owned?'Đã mặc '+names[group][index]+' từ tủ.':'Đã thêm '+names[group][index]+' vào tủ.',{label:'Hoàn tác',action:()=>{
  if(added)removeAdded(group,added,tried,previous)
  const back=itemMeta[group].indexOf(previous)
  selected[group]=back<0?0:back
  if(before.settings[group])settings[group]=before.settings[group]
  else delete settings[group]
  if(before.trials[group])trials[group]=before.trials[group]
  else delete trials[group]
  activeTrial=before.activeTrial
  nextPattern=before.nextPattern
  draw()
  renderArchive()
  focusSlot(group)
  announce('Đã hoàn tác.')
 }})
}
// Outfits saved since the item was added keep it, as a tried item.
function removeAdded(group,meta,item,previous){
 const at=itemMeta[group].indexOf(meta)
 if(at<0)return
 for(const outfit of archiveData){
  if(outfit.selected[group]===at&&!outfit.trials?.[group]){
   outfit.trials={...outfit.trials,[group]:structuredClone(item)}
   outfit.selected[group]=Math.max(0,itemMeta[group].indexOf(previous))
  }
  if(outfit.selected[group]>at)outfit.selected[group]--
 }
 removeItem(group,at)
}
function choose(group,index){
 selectedSlot=group
 activeTrial=null
 if(selected[group]===index&&!trials[group]){
  renderCloset()
  return
 }
 delete trials[group]
 if(selected[group]!==index)settings[group]=itemFit(group,index)
 selected[group]=index
 draw()
}

function lookParts(outfit){
 const worn=outfit.selected.slice()
 const palette=colors.slice()
 const shapes=worn.map((v,g)=>itemMeta[g][v].cut)
 const patterns=worn.map((v,g)=>itemMeta[g][v].pattern||'plain')
 const fit={...outfit.settings}
 for(const item of Object.values(outfit.trials||{})){
  const g=item.group
  worn[g]=1
  palette[g]=[item.color,item.color]
  shapes[g]=item.cut
  patterns[g]=item.pattern
  fit[g]=item.fit
 }
 return [worn,palette,fit,shapes,patterns]
}
const canvas=document.querySelector('canvas')
const model=createMannequin(canvas)
function changeView(back){
 model.showBack(back)
 document.querySelectorAll('.views .angles button').forEach((button,i)=>{
  button.setAttribute('aria-pressed',String(i===Number(back)))
 })
}
function downloadLook(){
 const link=document.createElement('a')
 link.download='atelier.png'
 link.href=model.canvas.toDataURL()
 link.click()
}
function paintLook(){
 model.paint(...lookParts({selected,settings,trials}))
}
// Small mannequin pictures for saved and suggested outfits, drawn off screen once each.
const lookImages=new Map()
let sketch=null
function lookImage(outfit,height){
 const parts=lookParts(outfit)
 const [worn,palette,fit,shapes,patterns]=parts
 const key=JSON.stringify([height,worn[3]!==0,worn.map((v,g)=>palette[g][v]),fit,shapes,patterns])
 if(!lookImages.has(key)){
  if(!sketch){
   const full=document.createElement('canvas')
   full.width=canvas.width
   full.height=canvas.height
   sketch={full,model:createMannequin(full),small:document.createElement('canvas')}
  }
  sketch.model.paint(...parts)
  const scale=height*Math.min(2,devicePixelRatio||1)/sketch.full.height
  sketch.small.width=Math.round(sketch.full.width*scale)
  sketch.small.height=Math.round(sketch.full.height*scale)
  sketch.small.getContext('2d').drawImage(sketch.full,0,0,sketch.small.width,sketch.small.height)
  lookImages.set(key,sketch.small.toDataURL())
  if(lookImages.size>160)lookImages.delete(lookImages.keys().next().value)
 }
 return lookImages.get(key)
}

function actionButton(className,key,label,glyph){
 const el=document.createElement('button')
 el.type='button'
 el.className=className
 if(key)el.dataset.key=key
 if(glyph)el.append(icon(glyph))
 const text=document.createElement('span')
 text.className='btn__label'
 text.textContent=label
 el.append(text)
 return el
}
function span(className,text){
 const el=document.createElement('span')
 el.className=className
 if(text)el.textContent=text
 return el
}
// The actions of a tried item, shared by its slot and the phone sheet.
function trialActions(group,prefix){
 const item=trials[group]
 const owned=ownedIndex(item)>=0
 const add=actionButton('btn btn--primary slot__add',prefix+'add-'+group,owned?'Mặc từ tủ':'Thêm vào tủ','plus')
 add.setAttribute('aria-label',(owned?'Mặc từ tủ: ':'Thêm vào tủ: ')+item.name)
 add.title=owned?'Mặc từ tủ':'Thêm vào tủ'
 add.onclick=()=>addTrial(group)
 const drop=actionButton('btn slot__drop',prefix+'drop-'+group,'Bỏ thử','close')
 drop.setAttribute('aria-label','Bỏ thử '+item.name)
 drop.title='Bỏ thử'
 drop.onclick=()=>endTrial(group)
 return [add,drop]
}
function takeOff(group,prefix){
 const label=group===3?'Cởi áo khoác':'Bỏ lớp giữa'
 const off=actionButton('btn btn--quiet slot__off',prefix+'off-'+group,label,'close')
 off.title=label
 off.onclick=()=>{
  const refocus=inLook()
  choose(group,0)
  if(refocus)focusSlot(group)
 }
 return off
}
function lockButton(group,prefix){
 const locked=suggestionLocks[group]
 const lock=actionButton('btn btn--quiet btn--icon slot__lock',prefix+'lock-'+group,'Giữ '+groups[group].toLowerCase()+' khi đổi bộ',locked?'lock':'unlock')
 lock.querySelector('.btn__label').classList.add('visually-hidden')
 lock.title=locked?'Đang giữ, bấm để bỏ giữ':'Giữ món này khi đổi bộ'
 lock.setAttribute('aria-pressed',String(locked))
 lock.onclick=()=>{
  suggestionLocks[group]=!locked
  draw()
  announce(locked?'Đã bỏ giữ '+groups[group].toLowerCase()+'.':'Sẽ giữ '+groups[group].toLowerCase()+' khi đổi bộ.')
 }
 return lock
}
function selectSlot(group){
 // Over the colour ideas the first tap only changes whose colours are listed.
 const again=selectedSlot===group
 selectedSlot=group
 activeTrial=trials[group]?group:null
 if(panel==='colors'){
  syncPicker()
  renderColors()
 }else setGroup(String(group))
 if(phone.matches&&wornItem(group)&&(panel!=='colors'||again))openInspector()
}
function renderSlots(){
 worn.replaceChildren(...groupOrder.map(g=>{
  const group=groups[g]
  const item=wornItem(g)
  const slot=document.createElement('div')
  slot.className='slot'
  slot.dataset.group=g
  if(item?.trial)slot.dataset.state='trial'
  if(!item)slot.dataset.state='empty'
  const pick=document.createElement('button')
  pick.type='button'
  pick.className='slot__pick'
  pick.dataset.key='slot-'+g
  pick.setAttribute('aria-pressed',String(selectedSlot===g))
  const picture=span('slot__thumb')
  if(!item)picture.append(icon(groupIcons[g]))
  else if(item.trial)picture.append(illustration(g,item.cut,item.color,item.pattern))
  else picture.append(thumbnail(g,selected[g]))
  picture.setAttribute('aria-hidden','true')
  const text=span('slot__text')
  const status=item?.trial?'Đang thử':item?group:group+' · Chạm để chọn'
  text.append(span('slot__name',item?item.name:'Không mặc'),span('slot__status',status))
  pick.append(picture,text)
  pick.title=item?item.name:'Chọn '+group.toLowerCase()
  pick.setAttribute('aria-label',group+': '+(item?item.name:'Không mặc')+(item?.trial?', đang thử':''))
  pick.onclick=()=>selectSlot(g)
  slot.append(pick)
  if(item?.trial)slot.append(...trialActions(g,'slot-'))
  else if(item&&optional(g))slot.append(takeOff(g,'slot-'))
  slot.append(lockButton(g,'slot-'))
  return slot
 }))
 const count=Object.keys(trials).length
 fitting.hidden=!count
 const label='Đang thử '+count+' món'
 if(trying.textContent!==label)trying.textContent=label
 revealSlot()
}
// The pinned phone list scrolls once something is tried: keep the chosen slot inside it.
function revealSlot(){
 const chosen=worn.querySelector('.slot:has([aria-pressed="true"])')
 if(!chosen)return
 const list=worn.getBoundingClientRect(),box=chosen.getBoundingClientRect()
 if(box.top<list.top)worn.scrollTop-=list.top-box.top
 else if(box.bottom>list.bottom)worn.scrollTop+=box.bottom-list.bottom
}
function control(group,key,label){
 const box=document.createElement('input')
 box.type='checkbox'
 box.dataset.key='style-'+group+'-'+key
 box.checked=!!(trials[group]?.fit??settings[group])?.[key]
 box.onchange=()=>{
  const fit=trials[group]?.fit??(settings[group]??={})
  fit[key]=box.checked
  paintLook()
  if(key==='tuck')renderFit()
  persist()
  if(!colorsPanel.hidden)renderColors()
 }
 const line=document.createElement('label')
 line.className='toggle-chip'
 line.append(box,span('',label))
 styles.append(line)
}
function renderStyles(){
 const group=selectedSlot
 const wornCut=g=>trials[g]?.cut??itemMeta[g][selected[g]].cut
 const hasCoat=trials[3]||selected[3]
 styles.replaceChildren()
 if(group===0){
  control(0,'tuck','Sơ vin')
  // A coat or a sleeved mid layer (all but the vest, cut 3) hides the shirt sleeves.
  const mid=wornItem(4)
  if([1,4,5].includes(wornCut(0))&&!hasCoat&&!(mid&&mid.cut!==3))control(0,'roll','Xắn tay')
 }
 if(group===1&&wornCut(1)!==4)control(1,'cuff','Xắn gấu')
 if(group===3&&hasCoat)control(3,'close','Đóng áo khoác')
 // Only the cardigan and the overshirt have buttons; both start open.
 if(group===4&&[2,5].includes(wornItem(4)?.cut))control(4,'close','Cài nút')
 styles.hidden=!styles.childElementCount
}
function renderFit(){
 const group=selectedSlot
 const item=wornItem(group)
 fitPanel.hidden=!item
 if(!item)return
 const meta=trials[group]||itemMeta[group][selected[group]]
 fitTitle.textContent='Chỉnh phom · '+cuts[group][item.cut]
 fitControls.replaceChildren()
 const fit=trials[group]?.fit??(settings[group]??={})
 const labels=[['width','Độ rộng',['Ôm sát','Gọn','Chuẩn','Rộng','Rất rộng']],['length','Chiều dài',['Rất ngắn','Ngắn','Chuẩn','Dài','Rất dài']]]
 if(group===2)labels[0][2][0]='Hẹp'
 for(const [key,text,levels] of labels){
  const line=document.createElement('label')
  line.className='fit'
  const slider=document.createElement('input')
  slider.type='range'
  slider.min=-2
  slider.max=2
  slider.step=1
  slider.dataset.key='fit-'+key
  slider.value=fit[key]??0
  slider.disabled=group===0&&key==='length'&&!!fit.tuck
  slider.setAttribute('aria-label',text)
  const output=document.createElement('output')
  function update(){
   output.textContent=levels[Number(slider.value)+2]
   slider.setAttribute('aria-valuetext',output.textContent)
  }
  update()
  slider.oninput=()=>{
   fit[key]=Number(slider.value)
   if(!trials[group])meta.fit={...meta.fit,[key]:fit[key]}
   update()
   paintLook()
   persist()
  }
  line.append(span('',text),slider,output)
  fitControls.append(line)
 }
 if(group===0&&fit.tuck){
  const note=document.createElement('p')
  note.className='fit__note'
  note.textContent='Bỏ sơ vin để xem chiều dài áo.'
  fitControls.append(note)
 }
 const reset=actionButton('btn btn--quiet fit__reset','fit-reset','Về phom chuẩn','undo')
 reset.onclick=()=>{
  delete fit.width
  delete fit.length
  if(!trials[group])delete meta.fit
  keepPlace(renderFit)
  paintLook()
  persist()
 }
 fitControls.append(reset)
}
function renderInspector(){
 const group=selectedSlot
 const item=wornItem(group)
 slotTitle.textContent=item?item.name:'Chưa mặc '+groups[group].toLowerCase()
 slotHint.hidden=!!item
 if(!item)slotHint.textContent='Chọn một '+groups[group].toLowerCase()+' trong Tủ của tôi hoặc Kho mẫu.'
 slotActions.replaceChildren()
 if(phone.matches&&item){
  if(item.trial)slotActions.append(...trialActions(group,'sheet-'))
  else if(optional(group))slotActions.append(takeOff(group,'sheet-'))
 }
 renderStyles()
 renderFit()
 worn.querySelectorAll('.slot__pick').forEach(pick=>pick.setAttribute('aria-pressed',String(Number(pick.parentElement.dataset.group)===group)))
}
function openInspector(){
 if(inspectorSheet.open)return
 // The mannequin stays above the sheet.
 const top=look.getBoundingClientRect().top
 if(top>0)scrollBy({top,behavior:'instant'})
 fitPanel.open=true
 inspectorSheet.showModal()
}
function placeInspector(){
 if(!phone.matches&&inspectorSheet.open)inspectorSheet.close()
 if(phone.matches)inspectorBody.append(inspector)
 else outfit.append(inspector)
}
inspectorSheet.addEventListener('close',()=>focusSlot(selectedSlot))
inspectorSheet.addEventListener('click',e=>{
 // A tap above the sheet closes it.
 if(e.target!==inspectorSheet)return
 const box=inspectorSheet.getBoundingClientRect()
 if(e.clientY<box.top)inspectorSheet.close()
})
phone.addEventListener('change',()=>{
 placeInspector()
 syncPicker()
})

function save(){
 const current=structuredClone({selected,settings,trials})
 const known=archiveData.some(o=>JSON.stringify(o)===JSON.stringify(current))
 if(!known)archiveData.push(current)
 persist()
 renderArchive()
 const count=Object.keys(trials).length
 const message=(known?'Bộ này đã được lưu trước đó.':'Đã lưu bộ.')+(count?' '+count+' món đang thử chưa thêm vào tủ.':'')
 savedStatus.textContent=''
 announce(message,{label:'Xem',action:openSavedLooks})
}
function openSavedLooks(){
 dismissNotice()
 savedStatus.textContent=''
 if(!saved.open)saved.showModal()
 renderArchive()
}
function outfitNames(outfit){
 return groupOrder.filter(g=>!optional(g)||outfit.selected[g]||outfit.trials?.[g]).map(g=>outfit.trials?.[g]?.name??names[g][outfit.selected[g]])
}
function wearSaved(outfit){
 selected=outfit.selected.slice()
 settings=structuredClone(outfit.settings)
 trials=structuredClone(outfit.trials||{})
 activeTrial=null
 nextPattern='plain'
 saved.close()
 draw()
}
function removeSaved(index){
 const [gone]=archiveData.splice(index,1)
 persist()
 renderArchive()
 const rows=archive.querySelectorAll('.saved__look')
 ;(rows.length?rows[Math.min(index,rows.length-1)].querySelector('.saved__wear'):saved.querySelector(':scope > button, .saved__close'))?.focus()
 announce('Đã xóa bộ đã lưu.',{label:'Hoàn tác',action:()=>{
  archiveData.splice(Math.min(index,archiveData.length),0,gone)
  persist()
  renderArchive()
  archive.querySelectorAll('.saved__wear')[index]?.focus()
 }})
}
function renderArchive(){
 const count=archiveData.length
 openSaved.replaceChildren(icon('bookmark'),span('btn__label','Đã lưu ('+count+')'))
 // Pictures are drawn only when the gallery is on screen.
 if(!saved.open)return
 archive.replaceChildren()
 if(!count){
  const empty=document.createElement('p')
  empty.className='empty'
  empty.textContent='Chưa có bộ nào. Phối xong, bấm Lưu bộ để giữ lại ở đây.'
  archive.append(empty)
 }
 archiveData.forEach((outfit,i)=>{
  const card=document.createElement('article')
  card.className='saved__look'
  const list=outfitNames(outfit)
  const picture=document.createElement('img')
  picture.src=lookImage(outfit,200)
  picture.alt=''
  picture.width=87
  picture.height=200
  const text=document.createElement('ul')
  for(const name of list){
   const line=document.createElement('li')
   line.textContent=name
   text.append(line)
  }
  const wear=actionButton('btn btn--primary saved__wear','saved-wear-'+i,'Mặc','hanger')
  wear.setAttribute('aria-label','Mặc bộ: '+list.join(', '))
  wear.onclick=()=>wearSaved(outfit)
  const remove=actionButton('btn btn--quiet btn--danger saved__remove','saved-remove-'+i,'Xóa','trash')
  remove.setAttribute('aria-label','Xóa bộ: '+list.join(', '))
  remove.onclick=()=>removeSaved(i)
  const actions=span('saved__actions')
  actions.append(wear,remove)
  card.append(picture,text,actions)
  archive.append(card)
 })
}
// Wears a whole outfit of owned items; locked slots stay as they are.
function apply(outfit){
 const next=selected.map((v,g)=>suggestionLocks[g]?v:outfit[g])
 for(const g of Object.keys(trials))if(!suggestionLocks[g])delete trials[g]
 settings=Object.fromEntries(next.map((v,g)=>[g,suggestionLocks[g]||v===selected[g]?settings[g]||{}:itemFit(g,v)]))
 selected=next
 activeTrial=null
 draw()
}
function next(){
 apply(selected.map((v,g)=>(v+1)%names[g].length))
}
function draw(){
 keepPlace(renderLook)
}
function renderLook(){
 if(activeItem())selectedSlot=Number(activeTrial)
 paintLook()
 renderSlots()
 persist()
 shuffle.disabled=suggestionLocks.every((locked,g)=>locked||names[g].length===1)
 renderCloset()
 // The wardrobe is not rebuilt behind the colour panel, so the inspector is updated here.
 if(panel==='colors')syncPicker()
 if(!colorsPanel.hidden)renderColors()
}
// The colour panel also opens the gallery, so draw it whenever the dialog opens.
new MutationObserver(()=>saved.open&&renderArchive()).observe(saved,{attributeFilter:['open']})
shuffle.replaceChildren(icon('shuffle'),span('btn__label','Đổi bộ'))
download.replaceChildren(icon('download'),span('btn__label','Tải ảnh'))
saveLook.prepend(icon('bookmark'))
inspectorSheet.querySelector('.inspector__close').append(icon('close'))
placeInspector()
renderArchive()
draw()
