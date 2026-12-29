// Colour advice: harmony rules, reasons, trying a colour, locks, small wardrobes, whole outfits.
const {assert,suite,state,canvas,slow,run}=require('./lib.cjs')

const openIdeas=page=>page.locator('#colorIdeas').click()
const openPieces=async page=>{await openIdeas(page);await page.locator('[data-view=pieces]').click()}
const slot=(page,g)=>page.locator('#worn > [data-group="'+g+'"]')
// judge() over [group, hex, pattern] triples, in the page.
const judged=(page,set)=>page.evaluate(set=>{
 const result=judge(set.map(([g,hex,pattern])=>describe(hex,pattern||'plain',0,g)))
 return {veto:result.veto,tags:result.tags,reason:outfitReason(result)}
},set)
const reasonFor=(page,candidate,others)=>page.evaluate(([candidate,others])=>{
 const piece=([g,hex])=>describe(hex,'plain',0,g)
 return candidateReason(piece(candidate),others.map(piece))
},[candidate,others])

async function rules(page){
 const neutral=await page.evaluate(()=>['#ffffff','#18191c','#858889','#25354e','#456480','#c1a47c','#805438'].map(h=>describe(h).neutral))
 assert.ok(neutral.every(Boolean),'white, black, grey, navy, denim, beige and brown are neutrals')
 const colored=await page.evaluate(()=>['#65704b','#bb3338','#e9bf43','#498f55'].map(h=>describe(h).neutral))
 assert.ok(!colored.some(Boolean),'moss, red, yellow and green are colours')
 assert.equal((await judged(page,[[0,'#bb3338'],[1,'#498f55'],[2,'#e9bf43']])).veto,true,'three strong hues')
 assert.equal((await judged(page,[[0,'#bb3338'],[1,'#25354e'],[2,'#ffffff']])).veto,false,'one strong hue')
 assert.equal((await judged(page,[[0,'#bb3338','check'],[1,'#25354e','stripe'],[2,'#e9bf43']])).veto,true,'patterns count as busy')
 assert.equal((await judged(page,[[0,'#65704b'],[1,'#77784b']])).veto,true,'same hue, same lightness')
 const tonal=await judged(page,[[0,'#acd1ed'],[1,'#25354e'],[2,'#ffffff']])
 assert.equal(tonal.veto,false)
 assert.equal(tonal.tags.tonal,true,'light blue over navy is tone on tone')
}

async function reasons(page){
 assert.equal(await reasonFor(page,[1,'#25354e'],[[0,'#65704b'],[2,'#ffffff']]),'Trung tính, làm nền cho áo rêu')
 assert.match(await reasonFor(page,[0,'#acd1ed'],[[1,'#25354e']]),/^Cùng tông quần navy, sáng hơn/)
 assert.match(await reasonFor(page,[0,'#bb3338'],[[1,'#25354e'],[2,'#ffffff']]),/^Điểm nhấn rõ/)
 const one=await judged(page,[[0,'#65704b'],[1,'#25354e'],[2,'#ffffff']])
 assert.equal(one.reason,'Một điểm màu ở áo rêu, còn lại trung tính')
}

async function tryColour(page){
 await slot(page,1).locator('.slot__pick').click()
 await openPieces(page)
 const before=await state(page),drawn=await canvas(page)
 assert.ok(await page.locator('#slotIdeasTitle + .ideas__hint').isVisible())
 assert.match(await page.locator('#slotIdeasTitle + .ideas__hint').textContent(),/^Quần/,'ideas follow the chosen slot')
 const first=page.locator('.colorIdea').first()
 const key=await first.getAttribute('data-key')
 await first.click()
 const after=await state(page)
 assert.deepEqual(Object.keys(after.trials),['1'],'only the trousers are on trial')
 assert.equal(after.trials[1].color,key.split('-')[2])
 assert.equal(after.trials[1].cut,before.itemMeta[1][before.selected[1]].cut,'cut kept')
 assert.deepEqual(after.selected,before.selected)
 assert.deepEqual(after.names,before.names,'nothing added to the wardrobe')
 assert.notEqual(await canvas(page),drawn,'the body shows the colour')
}

