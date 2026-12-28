// Orthographic garment patterns. Shared anchors keep every layer aligned.
function createMannequin(canvas,onlyGroup=null){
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
  const skin='#d5b69d'
  const hem=tuck?248:276+length(0)*12
  const jacketHem=[284,258,354][jacket]+length(3)*12
  const topWidth=55+width(0)*5+(shirt===3?4:0)
  const jacketWidth=68+width(3)*5
  const shoulder=outer?jacketWidth:topWidth
  const armX=shoulder+17
  const legX=31
  const bottom=short?383+length(1)*12:524+length(1)*8-(cuff?16:0)
  const legWidth=Math.min(29,[24,19,22,28,26][trouser]+width(1)*2)
  const thigh=51+width(1)*2
  const shoeWidth=20+width(2)*2
  const toe=66+length(2)*5
  ctx.setTransform(2,0,0,2,260,0)
  ctx.clearRect(-130,0,260,600)
  function shape(color,path){
   ctx.fillStyle=color
   ctx.fill(new Path2D(path))
  }
  function cloth(color,x1,x2){
   const fill=ctx.createLinearGradient(x1,0,x2,0)
   function tint(n){
    const channels=color.slice(1).match(/../g).map(c=>parseInt(c,16))
    return 'rgb('+channels.map(c=>Math.round(n>0?c+(255-c)*n:c*(1+n))).join(',')+')'
   }
   for(const [at,n] of [[0,-.19],[.18,-.04],[.38,.09],[.62,0],[.83,-.06],[1,-.24]])fill.addColorStop(at,tint(n))
   return fill
  }
  function seam(path){
   ctx.strokeStyle='#131b265c'
   ctx.lineWidth=1.15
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
  if(onlyGroup===null){
  const shadow=ctx.createRadialGradient(0,570,2,0,570,96)
  shadow.addColorStop(0,'#263c3760')
  shadow.addColorStop(1,'#263c3700')
  ctx.save()
  ctx.translate(0,570)
  ctx.scale(1,.13)
  ctx.translate(0,-570)
  shape(shadow,'M-98 475H98V665H-98Z')
  ctx.restore()
  const face=cloth(skin,-27,27)
  shape(face,'M-14 62 L14 62 L16 87 Q22 92 32 97 L0 112 L-32 97 Q-21 92 -16 87Z')
  shape('#75452e38','M-14 64 H14 L15 81 Q0 91 -15 80Z')
  mirror(()=>shape(skin,'M21 43 Q30 38 26 53 Q24 60 20 58Z'))
  shape(face,'M-23 38 Q-24 11 0 11 Q24 11 23 38 L21 57 Q19 66 10 73 Q0 79 -10 73 Q-19 66 -21 57Z')
  const hair=cloth('#312e2c',-25,25)
  if(back){
   shape(hair,'M-24 46 Q-31 10 -5 6 Q30 1 25 43 L20 63 Q0 72 -20 63Z')
  }else{
   shape(hair,'M-23 47 Q-27 34 -24 19 Q-21 6 -4 5 Q13 0 21 13 Q30 21 23 46 L19 39 L17 26 Q9 17 -4 23 Q-15 26 -20 29Z')
   shape('#ffffff18','M-21 19 Q-12 6 6 9 Q-10 12 -21 19Z')
   mirror(()=>{
    shape('#463b34','M4 39 Q11 35 18 39 L17 40 Q11 38 5 41Z')
    shape('#534234','M6 44 Q10 41 16 44 Q11 45 6 44Z')
    shape('#936b5144','M19 49 Q13 58 18 60 L21 51Z')
   })
   shape('#94674f66','M0 43 L-3 54 Q0 56 4 54 L0 53Z')
   shape('#925b49aa','M-7 61 Q0 59 7 61 Q0 64 -7 61Z')
  }
  }
  mirror(()=>{
   if(onlyGroup===null)shape(cloth(skin,10,51),'M12 326 H50 L46 398 Q52 426 43 459 L41 538 H20 L19 477 Q12 432 17 408Z')
   if(onlyGroup===null||onlyGroup===2){
   const high=shoe>=2
   const upper=shoe===3?489:high?510:535
   const heel=legX-shoeWidth
   const outside=legX+shoeWidth
   const tip=back?outside:toe
   const sole=shoe===1||shoe===3?'#36342f':'#e9e7e2'
   const leather=cloth(shoes,heel,tip)
   const upperPath=`M${heel} ${upper} Q${legX} ${upper+3} ${outside} ${upper} L${outside} 535 Q${tip-3} 542 ${tip} 551 Q${tip+1} 558 ${tip-5} 561 L${heel+2} 561 Q${heel-2} 552 ${heel} ${upper}Z`
   shape(leather,upperPath)
   shape(sole,`M${heel} 556 Q${legX} 559 ${tip} 555 L${tip} 563 Q${tip-5} 569 ${heel+2} 567Z`)
   seam(`M${heel} 556 Q${legX} 559 ${tip} 555`)
   if(!back){
    if(shoe===1){
     seam(`M${heel+4} 539 Q${legX} 552 ${tip-6} 550`)
     shape('#ffffff36',`M${heel+4} 538 L${outside} 537 L${outside+3} 543 H${heel+4}Z`)
    }else{
     seam(`M${heel+3} 538 Q${legX+9} 548 ${tip-4} 544`)
     for(let y=538;y<=549;y+=4)seam(`M${legX-8} ${y} l17 -2`)
    }
   }
   }
   if(onlyGroup===null||onlyGroup===1){
   const inner=legX-legWidth
   const outerLeg=legX+legWidth
   const crease=trouser===3?2:5
   const pantPath=short
    ?`M0 242 H${thigh} Q${thigh+5} 274 ${thigh+3} 310 L${outerLeg} ${bottom} Q32 ${bottom+4} ${inner} ${bottom} L${inner} 347 Q${inner} 334 0 328Z`
    :`M0 242 H${thigh} Q${thigh+4} 272 ${thigh+2} 299 Q${outerLeg+crease} 365 ${outerLeg+2} 407 L${outerLeg} ${bottom} Q32 ${bottom+4} ${inner} ${bottom} L${inner-1} 407 Q${inner} 355 0 328Z`
   shape(cloth(pants,inner,outerLeg),pantPath)
   ctx.save()
   ctx.clip(new Path2D(pantPath))
   edge(`M${thigh} 272 Q40 310 18 323 Q40 318 ${thigh} 297Z`)
   edge(`M${inner} 338 Q25 359 45 367 Q21 364 ${inner} 353Z`)
   if(!short){
    edge(`M${outerLeg} 396 Q40 408 18 402 Q37 416 ${outerLeg} 406Z`)
    edge(`M${inner} ${bottom-32} Q34 ${bottom-12} ${outerLeg} ${bottom-21} Q30 ${bottom-8} ${inner} ${bottom-18}Z`)
   }
   ctx.restore()
   if(short)seam(`M${inner} ${bottom-6} Q32 ${bottom-2} ${outerLeg} ${bottom-6}`)
   if(cuff)edge(`M${inner} ${bottom-13} H${outerLeg} V${bottom} H${inner}Z`)
   if(trouser===0)seam(`M32 321 V${bottom-5}`)
   if(trouser===2){
    seam(`M${thigh-5} 269 L${outerLeg-4} ${bottom-3}`)
    if(back)seam('M12 267 H42 V293 L27 302 L12 293Z')
   }
   if(!back)seam(`M${thigh-6} 253 Q${thigh-11} 278 28 279`)
   }
   if(onlyGroup!==null)return
   const a=armX
   shape(cloth(skin,a-14,a+14),`M${a-13} 135 H${a+13} Q${a+10} 176 ${a+13} 203 Q${a+11} 246 ${a+8} 288 Q${a+16} 303 ${a+10} 320 Q${a+7} 331 ${a+3} 327 L${a-1} 323 L${a-5} 316 L${a-7} 305 L${a-10} 312 Q${a-16} 311 ${a-8} 289 L${a-13} 213 Q${a-10} 181 ${a-13} 135Z`)
   seam(`M${a+4} 324 l3 -14 M${a} 320 l2 -12`)
  })
  if(onlyGroup===null||onlyGroup===1){
  shape(cloth(pants,-thigh,thigh),`M${-thigh} 242 H${thigh} V255 H${-thigh}Z`)
  seam(`M${1-thigh} 254 H${thigh-1}`)
  if(!back)seam('M0 255 V302')
  }
  function sleeves(color,long,rolled=false){
   const end=long?rolled?224:294:shirt===2?186:169
   const rib=long?12:6
   mirror(()=>{
    const a=armX
    const sleeve=`M${shoulder-13} 105 Q${a+10} 109 ${a+14} 137 Q${a+18} 160 ${a+15} ${end} Q${a} ${end+4} ${a-15} ${end} Q${a-12} 171 ${shoulder-4} 156Z`
    shape(cloth(color,a-15,a+15),sleeve)
    edge(`M${a+12} 146 Q${a+6} 159 ${a-9} 170 Q${a+9} 165 ${a+12} 146Z`)
    if(long){
     edge(`M${a-12} 184 Q${a+1} 205 ${a+14} 198 Q${a} 214 ${a-12} 194Z`)
     edge(`M${a+14} ${end-32} Q${a} ${end-30} ${a-10} ${end-22} Q${a+1} ${end-24} ${a+14} ${end-23}Z`)
    }
    edge(`M${a-15} ${end-rib} H${a+15} V${end} Q${a} ${end+4} ${a-15} ${end}Z`)
    seam(`M${a-15} ${end-rib} Q${a} ${end-rib+4} ${a+15} ${end-rib}`)
   })
  }
  if(onlyGroup===1||onlyGroup===2)return
  if(!outer)sleeves(top,shirt===1||shirt===3,shirt===1&&settings[0]?.roll)
  if(onlyGroup!==3){
  const waist=tuck?thigh-2:topWidth
  if(outer){
   ctx.save()
   ctx.clip(new Path2D(`M${-shoulder+3} 76 H${shoulder-3} V${jacketHem} H${-shoulder+3}Z M-130 ${jacketHem} H130 V600 H-130Z`))
  }
  const topShape=`M-16 88 Q0 101 16 88 L${topWidth} 105 L${topWidth-4} 157 L${waist} ${hem} H${-waist} L${4-topWidth} 157 L${-topWidth} 105Z`
  shape(cloth(top,-topWidth,topWidth),topShape)
  ctx.save()
  ctx.clip(new Path2D(topShape))
  mirror(()=>{
   edge(`M${topWidth} 149 Q34 173 9 185 Q40 177 ${topWidth} 164Z`)
   edge(`M${waist} ${hem-53} Q25 ${hem-19} 5 ${hem-22} Q30 ${hem-12} ${waist} ${hem-39}Z`)
  })
  ctx.restore()
  if(!tuck){
   edge(`M${-waist} ${hem-6} H${waist} V${hem} H${-waist}Z`)
   seam(`M${-waist} ${hem-6} H${waist}`)
  }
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
  if(outer)ctx.restore()
  }
  if(outer){
   sleeves(coat,true)
   const gap=back||settings[3]?.close?0:23
   const w=shoulder
   const lower=jacket===1?w-6:jacket===2?w+5:w
   if(onlyGroup===3){
    shape(cloth(coat,-w,w),`M-20 90 Q0 102 20 90 L${w-3} 110 L${lower-2} ${jacketHem} H${2-lower} L${3-w} 110Z`)
    edge(`M-20 90 Q0 102 20 90 L${w-3} 110 L${lower-2} ${jacketHem} H${2-lower} L${3-w} 110Z`)
   }
   mirror(()=>{
    const panel=`M${gap?16:0} 87 Q${w-10} 100 ${w} 104 Q${w+2} 127 ${w-4} 157 Q${w-7} 213 ${lower} ${jacketHem} Q${lower-20} ${jacketHem+3} ${gap} ${jacketHem} L${gap?17:0} 123Z`
    shape(cloth(coat,0,w),panel)
    ctx.save()
    ctx.clip(new Path2D(panel))
    edge(`M${w} 150 Q42 188 22 191 Q46 189 ${w} 164Z`)
    edge(`M${w} ${jacketHem-48} Q41 ${jacketHem-27} 26 ${jacketHem-30} Q41 ${jacketHem-20} ${w} ${jacketHem-36}Z`)
    if(!back)seam(`M${gap+4} 126 L${gap+5} ${jacketHem-3}`)
    if(jacket===0){
     seam(`M0 122 Q42 139 ${w} 128 M46 175 L${w-13} ${jacketHem-9}`)
     if(!back)edge('M29 145 H49 V154 H29Z')
    }
    ctx.restore()
    if(!back&&jacket===0){
     shape(cloth(coat,10,40),'M15 87 L35 94 L23 116 L14 104Z')
     seam('M35 95 L23 116 L14 104')
    }
    edge(`M${gap} ${jacketHem-10} H${lower} V${jacketHem} Q${lower-20} ${jacketHem+3} ${gap} ${jacketHem}Z`)
    seam(`M${gap} ${jacketHem-10} H${lower}`)
    if(!back){
     if(jacket===0){
      seam('M29 145 H49 V168 L39 174 L29 168Z')
      shape('#d1b98a','M37 149 h4 v4 h-4Z')
     }
     if(jacket===1)seam('M32 216 L49 198')
     if(jacket===2)edge('M16 87 L38 100 L19 142 L32 131 L20 171Z')
    }
   })
   if(back)seam(`M-16 88 Q0 105 16 88`)
   if(!gap&&!back)seam(`M0 99 V${jacketHem}`)
  }
 }
 return {canvas,paint,showBack}
}

// Reuse the same garment outlines in the wardrobe, without the body or other layers.
function garmentPreview(group,cut,color){
 const sheet=document.createElement('canvas')
 const bounds=[[79,298],[235,537],[485,572],[84,359]][group]
 const span=Math.max(220,bounds[1]-bounds[0])
 const center=(bounds[0]+bounds[1])/2
 sheet.width=520
 sheet.height=1200
 const model=createMannequin(sheet,group)
 const colors=Array.from({length:4},()=>[color,color])
 const cuts=[0,0,0,0]
 cuts[group]=cut
 model.paint([0,0,0,Number(group===3)],colors,{},cuts)
 const image=document.createElement('canvas')
 image.width=image.height=192
 const size=group===2?180:group===1&&cut===4?190:span+8
 const y=group===1&&cut===4?319:center
 image.getContext('2d').drawImage(sheet,260-size,2*y-size,size*2,size*2,0,0,192,192)
 return image.toDataURL()
}
