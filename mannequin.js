function paint(ctx, selected, colors, settings, shirt) {
 const pigments = {skin:'#bdb0a0', hair:'#51483f', lips:'#987f71', eye:'#66594d', floor:'#aaa69a', stitch:'#dfd5c1'};
 const [top,pants,shoes,coat]=selected.map((v,i)=>colors[i][v]);
 const path=(d,c)=>{ctx.fillStyle=c;ctx.fill(new Path2D(d))};
 const shade=(hex,k)=>{
  if(!/^#[0-9a-f]{3,6}$/i.test(hex))return hex;
  let h=hex.slice(1);if(h.length===3)h=h.split('').map(c=>c+c).join('');
  return '#'+[0,2,4].map(i=>Math.round(k<0?parseInt(h.slice(i,i+2),16)*(1+k):parseInt(h.slice(i,i+2),16)+(255-parseInt(h.slice(i,i+2),16))*k).toString(16).padStart(2,'0')).join('');
 };
 const fabric=(c,x1,x2)=>{
  const g=ctx.createLinearGradient(x1,0,x2,0);
  for(const [p,k] of [[0,-.32],[.13,-.09],[.38,.15],[.65,.02],[.88,-.12],[1,-.33]])g.addColorStop(p,shade(c,k));
  return g;
 };
 const line=(d,c,w=1)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.stroke(new Path2D(d))};
 const mirror=(fn)=>{for(const s of [-1,1]){ctx.save();ctx.scale(s,1);fn();ctx.restore()}};
 ctx.clearRect(-130,0,260,600);
 ctx.save();ctx.translate(0,570);ctx.scale(1,.13);
 const shadow=ctx.createRadialGradient(0,0,4,0,0,99);shadow.addColorStop(0,'#625c5055');shadow.addColorStop(1,'#625c5000');
 ctx.fillStyle=shadow;ctx.fillRect(-100,-100,200,200);ctx.restore();
 const skin=fabric(pigments.skin,-30,30);
 path('M-15 68 L15 68 L17 95 Q0 109 -17 95Z',skin);
 mirror(()=>{
  path('M49 112 Q69 111 73 133 L84 209 L90 297 Q96 311 88 326 Q85 331 81 324 L75 312 L72 319 Q67 318 68 304 L61 218 L48 164Z',fabric(pigments.skin,48,92));
  line('M80 299 Q83 306 85 314 M76 306 L79 318','#82746588',.8);
  path('M13 490 H46 L45 547 H13Z',fabric(pigments.skin,12,48));
 });
 mirror(()=>{
  const hem=settings[1]?.cuff?511:529;
  const outer=selected[1]===1?48:55;
  path('M0 247 H52 Q62 288 56 326 L'+outer+' '+hem+' H7 L0 345Z',fabric(pants,0,60));
  path('M9 337 Q22 376 16 442 L12 '+hem+' H7 L0 345Z',shade(pants,-.18));
  line('M43 282 Q43 302 53 309 M32 320 Q24 379 31 424 L27 '+(hem-7),shade(pants,-.19),1);
  line('M12 337 Q22 330 33 329 M39 453 Q33 463 18 467 M42 479 Q32 487 16 489',shade(pants,-.15),1.4);
  line('M20 345 Q25 334 34 335 M38 458 L22 465',shade(pants,.15),1);
  if(settings[1]?.cuff){
   path('M7 496 H'+outer+' V511 H7Z',fabric(shade(pants,.13),7,outer));
   line('M9 498 H'+(outer-2),shade(pants,-.22));
  }
  path('M10 541 Q25 536 44 537 Q49 542 62 549 Q72 553 71 562 L66 566 H9Z',fabric(shoes,8,72));
  path('M9 560 Q35 564 71 558 L70 565 Q41 570 9 567Z',selected[2]===1?shade(shoes,-.35):'#e3dfd2');
  line('M19 545 Q34 544 46 550 M22 548 Q35 547 45 553',shade(shoes,-.25),1.1);
  line('M51 552 Q59 553 64 557',shade(shoes,.25),1);
 });
 const face='M-26 40 Q-28 14 -10 10 Q0 5 15 12 Q29 19 26 43 L23 59 Q19 76 7 82 Q0 86 -7 82 Q-20 76 -23 59Z';
 mirror(()=>path('M22 42 Q32 38 30 50 Q28 60 22 60Z',fabric(pigments.skin,21,31)));
 path(face,fabric(pigments.skin,-28,28));
 path('M-26 42 Q-30 19 -19 12 Q-7 2 12 9 Q31 13 27 39 L23 45 L21 26 Q8 30 -3 23 Q-12 31 -22 29 L-23 43Z',fabric(pigments.hair,-28,28));
 line('M-19 17 Q-8 9 8 13 M-10 19 Q0 12 17 17',shade(pigments.hair,.19),1.2);
 mirror(()=>{
  line('M5 39 Q13 35 19 40',pigments.eye,1.7);
  line('M7 44 Q13 42 18 44',pigments.eye,1);
  path('M9 52 Q17 49 20 53 Q17 59 11 59Z','#a98d791e');
 });
 line('M1 43 L-3 57 Q0 60 4 57','#8f7868aa',1);
 line('M-8 67 Q0 69 8 67',pigments.lips,1.4);
 line('M-4 73 Q0 75 4 73','#d3beaa',1);
 const body='M-16 89 Q0 104 16 89 L58 102 Q69 106 73 124 L84 177 L61 182 L54 151 L51 222 L56 267 H-56 L-51 222 L-54 151 L-61 182 L-84 177 L-73 124 Q-69 106 -58 102Z';
 path(body,fabric(top,-83,83));
 ctx.save();ctx.clip(new Path2D(body));
 const glow=ctx.createLinearGradient(0,90,0,267);glow.addColorStop(0,'#ffffff18');glow.addColorStop(.35,'#ffffff00');glow.addColorStop(1,'#00000016');ctx.fillStyle=glow;ctx.fillRect(-90,89,180,180);
 mirror(()=>{
  path('M53 147 Q43 169 47 207 L52 246 Q43 220 40 202 Q44 169 53 147Z','#00000019');
  line('M49 159 Q45 172 43 179 M48 220 Q37 231 27 234 M50 246 Q40 247 34 252',shade(top,-.16),1.3);
  line('M38 231 Q31 236 22 237 M45 248 Q38 250 32 253',shade(top,.13),1.1);
  line('M65 174 L80 171',shade(top,-.18),1);
 });
 ctx.restore();
 line('M-16 91 Q0 111 16 91',shade(top,-.2),2.4);
 if(settings[0]?.tuck){
  path('M-55 248 H55 L56 268 H-56Z',fabric(pants,-55,55));
  line('M-54 251 H54',shade(pants,-.23),2);
 }
 if(shirt){
  mirror(()=>{
   if(!settings[0]?.roll){
    path('M53 142 L77 141 Q84 208 92 292 L65 294Z',fabric(top,53,93));
    line('M66 277 L90 275',shade(top,-.22),1.2);
   }
   path('M16 89 L31 94 L20 116 L0 104Z',fabric(shade(top,.06),0,32));
   line('M17 94 L24 98 L19 111 L3 104',shade(top,-.2),1);
  });
  line('M0 106 V'+(settings[0]?.tuck?248:267),shade(top,-.2),1.6);
  for(let y=119;y<247;y+=21){ctx.fillStyle=shade(top,-.3);ctx.beginPath();ctx.arc(2,y,1.4,0,Math.PI*2);ctx.fill()}
 }
 if(selected[3]){
  mirror(()=>{
   const jacket='M16 87 L61 100 Q76 105 79 130 L96 294 H63 L57 179 L61 278 H22 L15 130Z';
   path(jacket,fabric(coat,13,96));
   path('M16 87 L37 93 L25 121 L15 113Z',fabric(shade(coat,.08),15,37));
   path('M22 265 H60 L61 278 H22Z M64 281 H94 L96 294 H63Z',fabric(shade(coat,-.1),22,96));
   line('M58 133 Q55 150 57 179 M25 222 L48 214',shade(coat,-.27),1.6);
   line('M67 226 Q76 236 86 239 M67 264 Q74 269 87 268',shade(coat,-.16),1.3);
   if(settings[3]?.close)path('M0 105 L17 94 L24 278 H0Z',fabric(coat,0,25));
   if(selected[3]===1){
    path('M28 150 H49 V174 L39 180 L28 174Z',fabric(shade(coat,.04),28,49));
    line('M28 154 H49 M29 172 L39 177 L48 172',shade(coat,-.25),1);
   }
  });
 }
}
