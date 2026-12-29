// Mid layer drawing (group 4), driven on a blank page so it needs no app UI.
const {assert,site,path,run,chromium}=require('./lib.cjs')
run(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.setContent('<body></body>')
  await page.addScriptTag({path:path.join(site,'mannequin.js')})
  const result=await page.evaluate(()=>{
   const canvas=document.createElement('canvas')
   canvas.width=520
   canvas.height=1200
   // Ask for the software canvas first: switching after a readback changes antialiasing.
   const ink=canvas.getContext('2d',{willReadFrequently:true})
   const model=createMannequin(canvas)
   // `mid` null = bare four-long arrays, -1 = five-long with "Không mặc".
   function draw({mid=null,shirt=1,coat=null,settings={},back=false,pattern}={}){
    const colors=[['#000000','#ffffff'],['#000000','#858889'],['#000000','#49352b'],['#000000','#25354e']]
    const selection=[1,1,1,coat===null?0:1]
    const cuts=[shirt,0,0,coat||0]
    const patterns=[]
    if(mid!==null){
     colors.push(['#000000','#bf8d32'])
     selection.push(mid<0?0:1)
     cuts.push(Math.max(0,mid))
     patterns[4]=pattern
    }
    model.paint(selection,colors,settings,cuts,patterns)
    model.showBack(back)
    return canvas.toDataURL()
   }
   // Pixels close to the mid layer's mustard, so only the mid layer counts.
   function mustard(){
    const data=ink.getImageData(0,0,520,1200).data
    let count=0
    for(let i=0;i<data.length;i+=4)if(data[i+3]>200&&data[i]>130&&data[i+1]>90&&data[i+2]<90&&data[i]-data[i+2]>90)count++
    return count
   }
   const out={cuts:[],back:[],missing:[],underCoat:[],closedCoat:[],close:[],fit:[],pattern:[],previews:[]}
   const bare=draw()
   out.missing.push(draw({mid:-1})===bare)
   for(let mid=0;mid<6;mid++){
    out.cuts.push(draw({mid}))
    const alone=mustard()
    out.back.push(draw({mid,back:true})!==draw({back:true}))
    const open=draw({mid,coat:6})
    const seen=mustard()
    out.underCoat.push({changed:open!==draw({coat:6}),seen,alone})
    draw({mid,coat:2,settings:{3:{close:true}}})
    out.closedCoat.push(mustard()/alone)
    out.close.push(draw({mid,settings:{4:{close:true}}})!==out.cuts[mid])
    out.fit.push(['width','length'].every(key=>draw({mid,settings:{4:{[key]:2}}})!==draw({mid,settings:{4:{[key]:-2}}})))
    out.pattern.push(draw({mid,pattern:'tartan'})!==out.cuts[mid])
    const url=garmentPreview(4,mid,'#bf8d32')
    out.previews.push(url)
   }
   out.bare=bare
   return Promise.all(out.previews.map(url=>new Promise(done=>{
    const image=new Image()
    image.onload=()=>{
     const c=document.createElement('canvas')
     c.width=c.height=192
     const g=c.getContext('2d')
     g.drawImage(image,0,0)
     done(g.getImageData(0,0,192,192).data.filter((v,i)=>i%4===3&&v>200).length)
    }
    image.src=url
   }))).then(filled=>({...out,filled}))
  })
  assert.deepEqual(errors,[],'page errors')
  assert.equal(new Set([result.bare,...result.cuts]).size,7,'each cut draws its own picture')
  assert.deepEqual(result.missing,[true],'"Không mặc" equals four-long arrays')
  assert(result.back.every(Boolean),'back view shows the mid layer')
  result.underCoat.forEach((c,cut)=>assert(c.changed&&c.seen>600&&c.seen<c.alone,'cut '+cut+' shows in an open coat '+JSON.stringify(c)))
  result.closedCoat.forEach((share,cut)=>assert(share<.12,'cut '+cut+' stays inside a closed coat '+share))
  assert.deepEqual(result.close,[false,false,true,false,false,true],'close changes only cardigan and overshirt')
  assert(result.fit.every(Boolean),'width and length change every cut')
  assert(result.pattern.every(Boolean),'patterns print on every cut')
  assert.equal(new Set(result.previews).size,6,'previews are distinct')
  result.filled.forEach((n,cut)=>assert(n>1500,'preview '+cut+' is not empty: '+n))
  console.log('layers-draw: PASS')
 }finally{await browser.close()}
})
