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
   // Smooth the UV seam on closed rings without welding the texture coordinates.
   if(!opening){
    const normal=geo.attributes.normal
    for(let row=0;row<smooth.length;row++){
     const a=row*(n+1),b=a+n
     const x=normal.getX(a)+normal.getX(b)
     const y=normal.getY(a)+normal.getY(b)
     const z=normal.getZ(a)+normal.getZ(b)
     const length=Math.hypot(x,y,z)||1
     normal.setXYZ(a,x/length,y/length,z/length)
     normal.setXYZ(b,x/length,y/length,z/length)
    }
   }
   body.add(new T.Mesh(geo,mat))
  }
  loft(skin,[[155,5.5,5.7],[165,5,5.4],[168,4,4]])
  loft(skin,[[160,1,2,0,3],[161,3.8,5,0,2],[165,6.5,8],[170,7.4,9],[175,7.6,9],[179,6.2,7],[181,3,4],[181.5,0,0]])
  const tucked=settings[0]?.tuck
  const jacket=selection[3]!==0
  const shirtMat=surface(top)
  const trouser=surface(pants)
  const torso=[
   ...(tucked?[[96,15.1,10.1],[98,15.4,10.3]]:[[87,18.8,13.2],[88,18.8,13.2],[92,18.6,12.8]]),
   [99,17.5,12.2],[110,16.1,10.6],[119,17,11.3],[135,19.5,12],
   [143,21,11.5],[148,20,10.3],[151,17,9],[154,10,7.4],
   [155,7.4,6.8],[156,6.1,6.2],
   ...(shirt ? [[157.5,6.7,6.6],[159,6.4,6.2],[159.1,5.1,5.4]] : [[156.7,5.9,6],[156.8,5.2,5.4]])
  ]
  loft(shirtMat,torso,0,.008)
  // The waistband is part of the hip shell. A tucked shirt ends inside it.
  loft(trouser,[
   [79,0,0],[80,9,7],[82,15.1,10.2],[86,17.2,11.5],[92,17.6,11.9],
   [95,17,11.5],[96,17.2,11.6],[98,17,11.5],[98.1,15,10],[98.2,0,0]
  ],0,.004)
  const legEnd=settings[1]?.cuff?12:7
  for(const side of [-1,1]){
   const leg=side*9
   loft(skin,[[4,4,4,leg],[18,4,4,leg]])
   const cuff=settings[1]?.cuff
   const foot=selection[2]===1
   const width=selection[1]===1?6.8:7.5
   loft(trouser,[
    [legEnd,5,5,leg],[legEnd+.15,width+.25,7.7,leg],
    [legEnd+(cuff?3:1),width+.25,7.7,leg],[legEnd+(cuff?3.45:2),width,7.4,leg],
    [23,width-.2,7.6,leg],[44,7.8,8,leg],[51,7.6,8.1,leg],
    [65,8.25,9,leg],[77,8.65,10.4,leg],[82,8.85,11.3,leg],
    [87,8.4,10.8,leg],[91,7.5,9.8,leg],[92,0,0,leg]
   ],0,.012)
   const shoe=surface(shoes,false)
   loft(shoe,[
    [1,5.65,12,leg,4],[3,5.65,12,leg,4],[5,5.4,11.6,leg,4],
    [6,5,9,leg,2],[8,4.8,5.4,leg],[9,4.5,4.9,leg],[9.1,3.5,3.5,leg]
   ])
   loft(surface(foot?shoes:'#e8e7e4',false),[[0,0,0,leg,4],[0,5.9,12.3,leg,4],[2,5.9,12.3,leg,4]])
   const arm=side*25
   oval(skin,arm,85,1,3.2,7.5,4)
   oval(skin,arm-side*2.8,87,4,1.4,4,1.5)
   const end=jacket ? 91 : shirt ? (settings[0]?.roll ? 111 : 92) : 129
   loft(skin,[[89,2.9,3.4,arm],[104,4,4.2,arm],[113,4.3,4.5,arm],[130,5,5,side*23],[144,5.3,5.4,side*19]])
   // Only the outermost sleeve is visible. A folded edge closes the cuff.
   const extra=jacket ? 1.2 : 0
   const rim=shirt && settings[0]?.roll && !jacket ? .5 : 0
   const sleeve=[
    [end,3.6,3.8,arm],[end+.1,4.9+extra+rim,5.2+extra+rim,arm],
    [end+3,5.1+extra+rim,5.4+extra+rim,arm],
    [end+4,5.1+extra,5.4+extra,arm]
   ]
   if(end<118)sleeve.push([118,5.7+extra,5.8+extra,arm])
   sleeve.push([137,6+extra,6.1+extra,side*22.5],[146,5.9+extra,6.1+extra,side*19],
    [150,4+extra,4.3+extra,side*17],[152,0,0,side*16])
   loft(jacket?surface(coat):shirtMat,sleeve,0,.012)
  }
  if(jacket){
   const outer=surface(coat)
   const gap=settings[3]?.close?0:.38
   loft(outer,[
    [84.8,20.4,14.4],[85,20.9,14.9],[88,20.9,14.9],[99,19.6,14.3],
    [110,18.6,12.9],[119,19.3,13.5],[135,21.8,14.2],[143,23.3,13.7],
    [148,22.4,12.5],[151,19.6,11.1],[154,12.7,9.6],[155,9.9,8.9],
    [157,8.4,8.1],[158,7.8,7.5],[158.1,6.8,6.8]
   ],gap,.006)
  }
  render()
 }
 return {canvas,paint,turn}
}
