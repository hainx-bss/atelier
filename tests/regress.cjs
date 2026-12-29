// Regression of the 2D mannequin and the wardrobe: renders, wear settings, add/edit/save/reload/delete, layout.
const {assert,suite,state,canvas,run}=require('./lib.cjs')

async function layout(page,width,stage){
 // A toast floats over the page by design; measure without it.
 await page.evaluate(()=>dismissNotice())
 const metrics=await page.evaluate(()=>{
  const dialog=document.querySelector('dialog[open]')
  // Rectangle actually visible: clipped by every scrolling or clipping ancestor.
  const box=el=>{
   let {left,top,right,bottom}=el.getBoundingClientRect()
   for(let p=el.parentElement;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement){
    const s=getComputedStyle(p)
    if(s.overflow==='visible'&&s.overflowY==='visible')continue
    const r=p.getBoundingClientRect()
    left=Math.max(left,r.left);top=Math.max(top,r.top);right=Math.min(right,r.right);bottom=Math.min(bottom,r.bottom)
   }
   // On phones the page scrolls under the pinned look and tabs: the covered part is not visible.
   const tabs=document.querySelector('.tabs')
   if(!dialog&&innerWidth<=760&&!el.closest('.look,.tabs')){
    for(const pinned of [document.querySelector('.look'),tabs]){
     const r=pinned.getBoundingClientRect()
     if(getComputedStyle(pinned).position==='sticky'&&r.top<=parseFloat(getComputedStyle(pinned).top)+1)top=Math.max(top,r.bottom)
    }
   }
   // The editor's buttons stay at the foot of the sheet while the form scrolls under them.
   const foot=dialog?.querySelector('.editor__actions')
   if(foot&&!foot.contains(el))bottom=Math.min(bottom,foot.getBoundingClientRect().top)
   return {left,top,right,bottom}
  }
  // The heart and the menu button sit on their own card's picture on purpose.
  // So does the save button of an outfit idea.
  const corner=(a,b)=>a.matches('.item__fav,.item__more,.outfitIdea__save')&&b.matches('.item__pick,.outfitIdea__wear')&&a.parentElement===b.parentElement
  const covered=[...document.querySelectorAll('.item__fav,.item__more,.outfitIdea__save')].filter(a=>{
   const p=a.getBoundingClientRect()
   const texts=[...a.parentElement.querySelectorAll('.productName,.outfitIdea__why,.outfitIdea__items')]
   return p.width&&texts.map(t=>t.getBoundingClientRect()).some(q=>Math.min(p.right,q.right)-Math.max(p.left,q.left)>1&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>1)
  }).map(a=>a.getAttribute('aria-label'))
  const visible=[...(dialog||document).querySelectorAll('button,select,input,canvas,summary')].filter(el=>el.offsetWidth>0&&!el.classList.contains('fabricNative')&&!el.classList.contains('visually-hidden')&&el.checkVisibility())
  const overlaps=[]
  for(const [i,a] of visible.entries()){
   const p=box(a)
   for(const b of visible.slice(i+1)){
    const q=box(b)
    if(!corner(a,b)&&!corner(b,a)&&Math.min(p.right,q.right)-Math.max(p.left,q.left)>1&&Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top)>1)overlaps.push([a.id||a.textContent.trim()||a.tagName,b.id||b.textContent.trim()||b.tagName])
   }
  }
  return {covered,page:document.documentElement.scrollWidth,overlaps:overlaps.slice(0,5),clipped:visible.filter(a=>a.tagName==='BUTTON'&&a.scrollWidth>a.clientWidth+1).map(a=>a.textContent).slice(0,5)}
 })
 assert.deepEqual(metrics,{covered:[],page:width,overlaps:[],clipped:[]},stage+' layout')
}
const mine=(page,name)=>page.locator('#rack .grid > div').filter({has:page.locator('.productName').getByText(name,{exact:true})})
const all=async page=>{
 await page.locator('#personal').click()
 await page.locator('#groupTabs [data-group="all"]').click()
}
const slot=(page,g)=>page.locator('#worn > [data-group="'+g+'"]')
const toast=(page,name)=>page.locator('#notice').getByRole('button',{name})
const itemAction=async(page,name,action)=>{
 await mine(page,name).locator('.item__more').click()
 await mine(page,name).locator('.item__menu').getByRole('button',{name:action}).click()
}
const wardrobe=async page=>{
 const s=await state(page)
 return {names:s.names,colors:s.colors,selected:s.selected,settings:s.settings,trials:s.trials}
}
const tryOn=async(page,index=1)=>{
 await page.locator('#samples').click()
 await page.locator('.samples .tryLook').nth(index).click()
}

