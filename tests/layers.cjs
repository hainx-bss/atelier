// The mid layer in the app: old saved data, ready layerings, taking it off, lock, buttons, saving, adding.
const {assert,suite,state,canvas,slow,run}=require('./lib.cjs')

const slot=(page,g)=>page.locator('#worn > [data-group="'+g+'"]')
const catalogMid=async page=>{
 await page.locator('#samples').click()
 await page.locator('#groupTabs [data-group="4"]').click()
}
const recipe=(page,name)=>page.locator('.recipe').filter({has:page.locator('.recipe__name').getByText(name,{exact:true})})
const toast=(page,name)=>page.locator('#notice').getByRole('button',{name})
// Settings are left out: opening the fit controls adds empty entries on its own.
const worn=async page=>{const s=await state(page);return {selected:s.selected,trials:s.trials,names:s.names}}

// A wardrobe as the four-group app wrote it: own pieces, favourites, fits, a try-on and saved outfits.
const old={
 names:[['Áo thun kem','Sơ mi rêu','Áo thun đen','Polo cũ'],['Quần âu navy','Chino be'],['Sneaker trắng','Loafer nâu'],['Không mặc','Denim xanh','Khoác cũ']],
 colors:[['#fffaf0','#65704b','#242529','#bb3338'],['#25354e','#c1a47c'],['#ffffff','#754329'],['transparent','#456480','#805438']],
 itemMeta:[
  [{cut:0,favorite:true,fit:{width:1,length:-1}},{cut:1,favorite:false},{cut:0,favorite:false},{cut:2,favorite:true,pattern:'stripe'}],
  [{cut:0,favorite:false},{cut:1,favorite:true}],
  [{cut:0,favorite:false},{cut:1,favorite:false}],
  [{cut:0,favorite:false},{cut:0,favorite:false},{cut:1,favorite:true}]],
 selected:[3,1,1,2],
 settings:{0:{tuck:true},3:{close:true,width:2}},
 trials:{0:{group:0,cut:1,name:'Sơ mi cổ bẻ · Trắng',baseName:'Sơ mi cổ bẻ · Trắng',color:'#ffffff',pattern:'plain',fit:{}}},
 archiveData:[
  {selected:[1,0,0,1],settings:{0:{roll:true}},trials:{}},
  {selected:[3,1,1,0],settings:{},trials:{1:{group:1,cut:2,name:'Quần jeans · Đen',baseName:'Quần jeans · Đen',color:'#18191c',pattern:'plain',fit:{}}}}
 ],
 preference:'#65704b'
}
const starter=['Không mặc','Áo len cổ tròn navy','Cardigan xám']

async function migrated(page){
 const s=await state(page)
 assert.deepEqual(s.names,[...old.names,starter],'every old item is kept')
 assert.deepEqual(s.colors.slice(0,4),old.colors)
 assert.deepEqual(s.itemMeta.slice(0,4),old.itemMeta,'favourites, fits and patterns')
 assert.deepEqual(s.selected,[...old.selected,0],'nothing worn on the mid layer')
 assert.deepEqual(s.settings,old.settings)
 assert.deepEqual(s.trials,old.trials)
 assert.deepEqual(s.archiveData.map(o=>o.selected),old.archiveData.map(o=>[...o.selected,0]))
 assert.deepEqual(s.archiveData.map(o=>o.trials),old.archiveData.map(o=>o.trials))
 assert.deepEqual(s.archiveData.map(o=>o.settings),old.archiveData.map(o=>o.settings))
 assert.equal(s.preference,old.preference)
 assert((await slot(page,4).innerText()).includes('Không mặc'))
}