async function harmonyChoice(page){
 await openPieces(page)
 await page.getByRole('button',{name:'Trung tính',exact:true}).click()
 const hexes=await page.locator('.colorIdea').evaluateAll(list=>list.map(e=>e.dataset.key.split('-')[2]))
 assert.ok(hexes.length)
 assert.ok(await page.evaluate(hexes=>hexes.every(h=>describe(h,'plain',0,0).neutral),hexes),'only neutrals')
 assert.equal(await page.getByRole('button',{name:'Trung tính',exact:true}).getAttribute('aria-pressed'),'true')
}

async function locks(page){
 await slot(page,0).locator('.slot__lock').click()
 await openPieces(page)
 const note=page.locator('#slotIdeasTitle + .ideas__hint')
 assert.ok(await note.isVisible(),'the lock message is shown')
 assert.match(await note.textContent(),/Đang khóa áo/)
 assert.equal(await page.locator('.colorIdea').count(),0)
 await page.locator('[data-view=outfits]').click()
 const tops=await page.locator('.outfitIdea__wear').evaluateAll(list=>list.map(e=>e.dataset.key.split('-')[1]))
 assert.ok(tops.length>=3)
 const worn=(await state(page)).selected[0]
 assert.ok(tops.every(v=>Number(v)===worn),'locked top stays in every idea')
}

async function wearAndSave(page){
 await openIdeas(page)
 await page.locator('.ideas__around').click()
 const ideas=page.locator('.outfitIdea')
 const count=await ideas.count()
 assert.equal(count,12)
 const pairs=await page.locator('.outfitIdea__wear').evaluateAll(list=>list.map(e=>e.dataset.key.split('-').slice(1,3).join('-')))
 assert.equal(new Set(pairs.slice(0,6)).size,6,'the first ideas each have their own top and trousers pair')
 assert.match(await ideas.first().locator('img').getAttribute('src'),/^data:image\/png/)
 const wear=ideas.first().locator('.outfitIdea__wear')
 const outfit=(await wear.getAttribute('data-key')).split('-').slice(1).map(Number)
 const before=(await state(page)).selected
 await ideas.first().locator('.outfitIdea__save').click()
 let now=await state(page)
 assert.deepEqual(now.selected,before,'saving does not change what is worn')
 assert.equal(now.archiveData.length,1)
 assert.deepEqual(now.archiveData[0].selected,outfit)
 assert.equal(await page.locator('#saved[open]').count(),0,'saving does not interrupt')
 await page.locator('#notice button',{hasText:'Xem'}).waitFor()
 await wear.click()
 now=await state(page)
 assert.deepEqual(now.selected,outfit)
}

async function smallWardrobe(page){
 await page.evaluate(()=>localStorage.setItem('phoi-v2',JSON.stringify({
  names:[['Áo thun kem'],['Quần âu navy'],['Sneaker trắng'],['Không mặc'],['Không mặc']],
  colors:[['#fffaf0'],['#25354e'],['#ffffff'],['transparent'],['transparent']],
  itemMeta:[[{cut:0}],[{cut:0}],[{cut:0}],[{cut:1}],[{cut:0}]],
  selected:[0,0,0,0,0],settings:{},trials:{},archiveData:[]
 })))
 await page.reload()
 await openIdeas(page)
 assert.equal(await page.locator('.outfitIdea').count(),0)
 assert.match(await page.locator('.outfitIdeas .empty').textContent(),/chưa đủ món/)
 await page.locator('[data-view=pieces]').click()
 assert.ok(await page.locator('.colorIdea').count(),'colour ideas still work')
 await page.locator('[data-view=outfits]').click()
 await page.getByRole('button',{name:'Thêm món từ kho mẫu'}).click()
 assert.equal(await page.locator('#samples').getAttribute('aria-pressed'),'true')
}

