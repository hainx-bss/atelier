// Weave tiles are transparent yarn over the garment colour, so one base colour drives the whole cloth.
// `repeat` is the pattern period in mannequin units (about 3 mm each).
const textileRepeats={pinstripe:8,stripe:14,check:16,gingham:10,tartan:34,herringbone:14}
const textileTiles=new Map()
function textileTile(style,color,zoom=1){
 if(!Object.hasOwn(textileRepeats,style))return null
 const key=style+':'+color+':'+zoom
 if(textileTiles.has(key))return textileTiles.get(key)
 const [r,g,b]=color.slice(1).match(/../g).map(hex=>parseInt(hex,16))
 const luma=.2126*r+.7152*g+.0722*b
 const light=luma>140
 // Dark thread on pale cloth, pale thread on deep cloth; warm cloth takes a brown thread.
 const yarn=light?(r-b>28?'#4a2e1d':'#1f3254'):'#f6efdf'
 // Full strength looks harsh at both ends of the lightness scale.
 const strength=luma>225?.88:luma<45?.78:1
 const size=textileRepeats[style]
 const tile=document.createElement('canvas')
 tile.width=tile.height=Math.round(size*zoom*2)
 tile.units=size*zoom
 const ink=tile.getContext('2d')
 ink.scale(tile.width/size,tile.height/size)
 function paint(tone,opacity){
  ink.fillStyle=ink.strokeStyle=tone
  ink.globalAlpha=Math.min(1,opacity*strength)
 }
 // A band that crosses the tile edge wraps, keeping the repeat seamless.
 function band(start,width,opacity,axis='both',tone=yarn){
  paint(tone,opacity)
  for(const at of [start-size,start,start+size]){
   if(axis!=='horizontal')ink.fillRect(at,0,width,size)
   if(axis!=='vertical')ink.fillRect(0,at,size,width)
  }
 }
 switch(style){
  case 'pinstripe':
   band(-.55,1.1,.62,'vertical')
   break
  case 'stripe':
   band(4,6,light?.74:.66,'horizontal')
   break
  case 'check':
   band(-.6,1.2,.55,'vertical')
   band(-.6,1.2,.55,'horizontal')
   break
  case 'gingham':
   band(0,5,light?.4:.27,'vertical')
   band(0,5,light?.4:.27,'horizontal')
   break
  case 'tartan':
   band(-7,14,light?.24:.38,'vertical','#0b1220')
   band(-7,14,light?.24:.38,'horizontal','#0b1220')
   band(12,7,light?.2:.15,'vertical')
   band(12,7,light?.2:.15,'horizontal')
   band(9,1,.55)
   band(21,1,.55)
   band(26,1.4,.85,'both',light?'#94333a':'#dcae55')
   break
  case 'herringbone':
   paint(yarn,.06)
   ink.fillRect(size/2,0,size/2,size)
   paint(yarn,light?.44:.27)
   ink.lineWidth=1.3
   for(const [left,fall] of [[0,-1],[size/2,1]]){
    ink.save()
    ink.beginPath()
    ink.rect(left+.25,0,size/2-.5,size)
    ink.clip()
    ink.beginPath()
    for(let y=-12;y<=size+12;y+=3){
     ink.moveTo(left,y)
     ink.lineTo(left+size/2,y+fall*size/2)
    }
    ink.stroke()
    ink.restore()
   }
 }
 textileTiles.set(key,tile)
 return tile
}

