// Run from the repository root using the same Chrome setup as render-covers.cjs.
// BG01–04 are photographic concepts. This draws BG05–20, including four app studies.
const {chromium}=require('playwright')
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs')
const directory='public/showcase/cph'
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const circle=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const line=(d,stroke,w=2,extra='')=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" ${extra}/>`
const path=(d,fill)=>`<path d="${d}" fill="${fill}"/>`
const group=(transform,art)=>`<g transform="${transform}">${art}</g>`
const text=(x,y,label,size,color='#fff',weight=600,anchor='start',font='Helvetica Neue,Arial,sans-serif')=>
  `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" text-anchor="${anchor}" fill="${color}" font-weight="${weight}">${label}</text>`
const mono=(x,y,label,size,color,anchor)=>text(x,y,label,size,color,600,anchor,'Menlo,monospace')
const jet=(x,y,scale,angle,fill='#fff')=>group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
  path('M82 0Q80-8 61-9H21L-20-67H-32L-12-9L-53-6L-69-27H-76L-69 0L-76 27H-69L-53 6L-12 9L-32 67H-20L21 9H61Q80 8 82 0Z',fill))
const grid=(step,color)=>repeat(1+Math.ceil(1440/step),i=>line(`M${i*step} 0v960M0 ${i*step}h1440`,color))
const rings=(x,y,n,step,color)=>repeat(n,i=>`<circle cx="${x}" cy="${y}" r="${(i+1)*step}" fill="none" stroke="${color}" stroke-width="2"/>`)
const code=(x,y,n,h,color)=>repeat(n,i=>rect(x+i*7,y,[1,5,2,3,5,1,3][(i*i+3*i)%7],h,color))
const scene=(colors,art)=>`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="960" viewBox="0 0 1440 960">
  <defs><linearGradient id="sky" x2="0.35" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>
  <linearGradient id="metal" x2="0.85" y2="0.15"><stop stop-color="#657d93"/><stop offset=".45" stop-color="#fff"/><stop offset=".7" stop-color="#8ba4c3"/><stop offset="1" stop-color="#284363"/></linearGradient>
  <filter id="shade" x="-60%" y="-60%" width="220%" height="240%"><feDropShadow dx="6" dy="30" stdDeviation="30" flood-color="#020d31" flood-opacity=".5"/></filter></defs>
  ${rect(0,0,1440,960,'url(#sky)')}${art}</svg>`