const checks=[
 ['a four-group phoi-v2 wardrobe loads whole, and again after a reload',async page=>{
  await page.evaluate(data=>localStorage.setItem('phoi-v2',JSON.stringify(data)),old)
  await page.reload()
  await migrated(page)
  const image=await canvas(page)
  await page.reload()
  await migrated(page)
  assert.equal(await canvas(page),image)
  await page.locator('#openSaved').click()
  assert.equal(await page.locator('#archive .saved__look').count(),2)
  await page.locator('#archive .saved__wear').first().click()
  assert.deepEqual((await state(page)).selected,[1,0,0,1,0])
 }],
 ['a phoi-v1 wardrobe loads with its own pieces and the starter mid layer',async page=>{
  await page.evaluate(()=>{
   localStorage.clear()
   localStorage.setItem('phoi-v1',JSON.stringify({
    custom:[{group:0,name:'Áo cũ',color:'#25354e',shirt:true},{group:3,name:'Khoác cũ',color:'#805438'}],
    selected:[3,1,0,3],settings:{0:{tuck:true}},preference:'#742e3c',
    archiveData:[{selected:[3,0,1,3],settings:{}}]
   }))
   // persist() during the first load must not have left a newer copy behind.
   localStorage.removeItem('phoi-v2')
  })
  await page.reload()
  for(const pass of ['first load','reload']){
   const s=await state(page)
   assert.equal(s.names[0].at(-1),'Áo cũ',pass)
   assert.equal(s.names[3].at(-1),'Khoác cũ',pass)
   assert.deepEqual(s.names[4],starter,pass)
   assert.deepEqual(s.selected,[3,1,0,3,0],pass)
   assert.deepEqual(s.archiveData[0].selected,[3,0,1,3,0],pass)
   assert.equal(s.preference,'#742e3c',pass)
   await page.reload()
  }
 }],
 ['six ready layerings try both pieces and keep the rest; undo restores',async page=>{
  await catalogMid(page)
  assert.equal(await page.locator('.recipe').count(),6)
  assert((await page.locator('.recipe img').evaluateAll(list=>list.map(e=>e.src))).every(src=>src.startsWith('data:image/png')))
  const before=await worn(page),image=await canvas(page)
  for(const name of await page.locator('.recipe__name').allInnerTexts()){
   await recipe(page,name).click()
   const now=await worn(page)
   assert.deepEqual(Object.keys(now.trials),['0','4'],name)
   assert.deepEqual(now.selected,before.selected,name+': trousers, shoes and coat stay')
   assert.deepEqual(now.names,before.names,name+': nothing added')
   assert.equal(await recipe(page,name).getAttribute('aria-pressed'),'true',name)
  }
  await toast(page,'Hoàn tác').click()
  assert.equal((await worn(page)).trials[4].cut,5,'undo goes back one recipe')
  await page.locator('#fitting button').click()
  assert.equal(await canvas(page),image)
  await recipe(page,'Sơ mi + cardigan').click()
  await toast(page,'Hoàn tác').click()
  assert.deepEqual(await worn(page),before)
  assert.equal(await canvas(page),image)
 }],
 ['a locked slot is left alone by a recipe',async page=>{
  await slot(page,0).locator('.slot__lock').click()
  await catalogMid(page)
  await recipe(page,'Sơ mi + len cổ V').click()
  assert.deepEqual(Object.keys((await state(page)).trials),['4'])
  await page.locator('#fitting button').click()
  await slot(page,4).locator('.slot__lock').click()
  await recipe(page,'Sơ mi + cardigan').click()
  assert.deepEqual((await state(page)).trials,{})
  assert.match(await page.locator('#notice').innerText(),/Đang giữ áo và lớp giữa/)
 }],
 ['the mid layer is optional: wear, take off, no menu on Không mặc',async page=>{
  await slot(page,4).locator('.slot__pick').click()
  const none=page.locator('#rack .item').filter({hasText:'Không mặc'})
  assert.equal(await none.locator('.item__more,.item__fav').count(),0)
  const image=await canvas(page)
  await page.locator('#rack .item__pick').filter({hasText:'Cardigan xám'}).click()
  assert.notEqual(await canvas(page),image)
  const off=slot(page,4).locator('.slot__off')
  assert.equal(await off.getAttribute('title'),'Bỏ lớp giữa')
  await off.click()
  assert.equal((await state(page)).selected[4],0)
  assert.equal(await canvas(page),image)
  assert.equal(await page.locator('#slotTitle').innerText(),'Chưa mặc lớp giữa')
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.key),'slot-4')
 }],
 ['Cài nút is offered on the cardigan and overshirt; Xắn tay only when the sleeves show',async page=>{
  await page.locator('#rack .item__pick').filter({hasText:'Sơ mi rêu'}).click()
  await slot(page,3).locator('.slot__off').click()
  await slot(page,0).locator('.slot__pick').click()
  assert.equal(await page.getByLabel('Xắn tay').count(),1)
  await slot(page,4).locator('.slot__pick').click()
  await page.locator('#rack .item__pick').filter({hasText:'Cardigan xám'}).click()
  const button=page.getByLabel('Cài nút')
  assert.equal(await button.isChecked(),false,'open by default')
  const image=await canvas(page)
  await page.getByText('Cài nút',{exact:true}).click()
  assert.notEqual(await canvas(page),image)
  await page.reload()
  await slot(page,4).locator('.slot__pick').click()
  assert(await page.getByLabel('Cài nút').isChecked(),'kept after reload')
  await slot(page,0).locator('.slot__pick').click()
  assert.equal(await page.getByLabel('Xắn tay').count(),0,'a sleeved mid layer covers the sleeves')
  await slot(page,4).locator('.slot__pick').click()
  await page.locator('#rack .item__pick').filter({hasText:'Áo len cổ tròn navy'}).click()
  assert.equal(await page.getByLabel('Cài nút').count(),0)
  await catalogMid(page)
  await recipe(page,'Sơ mi + gile len').click()
  await slot(page,0).locator('.slot__pick').click()
  assert.equal(await page.getByLabel('Xắn tay').count(),1,'a vest leaves the sleeves showing')
 }],
 ['add a layering, save it, wear it again and undo an add',async page=>{
  await catalogMid(page)
  await recipe(page,'Sơ mi + cardigan').click()
  const tried=await worn(page)
  await slot(page,4).locator('.slot__add').click()
  assert.equal((await state(page)).names[4].length,4)
  await toast(page,'Hoàn tác').click()
  assert.deepEqual(await worn(page),tried)
  await slot(page,4).locator('.slot__add').click()
  await slot(page,0).locator('.slot__add').click()
  const added=await state(page),image=await canvas(page)
  assert.equal(added.selected[4],3)
  assert.deepEqual(added.trials,{})
  await page.locator('#saveLook').click()
  await slot(page,4).locator('.slot__off').click()
  await page.reload()
  await page.locator('#openSaved').click()
  assert.match(await page.locator('#archive').innerText(),/cardigan/i)
  await page.locator('#archive .saved__wear').click()
  assert.deepEqual((await state(page)).selected,added.selected)
  assert.equal(await canvas(page),image)
 }],
 ['deleting a mid layer item keeps saved outfits and indices right',async page=>{
  await slot(page,4).locator('.slot__pick').click()
  await page.locator('#rack .item__pick').filter({hasText:'Cardigan xám'}).click()
  await page.locator('#saveLook').click()
  const card=page.locator('#rack .item').filter({hasText:'Áo len cổ tròn navy'})
  await card.locator('.item__more').click()
  await card.getByRole('button',{name:'Xóa'}).click()
  const s=await state(page)
  assert.deepEqual(s.names[4],['Không mặc','Cardigan xám'])
  assert.equal(s.selected[4],1)
  assert.equal(s.archiveData[0].selected[4],1)
 }],
 ['add your own mid layer from the editor and find it by search',async page=>{
  await slot(page,4).locator('.slot__pick').click()
  await page.locator('#manual').click()
  assert.equal(await page.locator('#entry .tiles label:visible').count(),6)
  await page.locator('#entry .tiles label').filter({hasText:'Gile len'}).click()
  await page.locator('#entry button[type="submit"]').click()
  const s=await state(page)
  assert.equal(s.itemMeta[4].at(-1).cut,3)
  assert.equal(s.selected[4],s.names[4].length-1)
  await page.locator('#samples').click()
  await page.locator('#groupTabs [data-group="all"]').click()
  for(const [words,expected] of [['cardigan','Áo cardigan'],['gile','Áo gile len'],['layer','Áo cardigan'],['áo len','Áo len cổ V']]){
   await page.locator('#searchBox').fill(words)
   assert((await page.locator('.card__name').allInnerTexts()).includes(expected),words+' finds '+expected)
  }
 }],
 ['colour ideas: the mid layer is judged, fast, and never a knit over the turtleneck',async page=>{
  // Twelve pieces a slot: the worst case for the whole-outfit search.
  await page.evaluate(()=>{
   const shades=['#ffffff','#18191c','#858889','#25354e','#456480','#c1a47c','#805438','#65704b','#bb3338','#e9bf43','#efc9d0','#765288']
   for(let g=0;g<5;g++){
    while(names[g].length<13){
     const i=names[g].length
     insert({group:g,name:'Món '+g+'-'+i,color:shades[i%12],cut:i%cuts[g].length})
    }
   }
   draw()
  })
  const size=await page.evaluate(()=>choiceLimits().reduce((a,b)=>a*b,1))
  assert(size<=20000,'combinations: '+size)
  const ms=await page.evaluate(()=>{const t=performance.now();showPanel('colors');return performance.now()-t})
  console.log('  colour panel, 12 pieces a slot: '+Math.round(ms)+' ms for '+size+' combinations')
  assert(ms<400*slow,'colour panel took '+ms+' ms')
  const clash=await page.evaluate(()=>outfitIdeas().ideas.some(x=>itemMeta[0][x.outfit[0]].cut===3&&x.outfit[4]&&![2,5].includes(itemMeta[4][x.outfit[4]].cut)))
  assert.equal(clash,false,'outfit ideas')
  await page.evaluate(()=>{
   const turtle=itemMeta[0].findIndex(m=>m.cut===3)
   selected[0]=turtle;selected[4]=1;trials={}
   itemMeta[4][1].cut=0
   selected[4]=0
   selectedSlot=4
   draw()
  })
  await page.locator('[data-view=pieces]').click()
  assert.match(await page.locator('#slotIdeasTitle + .ideas__hint').textContent(),/^Áo cardigan/,'cardigan over a turtleneck')
  const reason=await page.evaluate(()=>candidateReason(describe('#25354e','plain',0,4),[describe('#ffffff','plain',1,0),describe('#c1a47c','plain',0,1)]))
  assert.match(reason,/áo trắng/,'the mid layer is compared with the shirt under it')
  const coat=await page.evaluate(()=>partnerOf(3,[describe('#ffffff','plain',0,0),describe('#858889','plain',0,4)]).g)
  assert.equal(coat,4,'the coat is compared with the mid layer')
 }],
 ...[320,390,820,1440].map(width=>['layout with a layering at '+width,async page=>{
  await page.setViewportSize({width,height:width<500?844:900})
  await page.reload()
  const height=await page.evaluate(()=>look.offsetHeight)
  if(width===390){
   assert.equal(height,await page.evaluate(()=>Math.round(Math.max(.38*innerHeight,328))),'the pinned look keeps its height')
   assert.equal(await page.evaluate(()=>worn.scrollHeight<=worn.clientHeight),true,'five slots fit with nothing tried')
  }
  await catalogMid(page)
  await recipe(page,'Sơ mi + cardigan').click()
  await page.evaluate(()=>dismissNotice())
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'no sideways scroll')
  const bad=await page.evaluate(()=>[...document.querySelectorAll('.topbar button,.look button,.browse button')].filter(e=>{
   const box=e.getBoundingClientRect()
   return box.width&&e.checkVisibility()&&(box.width<43.5||box.height<43.5||e.scrollWidth>e.clientWidth+1)
  }).map(e=>e.textContent||e.getAttribute('aria-label')))
  assert.deepEqual(bad,[],'44px targets, nothing clipped')
  if(width>760){
   await page.locator('#fitTitle').scrollIntoViewIfNeeded()
   await page.locator('#fitTitle').click()
   await page.getByRole('slider',{name:'Độ rộng'}).press('End')
   assert.equal((await state(page)).trials[4].fit.width,2)
  }else{
   await slot(page,4).locator('.slot__pick').click()
   assert.equal(await page.locator('#inspectorSheet').getAttribute('open'),'')
   await page.locator('#inspectorSheet').getByText('Cài nút',{exact:true}).click()
   assert.equal((await state(page)).trials[4].fit.close,true)
  }
 },{width}])
]
run(()=>suite('layers',checks))
