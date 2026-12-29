// Seven fabric patterns: every cut must preview each pattern differently, and the figure must draw them.
const {assert,path,site,shots,chromium,run}=require('./lib.cjs')
run(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1020,height:720}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addScriptTag({path:path.join(site,'mannequin.js')})
  const result=await page.evaluate(()=>{
   const styles=['plain','pinstripe','stripe','check','gingham','tartan','herringbone']
   const same=[]
   let count=0
   // Light, dark and mid colours: the yarn colour depends on lightness.
   for(const color of ['#456480','#ffffff','#18191c'])for(const [group,cuts] of [9,5,4,7,6].entries())for(let cut=0;cut<cuts;cut++){
    const seen=new Map()
    for(const pattern of styles){
     const image=garmentPreview(group,cut,color,pattern)
     if(seen.has(image))same.push([color,group,cut,seen.get(image),pattern].join(' '))
     seen.set(image,pattern)
     count++
    }
   }
   const colors=[['#f1ece8'],['#253450'],['#6e3222'],['transparent','#385344']]
   const make=(height,back,pattern,coat)=>{
    const canvas=document.createElement('canvas')
    canvas.width=520
    canvas.height=1200
    canvas.style.height=height
    document.body.append(canvas)
    const model=createMannequin(canvas)
    model.paint([0,0,0,coat],colors,{},[4,2,3,3],Array(4).fill(pattern))
    model.showBack(back)
    return canvas.toDataURL()
   }
   for(const [coat,back] of [[0,false],[0,true],[1,false],[1,true]]){
    const figures=new Set(styles.map(pattern=>make('300px',back,pattern,coat)))
    if(figures.size!==styles.length)same.push('figure coat='+coat+' back='+back+': '+figures.size+' distinct')
   }
   return {count,same:same.slice(0,10)}
  })
  await page.screenshot({path:path.join(shots,'pattern-check.png'),fullPage:true})
  assert.deepEqual(errors,[])
  assert.deepEqual(result.same,[],'indistinguishable patterns')
  assert.equal(result.count,3*31*7)
  console.log('PASS textile:',result.count,'previews distinct')
 }finally{await browser.close()}
})
