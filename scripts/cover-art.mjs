// Original editorial artwork in a 654 × 240 print area. The middle 240 units
// also need to work as a square crop in the project picker and the orbit.
const ink='#102342', paper='#fffcf0', none='none'
const blue='#285bea', red='#ff6440', gold='#ffc742', mint='#5fdfb5', pink='#ff9bad', sky='#9ad7ff', lilac='#bcadff'
const dots='url(#dots)', hatch='url(#hatch)'
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const path=(d,fill=none,stroke=ink,w=4)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const line=(d,color=ink,w=4)=>path(d,none,color,w)
const rect=(x,y,w,h,r=0,fill=paper,stroke=ink,width=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const circle=(x,y,r,fill=paper,stroke=ink,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
const spot=(x,y,r,fill=ink)=>circle(x,y,r,fill,none)
const at=(x,y,angle,art,scale=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${art}</g>`
const around=(n,r,draw)=>repeat(n,i=>at(0,0,i*360/n,at(0,-r,0,draw(i))))
const star=(x,y,r,color=gold)=>at(x,y,0,path('M0-24Q3-3 21 0Q3 3 0 24Q-3 3-21 0Q-3-3 0-24Z',color,ink,3),r/24)
const rays=(x,y,a)=>at(x,y,a,line('M-16-9l-12-11M0-16v-18M16-9l12-11',ink,4))
const tick=(x,y,r,c=mint)=>circle(x,y,r,c)+at(x,y,0,line('M-13 0l9 9 18-21',ink,6),r/24)
const heart=(x,y,r,c=red)=>at(x,y,0,path('M0 24C-13 11-35-2-24-18Q-12-32 0-16Q14-32 24-18C35-2 13 11 0 24Z',c),r/26)
const tail=(x,y,a)=>at(x,y,a,line('M0 0h-47M-14 15h-74M0 30h-34',ink,3))
const disc=(x,y,r,c)=>spot(x+5,y+6,r)+circle(x,y,r,c)
const card=(x,y,w,h,r,c)=>rect(x+6,y+7,w,h,r,ink)+rect(x,y,w,h,r,c)
const bars=(x,y,w,n,spacing=10,c=ink)=>repeat(n,i=>line(`M${x} ${y+spacing*i}h${i===n-1?w*.66:w}`,c,3))
const cloud=(x,y,s)=>at(x,y,0,path('M-50 15a14 14 0 0 1 11-23 23 23 0 0 1 43-8 17 17 0 0 1 27 9Q47-10 50 15Z',paper,ink,3),s)
const bolt=(x,y,s,c=gold)=>at(x,y,0,path('M3-40h25L5-6h20L-18 42l10-36h-19Z',c),s)
const code=(x,y,s,c=ink)=>at(x,y,0,line('M-19-18l-22 18 22 18M19-18l22 18-22 18M9-28l-18 56',c,8),s)
const plus=(x,y,s,c=ink)=>at(x,y,0,line('M-12 0h24M0-12v24',c,6),s)
const smile=(x,y,s,c=ink)=>at(x,y,0,line('M-15-9v8M15-9v8M-10 10q10 10 20 0',c,5),s)
const wave='M-340 0q20-16 40 0'+ 't40 0'.repeat(16)
const colors={
  ice:['#d8ecff',sky],peach:['#ffe0ce','#ffad8b'],lime:['#edfac2','#badf68'],
  rose:['#ffe0e4',pink],violet:['#e8e4ff',lilac],lemon:['#fff1c1',gold],
  jade:['#d6f5e8','#89dfc2'],chalk:['#f5f0e2','#d9cebb']
}
function ground(tone,print){
  const [base,accent]=colors[tone]
  const designs=[
    ()=>spot(-177,104,151,accent)+spot(195,-80,132,dots)+spot(231,-87,62,accent),
    ()=>path('M-340-120h230L-285 120h-55ZM340 120H120l180-240h40Z',accent,none)+spot(-197,-83,107,dots)+spot(258,85,81,hatch),
    ()=>spot(144,70,126,accent)+spot(189,95,120,hatch)+spot(-227,-85,118,accent)+spot(-181,-100,72,dots),
    ()=>path('M-340 38Q-212-77-68 5T340-27V130H-340Z',accent,none)+at(0,41,-7,repeat(3,i=>at(0,i*16,0,line(wave,ink,1.4)))),
    ()=>spot(0,75,203,accent)+spot(-165,119,99,dots)+spot(223,93,126,dots),
    ()=>path('M-340 120V25h63v-55h58v-54h53v-42h-174ZM340-120v105h-70v60h-60v42h-53v40h183Z',accent,none)+spot(-258,25,82,hatch)+spot(196,-6,77,dots),
    ()=>at(-258,0,0,repeat(9,i=>circle(0,0,39+i*14,none,accent,7)))+spot(225,27,118,accent)+spot(263,62,114,dots),
    ()=>at(0,0,-13,rect(-390,-51,780,116,0,accent,none)+rect(-390,42,780,26,0,hatch,none))
  ]
  return rect(-328,-121,656,242,0,base,none)+designs[print]()
}

const covers={}
function cover(slug,tone,print,art){
  if(slug in covers)throw Error('Duplicate cover '+slug)
  covers[slug]=`<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="564" viewBox="-327 -120 654 240" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="${ink}"/></pattern>
      <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M-1 1L1-1M0 8L8 0M7 9L9 7" stroke="${ink}" stroke-width="1.5"/></pattern>
    </defs>${ground(tone,print)}${art}</svg>`
}
export {covers}

const snow=around(6,0,()=>line('M0 0v-26M-8-20l8 7 8-7',ink,3.8))
const dial=disc(0,0,76,paper)+circle(0,0,62,sky)+around(24,52,i=>line(i%3?'M0 0v3':'M0-2v10',ink,3))+
  line('M-30-13L0 0l23-34',ink,7)+spot(0,0,7,red)
const thermometer=path('M-18 18V-72a18 18 0 0 1 36 0v90a34 34 0 1 1-36 0Z',paper)+
  spot(0,46,22,red)+line('M0 47V-34',red,12)+repeat(6,i=>line(`M17 ${-63+i*13}h${i%2?-6:-10}`,ink,3))
cover('eupry-compliance-platform','ice',0,
  at(-155,-48,-12,snow,.95)+at(170,38,10,snow,1.24)+star(139,-66,15)+
  at(-18,-1,-6,card(-100,-64,200,128,20,paper)+rect(-84,-48,168,75,9,ink)+
    line('M-73-7h27l9-13 14 25 14-39 16 26h68',mint,5)+bars(-80,43,35,2,8)+spot(22,46,7,blue))+
  at(74,7,16,thermometer)+star(-168,21,17,paper))
const plane=path('M-123-8l-17-44h19l35 35h46l-35-74h23l72 74h66q32 0 47 17Q119 17 86 17H20l-72 74h-23l35-74h-46l-35 35h-19l17-44Z',paper)+
  path('M-123-8l-17-44h19l35 35v34l-35 35h-19l17-44Z',red)+
  path('M-39 17H20l-72 74h-23Z',sky)+path('M-75-91h23l18 19h-32ZM-75 91h23l18-19h-32Z',blue)+
  line('M92-11l7 11-7 11',ink,6)+repeat(8,i=>spot(-60+17*i,0,3.8))
cover('copenhagen-airport','ice',4,cloud(-182,-37,.96)+cloud(184,57,1.26)+cloud(248,-53,.6)+
  tail(-125,29,-18)+at(10,-5,-19,plane,.95)+star(165,-42,17,paper)+star(-208,69,11))
const apple=path('M0-22C-42-44-44 19-9 31L0 28C39 41 45-37 0-22Z',red)+
  path('M0-21Q0-45 24-41Q24-23 0-21Z',mint)+line('M0-21l-5-13')+line('M-19-10q-5 5-3 12',paper)
const loaf=rect(-20,-65,40,130,20,gold)+repeat(4,i=>line(`M-17 ${-34+i*24}l17-10`,ink,3))
cover('rema-1000-med-vigo-online-shop','lemon',7,tail(-121,-4,0)+star(151,-46,24,paper)+
  at(-53,-25,-28,loaf)+at(55,-28,22,rect(-25,-38,50,80,5,paper)+path('M-25-38l11-19h29l10 19Z',sky)+line('M-14-57v-8h29v8')+spot(0,-16,11,blue))+
  at(0,-23,10,apple)+path('M-147-43h31l29 95H82l29-64h-215',none,ink,8)+
  path('M-108-11H111L90 39H-93Z',blue)+repeat(10,i=>line(`M${-85+i*19} 1v25`,paper,5))+
  disc(-63,74,16,red)+disc(66,74,16,red)+star(204,-7,14,red))
const piece=path('M-44-44h29c-27-45 57-45 30 0h29v29c45-27 45 57 0 30v29H15c27-45-57-45-30 0h-29V15c45 27 45-57 0-30Z',gold)
cover('puzzible','violet',2,at(-70,16,-14,piece,1.1)+at(61,-4,22,piece.replace(gold,red))+
  star(156,-64,22,paper)+star(-171,25,17)+rays(150,44,117))
const hanger=line('M0-52c0-25 34-26 34-5 0 15-17 13-17 25L111 30Q126 48 104 48H-80Q-98 48-86 30L17-32',ink,6)
const tag=path('M-52-28H18L57 0 18 28H-52Z',gold)+circle(26,0,5,paper)+repeat(8,i=>line(`M${-40+i*6}-15v30`,ink,i%3+2))
cover('scayle-commerce-engine','rose',5,at(-27,-5,-8,hanger,1.23)+
  path('M-46-50Q-14-19 20-50L79-18 60 15 39 5V85H-68V5L-89 15-108-18Z',blue)+
  line('M-45-50q30 42 65 0M-67 72H38',paper,3)+line('M3-7v23h24V-7Z',paper,3)+
  at(89,9,65,tag)+line('M100-27q12 19 0 50')+star(-157,22,23,paper)+star(161,-38,12))
const bill=rect(-49,-68,98,136,6,paper)+bars(-33,-45,60,3)+bars(-32,31,66,2)+line('M-33 10h66',ink,3)
const coin=disc(0,0,33,gold)+circle(0,0,23,none,ink,2)+star(0,0,15,paper)
cover('cloudcollect','jade',1,at(-48,-14,-13,bill)+at(43,-8,15,bill)+cloud(-5,38,2.4)+at(82,40,-10,coin,1.28)+
  at(-156,12,12,coin,.65)+star(-135,-53,18,paper)+rays(129,-30,45))
const boat=path('M-114 29H115L80 68H-80Z',blue)+line('M1 27V-99',ink,5)+
  path('M-10-87L-98 15H-10Z',paper)+path('M13-76Q79-36 81 15H13Z',red)+
  path('M-11-18V14H-44Z',hatch)+path('M2-97l47 11L2-76Z',gold)+repeat(4,i=>spot(-48+i*31,47,5,paper))
cover('laravel-voyager','ice',3,spot(-86,-40,42,gold)+cloud(140,-56,.86)+cloud(-235,12,.64)+
  at(-6,-3,-5,boat)+at(0,74,0,path(wave+'V56H-340Z',sky))+at(0,96,0,line(wave,ink,3))+star(194,2,16,paper))


// Developer tools and packages
const plug=path('M-34-12H34V9a34 34 0 0 1-68 0Z',red)+rect(-43,-14,86,14,6,paper)+
  rect(-22,-45,10,31,4,gold)+rect(13,-45,10,31,4,gold)+line('M0 43v14',ink,13)
const box=path('M-78-34L0-69 78-34V42L0 78-78 42Z',gold)+path('M0 1l78-35V42L0 78Z',red)+
  line('M-78-34L0 1')+path('M-47-48L31-13V19l19-9v-32l-78-35Z',paper)+bars(-62,20,37,2,9)
const terminal=card(-105,-68,210,136,14,paper)+rect(-91,-38,182,91,6,ink)+repeat(3,i=>spot(-87+i*14,-52,4,[red,gold,mint][i]))
const prompt=line('M-66-17l24 22-24 22M-23 27h39',mint,7)
const phone=card(-43,-80,86,160,14,paper)+rect(-33,-58,66,111,5,sky)+line('M-10-69h20')+spot(0,66,5)
const lens=rect(-10,30,20,64,7,ink)+circle(0,0,45,paper)+circle(0,0,33,sky)+line('M-21-4q4-14 17-17',paper,6)
const clock=disc(0,0,48,paper)+around(12,39,()=>spot(0,0,2))+line('M0-24V0L17 10',ink,6)+spot(0,0,6,red)
const stack=repeat(3,i=>at(0,39-i*40,0,path('M-66-12v30a66 17 0 0 0 132 0v-30Z',i===1?sky:blue)+
  path('M-66-12a66 17 0 1 1 132 0 66 17 0 1 1-132 0Z',paper)+spot(45,14,4,paper)))
cover('larapack-hooks','jade',6,line('M-335 75Q-128 113-112 35',ink,8)+at(-103,-13,15,plug,1.14)+
  at(42,0,-6,box,1.13)+bolt(171,-27,.68)+rays(-167,-40,-55))
const bug=path('M-16-26l-15-15M16-26l15-15M-36 0h72M-28 25l56-50M-28-25l56 50',none,ink,5)+
  circle(0,-16,16,ink)+rect(-22,-11,44,48,20,red)+line('M0-9v43')+spot(-10,5,4)+spot(10,18,4)
cover('larapack-dd','lemon',2,at(-28,-3,-5,terminal+prompt)+at(92,0,35,lens+at(0,0,0,bug,.55),1.25)+star(-181,20,16,red))
cover('larapack-mobiledetect','ice',1,at(-56,0,-9,phone+smile(0,-5,1.12))+at(50,-19,8,rect(-39,-58,91,129,9,ink)+rect(-31,-49,75,110,5,mint))+
  at(83,18,-42,lens,.98)+rays(-151,-18,-60)+star(166,-61,18))
const hook=line('M0-72v53C0-4-40-8-40 29a40 40 0 0 0 80 0V6',ink,19)+line('M0-72v53C0-4-40-8-40 29a40 40 0 0 0 80 0V6',gold,10)+
  path('M25 14L41-9 49 18Z',gold)+rect(-24,-62,48,32,8,red)+bars(-12,-52,24,2,9)
cover('voyager-hooks','peach',4,at(-80,19,-9,boat,.82)+line('M80-130v60',ink,8)+at(80,-1,0,hook,1.22)+star(-173,-56,19,paper)+cloud(187,35,.76))
cover('doctrine-dbal-timestamp-type','violet',7,at(-27,-2,0,stack,1.15)+at(70,23,11,clock,1.28)+tail(-132,-18,0)+star(136,-53,18,gold))
const rocket=path('M-23 0Q-52 8-54 57L-19 41M23 0Q52 8 54 57L19 41',red)+
  path('M0-82Q42-44 21 47H-21Q-42-44 0-82Z',paper)+path('M0-82Q14-68 20-50H-20Q-15-68 0-82Z',red)+
  circle(0,-16,16,sky)+rect(-23,39,46,16,4,ink)+path('M-14 56Q-20 71 0 97Q20 71 14 56Z',gold)
cover('worksome-laravel-devops','lime',0,cloud(-110,38,1.3)+cloud(160,-39,.85)+at(12,-10,47,rocket,1.1)+star(-122,-58,15,paper)+star(128,49,22,red))
const playing=card(-44,-66,88,132,9,paper)+heart(0,0,27)+heart(-29,-48,8)+heart(29,48,8)
const chip=disc(0,0,41,red)+around(8,34,()=>rect(-5,-6,10,12,0,paper,none))+circle(0,0,25,paper)+path('M0-16L13 0 0 16-13 0Z',red)
cover('poker-engine-saas','jade',5,at(-61,-1,-18,playing.replaceAll(red,ink))+at(9,-9,9,playing)+at(87,39,0,chip)+star(157,-45,16)+star(-160,26,12,paper))
const flag=path('M-37-74Q-5-92 20-73T78-69V-2Q42 18 17-1T-37-8Z',red)+line('M-39-85V78',ink,7)+spot(-39,-86,7)+star(17,-37,22,paper)
cover('capture-it','ice',2,at(-13,-28,8,flag,.93)+card(-119,2,238,76,6,blue)+repeat(12,i=>rect(-107+i*18,14,7,52,3,sky,ink,2))+
  at(-155,-34,-10,code(0,0,.7))+star(149,-21,23,gold))
const sheet=card(-64,-78,128,156,9,paper)+bars(-43,-54,85,2,12)
cover('testparity','peach',6,at(-47,-3,-9,sheet+repeat(4,i=>rect(-44+i*22,48-[44,70,26,57][i],16,[44,70,26,57][i],2,[gold,blue,pink,mint][i],ink,3)))+
  at(68,4,10,rect(-39,-68,78,136,20,ink)+tick(0,-33,22)+tick(0,27,22))+star(149,29,19,paper)+rays(-160,-39,-53))
const mail=card(-80,-50,160,100,8,paper)+line('M-76 45l55-51M76 45L21-6')+path('M-76-47L0 12 76-47Z',sky)
const dart=path('M-110-24L117-74 5 84-17 19-64 55-55 2Z',red)+path('M-55 2L117-74-17 19-64 55Z',paper)+
  path('M-17 19L117-74 5 84Z','#ff8685')+path('M-64 55L-17 19-12 36Z',ink)
cover('outcall','rose',0,at(2,-3,-6,dart,1.13)+tail(-120,3,-19)+star(152,17,21,paper)+star(-153,-60,14,gold))
const bot=c=>line('M0-34v-17',ink,5)+spot(0,-51,7,red)+rect(-54,-18,108,31,9,c)+card(-44,-35,88,70,19,c)+
  rect(-32,-22,64,37,12,ink)+line('M-13-10v12M13-10v12',paper,6)+line('M-7 25H7')
cover('autoagents','jade',7,at(-93,15,-14,bot(gold),.96)+at(88,19,14,bot(sky),.96)+at(0,-2,0,bot(mint),1.45)+star(156,-49,16,paper)+star(-151,-42,10))
const layer=c=>path('M-100-3L0-45 100-3V9L0 55-100 9Z',c)+line('M-100-3L0 42 100-3')
cover('autoskills','violet',6,at(0,34,0,layer(blue))+at(0,-4,0,layer(lilac))+at(0,-43,0,layer(paper))+
  star(0,-45,31,gold)+star(41,-53,10,red)+star(-149,22,17,paper)+rays(142,-34,52))
const bow=path('M0-4Q-70-59-80-41Q-90 0-80 42Q-66 57 0 6Q66 57 80 42Q90 0 80-41Q70-59 0-4Z',mint)+
  line('M-16 0l-30-10M16 0l30-10M-16 3l-22 11M16 3l22 11')+rect(-18,-22,36,44,10,gold)
cover('sir','chalk',5,at(0,-11,-6,terminal+smile(0,1,1.6,paper))+at(7,60,-6,bow,.87)+star(-170,-42,22,red)+star(171,13,16,blue))

// Security and analysis
const shield=c=>path('M0-86Q30-59 74-56Q87 44 0 90Q-87 44-74-56Q-30-59 0-86Z',c)
const lock=line('M-22 0v-23a22 22 0 0 1 44 0V0',ink,13)+line('M-22 0v-23a22 22 0 0 1 44 0V0',paper,5)+
  rect(-36,-9,72,56,9,gold)+spot(0,11,8)+line('M0 12v16',ink,7)
cover('hackertxt','lime',1,at(-39,-4,-10,sheet+bars(-43,-13,79,6,12))+at(58,8,9,shield(mint)+lock,.87)+star(161,-45,21,paper)+code(-166,22,.58))
cover('hack-it','lemon',5,at(-24,0,-6,card(-110,-70,220,140,10,ink)+repeat(12,i=>rect(-101+i%4*51,-61+Math.floor(i/4)*42,48,39,6,i===5?gold:blue))+
  path('M-35-9q15-13 17 0 0 5-9 9v3',none,paper,4)+spot(-27,10,2,paper))+at(94,8,14,flag,.79)+rays(167,-28,58))
const warning=path('M-7-51Q0-63 7-51L59 38Q63 48 52 48H-52Q-63 48-59 38Z',gold)+line('M0-14V9',ink,9)+spot(0,26,5)
cover('vulns-cc','rose',4,at(-57,-6,-10,sheet+bars(-43,-12,69,4,13))+at(48,-6,12,sheet+bars(-43,-12,69,4,13))+
  at(1,36,-6,warning,1.03)+at(164,-20,20,bug,.8)+rays(-165,0,-78))
cover('mathphp','violet',1,at(0,-4,-8,card(-65,-86,130,172,12,lilac)+rect(-52,-73,104,39,6,ink)+
  line('M-38-61l14 9-14 9M-14-43h29',mint,4)+repeat(9,i=>rect(-51+i%3*36,-21+Math.floor(i/3)*33,30,27,6,i===8?gold:paper,ink,3)))+
  plus(-141,-26,1.7)+at(147,19,45,plus(0,0,1.48))+line('M87-62h37M87-49h37',ink,6)+star(-119,52,20,paper))
const book=c=>path('M-73-67Q-35-78 0-51Q32-78 73-67V59Q35 50 0 75Q-35 50-73 59Z',c)+line('M0-51V75')+
  at(-59,-39,6,bars(0,0,43,6,14))+at(14,-35,-6,bars(0,0,43,6,14))
cover('ai-mastery','peach',0,at(0,13,0,book(paper),1.12)+at(0,-53,0,bot(gold),.91)+star(143,5,30,mint)+star(-132,-25,19,paper))
cover('shipper','ice',7,at(-10,5,-10,box,1.16)+tail(-132,11,-10)+
  at(73,-35,0,disc(0,0,44,mint)+line('M0 22v-45M-18-4l18-19L18-4',ink,7))+star(153,21,20,red))


// Products, campaigns and apps
const caseHandle=line('M-34-56v-16q0-12 12-12h44q12 0 12 12v16',ink,12)
const briefcase=caseHandle+card(-107,-52,214,124,12,gold)+path('M-107-37V0Q0 24 107 0V-37Q107-52 92-52H-92Q-107-52-107-37Z',red)+rect(-15,-3,30,27,6,paper)
cover('virket','peach',2,at(0,0,6,briefcase)+at(101,39,-12,coin,1.35)+star(-146,4,22,blue)+star(150,-54,16,paper))
cover('pricehunter','jade',0,at(-40,5,-28,tag,1.65)+at(69,-19,-36,lens,1.12)+at(69,-19,0,coin,.76)+
  at(-157,-27,-10,coin,.8)+star(-99,-67,16,paper))
const ribbon=path('M-23 23L-56 95-25 87-10 105 13 29Z',red)+path('M17 18L56 95 25 86 13 103-13 25Z',blue)
const medal=c=>ribbon+disc(0,-11,53,c)+circle(0,-11,43,paper)+star(0,-11,33,c)
cover('takfordinindsats','chalk',4,at(0,-22,-9,medal(gold),1.08)+at(-119,12,-16,heart(0,0,26))+star(134,-33,22,paper)+rays(76,-63,46))
const ticket=path('M-109-52H109v33a19 19 0 0 0 0 38v33H-109V19a19 19 0 0 0 0-38Z',paper)+
  repeat(7,i=>line(`M50 ${-48+i*14}v6`,ink,3))+repeat(7,i=>line(`M${61+i*4}-33v66`,ink,i%3+1))+star(-55,0,35,red)+bars(-19,-15,49,4,10)
cover('eventcloud','violet',1,cloud(-98,-45,1.3)+at(0,3,-12,ticket,1.14)+cloud(95,63,1.11)+star(158,-29,19))
const sound=line('M94-18l29-21M105 0h37M94 18l29 21',ink,6)
const horn=path('M-85-7l29 82h34L-52-7Z',gold)+rect(-111,-18,48,36,9,ink)+
  path('M-96-31H-32L60-73V73L-32 31H-96Z',paper)+rect(-96,-31,62,62,7,sky)+rect(46,-81,20,162,9,red)+sound
cover('essencius','lemon',7,at(-5,-4,-12,horn)+star(-152,-58,17,blue)+star(-143,37,26,paper))
const lung=path('M-12-47Q-30-63-60-23Q-86 10-78 54Q-71 77-37 60Q-10 50-10 22Z',paper)+
  path('M12-47Q30-63 60-23Q86 10 78 54Q71 77 37 60Q10 50 10 22Z',paper)+line('M0-80v67L-42 26M0-13l42 39',ink,12)+
  line('M-33 10l-18 1M-32 15l-1 20M33 10l18 1M32 15l1 20',ink,6)
cover('corescue','ice',6,at(0,6,0,lung,1.18)+plus(148,-14,2,red)+heart(-137,24,26,red)+star(114,66,15,paper))
const clown=repeat(2,i=>at(i?67:-67,-10,0,circle(-6,-18,27,red)+circle(6,17,27,red)))+disc(0,0,69,paper)+
  line('M-31-22q10-14 17 0M14-22q10-14 17 0M-32 25Q0 63 32 25',ink,6)+circle(0,4,22,red)+spot(-6,-3,5,paper)
cover('hospitalsklovne','rose',0,at(0,-15,0,clown)+at(0,68,6,bow,.73)+heart(-153,-12,25)+plus(169,13,1.4,blue)+star(125,-57,16))
const leaf=path('M-40 24Q-43-31 45-27Q37 42-40 24Z',mint)+line('M-47 32L19-10M-19 13l4-22M-4 3l18 5',ink,3)
const lemon=disc(0,0,42,gold)+circle(0,0,32,paper)+around(8,0,()=>path('M0-4L-9-26Q0-30 9-26Z',gold,none))
const bottle=path('M-16-73V-47Q-40-35-40-14L-36 3Q-42 17-39 62Q-38 78-22 78H22Q38 78 39 62Q42 17 36 3L40-14Q40-35 16-47V-73Z',gold)+
  rect(-22,-88,44,18,3,mint)+rect(-40,-20,80,61,6,paper)+at(0,11,0,leaf,.67)+line('M-26 54v9M-21-37l-6 7',paper,5)
cover('fuzetea','lime',7,at(-85,26,8,leaf,1.28)+at(9,-1,12,bottle,1.12)+at(88,39,0,lemon)+at(112,-51,14,leaf,.7)+star(-90,-65,22,paper))
const sun=around(12,65,()=>line('M0 0v-14',ink,5))+disc(0,0,50,gold)
const panel=path('M-70-33H88L66 48H-92Z',blue)+repeat(4,i=>line(`M${-40+i*32}-31l-21 77`,sky,3))+line('M-75-6H79M-82 21H72',sky,3)
cover('solarpolaris','peach',4,at(-60,-29,0,sun,.93)+line('M32 15v66M-20 84H84',ink,10)+at(31,16,0,panel,1.2)+bolt(177,-15,.82)+cloud(-172,38,.68))
const folder=c=>path('M-100 68V-67H-20L0-44H92V68Z',c)+rect(-87,-35,157,87,6,paper)+path('M-100 68L-83-19H111L92 68Z',c)
cover('bravefilemanager','ice',5,at(-11,11,-7,folder(gold))+cloud(-25,-38,1.53)+at(72,52,0,lock,.89)+star(144,-31,21,paper))
const pen=path('M-19-75H19V44L0 82-19 44Z',gold)+rect(-19,-87,38,24,6,pink)+rect(-20,-67,40,13,2,paper)+
  path('M-19 44h38L0 82Z',paper)+line('M0-53v96M-6 69H6')
const palette=path('M55 8Q6-19 40-40C70-60 2-94-48-61C-113-18-70 70-12 71Q89 71 55 8Z',paper)+
  circle(-30,-30,14,red)+circle(-51,4,13,gold)+circle(-27,39,13,blue)+circle(10,36,13,mint)
cover('designdrop','violet',2,at(-24,1,9,palette,1.1)+at(65,-5,34,pen,1.17)+star(-141,47,18)+star(162,3,21,paper))
const note=path('M-25 16v-45L33-45v54H24v-34L-16-13v29Z',ink)+spot(-31,18,15)+spot(18,9,15)
const vinyl=disc(0,0,75,ink)+repeat(5,i=>circle(0,0,36+i*8,none,'#5e748f',2))+circle(0,0,29,red)+spot(0,0,6,paper)
cover('musicbingo','rose',6,at(-53,2,0,vinyl,1.11)+at(49,2,11,card(-56,-64,112,128,9,paper)+repeat(9,i=>circle(-33+i%3*33,-36+Math.floor(i/3)*36,12,i%2?mint:gold)))+
  at(158,-20,10,note,.85)+at(-185,14,-15,note,.7))
const chat=c=>path('M-72-45Q-72-60-57-60H57Q72-60 72-45V25Q72 40 57 40H-9L-46 68V40H-57Q-72 40-72 25Z',c)
cover('lick','jade',4,at(-58,-3,-9,chat(paper)+bars(-52,-36,88,3,17))+at(54,10,8,chat(pink)+repeat(3,i=>spot(i*30-30,-9,8)))+rays(156,-30,50)+star(-173,0,18,gold))
const flower=c=>around(8,33,()=>circle(0,0,17,c))+circle(0,0,23,gold)
cover('sorgen','chalk',0,line('M-25 95Q-72 34-62-23M20 95Q54 66 64 1',ink,6)+at(-77,48,57,leaf,.83)+
  at(79,49,4,leaf,.83)+at(-59,-39,8,flower(paper),1.18)+at(67,-19,-12,flower(lilac))+heart(8,25,24,pink)+star(157,-36,17,paper))
const pizza=path('M-90-58Q0-104 90-58L0 94Z',gold)+path('M-83-44Q0-81 83-44Q102-43 97-67Q0-113-97-67Q-102-43-83-44Z','#f39b56')+
  circle(-34,-26,15,red)+circle(27,-37,14,red)+circle(2,19,14,red)+line('M-30 7l7 6M37-9l-7 6M5-47l-6 4',ink,5)
cover('meal4u','lemon',1,at(5,2,15,pizza)+at(120,7,25,leaf,.74)+rays(-117,-2,-71)+star(-159,64,13,paper))
cover('sms-frl','violet',0,at(0,-5,6,phone,1.16)+at(-81,-12,-12,chat(gold)+bars(-46,-27,80,3,18),.8)+
  at(83,27,2,chat(mint)+tick(0,-11,29,paper),.84)+tail(-149,26,-4)+star(126,-54,16,paper))
const photo=card(-66,-65,132,130,4,paper)+rect(-54,-52,108,87,0,sky)+spot(25,-29,14,gold)+path('M-54 4L-19-28 9 2 28-11 54 14V35H-54Z',mint)
const camera=path('M-78-45H-32L-23-64H22L31-45H78V55H-78Z',paper)+rect(-75,-18,150,51,0,red)+
  circle(0,3,39,ink)+circle(0,3,27,sky)+spot(-9,-7,7,paper)+spot(58,-31,6)
cover('pixit','peach',5,at(-67,6,-14,photo)+at(44,0,9,camera,1.09)+star(169,-52,19,gold)+star(-163,-44,14,paper))
cover('uptimemonitor','jade',2,at(-14,-3,0,terminal+line('M-77 9h32l14-25 20 53L8-23 25 9H75',mint,6),1.13)+tick(107,46,43)+tail(-161,-12,0)+star(176,-21,16,paper))
const patch=rect(-112,-33,224,66,33,red)+rect(-36,-33,72,66,8,paper)+plus(0,0,1.57,blue)+
  repeat(2,i=>repeat(6,j=>spot((i?1:-1)*(57+j%3*14),Math.floor(j/3)*20-10,3.5)))
cover('getpatched','ice',6,at(-14,-15,-24,patch)+at(18,16,32,patch.replace(red,gold))+star(151,-43,26,paper)+rays(-124,19,-110))
cover('trackerlie','lemon',7,at(-29,0,-6,card(-75,-80,150,158,9,paper)+rect(-39,-90,78,24,5,blue)+
  repeat(3,i=>tick(-49,i*40-36,13,i===2?gold:mint)+bars(-22,i*40-41,74,2,10)))+at(83,0,46,pen,1.12)+star(-152,24,16,red))
cover('hackeros','violet',5,at(0,-2,-4,shield(ink)+line('M-40-24l26 24-26 24M4 23h39',mint,10),1.13)+
  at(-129,13,-13,lock,.65)+bolt(148,-10,.93)+star(101,58,14,paper))
cover('dots-to','rose',7,at(-12,-2,-10,mail,1.14)+at(84,23,0,disc(0,0,42,lilac)+spot(-16,-3,9,blue)+spot(9,-17,9,red)+spot(13,11,9,gold))+
  tail(-128,0,-12)+star(148,-44,22,paper))


// Standalone projects in the 2027 directory.
const axe=rect(-8,-88,16,191,7,gold)+path('M-7-74Q-32-66-58-86Q-77-47-57-14Q-39-38-7-34Z',paper)+
  path('M-44-78Q-57-49-43-26L-57-14Q-77-47-58-86Z',sky)+rect(-12,-74,26,40,4,red)+line('M-7 64H7M-7 78H7')
cover('brawl-dots-to','lime',4,at(-154,31,-12,leaf,.8)+at(152,12,168,leaf,.85)+
  at(-4,1,-42,axe)+at(4,1,42,'<g transform="scale(-1 1)">'+axe+'</g>')+star(0,-71,20,gold)+rays(0,66,180))
const avatarEars=path('M-68-15L-62-76Q-35-71-21-46H21Q35-71 62-76L68-15Z',gold)
cover('avatar-dots-to','violet',6,at(-123,13,-13,bot(mint),.75)+at(123,6,16,disc(0,0,45,pink)+smile(0,0,1.3))+
  at(-2,3,-6,disc(0,0,95,paper)+circle(0,0,82,sky)+avatarEars+rect(-68,-46,136,109,48,gold)+
    spot(-26,-6,7)+spot(26,-6,7)+spot(-45,12,9,pink)+spot(45,12,9,pink)+
    path('M-7 7H7L0 14Z',ink)+line('M0 14q-10 21-23 6M0 14q10 21 23 6'))+star(187,-55,19))
const iconTiles=repeat(4,i=>at(i%2?44:-44,i<2?-43:43,0,card(-37,-37,74,74,15,paper)+
  [heart(0,1,23),star(0,0,27,lilac),bolt(0,0,.62),tick(0,0,23)][i]))
cover('icons-dots-to','peach',1,at(0,-3,8,iconTiles)+code(-159,8,.74)+star(140,-40,21,paper)+plus(166,33,.88))
cover('applicator-dev','ice',7,at(-2,-4,-7,card(-92,-74,184,148,15,paper)+line('M-92-40H92')+
  repeat(3,i=>spot(-73+i*15,-57,4,[red,gold,mint][i]))+code(0,15,1.33,blue))+tail(-121,4,-7)+star(135,-47,24,gold)+star(166,25,11,paper))
cover('ulties-com','lemon',0,at(-22,-7,-5,terminal+code(-12,7,.96,mint))+
  at(74,17,10,phone+bolt(0,0,.83),.95)+rays(136,-53,47)+star(-168,-20,22,paper))
const pointer=path('M-23-33L36 9L10 11L23 34L6 42L-7 19L-24 39Z',gold)
cover('ui-dots-to','rose',2,at(-44,-36,-8,card(-61,-33,122,66,32,blue)+circle(28,0,23,paper))+
  at(28,34,-8,card(-74,-28,148,56,11,paper)+line('M-50 0H44',ink,5)+circle(-8,0,14,mint))+
  at(80,10,4,pointer)+star(120,-55,17,paper)+plus(-149,34,.91))
cover('checklist-dots-to','jade',5,at(-10,1,5,card(-73,-88,146,176,10,paper)+
  rect(-35,-97,70,25,7,sky)+repeat(3,i=>at(-43,-40+i*42,0,rect(-12,-12,24,24,5,i<2?mint:paper)+
    (i<2?line('M-6-2l7 7 15-19',ink,5):'')+bars(28,-6,66,2,12))))+
  tick(75,41,43,gold)+rays(130,-11,53)+star(-154,11,22,paper))

// Three letters, one inbox.
cover('letterstack-app','ice',3,cloud(-164,-45,.87)+cloud(161,23,.68)+
  at(-20,-26,-16,card(-74,-45,148,90,8,blue))+
  at(-3,-8,-4,card(-76,-46,152,92,8,mint))+
  at(8,19,7,mail+heart(0,12,16,red))+star(128,-46,22,gold)+star(-134,32,14,paper))

// Milestones. Draw symbolic awards instead of fabricating credentials or seals.
const laurel=repeat(2,i=>`<g transform="scale(${i?-1:1} 1)">`+
  line('M-51 85Q-167 52-125-61',ink,3)+
  repeat(6,j=>at(-126+2*(j-1)**2,-58+j*25,-15-j*12,
    path('M0 10Q-22-9 0-35Q20-10 0 10Z',i?mint:gold),.85))+'</g>')
const trophy=path('M-57-57H-97Q-97 15-37 12M57-57H97Q97 15 37 12',none,ink,12)+
  path('M-57-57H-97Q-97 15-37 12M57-57H97Q97 15 37 12',none,gold,5)+
  rect(-10,22,20,57,4,gold)+path('M-65-70H65Q64 34 0 34Q-64 34-65-70Z',gold)+rect(-72,-80,144,16,6,paper)+
  rect(-45,64,90,20,6,ink)+rect(-28,69,56,9,2,paper,none)
const scroll=path('M-114-29V29H108V-29Z',paper)+circle(108,0,29,paper)+circle(108,0,16,gold)+line('M-98-12H73',ink,3)+
  path('M-38 17l-26 56 26-9 14 15 22-53L25 68 36 52 60 57 16 6Z',red)+rect(-31,-31,47,62,7,blue)+star(-7,1,16,paper)
cover('cybersecurity','jade',4,laurel+shield(blue)+lock+star(162,26,18,paper)+star(-169,-49,12))
cover('capture-the-flag','lemon',0,at(-28,5,0,trophy)+at(-28,-20,0,flag.replace(red,paper),.39)+at(88,-20,8,flag,.96)+star(-170,-26,24,paper)+rays(150,31,104))
const podium=rect(-139,32,93,55,0,mint)+rect(46,45,93,42,0,lilac)+rect(-46,-4,92,91,0,paper)+star(0,39,26,gold)
cover('security-challenges','ice',1,podium+at(0,-48,0,trophy,.48)+at(-94,-6,-12,lock,.68)+at(94,-2,15,bug,.93)+rays(-157,-27,-60)+star(158,18,16,red))
cover('laravel-certification','peach',6,at(-8,-9,-18,scroll,1.08)+code(-125,-57,.61)+star(119,37,20,paper)+star(176,-19,10,gold))
const diploma=card(-107,-68,214,136,6,paper)+rect(-95,-56,190,112,3,none,ink,2)+bars(-74,-37,111,3,15)+bars(-74,23,56,2,10)
cover('php','violet',5,at(-15,-4,-7,diploma)+at(70,13,9,medal(gold),.77)+code(157,-30,.62)+star(-160,0,17,paper))
const person=c=>path('M-38 41Q-38-1 0-1Q38-1 38 41Z',c)+circle(0,-18,24,paper)+smile(0,-19,.69)
cover('baernholdt','lime',2,at(-89,21,0,person(sky),1.22)+at(89,21,0,person(pink),1.22)+at(0,12,0,person(gold),1.59)+
  at(0,-76,0,code(0,0,.7))+star(-138,-46,17,paper)+star(147,-36,12,red))
const gem=path('M-95-24L-51-70H51L95-24 0 76Z',sky)+path('M-95-24H95L0 76Z',blue)+
  path('M-47-24L0-70 47-24 0 76Z',mint)+line('M-95-24H95M-51-70l4 46M51-70l-4 46')+path('M-47-24L0-70 47-24Z',paper)
cover('toptal','ice',0,at(0,3,-7,gem,1.12)+star(130,-53,27,gold)+star(-137,24,16,paper)+star(167,20,10,paper))
cover('company-growth','jade',5,repeat(4,i=>rect(-106+56*i,48-i*35,44,37+i*35,4,[pink,gold,mint,blue][i]))+
  line('M-144 12l83-61 34 11 89-58m-37-2 37 2-8 32',ink,8)+at(123,36,0,coin,1.28)+star(-77,-86,17,paper))
cover('hooks','rose',7,line('M-18 27Q-70 104 15 91Q126 75 160 136',ink,9)+at(-76,-12,-19,piece,1.03)+at(52,-8,64,plug,1.35)+rays(-153,-13,-74)+star(151,-42,20,paper))
const download=path('M-16-44H16V2H39L0 41-39 2H-16Z',blue)
cover('packagist-9-5-million','jade',5,at(0,22,-7,box,1.35)+at(-114,-18,-12,download,1.05)+at(114,-18,12,download,1.05)+star(-49,-78,18,gold)+star(62,-55,13,paper))
cover('package-downloads','violet',2,at(-97,31,-8,box,.8)+at(92,30,7,box,.8)+at(0,49,0,box,.77)+
  at(1,-46,0,download,1.24)+cloud(-130,-59,.82)+cloud(131,-55,.64))
const helm=around(8,0,()=>line('M0 0v-92',ink,9)+circle(0,-90,7,gold))+
  circle(0,0,65,none,ink,23)+circle(0,0,65,none,gold,14)+circle(0,0,24,paper)+spot(0,0,10,red)
cover('voyager','lemon',3,at(-15,0,-12,helm)+at(143,22,3,boat,.58)+cloud(-160,-47,.86)+star(107,-60,14,paper))
const awning=repeat(7,i=>at(-102+29*i,0,0,path('M0-62H29V-24Q15 4 0-24Z',i%2?paper:red)))
const shop=card(-94,-66,188,140,5,paper)+rect(-75,0,68,54,0,sky)+rect(12,0,57,73,0,blue)+spot(26,39,4,paper)+
  line('M-60 39l25-25M-43 39l15-15',paper,4)+awning+rect(-106,-80,212,19,4,gold)
cover('company','peach',4,shop+at(108,31,12,coin,1.24)+star(-157,2,21,paper)+rays(146,-45,60))
const board=card(-115,-73,230,142,7,gold)+rect(-102,-60,204,117,3,ink)+
  rect(-42,52,42,7,3,paper)+code(-6,-8,1.24,paper)
cover('assistant-teaching','jade',1,board+at(103,14,24,pen,.96)+at(-110,51,-13,apple,1.23)+star(164,-20,19,gold))
const branch=line('M-36 61V-57M-36 30C-36-14 40 14 40-35V-55',ink,11)+
  circle(-36,-58,17,mint)+circle(40,-58,17,red)+circle(-36,60,17,gold)
cover('open-source','lime',6,at(-44,2,0,branch,1.16)+at(70,15,-9,chat(paper)+code(0,-9,1),.94)+heart(108,-67,20)+star(-153,-43,19,paper))
const cap=path('M-60-8V43Q0 77 60 43V-8Z',blue)+path('M-112-21L0-70 112-21 0 28Z',ink)+
  line('M0-21L84 1v47',gold,6)+spot(0,-21,6,gold)+path('M84 34L72 66H96Z',gold)
cover('web-integration','chalk',7,at(-4,-2,-7,cap,1.17)+code(-164,22,.75)+star(151,-34,23,red)+star(168,25,11,paper))
