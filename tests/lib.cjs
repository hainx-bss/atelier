// Shared helpers for the Phối browser tests. Works from any directory.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const os=require('node:os')
const path=require('node:path')
const {pathToFileURL}=require('node:url')

const site=path.resolve(__dirname,'..')
const url=pathToFileURL(path.join(site,'index.html')).href
const shots=process.env.QA_DIR||path.join(os.tmpdir(),'phoi-qa')
fs.mkdirSync(shots,{recursive:true})

// GitHub's shared runners draw canvas without a graphics card; there the time limits only catch runaways.
const slow=process.env.CI?10:1

// Each check gets a fresh context (empty localStorage); one failure does not hide the others.
async function suite(name,checks){
 const browser=await chromium.launch({channel:'chrome'})
 const failed=[]
 try{
  for(const [title,fn,options={}] of checks){
   const width=options.width||1440
   const context=await browser.newContext({viewport:{width,height:width<500?812:920},isMobile:width<500,hasTouch:width<500})
   const page=await context.newPage()
   page.setDefaultTimeout(4000)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('dialog',d=>d.accept())
   try{
    await page.goto(url)
    await fn(page,width)
    assert.deepEqual(errors,[],'page errors')
    console.log('PASS',title)
   }catch(e){
    failed.push(title)
    console.log('FAIL',title)
    console.log('  '+String(e.message).split('\n').slice(0,12).join('\n  '))
    const at=String(e.stack).split('\n').find(l=>l.includes(__dirname)&&!l.includes('lib.cjs'))
    if(at)console.log('  '+at.trim())
    if(errors.length)console.log('  page errors:',errors)
    await page.screenshot({path:path.join(shots,name+'-'+title.replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,60)+'.png'),fullPage:true}).catch(()=>{})
   }finally{await context.close()}
  }
 }finally{await browser.close()}
 console.log(`${name}: ${checks.length-failed.length}/${checks.length} passed`)
 if(failed.length)process.exitCode=1
}

const state=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('phoi-v2')))
const canvas=page=>page.locator('figure canvas').evaluate(e=>e.toDataURL())

function run(main){
 main().catch(e=>{console.error('FAIL',e);process.exitCode=1})
}

module.exports={slow,assert,path,site,url,shots,suite,state,canvas,run,chromium}
