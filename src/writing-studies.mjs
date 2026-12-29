// SVG coordinates are shared by the player and the stills in the contact sheet.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`
const bg=color=>rect(0,0,1000,500,color)
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const path=(d,fill='none',stroke='none',width=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
const text=(x,y,size,label,color='white',style='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" ${style}>${label}</text>`
const center='text-anchor="middle"'
const mono='class="mono"'
const serif='class="serif"'
const at=(x,y,content,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${content}</g>`
const move=(kind,start,duration,content)=>`<g data-motion="${kind} ${start} ${duration}">${content}</g>`
const star=(x,y,r,c)=>at(x,y,`<g transform="scale(${r/20})">${path('M0 -20Q1 -1 20 0Q1 1 0 20Q-1 1 -20 0Q-1 -1 0 -20',c)}</g>`)
const gradient=(id,...colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const ink='#14172a'
const studies=[
  function blueprint(){
    return bg('#123bb3')+repeat(41,i=>path(`M${25*i} 0v500 M0 ${25*i}h1000`,'none','#ffffff18',1))+
      repeat(4,i=>at(34+i%2*932,i<2?34:466,path('M-10 0H10 M0 -10V10','none','#95c9ff')))+
      repeat(3,i=>move('drop',.35+i*.75,1.5,at(765,378-i*125,
        path('M-173 0L0 82L173 0V22L0 104L-173 22Z','#10298b','#bfeaff')+
        path('M-173 0L0 -82L173 0L0 82Z',['#4066ff','#729dff','#bdefff'][i],'#e1faff')+
        `<g transform="matrix(1 -.47 1 .47 0 0)">${text(0,27,42,['{ }','PHP','AI'][i],i===2?ink:'white',center+' '+mono)}</g>`)))+
      move('rise',0,.8,text(65,166,81,'I write about'))+
      move('rise',.45,.8,text(60,269,113,'software,','#c2faff'))+
      move('draw',1.2,2,path('M64 290H530','none','#89ecff',3))+
      move('rise',1.45,1,text(65,367,71,'from PHP to AI.'))
  },
  function proof(){
    return bg('#f7f0dd')+rect(0,0,16,500,'#ea5734')+
      repeat(5,i=>circle(52,54+i*98,10,'#c6bdab'))+
      move('draw',1.4,1.15,path('M151 251L544 241','none','#fee353',78))+
      move('rise',0,.9,text(123,158,115,'I write about',ink,serif))+
      move('rise',.5,.9,text(126,280,112,'software, from',ink,serif))+
      move('rise',1,.9,text(126,405,117,'PHP to AI.',ink,serif))+
      move('draw',2.4,.9,path('M121 425Q221 403 358 424L154 433','none','#295ccc',6))+
      move('draw',3.3,1,path('M603 308C424 312 452 450 600 432S740 292 571 309','none','#ec4b32',7))+
      move('draw',4.2,1,path('M837 355q-38 49-122 32l30 -21m-30 21 24 30','none','#ec4b32',6))+
      at(852,99,move('stamp',3.6,.65,circle(0,0,64,'#1743bd')+text(0,14,44,'&lt;/&gt;','white',center+ ' '+mono)),12)
  },
  function terminal(){
    const green='#a1ffbc'
    return bg('#0b201d')+rect(42,40,916,420,'#051411',21)+
      repeat(3,i=>circle(79+i*26,74,7,['#fd8574','#ffd889',green][i]))+
      text(500,81,20,'mark@portfolio ~','#97b4ab',mono+' '+center)+
      path('M43 105H957','none','#214037')+
      move('type',0,1.2,text(79,170,39,'$ cat writing.md',green,mono))+
      ['I write about','software, from','PHP to AI.'].map((line,i)=>move('type',1.3+i*1.1,1.05,text(75,251+i*80,71,line,i===1?green:'#effff6',mono))).join('')+
      move('blink',4.55,1.45,rect(518,357,32,63,green))
  },
  function alpine(){
    return gradient('sky','#10143a','#5654af','#fa8b85','#ffd686')+bg('url(#sky)')+
      repeat(35,i=>move('shine',i%6*.31,3,star(i*233%995,i*131%301,2+i%4,'#ffefe1')))+
      move('sun',0,5.6,circle(781,297,139,'#ffe9ae'))+
      move('ridge',0,4.4,path('M-90 398L66 305 184 350 380 280 593 377 783 253 836 293 962 195 1110 340V510H-90Z','#564892')+path('M881 258L962 195 1026 258 964 226 946 241 948 222Z','#ffd1bd'))+
      move('ridge',.3,3,path('M-90 461L101 345 245 389 383 358 621 428 883 316 943 325 1100 267V510H-90Z','#272856'))+
      move('rise',0,1.6,path('M-10 378Q258 415 382 460Q673 496 1010 351V550H-10Z','#111638')+
        repeat(58,i=>at(i*18,396+78*Math.sin(i/18)-i*.24,path(`M-12 15L0 -${14+i*23%42}L12 15Z`,'#111638'))))+
      move('fade',.1,1.5,text(65,134,85,'I write about'))+
      move('fade',.7,1.5,text(62,222,102,'software,','#fff4d8'))+
      move('fade',1.5,1.5,text(68,289,68,'from PHP to AI.'))
  },
  function departures(){
    return bg('#151515')+text(57,66,23,'WRITING   /   MARK TOPPER','#ffbf3b',mono)+
      repeat(5,i=>rect(838+i*21,43,12,23,i<3?'#ffbf3b':'#605135'))+
      ['I WRITE ABOUT','SOFTWARE, FROM','PHP TO AI.'].map((row,j)=>repeat(14,i=>{
        const color=j===2?'#ffbf3b':'#f8f6ea'
        return at(85+i*64,155+j*115,rect(-30,-54,60,107,'#2c2d2e',6)+
          move('flip',.06*i+j*1.15,.85,text(0,27,73,row[i]||'',color,center+' '+mono))+
          rect(-30,-2,60,3,'#151515'))
      })).join('')
  },
  function orbit(){
    return bg('#120d28')+repeat(75,i=>circle(i*173%1000,i*127%500,i%3+1,'#42355f'))+
      at(500,250,repeat(3,i=>at(0,0,
        `<ellipse rx="${425+i*19}" ry="${194+i*9}" fill="none" stroke="#7666aa" stroke-width="1.5"/>`+
        move('orbit',i*.43,5,circle(425+i*19,0,15+i*7,['#ffa981','#b2f6d2','#cb9aff'][i])),i*13-13)))+
      repeat(6,i=>move('shine',i*.4,2.7,star([121,225,734,887,304,688][i],[215,90,78,324,410,421][i],13,'#fff6b8')))+
      move('stamp',0,1.2,text(500,179,73,'I write about','white',center))+
      move('stamp',.45,1.2,text(500,280,119,'software,','#cfafff',center))+
      move('stamp',.9,1.2,text(500,355,72,'from PHP to AI.','white',center))
  },
  function poster(){
    return bg('#ff572e')+at(825,135,move('spin',0,5.6,repeat(8,i=>at(0,0,rect(-18,-171,36,342,ink),i*22.5))))+
      move('slide',0,1,text(40,132,107,'I write about',ink))+
      move('slide',.6,1.2,text(29,306,211,'software,','#fff1d2'))+
      move('slide',1.4,1.2,text(40,443,128,'from PHP to AI.',ink))
  },
  function comic(){
    return '<pattern id="dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.8" fill="#14172a"/></pattern>'+
      bg('#92dcfb')+bg('url(#dots)')+
      at(500,250,move('stamp',0,.9,path('M-468 -186L-308 -145 -260 -240 -140 -170 10 -239 105 -176 344 -236 322 -130 464 -153 382 -38 485 53 375 73 420 226 254 166 171 237 42 167 -149 235 -217 163 -442 224 -382 73 -483 26 -357 -60Z','#ffe14f',ink,10)))+
      at(500,250,move('stamp',.28,.8,text(0,-80,70,'I write about',ink,center))+
        move('stamp',.86,.8,text(3,28,118,'software,',ink,center)+text(0,19,118,'software,','#f64353',center+' stroke="#14172a" stroke-width="4"'))+
        move('stamp',1.5,.8,text(0,105,73,'from PHP to AI.',ink,center)),-5)+
      repeat(4,i=>at([82,882,132,913][i],[169,344,357,107][i],move('spin',2+i*.4,1.7,star(0,0,38,'#fff'))))
  },
  function signal(){
    return bg('#08091d')+repeat(45,i=>move('wave',i*.036,4.3,
      path(`M-50 ${368+i*4} C180 ${325+i*5} 223 ${500-i*2} 390 ${388+i*2} S600 ${154+i*9} 736 ${246+i*5} S920 ${180+i*5} 1100 ${145+i*7}`,'none',`hsl(${174+i*3} 98% 69%)`,1.6)))+
      move('rise',.1,1,text(60,134,91,'I write about'))+
      move('rise',.6,1,text(57,226,102,'software, from','#b0fdff'))+
      move('rise',1.1,1,text(60,315,91,'PHP to AI.'))
  },
  function silver(){
    return gradient('steel','#fff','#acb7d3','#566078','#fff','#c8d6ed')+bg('#090909')+
      move('draw',0,1.35,path('M54 52H946','none','#aaaaaa'))+
      move('draw',.2,1.35,path('M946 448H54','none','#aaaaaa'))+
      move('fade',0,1,text(500,148,72,'I write about','white',center+' '+serif))+
      at(548,255,repeat(9,i=>move('turn',.5+i*.15,1.65,
        text([-363,-277,-208,-154,-65,43,122,196,265][i],48,153,'software,'[i],'url(#steel)',center))))+
      move('fade',2.3,1.2,text(500,398,78,'from PHP to AI.','white',center+' '+serif))+
      move('glint',3.2,2.4,star(830,207,36,'white'))
  }
]

export function blueprintArtwork(){
  return studies[0]()
}

export function writingStudies(articleCount){
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">@metadata
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="/components/writing/player.css">

<script defer src="/components/catalog.js"></script>
<script defer src="/blueprint.js"></script>
<script defer src="/components/writing/player.js"></script>
</head><body>
<main id="studies">
  <header><h1>Writing <span>/ Motion studies</span></h1><a href="/blog/">Read all ${articleCount} posts ↗</a></header>
  <div id="screen" role="img" aria-label="I write about software, from PHP to AI."></div>
  <div class="controls">
    <button id="play" aria-label="Play"></button>
    <button id="replay" aria-label="Replay">↻</button>
    <input type="range" min="0" max="6000" step="10" aria-label="Animation timeline">
    <output aria-live="off"></output>
  </div>
  <div class="selection">
    <h2 aria-live="polite"></h2>
    <button id="prev" aria-label="Previous concept">←</button>
    <button id="next" aria-label="Next concept">→</button>
  </div>
  <nav aria-label="Writing concepts">${studies.map((draw,i)=>`<button><svg aria-hidden="true" viewBox="0 0 1000 500">${draw()}</svg><span>${String(i+1).padStart(2,'0')}</span></button>`).join('')}</nav>
</main></body></html>`
}
