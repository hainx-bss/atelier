// Orthographic garment patterns. Shared anchors keep every layer aligned.
function createMannequin(canvas){
 const ctx=canvas.getContext('2d')
 let back=false
 let look
 function showBack(value){
  back=value
  render()
 }
 function paint(selection,colors,settings,cuts){
  look={selection,colors,settings,cuts}
  render()
 }
 function render(){
  const {selection,colors,settings,cuts}=look
  const [top,pants,shoes,coat]=selection.map((v,g)=>colors[g][v])
  const [shirt,trouser,shoe,jacket]=cuts
  const level=(g,key)=>Math.max(-2,Math.min(2,Number(settings[g]?.[key])||0))
  const width=g=>level(g,'width')
  const length=g=>level(g,'length')
  const outer=selection[3]!==0
  const tuck=settings[0]?.tuck
  const short=trouser===4
  const cuff=!short&&settings[1]?.cuff
  const skin='#c7c3bc'
  const hem=tuck?248:276+length(0)*12
  const jacketHem=[284,258,354][jacket]+length(3)*12
  const topWidth=55+width(0)*5+(shirt===3?4:0)
  const jacketWidth=68+width(3)*5
  const shoulder=outer?jacketWidth:topWidth
  const armX=shoulder+21
  const legX=32
  const bottom=short?383+length(1)*12:524+length(1)*8-(cuff?16:0)
  const legWidth=Math.min(30,[24,19,22,28,26][trouser]+width(1)*2)
  const thigh=54+width(1)*2
  const shoeWidth=20+width(2)*2
  const toe=66+length(2)*5
  ctx.setTransform(2,0,0,2,260,0)
  ctx.clearRect(-130,0,260,600)
  function shape(color,path){
   ctx.fillStyle=color
   ctx.fill(new Path2D(path))
  }
  function seam(path){
   ctx.strokeStyle='#101a2338'
   ctx.lineWidth=1.2
   ctx.stroke(new Path2D(path))
  }
  function mirror(draw){
   for(const side of [-1,1]){
    ctx.save()
    ctx.scale(side,1)
    draw()
    ctx.restore()
   }
  }
  function edge(path){
   shape('#101a231a',path)
  }
  shape('#192d2415','M-87 569 Q0 556 87 569 Q0 582 -87 569')
  shape(skin,'M-16 74 H16 L17 98 H-17Z')
  shape(skin,'M-27 43 C-27 4 27 4 27 43 L24 64 Q18 81 0 82 Q-18 81 -24 64Z')
  if(back)edge('M-25 48 Q0 65 25 48 L23 66 Q0 82 -23 66Z')
  mirror(()=>{
   shape(skin,'M13 326 H50 L49 412 L45 541 H19 L16 422Z')
   const high=shoe>=2
   const upper=shoe===3?489:high?510:535
   const heel=legX-shoeWidth
   const outside=legX+shoeWidth
   const tip=back?outside:toe
   const sole=shoe===1||shoe===3?'#36342f':'#e9e7e2'
   shape(shoes,`M${heel} ${upper} H${outside} L${outside} 539 Q${tip} 544 ${tip} 557 L${tip} 563 H${heel}Z`)
   if(!back&&shoe!==1)edge(`M${heel} 552 Q${legX} 544 ${tip} 552 V558 H${heel}Z`)
   shape(sole,`M${heel} 558 H${tip} V566 Q${tip} 569 ${tip-6} 569 H${heel}Z`)
   if(!back&&shoe===3)seam(`M${heel} 509 H${outside}`)
   if(!back&&shoe===1)shape('#ffffff38',`M${heel+4} 540 H${outside-3} V546 H${heel+4}Z`)
   if(!back&&shoe!==1){
    for(let y=538;y<=550;y+=4)seam(`M${legX-8} ${y} h18`)
   }
   const inner=legX-legWidth
   const outerLeg=legX+legWidth
   shape(pants,`M0 242 H${thigh} L${thigh+2} 302 L${outerLeg} ${bottom} H${inner} L0 328Z`)
   if(cuff)edge(`M${inner} ${bottom-13} H${outerLeg} V${bottom} H${inner}Z`)
   if(trouser===0)seam(`M32 321 V${bottom-5}`)
   if(trouser===2){
    seam(`M${thigh-5} 269 L${outerLeg-4} ${bottom-3}`)
    if(back)seam('M12 267 H42 V293 L27 302 L12 293Z')
   }
   if(!back)seam(`M${thigh-6} 253 Q${thigh-11} 278 28 279`)
   shape(skin,`M${armX-13} 136 H${armX+12} L${armX+10} 297 Q${armX+16} 327 ${armX+4} 334 Q${armX-7} 338 ${armX-10} 309Z`)
  })
  shape(pants,`M${-thigh} 242 H${thigh} V255 H${-thigh}Z`)
  seam(`M${1-thigh} 254 H${thigh-1}`)
  if(!back)seam('M0 255 V302')
  function sleeves(color,long,rolled=false){
   const end=long?rolled?224:294:shirt===2?186:169
   const rib=long?12:6
   mirror(()=>{
    const a=armX
    shape(color,`M${shoulder-13} 104 Q${a+12} 102 ${a+14} 142 L${a+15} ${end} H${a-15} L${shoulder-4} 156Z`)
    edge(`M${a-15} ${end-rib} H${a+15} V${end} H${a-15}Z`)
   })
  }
  if(!outer)sleeves(top,shirt===1||shirt===3,shirt===1&&settings[0]?.roll)
  const waist=tuck?thigh-2:topWidth
  if(outer){
   ctx.save()
   ctx.clip(new Path2D(`M${-shoulder+3} 76 H${shoulder-3} V${jacketHem} H${-shoulder+3}Z M-130 ${jacketHem} H130 V600 H-130Z`))
  }
  const topShape=`M-16 88 Q0 101 16 88 L${topWidth} 105 L${topWidth-4} 157 L${waist} ${hem} H${-waist} L${4-topWidth} 157 L${-topWidth} 105Z`
  shape(top,topShape)
  if(!tuck)edge(`M${-waist} ${hem-6} H${waist} V${hem} H${-waist}Z`)
  if(tuck)seam(`M${-waist} 248 H${waist}`)
  if(shirt===1||shirt===2){
   if(!back){
    seam(`M0 105 V${shirt===1?hem:143}`)
    for(let y=116;y<(shirt===1?hem-5:143);y+=20)shape('#ffffff90',`M-2 ${y} h4 v4 h-4Z`)
    mirror(()=>edge('M16 87 L32 96 L20 119 L0 103Z'))
   }else edge('M-16 88 H16 L30 104 H-30Z')
  }else if(shirt===3){
   shape(top,'M-19 79 H19 V103 H-19Z')
   edge('M-19 81 H19 V97 H-19Z')
  }else seam('M-18 91 Q0 110 18 91')
  if(outer){
   ctx.restore()
   sleeves(coat,true)
   const gap=back||settings[3]?.close?0:23
   const w=shoulder
   const lower=jacket===1?w-6:jacket===2?w+5:w
   mirror(()=>{
    shape(coat,`M${gap?16:0} 87 L${w} 103 L${w-4} 157 L${lower} ${jacketHem} H${gap} L${gap?17:0} 123Z`)
    edge(`M${gap} ${jacketHem-10} H${lower} V${jacketHem} H${gap}Z`)
    if(!back){
     if(jacket===0)seam('M29 145 H49 V168 L39 174 L29 168Z')
     if(jacket===1)seam('M32 216 L49 198')
     if(jacket===2)edge('M16 87 L38 100 L19 142 L32 131 L20 171Z')
    }
   })
   if(!gap&&!back)seam(`M0 99 V${jacketHem}`)
  }
 }
 return {canvas,paint,showBack}
}