async function favourite(page){
 await openPieces(page)
 await page.getByRole('button',{name:'Thích màu Xanh rêu'}).click()
 assert.equal((await state(page)).preference,'#65704b')
 await page.reload()
 await openPieces(page)
 assert.equal(await page.locator('#favorite').inputValue(),'#65704b')
 assert.equal(await page.getByRole('button',{name:'Thích màu Xanh rêu'}).getAttribute('aria-pressed'),'true')
}

async function fits(page,width){
 await openPieces(page)
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width,'no sideways scroll')
 const small=await page.locator('#colorsPanel button, #colorsPanel input, .tabs button, .topbar button').evaluateAll(list=>list.filter(e=>{
  const box=e.getBoundingClientRect()
  return box.width&&(box.width<43.5||box.height<43.5)
 }).map(e=>e.textContent||e.getAttribute('aria-label')||e.id))
 assert.deepEqual(small,[],'44px targets')
}

// Nothing in the panel may move or change size, whatever the user taps in it.
async function still(page,width){
 await openPieces(page)
 const places=()=>page.evaluate(()=>{
  const top=colorsPanel.getBoundingClientRect().top
  return ['.ideas__harmony','#ownedIdeasTitle','.ownedIdeas','#slotIdeasTitle','.colorIdeas','#favoriteTitle'].map(s=>{
   const b=colorsPanel.querySelector(s).getBoundingClientRect()
   return [s,Math.round(b.top-top),Math.round(b.height)]
  }).concat([['panel',Math.round(colorsPanel.getBoundingClientRect().height)]])
 })
 const keys=s=>page.locator(s).evaluateAll(a=>a.map(e=>e.dataset.key))
 const clipped=()=>page.evaluate(()=>[...colorsPanel.querySelectorAll('.ideas__hint,.colorIdea__name')].filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1).map(e=>e.textContent))
 const first=await places()
 const tap=l=>l.evaluate(e=>e.click())
 for(const g of [0,4,1,2,3]){
  await page.evaluate(g=>{selectedSlot=g;syncPicker();renderColors()},g)
  assert.deepEqual(await places(),first,'slot '+g)
  const before=await keys('.colorIdea')
  for(let i=0;i<before.length;i++){
   await tap(page.locator('.colorIdea').nth(i))
   assert.deepEqual(await keys('.colorIdea'),before,'colours keep their place, slot '+g)
   assert.equal(await page.locator('.colorIdea').nth(i).getAttribute('aria-pressed'),'true')
   assert.deepEqual(await places(),first)
   assert.deepEqual(await clipped(),[],'no cut text')
  }
 }
 for(const chip of await page.locator('.ideas__harmony button').all()){
  await tap(chip)
  assert.deepEqual(await places(),first,await chip.textContent())
  assert.deepEqual(await clipped(),[])
 }
 await page.evaluate(()=>{suggestionLocks[0]=true;selectedSlot=0;draw()})
 assert.deepEqual(await places(),first,'locked')
 await page.evaluate(()=>{suggestionLocks[0]=false;draw()})
 await page.locator('[data-view=outfits]').click()
 const sets=await keys('.outfitIdea__wear')
 await tap(page.locator('.outfitIdea__wear').nth(1))
 assert.deepEqual(await keys('.outfitIdea__wear'),sets,'outfits keep their place')
 assert.equal(await page.locator('.outfitIdea__wear').nth(1).getAttribute('aria-pressed'),'true')
}

