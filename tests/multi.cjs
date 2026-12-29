// Contract of the multi-item try-on and fabric pattern feature.
const {assert,suite,state,canvas,run}=require('./lib.cjs')

const patternIds=['plain','pinstripe','stripe','check','gingham','tartan','herringbone']
const card=(page,name)=>page.locator('.samples article').filter({has:page.locator('.tryLook[aria-label^="Thử '+name+' · "]')})
const tryCard=(page,name)=>card(page,name).locator('.tryLook').click()
// On phones the picker of a tried item sits in the sheet that its slot opens.
const pick=async(page,id)=>{
 const swatch=page.locator('#fabricTools .fabricPicker button[value="'+id+'"]')
 const inSheet=!await swatch.isVisible()
 if(inSheet)await page.locator('#worn .slot__pick[aria-pressed="true"]').click()
 await swatch.click()
 if(inSheet){
  await page.locator('#inspectorSheet .inspector__close').click()
  await page.locator('#groupTabs [data-group="all"]').click()
 }
}
const pressed=page=>page.locator('#fabricTools .fabricPicker button[aria-pressed="true"]').evaluateAll(a=>a.map(b=>b.value))
// A tried item is a worn slot that offers to drop it.
const rows=page=>page.locator('#worn > [data-group]').filter({has:page.locator('.slot__drop')})
const row=(page,name)=>rows(page).filter({hasText:name})
// Panels remember the chosen group, so these open them on everything.
const catalogTab=async page=>{await page.locator('#samples').click();await group(page,'all')}
const group=(page,value)=>page.locator('#groupTabs [data-group="'+value+'"]').click()
// Colours past the first few sit behind "+N".
const expand=async(page,name)=>{
 const more=card(page,name).locator('.choices__more[aria-expanded="false"]')
 if(await more.count())await more.click()
}
const myTab=async page=>{await page.locator('#personal').click();await group(page,'all')}
const trials=async page=>(await state(page)).trials
const patterns=async page=>Object.fromEntries(Object.entries(await trials(page)).map(([g,t])=>[g,t.pattern]))
const targetLabel=async page=>{
 const label=page.locator('#fabricTools label[for="fabric"]')
 assert.equal(await label.count(),1,'#fabric needs exactly one label')
 assert(await label.isVisible(),'#fabric label is hidden')
 return (await label.innerText()).trim()
}
// Which pattern does this card's thumbnail really show?
const previewed=(page,name)=>card(page,name).evaluate((article,ids)=>{
 const shown=article.querySelector('.tryLook .product').style.backgroundImage.slice(5,-2)
 const sample=catalog.find(s=>s.name===name_(article))
 function name_(a){return a.querySelector('.tryLook').getAttribute('aria-label').slice(4).split(' · ')[0]}
 const found=[]
 for(const [,color] of sample.colors)for(const id of ids)if(garmentPreview(sample.group,sample.cut,color,id)===shown)found.push(id)
 return found.join()
},patternIds)
async function expectCard(page,name,pattern){
 assert.equal(await previewed(page,name),pattern,name+' thumbnail pattern')
}
async function threeItems(page){
 await catalogTab(page)
 await pick(page,'tartan')
 await tryCard(page,'Sơ mi Oxford')
 await tryCard(page,'Quần âu')
 await pick(page,'pinstripe')
 await tryCard(page,'Áo khoác Harrington')
 await pick(page,'herringbone')
}
async function reopenSaved(page){
 await page.locator('#openSaved').click()
 await page.locator('#archive .saved__wear').first().click()
}
async function fitSliders(page){
 if(!await page.locator('#fitPanel').evaluate(e=>e.open))await page.locator('#fitTitle').click()
 return [page.getByRole('slider',{name:'Độ rộng'}),page.getByRole('slider',{name:'Chiều dài'})]
}
async function noOverflow(page,width,stage){
 const sizes=await page.evaluate(()=>{
  const browse=document.querySelector('.browse')
  return [innerWidth,document.documentElement.scrollWidth,browse.scrollWidth-browse.clientWidth]
 })
 assert.deepEqual(sizes,[width,width,0],stage+': horizontal overflow [viewport, page, browse]')
}

