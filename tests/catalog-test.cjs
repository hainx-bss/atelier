const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const os=require('node:os')
const shots=process.env.QA_DIR||path.join(os.tmpdir(),'phoi-qa')
require('node:fs').mkdirSync(shots,{recursive:true})
const url='file://'+path.resolve(__dirname,'../index.html')
async function test(browser,width){
 const mobile=width<500
 const page=await browser.newPage({viewport:{width,height:mobile?812:930},isMobile:mobile,hasTouch:mobile})
 page.setDefaultTimeout(4000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 async function layout(name){
  const result=await page.evaluate(()=>{
   const rect=e=>e.getBoundingClientRect()
   const clipped=[...document.querySelectorAll('.browse button, .browse select:not(.fabricNative), .browse input')].filter(e=>e.offsetWidth>0&&e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.innerText)
   return {screen:window.innerWidth,doc:document.documentElement.scrollWidth,browse:document.querySelector('.browse').scrollWidth-document.querySelector('.browse').clientWidth,clipped}
  })
  if(result.doc>result.screen||result.browse>0||result.clipped.length)console.log('layout',width,name,result)
  assert.equal(result.doc,result.screen)
  assert.equal(result.browse,0)
  assert.deepEqual(result.clipped,[])
 }
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('phoi-v2')))
 const add=page.locator('.samples button:enabled').filter({hasText:/Thêm vào tủ/i})
 try{
  await page.goto(url)
  await layout('personal')
  assert(await page.locator('#fitting').isHidden())
  const before=await state()
  await page.locator('#samples').click()
  await page.locator('#groupTabs [data-group="all"]').click()
  await layout('catalog')
  const cut=page.locator('#cutFilter')
  const color=page.locator('#colorFilter')
  const cutOptions=await cut.locator('option').allTextContents()
  const chosen=cutOptions.find(s=>/Oxford/i.test(s))||cutOptions[1]
  await cut.selectOption({label:chosen})
  const colorOptions=await color.locator('option').allTextContents()
  if(width===320)console.log({cutOptions,colorOptions})
  let found=''
  for(const candidate of colorOptions.slice(1)){
   await color.selectOption({label:candidate})
   if(await add.count()>0){found=candidate;break}
  }
  assert(found,'No add buttons matched color filter')
  await layout('filtered')
  await add.first().scrollIntoViewIfNeeded()
  await page.screenshot({path:path.join(shots,'catalog-'+width+'.png')})
  await page.locator('.samples .tryLook').first().click()
  assert(await page.locator('#fitting').isVisible())
  assert.deepEqual((await state()).names,before.names)
  await page.locator('#worn').getByRole('button',{name:/^Bỏ thử/}).click()
  assert(await page.locator('#fitting').isHidden())
  await add.first().click()
  const after=await state()
  const added=after.names[0].at(-1)
  assert.equal(after.names.flat().length,before.names.flat().length+1)
  assert.equal(after.names[0].length,before.names[0].length+1)
  assert.equal(after.selected[0],after.names[0].length-1,'added item is worn')
  await page.reload()
  const restored=await state()
  assert.equal(restored.names[0].at(-1),added)
  assert.deepEqual(restored.itemMeta,after.itemMeta)
  await page.locator('#personal').click()
  await page.locator('#groupTabs [data-group="all"]').click()
  assert(await page.locator('#rack .productName').getByText(added,{exact:true}).count()>0,'Added item missing')
  await layout('restored')
  assert.deepEqual(errors,[])
  console.log(width,'PASS',chosen,found,added)
 }catch(e){
  console.log(width,'FAIL',e.message.slice(0,450),errors)
  console.log((await page.locator('.browse').innerText()).slice(0,500))
  console.log(e.stack.split('\n').find(l=>l.includes(__filename))||'')
  process.exitCode=1
 }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [320,360,390,768,1440])await test(browser,width)
 }finally{await browser.close()}
})().catch(e=>{console.error('FAIL',e);process.exitCode=1})