async function ownedPieces(page){
 await openPieces(page)
 for(const g of [1,4]){
  await page.evaluate(g=>{selectedSlot=g;syncPicker();renderColors()},g)
  const list=page.locator('.ownedIdea'),count=await list.count()
  assert.ok(count>=1)
  const last=list.nth(count-1),index=Number((await last.getAttribute('data-key')).split('-')[2])
  const before=await state(page)
  await last.click()
  const now=await state(page)
  assert.equal(now.selected[g],index,'wears the owned piece')
  assert.deepEqual(now.names,before.names)
  assert.deepEqual(now.trials,{})
  assert.equal(await last.getAttribute('aria-pressed'),'true')
 }
}
async function moreOutfits(page){
 const keys=()=>page.locator('.outfitIdea__wear').evaluateAll(a=>a.map(e=>e.dataset.key.split('-').slice(1).map(Number)))
 // Choose the blue jacket in the wardrobe: every idea is built around it.
 await page.locator('#groupTabs [data-group="3"]').click()
 await page.locator('#rack .item__pick').filter({hasText:'Denim xanh'}).click()
 await openIdeas(page)
 const first=await keys()
 assert.equal(first.length,12)
 assert.ok(first.every(k=>k[3]===1),'every outfit has the blue jacket')
 assert.match(await page.locator('#outfitIdeasTitle + .ideas__hint').textContent(),/12 bộ quanh Denim xanh/)
 await page.locator('.ideas__more').click()
 const next=await keys()
 assert.equal(next.length,24)
 assert.deepEqual(next.slice(0,12),first,'more ideas are added at the end')
 assert.equal(new Set(next.map(String)).size,24,'no outfit twice')
 await page.locator('.ideas__around').click()
 assert.ok((await keys()).some(k=>k[3]!==1),'without keeping it, other coats appear')
}
async function aroundTrial(page){
 // A piece that is only being tried on is kept as well, worn and saved.
 await page.locator('#samples').click()
 await page.locator('#groupTabs [data-group="3"]').click()
 await page.locator('.tryLook').nth(1).click()
 const tried=(await state(page)).trials[3]
 await openIdeas(page)
 const ideas=page.locator('.outfitIdea__wear')
 assert.equal(await ideas.count(),12)
 const outfit=(await ideas.nth(2).getAttribute('data-key')).split('-').slice(1).map(Number)
 await ideas.nth(2).click()
 const now=await state(page)
 assert.deepEqual(now.trials,{3:tried})
 assert.deepEqual(now.selected,outfit)
 assert.equal(await ideas.nth(2).getAttribute('aria-pressed'),'true')
 assert.deepEqual(await page.evaluate(()=>suggestionLocks.filter(Boolean)),[],'locks are untouched')
 await page.locator('.outfitIdea__save').nth(3).click()
 assert.deepEqual((await state(page)).archiveData.at(-1).trials,{3:tried})
}
async function bigWardrobe(page){
 await page.evaluate(()=>{for(let g=0;g<5;g++)for(let i=0;i<20;i++)insert({group:g,name:'QA '+i,color:catalog.find(s=>s.group===g).colors[i%8][1],cut:0});persist()})
 await page.reload()
 const ms=await page.evaluate(()=>{const t=performance.now();colorIdeas.click();return performance.now()-t})
 console.log('  100 more pieces: opens in '+Math.round(ms)+' ms')
 assert.ok(ms<600*slow,'took '+ms)
}

run(()=>suite('colors',[
 ['owned pieces for the chosen slot',ownedPieces],
 ['outfits around the chosen jacket, and more of them',moreOutfits],
 ['outfits around a tried piece',aroundTrial],
 ['big wardrobe stays quick',bigWardrobe],
 ['panel never moves at 320px',still,{width:320}],
 ['panel never moves at 390px',still,{width:390}],
 ['panel never moves at 820px',still,{width:820}],
 ['panel never moves at 1440px',still,{width:1440}],
 ['neutrals and hard rules',rules],
 ['reasons follow the rule that fired',reasons],
 ['tapping a colour keeps the other pieces',tryColour],
 ['harmony choice filters the colours',harmonyChoice],
 ['a locked piece stays',locks],
 ['whole outfits can be saved and worn',wearAndSave],
 ['small wardrobe',smallWardrobe],
 ['favourite colour persists',favourite],
 ['panel fits 320px',fits,{width:320}],
 ['panel fits 390px',fits,{width:390}]
]))