const checks=[
 ['1a picker names its target',async page=>{
  await catalogTab(page)
  assert.equal(await page.locator('#fabricTools .fabricPicker').count(),1)
  assert.equal(await page.locator('#fabric ~ .fabricPicker:visible').count(),1)
  assert.equal(await targetLabel(page),'Họa tiết cho món tiếp theo')
  await tryCard(page,'Sơ mi Oxford')
  const base=(await trials(page))[0].baseName
  assert(base.startsWith('Sơ mi Oxford · '),base)
  assert.equal(await targetLabel(page),'Họa tiết · '+base)
  await pick(page,'check')
  assert.equal(await targetLabel(page),'Họa tiết · '+base,'label must use the base name, without the pattern')
 }],
 ['1b tartan, trousers, pinstripe, row tap scenario',async page=>{
  await catalogTab(page)
  await pick(page,'tartan')
  await expectCard(page,'Sơ mi Oxford','tartan')
  await tryCard(page,'Sơ mi Oxford')
  assert.deepEqual(await patterns(page),{0:'tartan'})
  await expectCard(page,'Quần âu','plain')
  await expectCard(page,'Áo polo','tartan')
  await tryCard(page,'Quần âu')
  assert.deepEqual(await patterns(page),{0:'tartan',1:'plain'},'trousers must be applied as previewed (plain)')
  assert.equal(await targetLabel(page),'Họa tiết · '+(await trials(page))[1].baseName,'picker must target trousers')
  assert.deepEqual(await pressed(page),['plain'])
  await expectCard(page,'Sơ mi Oxford','tartan')
  await expectCard(page,'Quần chino','plain')
  const before=await trials(page)
  const image=await canvas(page)
  await pick(page,'pinstripe')
  assert.deepEqual(await patterns(page),{0:'tartan',1:'pinstripe'},'only trousers may change')
  assert.deepEqual((await trials(page))[0],before[0])
  assert.notEqual(await canvas(page),image,'canvas did not change')
  await expectCard(page,'Quần chino','pinstripe')
  await expectCard(page,'Quần âu','pinstripe')
  await expectCard(page,'Sơ mi Oxford','tartan')
  await expectCard(page,'Áo polo','tartan')
  await expectCard(page,'Sneaker','plain')
  const settled=await trials(page),settledImage=await canvas(page)
  await row(page,'Sơ mi Oxford').locator('.slot__pick').click()
  assert.deepEqual(await pressed(page),['tartan'],'picker must show the row\'s pattern')
  assert.equal(await targetLabel(page),'Họa tiết · '+settled[0].baseName)
  assert.deepEqual(await trials(page),settled,'row tap must not change any item')
  assert.equal(await canvas(page),settledImage,'row tap must not change the canvas')
 }],
 ['1c every card applies the pattern its thumbnail previews',async page=>{
  await catalogTab(page)
  await pick(page,'gingham')
  for(const [name,group] of [['Sơ mi Oxford',0],['Quần chino',1],['Áo polo',0],['Loafer',2],['Áo blazer',3],['Quần jeans',1]]){
   const shown=await previewed(page,name)
   await tryCard(page,name)
   assert.equal((await trials(page))[group].pattern,shown,name+': applied differs from preview')
   assert.equal(await previewed(page,name),shown,name+': preview changed after tapping')
  }
  // Colour swatch and add button follow the preview too.
  const shown=await previewed(page,'Sneaker')
  await card(page,'Sneaker').locator('.choices button').nth(2).click()
  assert.equal((await trials(page))[2].pattern,shown,'colour swatch applied a different pattern')
  const jacket=await previewed(page,'Áo gió')
  await card(page,'Áo gió').getByRole('button',{name:'Thêm vào tủ'}).click()
  assert.equal((await state(page)).itemMeta[3].at(-1).pattern,jacket,'card add stored a different pattern')
 }],
 ['2a tried items survive cards, filters, tabs and reload',async page=>{
  await threeItems(page)
  const before=await trials(page),image=await canvas(page)
  assert.deepEqual(Object.keys(before),['0','1','3'])
  const same=async stage=>{
   assert.deepEqual(await trials(page),before,stage)
   assert.equal(await canvas(page),image,stage+' changed the canvas')
   assert.equal(await rows(page).count(),3,stage+' rows')
  }
  for(const value of ['0','1','2','3','all']){await group(page,value);await same('category '+value)}
  await page.locator('#searchBox').fill('loafer');await same('search')
  await page.locator('#searchBox').fill('zzzz');await same('empty search')
  await page.locator('#clearFilters').click()
  await page.locator('#cutFilter').selectOption('1-2');await same('cut filter')
  await page.locator('#colorFilter').selectOption({index:1});await same('colour filter')
  await myTab(page);await same('my wardrobe tab')
  await catalogTab(page);await same('catalog tab')
  await page.reload();await same('reload')
  await catalogTab(page)
  await tryCard(page,'Sneaker')
  const after=await trials(page)
  for(const g of ['0','1','3'])assert.deepEqual(after[g],before[g],'tapping another group changed '+g)
  assert.equal(await rows(page).count(),4)
  await tryCard(page,'Quần jeans')
  assert.equal(await rows(page).count(),4,'same group must replace, not append')
  assert.deepEqual((await trials(page))[0],before[0])
 }],
 ['2b an owned item replaces only its group',async page=>{
  await threeItems(page)
  const before=await trials(page)
  await myTab(page)
  await group(page,'1')
  await page.locator('#rack .item__pick').filter({hasText:'Chino be'}).click()
  const after=await state(page)
  assert.deepEqual(after.trials,{0:before[0],3:before[3]})
  assert.equal(after.selected[1],1)
  assert.equal(await rows(page).count(),2)
 }],
 ['3a fitting panel lists count and actions',async page=>{
  await threeItems(page)
  const fitting=page.locator('#fitting')
  assert(await fitting.isVisible())
  assert.match(await fitting.innerText(),/Đang thử 3 món/)
  for(let i=0;i<3;i++){
   assert.equal(await rows(page).nth(i).getByRole('button',{name:'Thêm vào tủ'}).count(),1)
   assert.equal(await rows(page).nth(i).getByRole('button',{name:/^Bỏ thử/}).count(),1)
   assert.equal(await rows(page).nth(i).locator('.slot__lock').count(),1)
  }
  assert(await page.locator('header').getByRole('button',{name:'Lưu bộ'}).isVisible(),'"Lưu bộ" must stay reachable while trying on')
  assert.equal(await fitting.getByRole('button',{name:'Bỏ thử tất cả'}).count(),1)
 }],
 ['3b add one keeps tab and other items; owned shows Mặc từ tủ',async page=>{
  await threeItems(page)
  const before=await state(page),image=await canvas(page)
  await row(page,'Quần âu').getByRole('button',{name:'Thêm vào tủ'}).click()
  const after=await state(page)
  assert.equal(await page.locator('#samples').getAttribute('aria-pressed'),'true','tab switched')
  assert.deepEqual(after.trials,{0:before.trials[0],3:before.trials[3]})
  assert.equal(after.names.flat().length,before.names.flat().length+1)
  assert.equal(after.itemMeta[1].at(-1).pattern,before.trials[1].pattern)
  assert.equal(await canvas(page),image,'adding must not change the look')
  assert.match(await page.locator('#trying').innerText(),/2 món/)
  await page.locator('#notice').getByRole('button',{name:'Hoàn tác'}).click()
  assert.deepEqual((await state(page)).names,before.names,'undo must remove the added item')
  assert.deepEqual(await trials(page),before.trials,'undo must bring the try-on back')
  assert.equal(await canvas(page),image)
  await row(page,'Quần âu').getByRole('button',{name:'Thêm vào tủ'}).click()
  await tryCard(page,'Quần âu')
  await pick(page,before.trials[1].pattern)
  assert.equal(await row(page,'Quần âu').getByRole('button',{name:'Mặc từ tủ'}).count(),1)
  await pick(page,'gingham')
  assert.equal(await row(page,'Quần âu').getByRole('button',{name:'Thêm vào tủ'}).count(),1,'other pattern is not owned')
  await pick(page,before.trials[1].pattern)
  await row(page,'Quần âu').getByRole('button',{name:'Mặc từ tủ'}).click()
  assert.equal((await state(page)).names.flat().length,after.names.flat().length,'"Mặc từ tủ" must not duplicate')
 }],
 ['3c Bỏ and Bỏ thử tất cả',async page=>{
  await threeItems(page)
  const before=await state(page)
  await row(page,'Quần âu').getByRole('button',{name:/^Bỏ thử/}).click()
  assert.deepEqual(await trials(page),{0:before.trials[0],3:before.trials[3]})
  assert.equal(await page.locator('#samples').getAttribute('aria-pressed'),'true')
  await page.locator('#fitting').getByRole('button',{name:'Bỏ thử tất cả'}).click()
  assert.deepEqual(await trials(page),{})
  assert(await page.locator('#fitting').isHidden())
  assert.equal(await targetLabel(page),'Họa tiết cho món tiếp theo')
  assert.deepEqual((await state(page)).names,before.names)
 }],
 ['3d Lưu bộ saves the try-on only, without interrupting',async page=>{
  await threeItems(page)
  const before=await state(page),image=await canvas(page)
  await page.locator('#saveLook').click()
  assert(await page.locator('#saved').isHidden(),'saving must not open the dialog')
  assert.equal(await page.locator('#notice').getByRole('button',{name:'Xem'}).count(),1)
  const after=await state(page)
  assert.equal(after.archiveData.length,1)
  assert.deepEqual(after.archiveData[0].trials,before.trials)
  assert.deepEqual(after.names,before.names)
  assert.deepEqual(after.colors,before.colors)
  assert.deepEqual(after.itemMeta,before.itemMeta)
  assert.deepEqual(after.trials,before.trials)
  assert.equal(await canvas(page),image)
 }],
 ['4 saved outfit reopens identically (cut, colour, pattern, fit)',async page=>{
  // One owned item with its own pattern, plus tried items with custom fit.
  await page.locator('#manual').click()
  await page.locator('#itemName').fill('Boot kẻ')
  await page.locator('#entry .chip').filter({hasText:'Giày'}).click()
  await page.locator('#entry .tile').filter({hasText:'Boot'}).click()
  assert.equal(await page.locator('#kind').inputValue(),'Boot')
  await page.locator('#itemFabric ~ .fabricPicker button[value="check"]').click()
  await page.locator('#entry button[type="submit"]').click()
  await page.locator('#worn [data-group="2"] .slot__pick').click()
  await (await fitSliders(page))[0].fill('2')
  await catalogTab(page)
  await group(page,'all')
  await pick(page,'tartan')
  await tryCard(page,'Sơ mi Oxford')
  await expand(page,'Sơ mi Oxford')
  await card(page,'Sơ mi Oxford').locator('.choices button').nth(9).click()
  await tryCard(page,'Quần ống rộng')
  await pick(page,'herringbone')
  await tryCard(page,'Áo khoác Harrington')
  await pick(page,'stripe')
  for(const [slot,width,length] of [['0','2','1'],['1','-2','-1'],['3','1','2']]){
   await page.locator('#worn [data-group="'+slot+'"] .slot__pick').click()
   const [wide,long]=await fitSliders(page)
   await wide.fill(width)
   await long.fill(length)
  }
  await page.locator('#styles label').filter({hasText:'Đóng áo khoác'}).click()
  const front=await canvas(page)
  await page.getByRole('button',{name:'Mặt sau'}).click()
  const rear=await canvas(page)
  await page.getByRole('button',{name:'Chính diện'}).click()
  assert.notEqual(front,rear)
  await page.locator('#saveLook').click()
  // Disturb everything before reopening.
  await page.locator('#fitting').getByRole('button',{name:'Bỏ thử tất cả'}).click()
  await myTab(page)
  await group(page,'2')
  await page.locator('#rack .item__pick').filter({hasText:'Sneaker trắng'}).click()
  assert.notEqual(await canvas(page),front)
  await page.reload()
  await reopenSaved(page)
  assert.equal(await canvas(page),front,'front view differs after reload')
  await page.getByRole('button',{name:'Mặt sau'}).click()
  assert.equal(await canvas(page),rear,'back view differs after reload')
 }],
 ['5a long names kept whole when added from the fitting row and saved',async page=>{
  const name='Áo khoác Harrington · Xanh navy · Xương cá'
  await catalogTab(page)
  await pick(page,'herringbone')
  await expand(page,'Áo khoác Harrington')
  await card(page,'Áo khoác Harrington').getByRole('button',{name:'Áo khoác Harrington Xanh navy',exact:true}).click()
  assert.equal((await trials(page))[3].name,name)
  await page.locator('#saveLook').click()
  await page.locator('#openSaved').click()
  assert((await page.locator('#archive').innerText()).includes(name),'archive label truncated')
  await page.locator('#saved .saved__close').click()
  await row(page,'Harrington').getByRole('button',{name:'Thêm vào tủ'}).click()
  assert.equal((await state(page)).names[3].at(-1),name)
  await page.reload()
  assert.equal((await state(page)).names[3].at(-1),name)
  await myTab(page)
  await group(page,'3')
  assert.equal(await page.locator('#rack .productName').filter({hasText:name}).count(),1)
  await page.locator('#rack .item').filter({hasText:name}).locator('.item__more').click()
  await page.locator('.item__menu:popover-open').getByRole('button',{name:'Sửa'}).click()
  assert.equal(await page.locator('#itemName').inputValue(),name)
  await page.locator('#entry button[type="submit"]').click()
  assert.equal((await state(page)).names[3].at(-1),name,'Sửa → Lưu without typing truncated the name')
 }],
 ['5b long names kept whole when added from the card',async page=>{
  await catalogTab(page)
  await pick(page,'gingham')
  await expand(page,'Áo khoác Harrington')
  await card(page,'Áo khoác Harrington').locator('.choices button[aria-label="Áo khoác Harrington Xanh lá đậm"]').click()
  const name=(await trials(page))[3].name
  assert.equal(name,'Áo khoác Harrington · Xanh lá đậm · Caro nhỏ')
  await card(page,'Áo khoác Harrington').getByRole('button',{name:'Thêm vào tủ'}).click()
  assert.equal((await state(page)).names[3].at(-1),name)
 }],
 ['6a old phoi-v2 data without trials or pattern loads',async page=>{
  const old={names:[['Áo cũ','Sơ mi cũ'],['Quần cũ'],['Giày cũ'],['Không mặc','Khoác cũ']],
   colors:[['#fffaf0','#65704b'],['#25354e'],['#ffffff'],['transparent','#456480']],
   itemMeta:[[{cut:0,favorite:false},{cut:1,favorite:true}],[{cut:0}],[{cut:0}],[{cut:0},{cut:1}]],
   archiveData:[{selected:[1,0,0,1],settings:{}}],selected:[1,0,0,1],settings:{},preference:'#456480'}
  await page.evaluate(v=>localStorage.setItem('phoi-v2',JSON.stringify(v)),old)
  await page.reload()
  // A wardrobe saved without the mid layer gains the starter pieces there; the rest is untouched.
  assert.deepEqual((await state(page)).names,[...old.names,['Không mặc','Áo len cổ tròn navy','Cardigan xám']])
  assert(await page.locator('#fitting').isHidden())
  assert.match((await page.locator('#worn .slot__name').allTextContents()).join('\n'),/Sơ mi cũ[\s\S]*Khoác cũ/)
  const image=await canvas(page)
  await reopenSaved(page)
  assert.equal(await canvas(page),image)
  await catalogTab(page)
  await tryCard(page,'Sơ mi Oxford')
  assert.equal(await rows(page).count(),1)
 }],
 ...[
  ['string','abc'],['null',null],['number',7],['array',[1,2]],
  ['null entry',{0:null}],
  ['unknown cut',{0:{group:0,cut:99,name:'X',baseName:'X',color:'#25354e',pattern:'plain',fit:{}}}],
  ['unknown group',{9:{group:9,cut:0,name:'X',baseName:'X',color:'#25354e',pattern:'plain',fit:{}}}],
  ['unknown pattern',{0:{group:0,cut:0,name:'X',baseName:'X',color:'#25354e',pattern:'zigzag',fit:{}}}],
  ['missing fields',{1:{group:1}}],
 ].map(([label,value])=>['6b malformed trials: '+label,async page=>{
  const data=await state(page)
  data.trials=value
  data.archiveData=[{selected:[0,0,0,1],settings:{},trials:value}]
  await page.evaluate(v=>localStorage.setItem('phoi-v2',JSON.stringify(v)),data)
  await page.reload()
  const usable=async stage=>{
   assert((await canvas(page)).length>5000,stage+': canvas empty')
   const text=await page.locator('body').innerText()
   assert(!/undefined|NaN|\bnull\b/.test(text),stage+': broken text: '+text.match(/.{0,40}(undefined|NaN|\bnull\b).{0,40}/)?.[0])
  }
  await usable('load')
  await group(page,'all')
  assert.equal(await page.locator('#rack .grid').count(),5,'wardrobe did not render')
  await reopenSaved(page)
  await usable('reopen saved')
  await catalogTab(page)
  await group(page,'all')
  await tryCard(page,'Áo polo')
  assert.equal((await trials(page))[0].cut,2)
  await usable('try on')
 }]),
 ...[320,360,390,768,1440].map(width=>['7a no overflow, 44px targets at '+width,async page=>{
  await noOverflow(page,width,'initial')
  await threeItems(page)
  await expand(page,'Áo khoác Harrington')
  await card(page,'Áo khoác Harrington').locator('.choices button[aria-label="Áo khoác Harrington Xanh lá đậm"]').click()
  await noOverflow(page,width,'catalog with 3 tried items')
  const small=await page.locator('#worn button, #fitting button, #fabricTools button, #fabricTools select:not(.fabricNative), #groupTabs button, .samples article button').evaluateAll(a=>a.filter(b=>b.offsetWidth>0).map(b=>[b.textContent.trim(),Math.round(b.getBoundingClientRect().height*10)/10]).filter(v=>v[1]<43.95))
  assert.deepEqual(small,[],'buttons below 44px')
  await page.locator('#saveLook').click()
  await page.locator('#openSaved').click()
  await noOverflow(page,width,'saved dialog')
  await page.locator('#saved .saved__close').click()
  await myTab(page)
  await group(page,'all')
  await noOverflow(page,width,'my wardrobe')
  const smallItems=await page.locator('.item button').evaluateAll(a=>a.filter(b=>b.offsetWidth>0&&(b.offsetWidth<44||b.offsetHeight<44)).map(b=>b.className))
  assert.deepEqual(smallItems,[],'wardrobe controls below 44px')
  await page.locator('#manual').click()
  assert.equal(await page.locator('#editor').evaluate(e=>e.scrollWidth-e.clientWidth),0,'editor overflows')
 },{width}]),
 ...[1440,390].map(width=>['7b keyboard focus is kept at '+width,async page=>{
  const focus=()=>page.evaluate(()=>{
   const e=document.activeElement
   return {tag:e.tagName,text:e.textContent.trim(),label:e.getAttribute('aria-label')||'',card:e.closest('.samples article')?.querySelector('.tryLook').getAttribute('aria-label')||'',fitting:!!e.closest('#fitting')}
  })
  // Arrive with Tab so :focus-visible matches, as for a keyboard user.
  const activate=async (target,key)=>{
   await target.focus()
   await page.keyboard.press('Shift+Tab')
   await page.keyboard.press('Tab')
   assert(await target.evaluate(e=>e===document.activeElement),'could not reach control by keyboard')
   await page.keyboard.press(key)
  }
  await catalogTab(page)
  for(const name of ['Sơ mi Oxford','Quần âu']){
   await activate(card(page,name).locator('.tryLook'),'Enter')
   const now=await focus()
   assert(now.card.startsWith('Thử '+name+' · '),name+': focus after card picture: '+JSON.stringify(now))
  }
  await activate(card(page,'Áo polo').locator('.choices button').nth(3),'Space')
  let now=await focus()
  assert(now.card.startsWith('Thử Áo polo · '),'focus after colour swatch: '+JSON.stringify(now))
  await activate(card(page,'Sneaker').locator('.card__add'),'Enter')
  now=await focus()
  assert(now.card.startsWith('Thử Sneaker · '),'focus after card "Thêm vào tủ": '+JSON.stringify(now))
  assert.equal(await rows(page).count(),2)
  await tryCard(page,'Loafer')
  await activate(row(page,'Loafer').getByRole('button',{name:'Thêm vào tủ'}),'Enter')
  now=await focus()
  assert.notEqual(now.tag,'BODY','focus lost after row "Thêm vào tủ"')
  await activate(rows(page).first().getByRole('button',{name:/^Bỏ thử/}),'Enter')
  now=await focus()
  assert.notEqual(now.tag,'BODY','focus lost after "Bỏ" with another item left')
 },{width}])
,
 ['8a add from a card: worn, others kept, undo restores',async page=>{
  await threeItems(page)
  // The first sneaker colour is already owned: pick another, then stop trying it.
  await card(page,'Sneaker').locator('.choice').nth(3).click()
  await page.locator('#worn [data-group="2"] .slot__drop').click()
  const before=await state(page),image=await canvas(page)
  const add=card(page,'Sneaker').locator('.card__add')
  assert.equal((await add.innerText()).trim(),'Thêm vào tủ')
  await add.click()
  const after=await state(page)
  assert.equal(after.names[2].length,before.names[2].length+1)
  assert.equal(after.selected[2],after.names[2].length-1)
  assert.deepEqual(after.trials,before.trials,'other tried items must stay')
  assert.equal(await page.locator('#samples').getAttribute('aria-pressed'),'true')
  assert.equal((await add.innerText()).trim(),'Đã có trong tủ')
  await page.locator('#notice').getByRole('button',{name:'Hoàn tác'}).click()
  const undone=await state(page)
  assert.deepEqual(undone.names,before.names)
  assert.deepEqual(undone.selected,before.selected)
  assert.deepEqual(undone.trials,before.trials)
  assert.equal(await canvas(page),image)
  await add.click()
  await myTab(page);await group(page,'2')
  await page.locator('#rack .item__pick').filter({hasText:'Sneaker trắng'}).click()
  await catalogTab(page);await group(page,'2')
  const count=(await state(page)).names[2].length
  await add.click()
  const worn=await state(page)
  assert.equal(worn.names[2].length,count,'owned variant must not be added twice')
  assert.equal(worn.selected[2],count-1,'"Đã có trong tủ" must wear it')
 }],
 ['8b +N expands the colours and remembers it',async page=>{
  await catalogTab(page)
  await group(page,'0')
  const shirt=card(page,'Sơ mi Oxford')
  const total=await page.evaluate(()=>catalog.find(s=>s.name==='Sơ mi Oxford').colors.length)
  const shown=await shirt.locator('.choice').count()
  assert(shown>=5&&shown<=7,'first colours: '+shown)
  assert.equal((await shirt.locator('.choices__more').innerText()).trim(),'+'+(total-shown))
  await shirt.locator('.choices__more').click()
  assert.equal(await shirt.locator('.choice').count(),total)
  assert.equal(await shirt.locator('.choices__more').getAttribute('aria-expanded'),'true')
  await shirt.locator('.choice').last().click()
  assert.equal(await shirt.locator('.choice').count(),total,'stays open after choosing')
  await shirt.locator('.choices__more').click()
  assert.equal(await shirt.locator('.choice[aria-pressed="true"]').count(),1,'chosen colour stays visible when collapsed')
  assert.equal(await shirt.locator('.choice').count(),shown,'the row keeps its length')
 }],
 ['8c overflow menu: keyboard, Escape, one at a time, never clipped',async page=>{
  const open=page.locator('.menu:popover-open')
  const more=page.locator('#rack .item__more')
  await more.first().focus()
  await page.keyboard.press('Enter')
  assert.equal(await open.count(),1)
  await page.waitForFunction(()=>document.activeElement.closest('.menu'))
  assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'Sửa')
  await page.keyboard.press('ArrowDown')
  assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'Xóa')
  await page.keyboard.press('Escape')
  assert.equal(await open.count(),0)
  assert(await more.first().evaluate(e=>e===document.activeElement),'focus returns to the menu button')
  await more.first().click()
  await more.nth(1).click()
  assert.equal(await open.count(),1,'one menu at a time')
  const box=await open.boundingBox(),view=page.viewportSize()
  assert(box.x>=0&&box.y>=0&&box.x+box.width<=view.width&&box.y+box.height<=view.height,'menu clipped: '+JSON.stringify(box))
  await page.keyboard.press('Escape')
  // Deleting tells how many saved outfits go with the item.
  await page.locator('#saveLook').click()
  let message=''
  page.on('dialog',d=>{message=d.message()})
  await more.first().click()
  await open.getByRole('button',{name:'Xóa'}).click()
  assert.match(message,/Xóa Áo thun kem\? 1 bộ đã lưu/)
  const after=await state(page)
  assert(!after.names[0].includes('Áo thun kem'))
  assert.equal(after.archiveData.length,0)
 }],
 ...[1440,390].map(width=>['8d editor: tiles, swatches, live preview, suggested name, undo at '+width,async page=>{
  const before=await state(page)
  const preview=()=>page.locator('.editor__image').evaluate(e=>e.style.backgroundImage)
  const name=()=>page.locator('#itemName').inputValue()
  await page.locator('#manual').click()
  await page.locator('#entry .chip').filter({hasText:'Quần'}).click()
  await page.locator('#entry .tile').filter({hasText:'Quần âu'}).click()
  assert.equal(await name(),'Quần âu · Xanh navy')
  let shown=await preview()
  await page.locator('#entry .palette__color').filter({hasText:'Xám than'}).click()
  assert.equal(await name(),'Quần âu · Xám than')
  assert.notEqual(await preview(),shown,'preview follows the colour')
  shown=await preview()
  await page.locator('#itemFabric ~ .fabricPicker button[value="pinstripe"]').click()
  assert.equal(await name(),'Quần âu · Xám than · Sọc dọc')
  assert.notEqual(await preview(),shown,'preview follows the pattern')
  // Arrow keys move between the type tiles.
  await page.locator('#entry input[name="cutTile"]:checked').focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await page.locator('#kind').inputValue(),'Chino')
  assert.equal(await name(),'Chino · Xám than · Sọc dọc')
  await page.locator('#itemName').fill('Quần đi làm')
  await page.locator('#entry .palette__color').filter({hasText:'Đen'}).click()
  assert.equal(await name(),'Quần đi làm','typed name must stay')
  await page.locator('#itemName').fill('   ')
  await page.locator('#entry button[type="submit"]').click()
  assert.equal((await page.locator('.editor__error').innerText()).trim(),'Nhập tên món đồ.')
  await page.locator('#itemName').fill('Quần đi làm')
  await page.locator('#entry button[type="submit"]').click()
  const after=await state(page)
  assert.equal(after.names[1].at(-1),'Quần đi làm')
  assert.equal(after.colors[1].at(-1),'#18191c')
  assert.deepEqual([after.itemMeta[1].at(-1).cut,after.itemMeta[1].at(-1).pattern],[1,'pinstripe'])
  assert.equal(after.selected[1],after.names[1].length-1,'new item is worn')
  await page.locator('#notice').getByRole('button',{name:'Hoàn tác'}).click()
  const undone=await state(page)
  assert.deepEqual(undone.names,before.names)
  assert.deepEqual(undone.selected,before.selected)
 },{width}]),
 ['8e filters survive the panels; counts, clear and empty states',async page=>{
  const clear=page.locator('#clearFilters')
  assert(await clear.isHidden())
  await page.locator('#samples').click()
  await group(page,'1')
  await page.locator('#searchBox').fill('quan chino')
  assert.match(await page.locator('#resultCount').innerText(),/^\d+ màu · 1 kiểu$/,'search works without diacritics')
  assert((await page.locator('#cutFilter option').allTextContents()).some(t=>/^Chino \(\d+\)$/.test(t)))
  assert((await page.locator('#colorFilter option').allTextContents()).some(t=>/^Navy \(\d+\)$/.test(t)))
  assert(await clear.isVisible())
  await page.locator('#personal').click()
  assert.equal(await page.locator('#groupTabs [aria-pressed="true"]').getAttribute('data-group'),'1')
  await page.locator('#colorIdeas').click()
  await page.locator('#samples').click()
  assert.equal(await page.locator('#searchBox').inputValue(),'quan chino')
  assert.equal(await page.locator('#groupTabs [aria-pressed="true"]').getAttribute('data-group'),'1')
  await clear.click()
  assert(await clear.isHidden())
  assert.equal(await page.locator('#groupTabs [aria-pressed="true"]').getAttribute('data-group'),'1','group is not a filter')
  await page.locator('#searchBox').fill('zzzz')
  await page.locator('#rack .empty').getByRole('button',{name:'Xóa bộ lọc'}).click()
  assert(await page.locator('.samples article').count()>0)
  await myTab(page)
  await page.locator('#onlyFav').check()
  assert.match(await page.locator('#rack .empty').innerText(),/yêu thích/)
  await page.locator('#rack .empty').getByRole('button').click()
  await page.locator('#rack .item__fav').first().click()
  await page.locator('#onlyFav').check()
  assert.equal(await page.locator('#rack .item').count(),1)
  await page.locator('#searchBox').fill('zzzz')
  await page.locator('#rack .empty').getByRole('button',{name:'Tìm trong kho mẫu'}).click()
  assert.equal(await page.locator('#samples').getAttribute('aria-pressed'),'true')
 }]
]
run(()=>suite('multi',checks))