const checks=[
 ['every outfit combination renders non-empty and distinct, front and back',async page=>{
  const result=await page.evaluate(()=>{
   const context=model.canvas.getContext('2d')
   // Torso, trouser legs, both shoes: none may be transparent.
   const points=[[260,330],[220,700],[300,700],[200,1100],[320,1100]]
   const out={}
   for(const back of [false,true]){
    model.showBack(back)
    const images=new Set(),empty=[]
    let count=0
    for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)for(let d=0;d<3;d++){
     selected=[a,b,c,d];settings={};trials={}
     draw()
     if(points.some(([x,y])=>context.getImageData(x,y,1,1).data[3]===0))empty.push(selected.join())
     images.add(model.canvas.toDataURL())
     count++
    }
    out[back?'back':'front']={count,unique:images.size,empty:empty.slice(0,5)}
   }
   model.showBack(false)
   return out
  })
  const good={count:81,unique:81,empty:[]}
  assert.deepEqual(result,{front:good,back:good})
 }],
 // Back views may legitimately match (shirt details are on the front), so cuts are compared from the front.
 ['every cut and every wear setting changes the drawing',async page=>{
  const failures=await page.evaluate(()=>{
   const same=[]
   const paint=(cut,fit={},coat=1,mid=0)=>{
    model.paint([0,0,0,coat,mid],[['#456480'],['#25354e'],['#ffffff'],['transparent','#805438'],['transparent','#858889']],fit,cut,[])
    return model.canvas.toDataURL()
   }
   for(const [group,list] of cuts.entries()){
    const seen=new Map()
    list.forEach((name,i)=>{
     const cut=[0,0,0,0,0];cut[group]=i
     const image=paint(cut,{},group===3?1:0,group===4?1:0)
     if(seen.has(image))same.push(seen.get(image)+' = '+name)
     seen.set(image,name)
    })
   }
   for(const [label,cut,group,key,coat] of [['tuck',[1,0,0,0],0,'tuck',0],['roll',[1,0,0,0],0,'roll',0],['cuff',[0,0,0,0],1,'cuff',0],['close',[0,0,0,0],3,'close',1]]){
    if(paint(cut,{},coat)===paint(cut,{[group]:{[key]:true}},coat))same.push('setting '+label+' has no visible effect')
   }
   for(const cut of [2,5]){
    const shape=[0,0,0,0,cut]
    if(paint(shape,{},0,1)===paint(shape,{4:{close:true}},0,1))same.push('setting close has no visible effect on mid cut '+cut)
   }
   return same
  })
  assert.deepEqual(failures,[])
 }],
 ['choosing the worn item again keeps wear settings; removing the coat works',async page=>{
  await slot(page,3).locator('.slot__pick').click()
  await page.locator('#rack button').filter({hasText:'Không mặc'}).click()
  await slot(page,0).locator('.slot__pick').click()
  await page.locator('#rack button').filter({hasText:'Sơ mi rêu'}).click()
  await page.getByText('Xắn tay',{exact:true}).click()
  assert(await page.getByLabel('Xắn tay').isChecked())
  const image=await canvas(page)
  await page.locator('#rack button').filter({hasText:'Sơ mi rêu'}).click()
  assert(await page.getByLabel('Xắn tay').isChecked(),'reselect reset "Xắn tay"')
  assert.equal(await canvas(page),image)
 }],
 ['five slots show what is worn, what is tried and an empty coat',async page=>{
  assert.deepEqual(await page.locator('#worn > [data-group]').evaluateAll(list=>list.map(e=>e.dataset.group)),['0','4','1','2','3'])
  assert.equal(await slot(page,0).locator('.slot__pick').getAttribute('aria-pressed'),'true','slot 0 is the default')
  assert.equal(await page.locator('#worn .slot__lock').count(),5)
  assert.equal(await page.locator('#worn .slot__add').count(),0)
  await slot(page,3).locator('.slot__off').click()
  assert((await slot(page,3).innerText()).includes('Không mặc'))
  assert.equal((await state(page)).selected[3],0)
  const before=await canvas(page)
  await tryOn(page)
  assert((await slot(page,0).innerText()).includes('Đang thử'))
  assert.equal(await slot(page,0).locator('.slot__add').count(),1)
  assert.notEqual(await canvas(page),before)
  await slot(page,0).locator('.slot__drop').click()
  assert.equal(await canvas(page),before,'dropping restores the look')
  assert.equal(await page.evaluate(()=>document.activeElement.closest('#worn>[data-group]')?.dataset.group),'0','focus stays on the slot')
  await tryOn(page)
  await page.locator('#fitting button').click()
  assert.deepEqual((await state(page)).trials,{})
 }],
 ['the inspector sliders follow the selected slot, not the browse filter',async page=>{
  await slot(page,1).locator('.slot__pick').click()
  await page.locator('#groupTabs [data-group="all"]').click()
  assert.equal(await page.locator('#fitTitle').innerText(),'Chỉnh phom · Quần âu')
  await page.locator('#fitTitle').click()
  await page.getByRole('slider',{name:'Độ rộng'}).press('End')
  const s=await state(page)
  assert.equal(s.settings[1].width,2)
  assert.equal(s.settings[0]?.width,undefined)
 }],
 ['adding from a slot can be undone, and saved outfits keep the piece',async page=>{
  await tryOn(page)
  const before=await wardrobe(page)
  const image=await canvas(page)
  await slot(page,0).locator('.slot__add').click()
  assert.equal((await state(page)).names[0].length,before.names[0].length+1)
  await page.locator('#saveLook').click()
  // Saving replaced the toast, so the undo is tested with a second add.
  await tryOn(page,2)
  const second=await wardrobe(page)
  await slot(page,0).locator('.slot__add').click()
  await toast(page,'Hoàn tác').click()
  assert.deepEqual(await wardrobe(page),second,'undo restores the wardrobe and the try-on')
  await slot(page,0).locator('.slot__drop').click()
  await page.locator('#openSaved').click()
  await page.locator('#archive .saved__wear').click()
  assert.equal(await canvas(page),image,'saved outfit still draws the same')
 }],
 ['undo from the keyboard restores the state before a catalog add',async page=>{
  await page.locator('#samples').click()
  const before=await wardrobe(page)
  const image=await canvas(page)
  await page.locator('.samples .card__add').nth(1).click()
  assert.notEqual(await canvas(page),image)
  await page.keyboard.press('F6')
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Hoàn tác')
  await page.keyboard.press('Enter')
  const after=await wardrobe(page)
  assert.deepEqual(after.names,before.names)
  assert.deepEqual(after.selected,before.selected)
  assert.deepEqual(after.trials,before.trials)
  assert.equal(await canvas(page),image)
 }],
 ['Ctrl+Z undoes a slot add',async page=>{
  await tryOn(page)
  const before=await wardrobe(page)
  await slot(page,0).locator('.slot__add').click()
  await page.keyboard.press('Control+z')
  assert.deepEqual(await wardrobe(page),before)
 }],
 ['saving shows a toast with Xem; deleting a saved outfit can be undone',async page=>{
  await page.locator('#saveLook').click()
  assert.equal(await page.locator('#saved[open]').count(),0)
  assert((await page.locator('#notice').innerText()).includes('Đã lưu bộ'))
  await page.keyboard.press('F6')
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('#saved[open]').count(),1)
  assert((await page.locator('#archive img').getAttribute('src')).startsWith('data:image/png'))
  await page.locator('#archive .saved__remove').click()
  assert.equal((await state(page)).archiveData.length,0)
  await toast(page,'Hoàn tác').click()
  assert.equal((await state(page)).archiveData.length,1)
  assert.equal(await page.locator('#archive .saved__look').count(),1)
 }],
 ['locked slots survive Đổi bộ, including a tried item',async page=>{
  await tryOn(page)
  await slot(page,0).locator('.slot__lock').click()
  await slot(page,2).locator('.slot__lock').click()
  const before=await state(page)
  for(let i=0;i<4;i++){
   await page.locator('#shuffle').click()
   const now=await state(page)
   assert.deepEqual(now.trials[0],before.trials[0])
   assert.equal(now.selected[0],before.selected[0])
   assert.equal(now.selected[2],before.selected[2])
  }
  assert.notEqual((await state(page)).selected[1],before.selected[1],'unlocked trousers change')
  await slot(page,1).locator('.slot__lock').click()
  await slot(page,3).locator('.slot__lock').click()
  await slot(page,4).locator('.slot__lock').click()
  assert(await page.locator('#shuffle').isDisabled())
 }],
 ...[320,390].map(width=>['the inspector is a sheet below the mannequin at '+width,async page=>{
  await layout(page,width,'look')
  await page.evaluate(()=>scrollTo(0,600))
  await slot(page,0).locator('.slot__pick').click()
  const sheet=page.locator('#inspectorSheet')
  assert.equal(await sheet.getAttribute('open'),'')
  await page.waitForTimeout(500)
  const gap=await page.evaluate(()=>inspectorSheet.getBoundingClientRect().top-canvas.getBoundingClientRect().bottom)
  assert(gap>=0,'the sheet covers the mannequin by '+-gap+'px')
  const image=await canvas(page)
  await sheet.getByRole('slider',{name:'Độ rộng'}).press('End')
  assert.notEqual(await canvas(page),image)
  await layout(page,width,'sheet')
  await page.keyboard.press('Escape')
  assert.equal(await sheet.getAttribute('open'),null)
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.key),'slot-0')
  await page.setViewportSize({width:1100,height:800})
  // The breakpoint listener runs on the next frame.
  await page.locator('.outfit #inspector').waitFor()
 },{width}]),
 ...[360,768,1440].map(width=>['add, edit, save, reload, delete and layout at '+width,async page=>{
  await all(page)
  await layout(page,width,'initial')
  await page.locator('#colorIdeas').click()
  await layout(page,width,'palettes')
  await page.locator('#colorsPanel .outfitIdea__wear').first().click()
  await page.locator('#personal').click()
  await page.locator('#manual').click()
  await layout(page,width,'editor')
  await page.locator('#itemName').fill('QA shirt')
  await page.locator('#entry .tiles label').filter({hasText:/^Sơ mi$/}).click()
  await page.locator('#itemName').fill('QA shirt')
  await page.locator('#entry button[type="submit"]').click()
  await all(page)
  await itemAction(page,'QA shirt','Sửa')
  await page.locator('#itemName').fill('QA edited')
  await page.locator('#shade').fill('#ab3333')
  await page.locator('#itemFabric ~ .fabricPicker button[value="stripe"]').click()
  await page.locator('#entry button[type="submit"]').click()
  const edited=await state(page)
  assert.equal(edited.names[0].at(-1),'QA edited')
  assert.equal(edited.colors[0].at(-1),'#ab3333')
  assert.equal(edited.itemMeta[0].at(-1).pattern,'stripe')
  const image=await canvas(page)
  await page.locator('#saveLook').click()
  assert.equal(await page.locator('#saved[open]').count(),0,'saving must not open the gallery')
  await toast(page,'Xem').click()
  await layout(page,width,'saved dialog')
  await page.reload()
  await all(page)
  assert.equal(await mine(page,'QA edited').count(),1)
  assert.equal(await canvas(page),image,'canvas changed after reload')
  await page.locator('#openSaved').click()
  assert((await page.locator('#archive').innerText()).includes('QA edited'))
  await page.locator('#saved .saved__close').click()
  await layout(page,width,'with added item')
  await itemAction(page,'QA edited','Xóa')
  await page.reload()
  await all(page)
  assert.equal(await mine(page,'QA edited').count(),0)
  const after=await state(page)
  assert.equal(after.archiveData.length,0,'saved outfit with the deleted item must be removed')
  assert((await canvas(page)).length>5000)
 },{width}])
]
run(()=>suite('regress',checks))
