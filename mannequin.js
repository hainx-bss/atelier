// Dimensions in centimetres. The front of the mannequin faces +Z.
function createMannequin(canvas) {
 const T = THREE
 const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true, preserveDrawingBuffer:true})
 const scene = new T.Scene()
 const camera = new T.OrthographicCamera(-41,41,185,-4,1,500)
 camera.position.set(0,6,260)
 camera.lookAt(0,0,0)
 const body = new T.Group()
 scene.add(body)
 const key = new T.DirectionalLight(0xffffff,1.55)
 key.position.set(-75,65,100)
 scene.add(key,new T.HemisphereLight(0xffffff,0xffffff,2.08))

 // A repeating weave perturbs the surface normal, leaving the dye colour intact.
 const pixels = new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const x=i%64,y=Math.floor(i/64)
  const thread=(x+y)%2?1:-1
  const grain=Math.sin(i*47.23)*13
  pixels.set([128+thread*22+grain,128-thread*18+grain,250,255],i*4)
 }
 const weave = new T.DataTexture(pixels,64,64)
 weave.wrapS=weave.wrapT=T.RepeatWrapping
 weave.needsUpdate=true
 const shadow=new T.Mesh(new T.SphereGeometry(1,48,12),new T.MeshBasicMaterial({color:0x343a35,transparent:true,opacity:.12,depthWrite:false}))
 shadow.scale.set(29,.1,14)
 shadow.position.y=-.4
 scene.add(shadow)
 const render=()=>renderer.render(scene,camera)
 canvas.addEventListener('webglcontextrestored',render)
 function turn(angle){
  body.rotation.y=angle
  render()
 }
 let drag
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,angle:body.rotation.y}
 }
 canvas.onpointermove=e=>{
  if(drag)turn(drag.angle+(e.clientX-drag.x)*.016)
 }
 canvas.onpointerup=canvas.onpointercancel=()=>{drag=null}
 canvas.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  turn(body.rotation.y+(e.key==='ArrowRight'?.2:-.2))
 }
 function paint(selection,colors,settings,shirt){
  const [top,pants,shoes,coat]=selection.map((v,g)=>colors[g][v])
  const materials=new Map()
  for(const mesh of body.children){
   mesh.geometry.dispose()
   mesh.material.dispose()
  }
  body.clear()
  function surface(color,cloth=true){
   const id=color+cloth
   if(!materials.has(id)){
    const mat=new T.MeshStandardMaterial({color,roughness:cloth?.98:.68,side:T.DoubleSide})
    if(cloth){
     mat.normalMap=weave
     mat.normalScale.set(.46,.46)
    }
    materials.set(id,mat)
   }
   return materials.get(id)
  }
  const skin=surface('#b9b6af',false)
  function oval(mat,x,y,z,w,h,d){
   const mesh=new T.Mesh(new T.SphereGeometry(1,40,28),mat)
   mesh.scale.set(w,h,d)
   mesh.position.set(x,y,z)
   body.add(mesh)
  }
  // Each ring specifies height, horizontal and depth radii, and centre.
  function loft(mat,rings,opening=0,fold=0){
   const coords=[],uv=[],indices=[]
   const n=72
   const smooth=[]
   for(let j=0;j<rings.length-1;j++){
    const a=rings[j],b=rings[j+1]
    for(let k=0;k<4;k++){
     const t=k/4
     smooth.push(Array.from({length:5},(_,i)=>{
      const start=a[i]||0,end=b[i]||0
      const prev=rings[j-1]?.[i]??start,next=rings[j+2]?.[i]??end
      const slope=(end-prev)/2,finish=(next-start)/2
      if(i===0)return start+(end-start)*t
      return start+(end-start)*t*t*(3-2*t)+t*(1-t)*(slope*(1-t)-finish*t)
     }))
    }
   }
   smooth.push(rings.at(-1))
   for(const [row,[y,w,d,x=0,z=0]] of smooth.entries()){
    for(let i=0;i<=n;i++){
     const a=opening+(Math.PI*2-2*opening)*i/n
     const ripple=1+fold*(Math.cos(a*7+y*.09)+.5*Math.sin(a*11-y*.15))
     coords.push(x+w*Math.sin(a)*ripple,y,z+d*Math.cos(a)*ripple)
     uv.push(a*1.2,y*.12)
     const v=row*(n+1)+i
     if(row&&i)indices.push(v-n-2,v-n-1,v,v-n-2,v,v-1)
    }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(indices)
   geo.computeVertexNormals()
   body.add(new T.Mesh(geo,mat))
  }
  loft(skin,[[155,5.5,5.7],[165,5,5.4],[168,4,4]])
  loft(skin,[[160,1,2,0,3],[161,3.8,5,0,2],[165,6.5,8],[170,7.4,9],[175,7.6,9],[179,6.2,7],[181,3,4],[181.5,0,0]])
  const tucked=settings[0]?.tuck
  const hem=tucked?97:88
  const torso=[[hem,tucked?15:18.4,tucked?10:12.6],[99,17.2,11.9],[110,15,10],[119,16.5,11],[135,19.5,12],[143,21,11],[148,20,10],[151,17,9],[155,8,6.7],[156,5.7,5.8]]
  const shirtMat=surface(top)
  loft(shirtMat,torso,0,.012)
  loft(shirtMat,[[154,7,6.5],[155,7.5,7],[156,6,6],[shirt?159:156.6,5.8,6]])
  const trouser=surface(pants)
  loft(trouser,[[82,13,9],[85,16.5,11.7],[92,17.9,12],[97,16.8,11.5],[98,16.4,11],[98.1,0,0]],0,.008)
  if(tucked)loft(trouser,[[94,17.8,12],[97,17.4,11.8],[98,17.2,11.8]])
  const legEnd=settings[1]?.cuff?12:7
  const jacket=selection[3]!==0
  for(const side of [-1,1]){
   const leg=side*9
   loft(skin,[[4,4,4,leg],[18,4,4,leg]])
   loft(trouser,[[legEnd,7.5,7.4,leg],[legEnd+2,7.6,7.5,leg],[23,7.2,7.5,leg],[44,7.9,8,leg],[51,7.6,8.1,leg],[65,8.4,9,leg],[78,9.1,10.8,leg],[83,9.3,11.6,leg],[89,8.7,10.8,leg]],0,.019)
   if(settings[1]?.cuff)loft(trouser,[[12,7.8,7.8,leg],[15,7.9,8,leg]])
   const shoe=surface(shoes,false)
   loft(shoe,[[1,5.7,12,leg,4],[3,5.7,12,leg,4],[5,5.5,11.6,leg,4],[6,5,9,leg,2],[8,4.7,5.5,leg],[9,4.4,4.7,leg]])
   loft(surface(selection[2]===1?shoes:'#e8e7e4',false),[[0,0,0,leg,4],[0,5.9,12.3,leg,4],[2,5.9,12.3,leg,4]])
   const arm=side*24
   oval(skin,arm,85,1,3.2,7.5,4)
   oval(skin,arm-side*2.8,87,4,1.4,4,1.5)
   loft(skin,[[89,2.9,3.4,arm],[104,4,4.2,arm],[113,4.3,4.5,arm],[130,5,5,side*22],[144,5.3,5.4,side*19]])
   const end=shirt?(settings[0]?.roll?111:92):129
   const sleeves=(mat,y,extra)=>loft(mat,[
    [y,4.8+extra,5+extra,arm],[y+3,5+extra,5.3+extra,arm],
    [Math.max(y+4,118),5.6+extra,5.7+extra,arm],
    [137,6+extra,6+extra,side*22],[146,5.8+extra,6+extra,side*19],
    [150,3.5+extra,4+extra,side*17],[152,0,0,side*16]
   ],0,.014)
   sleeves(shirtMat,end,0)
   if(jacket){
    sleeves(surface(coat),91,1.3)
    loft(surface(coat),[[90.5,5.6,5.8,arm],[91,6.2,6.4,arm],[95,6.2,6.5,arm]])
   }
  }
  if(jacket){
   const outer=surface(coat)
   const gap=settings[3]?.close?0:.38
   loft(outer,torso.map(([y,w,d],i)=>[i===0?86:y,w+2,d+1.8]),gap,.009)
   loft(outer,[[85,20.5,14.5],[86,20.7,14.7],[89,20.5,14.5]],gap)
   loft(outer,[[154,10,8.6],[157,8,7.5],[158,7.4,7]],gap)
  }
  render()
 }
 return {canvas,paint,turn}
}
