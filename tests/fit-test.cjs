// Fit sliders: remembered per item and per saved outfit, on phones (in the sheet) and on desktop.
const {assert,path,url,shots,run,chromium}=require('./lib.cjs')
run(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const width of [320,390,1440]){
 const phone=width<500
 const page=await browser.newPage({viewport:{width,height:850},isMobile:phone,hasTouch:phone,acceptDownloads:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(4000)
 await page.goto(url)
 // Phones show the controls in a sheet opened from the slot; desktop shows them beside the mannequin.
 const openFit=async()=>{
  if(phone)await page.locator('#worn [data-group="0"] .slot__pick').click()
  else if(!await page.locator('#fitPanel').getAttribute('open').then(v=>v!==null))await page.locator('#fitTitle').click()
 }
 const closeFit=async()=>{if(phone)await page.locator('#inspectorSheet .inspector__close').click()}
 const wear=name=>page.locator('#rack .item__pick').filter({hasText:name}).click()
 const slider=page.getByRole('slider',{name:'Độ rộng'})
 await openFit()
 await slider.press('End')
 await page.getByRole('slider',{name:'Chiều dài'}).press('Home')
 await closeFit()
 await wear('Sơ mi rêu')
 await openFit()
 assert.equal(await slider.inputValue(),'0')
 await closeFit()
 await wear('Áo thun kem')
 await openFit()
 assert.equal(await slider.inputValue(),'2')
 await closeFit()
 await page.getByRole('button',{name:/Lưu bộ/}).click()
 await openFit()
 await page.getByText('Về phom chuẩn').click()
 await closeFit()
 await page.reload()
 await page.locator('#openSaved').click()
 await page.locator('#archive .saved__wear').first().click()
 await openFit()
 assert.equal(await slider.inputValue(),'2')
 assert.equal(await page.getByRole('slider',{name:'Chiều dài'}).inputValue(),'-2')
 await page.getByText('Sơ vin',{exact:true}).click()
 assert(await page.getByRole('slider',{name:'Chiều dài'}).isDisabled())
 await page.getByText('Sơ vin',{exact:true}).click()
 await closeFit()
 await page.getByRole('button',{name:'Mặt sau'}).click()
 await page.getByRole('button',{name:'Chính diện'}).click()
 const download=page.waitForEvent('download')
 await page.getByRole('button',{name:'Tải ảnh'}).click()
 assert.equal((await download).suggestedFilename(),'atelier.png')
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
 assert.deepEqual(errors,[])
 console.log(width,'PASS')
 await page.screenshot({path:path.join(shots,'fit-open'+width+'.png')})
 await page.close()
 }
 }finally{await browser.close()}
})