const shadow=art=>`<g filter="url(#shade)">${art}</g>`
function shot(n,x,y,scale,angle,left,top,w,h,r=36){
  // Frame a detail from one of the case study’s original App Store screenshots.
  const data=readFileSync(`${directory}/${n}.webp`).toString('base64')
  return group(`translate(${x} ${y}) rotate(${angle}) scale(${scale}) translate(${-w/2} ${-h/2})`,shadow(
    `<clipPath id="crop${n}">${rect(0,0,w,h,'white',r)}</clipPath><image clip-path="url(#crop${n})" x="${-left}" y="${-top}" href="data:image/webp;base64,${data}" width="460" height="1000"/>`))
}
const navy='#06193c',ice='#d8efff',amber='#ffce55',mint='#78ffdc'
const studies={
  '05':scene(['#1b67df','#02194a'],rings(813,470,9,92,'#a8eeff45')+
    line('M-80 736Q610 62 1510 287','#e7fcff88',5,'stroke-dasharray="14 24"')+jet(1195,241,.76,9)+
    shot(2,788,560,1.66,9,28,224,404,774,85)),
  '06':scene(['#3f356d','#e38d8a','#ffe2af'],circle(1070,346,260,'#fff8dd99')+
    repeat(8,i=>line(`M-10 ${730+i*48} Q750 ${270+i*75} 1450 ${680+i*36}`,'#fff5',2))+
    shot(1,790,455,1.65,-13,0,256,460,439,46)),
  '07':scene(['#bde0ff','#665fba'],group('rotate(-10 760 470)',
    shot(0,180,507,1.08,0,0,158,460,820)+shot(3,785,470,1.21,0,12,8,436,793)+shot(2,1350,615,1.24,0,30,225,400,775,78))),
  '08':scene(['#070b49','#2f37cc'],group('rotate(21 720 480)',repeat(10,i=>line(`M${i*227-311} -430v685m0 390v720`,'#878ff595',12))+
    line('M-360 449H1730',amber,9,'stroke-dasharray="64 57"'))+text(1000,356,'P5',244,amber,800)+
    shot(4,700,535,1.32,-10,28,225,404,775,83)),
  '09':scene(['#101727','#09111c'],group('rotate(-7 800 480)',
    repeat(6,row=>{
      const label=['      CPH    ','   AFGANG    ','   SK1585    ','  BARCELONA  ','    15:25    ','    A20      '][row]
      return repeat(label.length,i=>{
        const x=40+i*112,y=18+row*155
        return rect(x,y,104,144,'#03060a',9)+rect(x+3,y+3,98,137,row===3?'#1a4a9a':'#202b39',7)+
          text(x+52,y+104,label[i],89,row===4?amber:ice,600,'middle')+rect(x,y+69,104,5,'#03060a')+
          rect(x+2,y+5,100,64,'#ffffff0d',5)
      })
    }))),
  '10':scene(['#133c7c','#509ceb'],rings(860,410,7,103,'#b3eeff33')+
    group('rotate(-13 800 450)',shadow(rect(362,193,965,510,'#fff8e9',34)+rect(362,193,965,90,navy,32)+rect(362,248,965,44,navy)+
      mono(417,257,'BOARDING PASS',32,ice)+mono(1032,257,'SK 1585',32,amber)+
      text(418,460,'CPH',111,navy)+jet(766,420,.74,0,'#1d6aca')+text(871,460,'BCN',111,navy)+
      mono(425,535,'GATE       DEPARTURE',26,'#54617c')+mono(425,607,'A20     15:25',49,navy)+
      line('M1160 301V699',navy,3,'stroke-dasharray="12 11"')+group('translate(1291 334) rotate(90)',code(0,0,45,97,navy))))),
  '11':scene(['#001329','#063f49'],grid(72,'#78ffdc12')+rings(802,456,7,96,'#78ffdc5e')+
    repeat(120,i=>group(`rotate(${i*3} 802 456)`,line('M802 65v'+(i%5?10:29),mint,3)))+
    repeat(64,i=>group(`rotate(${i-15} 802 456)`,line('M802 456V-305',`rgba(70,255,177,${.008+i*.002})`,12)))+
    line('M802 456L1360 -28',mint,4)+line('M1430 680Q770 646 439 125',mint,3,'stroke-dasharray="9 12"')+
    jet(819,507,.8,-151,mint)+mono(881,457,'SK 1585',27,mint)+
    [[421,397],[971,195],[1130,685],[601,716]].map(([x,y])=>circle(x,y,7,mint)+circle(x,y,25,'#78ffdc22')).join('')),
  '12':scene(['#a1c4d9','#e4fbff','#48668e'],repeat(10,i=>rect(i*178,-10,12,1020,'#254a6a55'))+
    repeat(7,i=>line(`M0 ${i*204}L1440 ${440+i*48}`,'#254a6a55',9))+
    group('rotate(5 810 392)',rect(529,-20,18,390,navy)+rect(1073,-20,18,390,navy)+
      shadow(rect(322,252,984,362,navy,12)+rect(351,281,258,301,amber,8)+
      line('M482 526V350m-87 88 87-88 85 88',navy,30)+jet(743,428,.93,-28)+text(855,503,'A20',194,'white',700)))),

  '13':scene(['#d0ebeb','#9fc9d3'],grid(120,'#ffffff80')+
    path('M130 0H890L870 142L920 230L875 360L820 410L850 480L906 556L799 595L706 540L495 680L429 793L295 749L0 850V0M1440 150L1255 292L1244 380L1170 420L1231 499L1440 600Z','#f1e9d8')+
    path('M802 562L886 514L987 558L977 602L923 668L876 640Z','#ebe3ce')+
    line('M175 726L611 486L821 348L903 552L972 605L1185 496L1440 516','white',11)+
    line('M903 552C1039 386 802 140 440 150',navy,5,'stroke-dasharray="15 18"')+
    circle(903,552,39,'#023c7650')+circle(903,552,19,navy)+circle(903,552,9,'white')+
    text(675,370,'København',48,navy)+text(1110,407,'Malmö',40,navy)+
    rect(820,605,168,74,navy,37)+mono(903,655,'CPH',44,'white','middle')+jet(839,243,.86,-139,'#e34520')),
  '14':scene(['#24758b','#084258'],group('rotate(28 800 440)',
    repeat(18,i=>rect(95*i,-800,44,2600,'#0006',18)+rect(95*i+5,-800,8,2600,'#fff2')))+
    group('rotate(-23 801 480)',line('M799 96Q582 -391 1070 -110L799 96','#e9d5a5',17)+
      shadow(path('M558 830V196L694 60H914L1050 196V830Z','#fff2ce')+circle(801,128,27,navy)+
      rect(558,223,492,110,'#f1623e')+mono(801,295,'KØBENHAVN',55,navy,'middle')+
      text(801,492,'CPH',167,navy,800,'middle')+code(594,542,60,177,navy)+mono(801,781,'SK 1585',51,navy,'middle')))),
  '15':scene(['#e45043','#ffca87'],circle(836,458,323,'#ffe7b0')+
    repeat(12,i=>rect(i%2?-60:1070,50+75*i,330+20*i,12,'#ffecbb',6))+
    group('rotate(-26 849 422)',repeat(3,i=>rect(-350,380+i*32,1120,30,[navy,'#e74b34','#ffaf3e'][i]))+
      jet(845,410,3.8,0,navy))+path('M0 895Q600 604 1440 831V960H0Z','#146277')+
    path('M0 792Q880 985 1440 668V960H0Z',navy)),
  '16':scene(['#172963','#ff8691','#ffdb95'],circle(960,478,177,'#fff2b3')+
    repeat(8,i=>rect(i%2?70:1082,160+64*i,310+30*i,4,'#fff9',2))+
    jet(1095,222,1.03,-19,navy)+path('M650 960L706 466H881L947 960Z',navy)+
    path('M779 960L796 470H861L883 960Z','#355285')+rect(600,474,393,43,navy,7)+
    path('M570 315H1020L976 468H618Z',navy)+repeat(7,i=>rect(631+49*i,335,40,104,i<4?'#283f68':'#ffb975',4))+
    rect(559,289,473,26,navy,8)+rect(703,227,185,69,navy,7)+line('M764 238V67M816 261V141M846 241V101',navy,9)+
    circle(764,63,9,'#ff5e3a')+repeat(32,i=>rect(46*i,798-(i*13)%70,48,350,navy))),
  '17':scene(['#182337','#384654'],group('rotate(-27 830 465)',
    rect(412,-520,871,2048,'#101722')+line('M444 -600V1500M1251 -600V1500','#e6eeff',8)+
    repeat(2,side=>repeat(6,i=>rect(502+side*387+51*i,650,32,368,'#e6eeff')))+
    mono(847,558,'22L',229,'#ede7d3','middle')+repeat(5,i=>rect(834,199-i*208,26,127,'#f5ecd0'))+
    repeat(19,i=>[411,1284].map(x=>circle(x,84*i-400,16,'#00dfff33')+circle(x,84*i-400,6,'#a4eeff')).join(''))+
    line('M-100 139Q343 138 343 361V1576M1374 -200V1440',amber,9))),
  '18':scene(['#062651','#05122b'],grid(64,'#38bdff22')+
    repeat(9,i=>line(`M50 ${160+i*80}H${372+i*14}L800 474L${1040+19*i} ${71+i*99}H1580`,i===5?amber:'#6bcbff99',i===5?7:3))+
    group('translate(795 455)',repeat(3,i=>{
      const y=70-i*106
      return shadow(path(`M-214 ${y}l214 -104 214 104v52L0 ${y+160}l-214 -108Z`,'#2965e5')+
        path(`M-214 ${y}l214 -104 214 104L0 ${y+108}Z`,i===2?ice:'#99c4ff')+
        repeat(5,j=>circle(65+23*j,y+100-11.5*j,6,mint)))
    })+jet(0,-153,.85,-25,navy))+
    [[401,203,'API'],[1172,324,'A20'],[1166,705,'CPH']].map(([x,y,label])=>
      rect(x-65,y-32,130,64,navy,21)+mono(x,y+13,label,37,ice,'middle')).join('')),
  '19':scene(['#627c92','#c6d9e7'],repeat(12,i=>line(`M${i*157-519} 0l673 960`,'#fff3',20))+
    line('M804 250V0',navy,24)+shadow(circle(804,454,353,navy)+circle(804,454,341,'url(#metal)')+
    circle(804,454,325,'#fffef1')+repeat(60,i=>group(`rotate(${6*i} 804 454)`,line('M804 155v'+(i%5?24:81),navy,i%5?9:24)))+
    mono(804,349,'CPH',38,navy,'middle')+group('rotate(102.5 804 454)',line('M804 505V265',navy,39))+
    group('rotate(150 804 454)',line('M804 505V177',navy,22))+
    group('rotate(288 804 454)',line('M804 520V177','#f63c35',8)+circle(804,213,29,'#f63c35'))+circle(804,454,20,'#f63c35'))),
  '20':scene(['#080925','#21114c'],repeat(182,i=>circle((i*3517)%1440,(i*i*73)%960,1+i%3,'#ecdeffaa'))+
    circle(790,1154,847,'#142978')+rings(790,1154,1,848,'#66cfff')+
    repeat(13,i=>line(`M-63 1160Q789 ${95+i*85} 1643 1160`,'#a471ff77',2))+
    repeat(15,i=>line(`M460 674Q${599+i*54} ${-325+i*15} ${991+i*42} 640`,['#64e8ff','#ff6399','#ffa35c'][i%3],2))+
    circle(460,674,16,ice)+rings(460,674,3,16,'#fff7')+jet(862,251,.88,2)+mono(408,779,'CPH',51,ice))
}
async function render(){
  mkdirSync(directory+'/backgrounds',{recursive:true})
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage()
    for(const [key,svg] of Object.entries(studies)){
      const data=await page.evaluate(async svg=>{
        const image=new Image()
        image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
        await image.decode()
        const canvas=document.createElement('canvas')
        canvas.width=image.naturalWidth
        canvas.height=image.naturalHeight
        canvas.getContext('2d').drawImage(image,0,0)
        return canvas.toDataURL('image/webp',.94)
      },svg)
      writeFileSync(`${directory}/backgrounds/${key}.webp`,Buffer.from(data.split(',')[1],'base64'))
    }
  }finally{await browser.close()}
}
render().catch(error=>{console.error(error);process.exitCode=1})