// Orthographic garment patterns. Shared anchors keep every layer aligned.
function createMannequin(canvas,onlyGroup=null){
 const ctx=canvas.getContext('2d')
 let back=false
 let look
 // One canvas pattern per tile; only its transform changes between cut pieces.
 const prints=new WeakMap()
 function showBack(value){
  back=value
  render()
 }
 function paint(selection,colors,settings,cuts,patterns=[]){
  look={selection,colors,settings,cuts,patterns}
  render()
 }
 function render(){
  const {selection,colors,settings,cuts,patterns}=look
  const [top,pants,shoes,coat,knitColor]=selection.map((v,g)=>colors[g]?.[v])
  const [shirt,trouser,shoe,jacket]=cuts
  const level=(g,key)=>Math.max(-2,Math.min(2,Number(settings[g]?.[key])||0))
  const width=g=>level(g,'width')
  const length=g=>level(g,'length')
  const outer=selection[3]!==0
  const tuck=settings[0]?.tuck
  const short=trouser===4
  const cuff=!short&&settings[1]?.cuff
  const skin='#d5b69d'
  const buttonDown=[1,4,5,6].includes(shirt)
  const rollable=[1,4,5].includes(shirt)
  // Mid layer cut: 0 crew, 1 V neck, 2 cardigan, 3 vest, 4 quarter zip, 5 overshirt; null when not worn.
  const mid=selection[4]?cuts[4]||0:null
  const sleeved=mid!==null&&mid!==3
  const midHem=[270,270,278,266,270,284][mid]+length(4)*11
  const ownHem=tuck?248:(buttonDown?283:276)+length(0)*12
  // Only a sliver of a long shirt shows under the mid layer.
  const hem=mid===null?ownHem:Math.min(ownHem,midHem+11)
  const jacketHem=[284,258,354,265,271,290,303][jacket]+length(3)*12
  const topWidth=52+width(0)*4+(shirt===3?3:0)
  const jacketWidth=59+width(3)*4+([4,5].includes(jacket)?4:0)
  const shoulder=outer?61+width(3)*1.5:57+width(0)*1.5
  // The elbows and wrists stay fixed when the garment gains ease.
  const armX=76
  const midShoulder=outer?shoulder:Math.max(shoulder,57+width(4)*1.5)+2
  // A coat cut close still has to cover what is worn under it.
  const midWidth=outer?Math.min(53+width(4)*3.5,jacketWidth-7):53+width(4)*3.5
  // The chest follows the body width, so a wide shirt underneath cannot turn the sweater into an hourglass.
  const midChest=Math.min(midShoulder-3,midWidth+4)
  const legX=32
  const bottom=short?379+length(1)*12:534+length(1)*7-(cuff?16:0)
  const legWidth=[21,17,20,26,24][trouser]+width(1)*1.8
  const thigh=49+width(1)*1.6
  const shoeWidth=17+width(2)*1.4
  const toe=64+length(2)*4
  ctx.setTransform(2,0,0,2,260,0)
  ctx.clearRect(-130,0,260,600)
  function shape(color,path){
   ctx.fillStyle=color
   ctx.fill(new Path2D(path))
  }
  // Pale and dark side of the cloth, shared by the base colour and the shading over a print.
  const folds=[[0,-.19],[.18,-.04],[.38,.09],[.62,0],[.83,-.06],[1,-.24]]
  const printed=group=>Object.hasOwn(textileRepeats,patterns[group])
  // `anchor` pins the repeat to the body, so fit changes reveal cloth instead of stretching it.
  // `angle` is the grain of the cut piece; `shift` offsets a folded or separately cut piece.
  function fabric(group,fill,path,angle=0,anchor=[0,88],shift=0){
   shape(fill,path)
   if(!printed(group))return
   // Wardrobe thumbnails use a coarser repeat that survives being scaled down.
   const zoom=group===2?(onlyGroup===null?.65:1):onlyGroup===null?1:1.55
   const tile=textileTile(patterns[group],colors[group][selection[group]],zoom)
   let print=prints.get(tile)
   if(!print)prints.set(tile,print=ctx.createPattern(tile,'repeat'))
   print.setTransform(new DOMMatrix()
    .translate(anchor[0],anchor[1])
    .rotate(angle)
    .translate(shift*tile.units,shift*tile.units)
    .scale(tile.units/tile.width))
   ctx.save()
   if(group===2)ctx.globalAlpha=.6
   shape(print,path)
   ctx.restore()
   if(!fill.range)return
   const shade=ctx.createLinearGradient(fill.range[0],0,fill.range[1],0)
   for(const [at,n] of folds)shade.addColorStop(at,n<0?`rgba(9,15,28,${-n*.8})`:`rgba(255,255,255,${n*.7})`)
   shape(shade,path)
  }
  function cloth(color,x1,x2){
   const fill=ctx.createLinearGradient(x1,0,x2,0)
   fill.range=[x1,x2]
   function tint(n){
    const channels=color.slice(1).match(/../g).map(c=>parseInt(c,16))
    return 'rgb('+channels.map(c=>Math.round(n>0?c+(255-c)*n:c*(1+n))).join(',')+')'
   }
   for(const [at,n] of folds)fill.addColorStop(at,tint(n))
   return fill
  }
  function highlight(path){
   shape('#ffffff18',path)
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
    draw(side)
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
  mirror(side=>{
   if(onlyGroup===null){
    const exposed=short?'M12 310 H48 Q48 375 44 402 C46 418 51 441 44 470 Q40 503 40 541 H22 Q23 495 16 457 Q12 433 18 403Z':'M22 469 H42 L40 541 H23Z'
    shape(cloth(skin,10,51),exposed)
   }
   if(onlyGroup===null||onlyGroup===2){
   const high=shoe>=2
   const upper=shoe===3?487:high?508:529
   const heel=legX-shoeWidth
   const outside=legX+shoeWidth
   const tip=back?outside:toe
   const sole=shoe===1||shoe===3?'#36342f':'#e9e7e2'
   const leather=cloth(shoes,heel,tip)
   const upperPath=`M${heel} ${upper} Q32 ${upper+6} ${outside} ${upper} L${outside} 534 C${outside+1} 544 ${tip+2} 545 ${tip} 559 Q36 565 ${heel} 560 Q${heel-2} 552 ${heel} ${upper}Z`
   fabric(2,leather,upperPath,0,[legX,upper])
   shape(sole,`M${heel} 557 Q35 562 ${tip} 556 L${tip} 563 Q${tip-4} 570 ${heel+1} 566Z`)
   seam(`M${heel} 557 Q35 562 ${tip} 556`)
   if(back&&printed(2)){
    // Solid collar binding and heel counter keep a printed shoe from reading as a sock.
    ctx.save()
    ctx.clip(new Path2D(upperPath))
    const counter=`M${heel+3} 570 V552 Q${legX} 534 ${outside-3} 552 V570Z`
    shape(leather,`M${heel-3} ${upper} H${outside+3} V${upper+9} H${heel-3}Z`)
    shape(leather,counter)
    seam(`M${heel-1} ${upper+9} H${outside+1}`)
    seam(counter)
    ctx.restore()
   }
   if(!back){
    if(printed(2)){
     // Toe cap and lace panel are separate solid pieces.
     ctx.save()
     ctx.clip(new Path2D(upperPath))
     const cap=`M${tip-17} 570 Q${tip-15} 549 ${tip+4} 548 V570Z`
     shape(leather,cap)
     seam(cap)
     if(shoe!==1)shape(leather,`M25 ${upper} L37 ${upper+3} L45 548 L32 552Z`)
     ctx.restore()
    }
    seam(`M${heel+3} 537 Q32 555 ${tip-2} 553`)
    if(shoe===1){
     if(printed(2))shape(leather,`M${heel+4} 538 L${outside} 537 L${outside+3} 543 H${heel+4}Z`)
     highlight(`M${heel+4} 538 L${outside} 537 L${outside+3} 543 H${heel+4}Z`)
    }else{
     for(let y=538;y<=549;y+=4)seam(`M${27+(y-538)*.6} ${y} l14 -3`)
     edge(`M${heel} 539 L25 544 L33 556 L${heel} 553Z`)
    }
   }
   }
   if(onlyGroup===null||onlyGroup===1){
   const inner=legX-legWidth
   const outerLeg=legX+legWidth
   const knee=trouser===3?legWidth:Math.max(19,legWidth+2)
   const pantPath=short
    ?`M0 242 H${thigh} Q${thigh+6} 274 ${thigh+5} 310 L${outerLeg} ${bottom} Q32 ${bottom+4} ${inner} ${bottom} L0 306Z`
    :`M0 242 H${thigh} Q${thigh+7} 271 ${thigh+6} 303 C${thigh+5} 349 ${32+knee} 373 ${32+knee} 407 Q${outerLeg+3} 425 ${outerLeg} ${bottom-22} L${outerLeg+1} ${bottom-10} L${outerLeg} ${bottom} Q32 ${bottom+5} ${inner} ${bottom} L${inner+1} ${bottom-14} Q${inner-1} 458 ${32-knee} 410 Q${32-knee-2} 347 0 306Z`
   fabric(1,cloth(pants,inner,outerLeg),pantPath,-1.5,[legX,242])
   ctx.save()
   ctx.clip(new Path2D(pantPath))
   shape('#101a2310',`M0 293 Q20 301 45 289 Q25 304 12 303 L19 366 L0 320Z`)
   shape('#ffffff0c',`M${thigh} 286 Q36 303 18 315 Q37 312 ${thigh} 291Z`)
   if(!short){
    const kneeY=side===1?402:391
    edge(`M${outerLeg} ${kneeY} q-9 9 -27 11 q14 3 27 -5Z`)
    shape('#ffffff0c',`M${inner} ${kneeY+21} q9 -7 26 -9 q-11 5 -26 11Z`)
    edge(`M${inner} ${bottom-32} Q34 ${bottom-12} ${outerLeg} ${bottom-21} Q30 ${bottom-8} ${inner} ${bottom-18}Z`)
    shape('#ffffff10',`M${inner} ${bottom-9} Q32 ${bottom-22} ${outerLeg} ${bottom-15} Q33 ${bottom-14} ${inner} ${bottom-5}Z`)
   }
   ctx.restore()
   if(short)seam(`M${inner} ${bottom-6} Q32 ${bottom-2} ${outerLeg} ${bottom-6}`)
   if(cuff&&printed(1)){
    // The turn-up is folded cloth, so its repeat breaks from the leg.
    ctx.save()
    ctx.clip(new Path2D(pantPath))
    fabric(1,cloth(pants,inner,outerLeg),`M${inner-2} ${bottom-13} H${outerLeg+3} V${bottom+6} H${inner-2}Z`,-1.5,[legX,242],.5)
    ctx.restore()
    seam(`M${inner} ${bottom-13} H${outerLeg}`)
   }
   if(cuff)edge(`M${inner} ${bottom-13} H${outerLeg} V${bottom} H${inner}Z`)
   if(trouser===0)seam(`M32 321 V${bottom-5}`)
   if(trouser===2){
    seam(`M${thigh-5} 269 L${outerLeg-4} ${bottom-3}`)
    if(back)seam('M12 267 H42 V293 L27 302 L12 293Z')
   }
   if(!back)seam(`M${thigh-6} 253 Q${thigh-11} 278 28 279`)
   }
   if(onlyGroup!==null)return
   shape(cloth(skin,armX-14,armX+14),'M55 131 Q78 122 82 155 L87 206 C93 225 84 260 83 287 Q92 305 84 320 Q80 331 77 327 L73 323 L70 314 L69 303 Q65 318 62 309 L68 287 Q69 257 62 222 L60 192Z')
   seam('M79 325 Q83 320 83 308 M74 322 L77 307 M68 288 Q75 291 82 288')
  })
  if(onlyGroup===null||onlyGroup===1){
  fabric(1,cloth(pants,-thigh,thigh),`M${-thigh} 242 H${thigh} V255 H${-thigh}Z`,0,[0,242])
  seam(`M${1-thigh} 254 H${thigh-1}`)
  if(!back)seam('M0 255 V302')
  }
  function sleeves(color,long,rolled=false){
   const end=long?rolled?224:294:shirt===6?195:shirt===2?186:169
   const rib=long?(outer&&[1,3,4].includes(jacket)?17:12):6
   mirror(()=>{
    const a=armX
    const ease=width(outer?3:0)*1.5+(outer&&jacket===4?2:0)
    const endWidth=(rolled?15:long?12:17)+ease
    const left=a-endWidth,right=a+endWidth
    const crown=Math.max(84,shoulder+23+ease)
    const sleeve=rolled
     ?`M${shoulder-12} 102 Q${crown-5} 104 ${crown} 138 L${right+1} 207 L${right} 224 Q76 228 ${left} 224 L${left-1} 208 L${shoulder-6} 151Z`
     :long
     ?`M${shoulder-12} 102 Q${crown-5} 104 ${crown} 138 L${a+15+ease} 204 Q${a+19+ease} 216 ${a+15+ease} 229 L${right+2} ${end-rib} L${right} ${end} Q76 ${end+4} ${left} ${end} L${left-3} ${end-rib} L${a-17-ease} 211 L${shoulder-6} 151Z`
     :`M${shoulder-12} 101 Q${crown-4} 102 ${crown} 130 L${right} ${end-5} Q73 ${end+3} ${left-4} ${end} L${shoulder-9} 146Z`
    const group=outer?3:0
    const grain=long?-4:-9
    fabric(group,cloth(color,a-18,a+17),sleeve,grain,[70,88])
    ctx.save()
    ctx.clip(new Path2D(sleeve))
    edge('M50 115 Q65 141 83 146 Q68 145 60 139 L64 210 L47 186Z')
    highlight('M70 113 Q82 136 79 176 L74 139Z')
    if(long){
     edge('M56 178 Q70 208 92 199 Q76 211 58 199 L76 218 L58 211Z')
     highlight('M60 221 Q76 206 95 208 L88 213 Q73 213 60 221Z')
     edge(`M94 ${end-34} Q73 ${end-25} 64 ${end-32} Q78 ${end-18} 93 ${end-27}Z`)
    }
    if(long&&printed(group)){
     const band=`M48 ${end-rib} Q76 ${end-rib+4} 100 ${end-rib-3} V${end+8} H48Z`
     // Knit and elastic cuffs are solid; a woven cuff or a rolled sleeve is cut across the grain.
     if(outer?[1,3,4].includes(jacket):shirt===3||shirt===7)shape(cloth(color,a-18,a+17),band)
     else fabric(group,cloth(color,a-18,a+17),band,90+grain,[a,end],.5)
    }
    edge(`M48 ${end-rib} H100 V${end+4} H48Z`)
    seam(`M48 ${end-rib} Q76 ${end-rib+4} 98 ${end-rib-3}`)
    ctx.restore()
   })
  }
  // Ribbing is a solid knit trim: two-tone ticks read on pale and dark yarn alike.
  function ribs(path,x1,x2,y1,y2){
   ctx.save()
   ctx.clip(new Path2D(path))
   shape(cloth(knitColor,-midWidth,midWidth),`M${x1} ${y1} H${x2} V${y2} H${x1}Z`)
   for(let x=x1+1.5;x<x2;x+=3.2){
    shape('#08101c38',`M${x} ${y1} h1.1 V${y2} h-1.1Z`)
    shape('#ffffff20',`M${x+1.1} ${y1} h.8 V${y2} h-.8Z`)
   }
   ctx.restore()
   seam(`M${x1} ${y1} H${x2}`)
  }
  function band(path,size){
   const line=new Path2D(path)
   ctx.save()
   ctx.lineWidth=size+1.6
   ctx.strokeStyle='#131b2670'
   ctx.stroke(line)
   ctx.lineWidth=size
   ctx.strokeStyle=knitColor
   ctx.stroke(line)
   ctx.setLineDash([1.1,2.1])
   ctx.strokeStyle='#08101c42'
   ctx.stroke(line)
   ctx.lineDashOffset=-1.1
   ctx.strokeStyle='#ffffff26'
   ctx.stroke(line)
   ctx.restore()
  }
  function button(x,y){
   const pale=parseInt(knitColor.slice(3,5),16)>140
   shape(pale?'#75604b':'#d8ccb6',`M${x-2.3} ${y} a2.3 2.3 0 1 0 4.6 0 a2.3 2.3 0 1 0 -4.6 0`)
   seam(`M${x-2.3} ${y} a2.3 2.3 0 1 0 4.6 0 a2.3 2.3 0 1 0 -4.6 0`)
  }
  function midSleeves(){
   const knit=mid!==5
   const a=armX
   const ease=width(4)*1.5
   const end=knit?290:293
   const rib=knit?15:13
   const endWidth=(knit?12.5:12)+ease*.6
   const left=a-endWidth,right=a+endWidth
   const crown=Math.max(84,midShoulder+23+ease)
   mirror(()=>{
    if(knit&&[1,4,5,7].includes(shirt)){
     const peek=`M${a-10.5} ${end-6} H${a+10.5} L${a+10} ${end+4} Q${a} ${end+7.5} ${a-10} ${end+4}Z`
     fabric(0,cloth(top,a-12,a+12),peek,-9,[a,end])
     seam(peek)
    }
    const sleeve=`M${midShoulder-12} 102 Q${crown-5} 104 ${crown} 138 L${a+15+ease} 204 Q${a+19+ease} 216 ${a+15+ease} 229 L${right+2} ${end-rib} L${right-(knit?1:0)} ${end} Q76 ${end+3} ${left+(knit?1:0)} ${end} L${left-(knit?3:2)} ${end-rib} L${a-17-ease} 211 L${midShoulder-6} 151Z`
    fabric(4,cloth(knitColor,a-18,a+17),sleeve,-4,[70,88])
    ctx.save()
    ctx.clip(new Path2D(sleeve))
    edge('M50 115 Q65 141 83 146 Q68 145 60 139 L64 210 L47 186Z')
    highlight('M70 113 Q82 136 79 176 L74 139Z')
    edge('M56 178 Q70 208 92 199 Q76 211 58 199 L76 218 L58 211Z')
    highlight('M60 221 Q76 206 95 208 L88 213 Q73 213 60 221Z')
    edge(`M94 ${end-34} Q73 ${end-25} 64 ${end-32} Q78 ${end-18} 93 ${end-27}Z`)
    ctx.restore()
    if(knit)ribs(sleeve,left-4,right+4,end-rib,end+6)
    else{
     ctx.save()
     ctx.clip(new Path2D(sleeve))
     const turn=`M48 ${end-rib} H100 V${end+8} H48Z`
     if(printed(4))fabric(4,cloth(knitColor,a-18,a+17),turn,86,[a,end],.5)
     edge(turn)
     seam(`M48 ${end-rib} H100`)
     ctx.restore()
     button(a+5,end-6)
    }
    seam(sleeve)
   })
  }
  function midLayer(){
   const w=midWidth,S=midShoulder,c=midChest
   const open=(mid===2||mid===5)&&!back&&!settings[4]?.close
   const knit=mid!==5
   const inset=knit?3:0
   const armpit=mid===3?166:155
   // Vest shoulders are narrow straps that leave the inner sleeve free.
   const shoulderLine=s=>mid===3
    ?`Q${s*30} 93 ${s*43} 99 Q${s*40} 143 ${s*c} ${armpit}`
    :`Q${s*36} 94 ${s*S} 104 L${s*c} ${armpit}`
   const side=s=>`${shoulderLine(s)} Q${s*(w-5)} 205 ${s*w} ${midHem-15} L${s*(w-inset)} ${midHem}`
   // Front edge or neckline, as the right half from the neck point down.
   const neck=back?'M-20 87 Q0 101 20 87'
    :mid===0?'M-21 87 Q0 123 21 87'
    :mid===4?'M-19 87 L0 119 L19 87'
    :mid===2?'M-21 87 Q-15 126 0 163 Q15 126 21 87'
    :mid===5?'M-19 87 L0 124 L19 87'
    :'M-21 87 L0 141 L21 87'
   const gap=mid===2?8:10
   const front=s=>mid===2
    ?`L${s*gap} ${midHem} L${s*gap} 166 Q${s*18} 124 ${s*21} 87`
    :`L${s*gap} ${midHem} L${s*gap} 154 L${s*19} 87`
   const n=back?20:mid===4||mid===5?19:21
   const up=neck.replace(/^M\S+ \S+ /,'')
   const body=open
    ?[1,-1].map(s=>`M${s*n} 87 ${side(s)} Q${s*w/2} ${midHem+3} ${s*gap} ${midHem} ${front(s)}Z`).join(' ')
    :`M${n} 87 ${side(1)} Q0 ${midHem+4} ${inset-w} ${midHem} L${-w} ${midHem-15} Q${5-w} 205 ${-c} ${armpit} ${mid===3?`Q-40 143 -43 99 Q-30 93 ${-n} 87`:`L${-S} 104 Q-36 94 ${-n} 87`} ${up}Z`
   if(onlyGroup===4){
    // Seen through the neck and an open front: the inside, which is never printed.
    const inner=mid===3?38:c
    const lining=`M-20 86 Q0 94 20 86 L${inner} 112 L${w-4} ${midHem-2} H${4-w} L${-inner} 112Z`
    shape(cloth(knitColor,-w,w),lining)
    edge(lining)
    edge(lining)
   }
   if(sleeved&&!outer)midSleeves()
   fabric(4,cloth(knitColor,-w,w),body)
   ctx.save()
   ctx.clip(new Path2D(body))
   mirror(()=>{
    edge(`M${c} 138 Q45 151 19 159 Q39 157 45 152 Q32 169 23 173 L${c} 161Z`)
    highlight(`M${w-4} 195 Q29 222 15 224 L${w} 207Z`)
    edge(`M${w} ${midHem-53} Q25 ${midHem-19} 5 ${midHem-22} Q30 ${midHem-12} ${w} ${midHem-39}Z`)
   })
   ctx.restore()
   if(mid===0&&!back&&(buttonDown||shirt===2)&&shirt!==5&&onlyGroup!==4){
    // The collar points are tucked under the neckline.
    mirror(()=>{
     const collar='M15.5 86 L20 92 L10 101 L1 99Z'
     fabric(0,cloth(top,0,30),collar,32,[16,86])
     seam(collar)
    })
   }
   mirror(s=>{
    if(mid!==3)seam(`M${S-7} 102 Q${c-9} 128 ${c} ${armpit} Q${w-3} 180 ${w-3} 200`)
    seam(`M${n} 87 ${side(1)}`)
   })
   if(knit){
    ribs(body,-w-2,w+2,midHem-15,midHem+6)
   }else{
    seam(`M${-w} ${midHem-6} Q0 ${midHem-2} ${w} ${midHem-6}`)
    if(back)seam(`M${-c} 128 Q0 138 ${c} 128 M0 135 V${midHem-7}`)
   }
   if(mid===3){
    mirror(()=>band(`M43 100 Q40 143 ${c-2} ${armpit}`,5))
    band(neck,6)
   }else if(mid===0||mid===1||back&&mid<3){
    band(neck,mid===0?7:6)
   }else if(mid===2){
    if(open){
     for(const s of [-1,1])band(`M${s*21} 87 Q${s*18} 124 ${s*(gap+3)} 166 L${s*(gap+3)} ${midHem}`,7)
    }else{
     band(neck,7)
     band(`M0 162 V${midHem}`,9)
    }
    const x=open?-gap-3:0
    for(let y=open?172:171;y<midHem-4;y+=23)button(x,y)
    if(open)for(let y=172;y<midHem-4;y+=23)seam(`M${gap+3} ${y-3} v6`)
    mirror(()=>{
     seam(`M22 ${midHem-45} H42`)
     edge(`M22 ${midHem-45} H42 v3 H22Z`)
    })
   }else if(mid===4){
    if(back){
     band('M-20 85 Q0 98 20 85',10)
    }else{
     const zip=165
     shape(cloth(knitColor,-7,7),`M-4.5 117 H4.5 V${zip} H-4.5Z`)
     seam(`M-4.5 119 V${zip} H4.5 V119`)
     seam(`M0 119 V${zip-3}`)
     mirror(()=>{
      const flap='M16 80 Q26 85 31 97 L25 112 L1 120 Q13 105 16 80Z'
      shape(cloth(knitColor,0,30),flap)
      edge('M16 80 Q13 105 1 120 L9 118 Q19 103 21 84Z')
      ctx.save()
      ctx.clip(new Path2D(flap))
      band('M31 97 L25 112 L1 120',9)
      ctx.restore()
      seam(flap)
     })
     shape('#c4c7ca',`M-1.6 118 h3.2 l.8 11 h-4.8Z`)
     seam('M-1.6 118 h3.2 l.8 11 h-4.8Z')
    }
   }else if(back){
    const collar='M-21 84 Q0 93 21 84 L25 95 Q0 106 -25 95Z'
    fabric(4,cloth(knitColor,-25,25),collar,90,[0,84])
    edge(collar)
    seam(collar)
   }else{
    const x=open?gap:-4
    if(open){
     seam(`M${gap+8} 148 V${midHem} M${-gap-8} 148 V${midHem}`)
    }else{
     seam(`M-4 124 V${midHem} M4 124 V${midHem}`)
    }
    for(let y=open?163:135;y<midHem-6;y+=27){
     button(open?-gap-4:0,y)
     if(open)seam(`M${x+4} ${y-3} v6`)
    }
    mirror(()=>{
     const pocket='M19 142 H45 V174 L32 179 L19 174Z'
     fabric(4,cloth(knitColor,19,45),pocket,0,[32,142])
     seam(pocket)
     const flap='M19 142 H45 V151 L32 156 L19 151Z'
     edge(flap)
     seam(flap)
     highlight('M19 142 H45 v1.5 H19Z M19 151 L32 156 L45 151 v1.4 L32 157.4 L19 152.4Z')
     button(32,150)
     const collar='M17 83 L36 97 L29 120 L15 104Z'
     fabric(4,cloth(knitColor,10,36),collar,28,[17,83])
     highlight(collar)
     seam(collar)
     seam('M33 100 L28 113')
    })
   }
  }
  if(onlyGroup===1||onlyGroup===2)return
  if(!outer&&!sleeved&&onlyGroup!==4)sleeves(top,rollable||shirt===3||shirt===7,rollable&&settings[0]?.roll)
  function coatClip(){
   ctx.clip(new Path2D(`M${-shoulder+3} 76 H${shoulder-3} V${jacketHem} H${-shoulder+3}Z M-130 ${jacketHem} H130 V600 H-130Z`))
  }
  if(onlyGroup!==3&&onlyGroup!==4){
  const waist=tuck?thigh:topWidth
  if(outer){
   ctx.save()
   coatClip()
  }
  if(mid!==null){
   ctx.save()
   // A wide shirt stays inside the mid layer's sides; a vest leaves its shoulders showing.
   const w=midWidth,c=midChest
   const reach=mid===3?100:midShoulder
   const armpit=mid===3?166:155
   const under=mid===3?armpit:104
   ctx.clip(new Path2D(`M${-reach} 40 H${reach} V${under} L${c} ${armpit} Q${w-5} 205 ${w-2} ${midHem-15} L${w-3} 600 H${3-w} L${2-w} ${midHem-15} Q${5-w} 205 ${-c} ${armpit} L${-reach} ${under}Z`))
  }
  const chest=shoulder-3
  const neck=shirt===8&&!back?'L0 118 L16 88':'Q0 108 16 88'
  const topShape=`M-16 88 ${neck} Q34 96 ${shoulder} 104 L${chest} 155 Q${waist-5} 202 ${waist} ${hem-9} L${waist-1} ${hem} Q0 ${hem+5} ${1-waist} ${hem} L${-waist} ${hem-9} Q${5-waist} 202 ${-chest} 155 L${-shoulder} 104 Q-34 96 -16 88Z`
  fabric(0,cloth(top,-topWidth,topWidth),topShape)
  ctx.save()
  ctx.clip(new Path2D(topShape))
  mirror(()=>{
   edge(`M${chest} 138 Q45 151 19 159 Q39 157 45 152 Q32 169 23 173 L${chest} 161Z`)
   highlight(`M${waist-4} 195 Q29 222 15 224 L${waist} 207Z`)
   edge(`M${waist} ${hem-53} Q25 ${hem-19} 5 ${hem-22} Q30 ${hem-12} ${waist} ${hem-39}Z`)
  })
  ctx.restore()
  // A pinstriped shirt has its back yoke cut across the grain.
  if(back&&buttonDown&&patterns[0]==='pinstripe'){
   fabric(0,cloth(top,-topWidth,topWidth),`M-16 88 Q0 108 16 88 Q34 96 ${shoulder} 104 L51 127 Q0 137 -51 127 L${-shoulder} 104 Q-34 96 -16 88Z`,90)
  }
  if(!tuck){
   edge(`M${-waist} ${hem-6} H${waist} V${hem} H${-waist}Z`)
   seam(`M${-waist} ${hem-6} H${waist}`)
  }
  if(tuck)seam(`M${-waist} 248 H${waist}`)
  if(buttonDown||shirt===2){
   if(!back){
    const end=buttonDown?hem:143
    if(printed(0))highlight(`M-3 100 H3 V${end} H-3Z`)
    seam(`M-3 100 V${end} M3 100 V${end}`)
    for(let y=111;y<end-4;y+=21){
     shape('#ffffffb0',`M-1.8 ${y} a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0`)
     seam(`M-1.8 ${y} a1.8 1.8 0 1 0 3.6 0`)
    }
    if(shirt===5){
     fabric(0,cloth(top,-17,17),'M-17 85 Q0 96 17 85 V95 Q0 106 -17 95Z')
     seam('M-17 95 Q0 106 17 95 M0 91 V101')
    }else{
     mirror(()=>{
      const point=shirt===4?123:shirt===6?108:115
      const collar=`M16 86 L31 95 L20 ${point} L1 100Z`
      fabric(0,cloth(top,0,30),collar,32,[16,86])
      edge(collar)
      seam(collar)
      if(shirt===4)shape('#ffffffca','M18 117 h3 v3 h-3Z')
     })
    }
    if(shirt===4||shirt===6){
     seam('M14 141 H39 V165 L27 170 L14 165Z M14 145 H39')
     edge('M14 141 H39 V145 H14Z')
    }
   }else{
    edge('M-16 88 H16 L30 104 H-30Z')
    if(buttonDown)seam('M-51 127 Q0 137 51 127 M-4 132 V148 M4 132 V148')
   }
  }else if(shirt===8&&!back){
   seam('M-20 90 L0 124 L20 90')
  }else if(shirt===3){
   fabric(0,printed(0)?cloth(top,-19,19):top,'M-19 79 H19 V103 H-19Z')
   edge('M-19 81 H19 V97 H-19Z')
  }else seam('M-18 91 Q0 110 18 91')
  if(mid!==null)ctx.restore()
  if(outer)ctx.restore()
  }
  if(mid!==null){
   ctx.save()
   if(outer){
    coatClip()
    // Only the neck may stand above the coat's shoulder line.
    ctx.clip(new Path2D(`M-17 60 H17 V90 Q${shoulder-16} 96 ${shoulder} 106 V600 H${-shoulder} V106 Q${16-shoulder} 96 -17 90Z`))
   }
   midLayer()
   ctx.restore()
  }
  if(outer){
   sleeves(coat,true)
   const zipped=back||settings[3]?.close
   const gap=zipped?0:jacket===6?13:21
   const ribbed=[1,3,4].includes(jacket)
   const w=shoulder
   const lower=ribbed?jacketWidth-6:jacket===2?jacketWidth+6:jacketWidth
   const band=ribbed?16:jacket===6?3:10
   if(onlyGroup===3){
    // Seen through an open front: the lining, which is never printed.
    const lining=`M-20 90 Q0 102 20 90 L${w-3} 110 L${lower-2} ${jacketHem} H${2-lower} L${3-w} 110Z`
    shape(cloth(coat,-w,w),lining)
    edge(lining)
    if(printed(3))edge(lining)
   }
   mirror(()=>{
    const side=ribbed
     ?`Q${lower+14} 209 ${lower+6} ${jacketHem-band-5} L${lower} ${jacketHem-band} V${jacketHem}`
     :`Q${lower-8} 213 ${lower} ${jacketHem}`
    const opening=jacket===6&&!back
     ?`L${gap} 195 L18 87`
     :`L${gap?17:0} 123`
    const panel=`M${gap||jacket===6&&!back?16:0} 87 Q${w-18} 94 ${w} 104 Q${w+2} 127 ${w-4} 157 ${side} Q${lower-20} ${jacketHem+3} ${gap} ${jacketHem} ${opening}Z`
    fabric(3,cloth(coat,0,w),panel)
    ctx.save()
    ctx.clip(new Path2D(panel))
    highlight(`M${w-3} 174 Q44 207 29 213 Q47 211 ${w} 188Z`)
    edge(`M${w} 150 Q42 188 22 191 Q46 189 ${w} 164Z`)
    edge(`M${w} ${jacketHem-48} Q41 ${jacketHem-27} 26 ${jacketHem-30} Q41 ${jacketHem-20} ${w} ${jacketHem-36}Z`)
    if(!back){
     if(jacket!==6)seam(`M${gap+4} 126 L${gap+5} ${jacketHem-3}`)
     if(jacket===3){
      const y=jacketHem-48
      edge(`M25 ${y} l23 -15 l4 7 l-23 15Z`)
      seam(`M25 ${y} l23 -15 l4 7 l-23 15Z`)
      shape('#cfbf9f',`M37 ${y-4} h3 v3 h-3Z`)
     }
     if(jacket===4){
      const y=jacketHem-59
      seam(`M38 ${y} l12 -25 M40 ${y+1} l12 -25`)
      edge('M25 136 H52 V146 L38 150 L25 146Z')
      seam('M25 136 H52 V165 L38 172 L25 165Z M25 146 L38 150 L52 146')
     }
     if(jacket===5){
      seam(`M30 209 L48 192 M27 206 L45 189 M25 ${jacketHem-15} H${lower}`)
      highlight('M0 130 Q32 147 67 130 L67 149 Q35 161 0 146Z')
     }
     if(jacket===6){
      const y=jacketHem-68
      edge(`M20 ${y} H53 v9 H20Z`)
      seam(`M20 ${y} H53 v9 H20Z M42 167 Q35 203 39 ${y}`)
     }
     if(jacket===0){
      for(let y=134;y<jacketHem-6;y+=28){
       const x=gap?19+(y-123)*4/(jacketHem-123):2
       shape('#b49970',`M${x} ${y} a1.7 1.7 0 1 0 3.4 0 a1.7 1.7 0 1 0 -3.4 0`)
      }
     }
    }
    if(jacket===0){
     seam(`M0 122 Q42 139 ${w} 128 M46 175 L${w-13} ${jacketHem-9}`)
     if(!back)edge('M29 145 H49 V154 H29Z')
    }
    if(back&&jacket===3)seam('M0 125 L23 134 L42 125 L62 133')
    if(back&&jacket===6)seam(`M0 95 V${jacketHem-33}`)
    ctx.restore()
    if(!back&&jacket===3){
     fabric(3,cloth(coat,5,30),'M17 81 L29 85 L27 104 L13 104Z')
     seam('M17 81 L29 85 L27 104 L13 104Z')
     shape('#c7b996','M18 93 h4 v4 h-4Z')
     seam('M29 94 Q48 114 56 157')
    }
    if(!back&&jacket===4){
     fabric(3,cloth(coat,8,38),'M14 84 L31 92 L34 118 L13 103Z')
     seam('M14 84 L31 92 L34 118 L13 103Z')
    }
    if(!back&&jacket===5){
     fabric(3,cloth(coat,10,49),'M13 88 Q46 69 46 102 L26 133 L17 114Z')
     seam('M14 88 Q37 81 35 106 L25 129 M29 117 V150')
     shape('#242729','M27 145 h4 v7 h-4Z')
    }
    if(!back&&jacket===6){
     const lapel=`M18 87 L37 107 L29 111 L39 117 L${gap} 195Z`
     fabric(3,cloth(coat,7,39),lapel,20,[18,87])
     edge(lapel)
     seam(lapel)
    }
    if(!back&&jacket===0){
     fabric(3,cloth(coat,10,40),'M15 87 L35 94 L23 116 L14 104Z')
     seam('M35 95 L23 116 L14 104')
    }
    // Ribbed hems are a solid knit trim.
    if(ribbed&&printed(3)){
     ctx.save()
     ctx.clip(new Path2D(panel))
     shape(cloth(coat,0,w),`M${gap} ${jacketHem-band} H${lower+2} V${jacketHem+4} H${gap}Z`)
     ctx.restore()
    }
    edge(`M${gap} ${jacketHem-band} H${lower} V${jacketHem} Q${lower-20} ${jacketHem+3} ${gap} ${jacketHem}Z`)
    seam(`M${gap} ${jacketHem-band} H${lower}`)
    if(!back){
     if(jacket===0){
      seam('M29 145 H49 V168 L39 174 L29 168Z')
      shape('#d1b98a','M37 149 h4 v4 h-4Z')
     }
     if(jacket===1)seam('M32 216 L49 198')
     if(jacket===2)edge('M16 87 L38 100 L19 142 L32 131 L20 171Z')
    }
   })
   if(back){
    seam('M-16 88 Q0 105 16 88')
    if(jacket===5){
     const hood='M-34 101 Q0 71 34 101 Q46 129 0 156 Q-46 129 -34 101Z'
     fabric(3,cloth(coat,-34,34),hood)
     seam(hood)
    }
   }else{
    if(jacket===6){
     seam('M24 150 L47 146 M24 153 L47 149')
     for(const y of [198,222])shape('#302925',`M${gap+2} ${y} h5 v5 h-5Z`)
    }
    if(!gap)seam(`M0 ${jacket===6?195:99} V${jacketHem}`)
   }
  }
 }
 return {canvas,paint,showBack}
}

// Reuse the same garment outlines in the wardrobe, without the body or other layers.
function garmentPreview(group,cut,color,pattern='plain'){
 const sheet=document.createElement('canvas')
 const bounds=[[79,298],[235,537],[485,572],[84,359],[79,298]][group]
 const span=Math.max(220,bounds[1]-bounds[0])
 const center=(bounds[0]+bounds[1])/2
 sheet.width=520
 sheet.height=1200
 const model=createMannequin(sheet,group)
 const colors=Array.from({length:5},()=>[color,color])
 const cuts=[0,0,0,0,0]
 cuts[group]=cut
 const patterns=[]
 patterns[group]=pattern
 model.paint([0,0,0,Number(group===3),Number(group===4)],colors,{},cuts,patterns)
 const image=document.createElement('canvas')
 image.width=image.height=192
 const size=group===2?180:group===1&&cut===4?190:span+8
 const y=group===1&&cut===4?319:center
 const thumb=image.getContext('2d')
 if(Object.hasOwn(textileRepeats,pattern))thumb.imageSmoothingQuality='high'
 thumb.drawImage(sheet,260-size,2*y-size,size*2,size*2,0,0,192,192)
 return image.toDataURL()
}
