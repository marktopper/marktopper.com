// Original line drawings. Coordinates use a fixed print scale.

function drawing(ink='#1c45b1'){
 let out=''
 const add=s=>{out+=s}
 const line=(x,y,u,v,w=1,c=ink)=>add(`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}"/>`)
 const rect=(x,y,w,h,c=ink)=>add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`)
 const shape=(d,c=ink,s='none',w=1)=>add(`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`)
 return {add,line,rect,shape,get:()=>out}
}
export function harbor(night=false,scene="harbor"){
 const ink=night?'#89aeff':'#1c45b1'
 const paper=night?'#101929':'#faf9f4'
 const {add,line,rect,shape,get}=drawing(ink)
 let seed=127
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 add(`<svg class="harbor" aria-hidden="true" viewBox="0 0 880 560" xmlns="http://www.w3.org/2000/svg"><style>
 @media(prefers-reduced-motion:no-preference){
 .boat{animation:sail 10s ease-in-out infinite alternate}
 .rotor{animation:spin 26s linear infinite}
 .train{animation:cross 14s -7s linear infinite}
 .clouds{animation:drift 18s ease-in-out infinite alternate}
 .star{animation:glow 2.8s ease-in-out infinite alternate}
 .light{animation:glow 4.2s ease-in-out infinite alternate}
 @keyframes glow{from{opacity:.35}to{opacity:1}}
 @keyframes cross{from{transform:translateX(-590px)}to{transform:translateX(560px)}}
 @keyframes spin{to{transform:rotate(360deg)}}
 @keyframes drift{to{transform:translateX(42px)}}

 .sky{animation:rise 1.6s cubic-bezier(.22,1,.36,1) both}
 .birds{animation:fly 12s ease-in-out infinite alternate}


 .waves{animation:ripple 3.8s ease-in-out infinite alternate}
 @keyframes sail{from{transform:translate(78px,2px)}35%{transform:translate(30px,-5px)}70%{transform:translate(9px,2px)}}
 @keyframes fly{from{transform:translate(-65px,18px)}}
 @keyframes rise{from{opacity:0;transform:translateY(100px)}}
 @keyframes ripple{to{transform:translateX(-11px);opacity:.62}}
 }
 </style><defs>
 <pattern id="etch" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3L3 0" stroke="${ink}" stroke-width="1"/></pattern>
 <linearGradient id="wash"><stop stop-color="white" stop-opacity="0"/><stop offset="${scene==='bridge'?'.16':0}" stop-color="white" stop-opacity="0"/><stop offset=".32" stop-color="white"/></linearGradient>
 <mask id="edge"><rect width="880" height="560" fill="url(#wash)"/></mask></defs><g mask="url(#edge)">
 <g transform="translate(${scene==='mill'?-164:scene==='bridge'?-25:0} 0)"><g class="sky"><circle cx="595" cy="205" r="104" fill="${night?'#ffda91':'#ff6842'}"/>`)
 for(let i=0;i<30;i++) {
 const y=228+i*2.7,x=Math.sqrt(104**2-(y-205)**2)
 line(595-x,y,595+x,y,.2+i*.065,paper)
 }
 if(night)for(let j=0;j<52;j++){
   const x=160+Math.abs(Math.sin(j*137.1))*700,y=18+Math.abs(Math.sin(j*9.38))*230
   if(Math.hypot(x-595,y-205)>110)add(`<circle class="star" style="animation-delay:-${j%5}s" cx="${x}" cy="${y}" r="${j%3===0?2:1}" fill="#ffecbe"/>`)
 }
 add('</g></g><g class="clouds">')
 for(const [x,y,w] of [[150,255,190],[305,190,115],[666,140,130],[734,213,185],[345,274,100]]){
 for(let j=0;j<7;j++)line(x+rnd()*w*.45,y-j*3,x+w*(.5+rnd()*.5),y-j*3,.7)
 }
 add('</g><g class="birds">')
 for(const [x,y,k] of [[390,118,1],[440,96,.65],[464,130,.48],[275,235,.4]]){
 add(`<path transform="translate(${x} ${y}) scale(${k})" d="M-21 -5Q-5 -5 0 2Q7 -10 23 -10Q8 -6 1 7Q-8 -2 -21 -5" fill="${ink}"/>`)
 }
 add('</g>')
 function tower(x,y,k){
 add(`<g transform="translate(${x} ${y}) scale(${k})">`)
 rect(-14,148,28,(370-y)/k-148)
 rect(-12,153,16,(370-y)/k-153,paper)
 for(let j=0;j<4;j++)rect(-11+j*5,157,3,23)
 for(let j=0;j<9;j++)line(-11,187+j*3,5,187+j*3)
 shape('M-18 152L-18 146Q-5 137 -10 124L10 124Q5 137 18 146L18 152Z')
 for(let j=0;j<5;j++)rect(-9+j*4,102,2,24)
 shape('M-12 106V101Q-1 90 -1 19H1Q1 90 12 101V106Z')
 line(0,0,0,40,1.5)
 line(0,5,7,9,2)
 for(let j of [23,73,92,102,121,128,146,151,184,212]){let w=j<90?4:j<140?12:18;rect(-w,j,w*2,2);line(-w,j+2,w,j+2,1,paper)}
 add('</g>')
 }
 // A small Danish coastal windmill and a train across the sound.
 function mill(){
   for(let j=0;j<3;j++){
     const x=202+j*60,y=376-j*6
     rect(x,y-27,50,27,paper)
     shape(`M${x-4} ${y-27}l12-16h34l12 16z`)
     for(let k=0;k<4;k++)rect(x+5+k*11,y-22,6,14)
   }
   for(let j=0;j<45;j++){
     const x=342+j*13,y=356+14*Math.sin(j/9),h=10+rnd()*40
     shape(`M${x-10} ${y}l10 -${h} 12 ${h}Z`,j%2?ink:'url(#etch)')
   }
   shape('M581 353L610 185H666L702 353Z',paper,ink,3)
   shape('M634 185H666L702 353H654Z','url(#etch)')
   for(let j=0;j<34;j++)line(610-j*.82,188+j*4.8,666+j,188+j*4.8,.85)
   shape('M594 186Q598 149 638 141Q677 149 682 186Z')
   for(const [x,y] of [[608,296],[622,237],[652,237],[664,296]]){
     rect(x,y,12,22)
     rect(x+2,y+2,8,17,night?'#ffd687':paper)
     line(x,y+10,x+12,y+10,1.5)
   }
   rect(630,317,18,38)
   rect(565,279,147,6)
   rect(566,263,146,2)
   for(let j=0;j<22;j++)rect(567+j*6.8,264,1.6,16)
   add('<g transform="translate(638 174)"><g class="rotor">')
   for(let j=0;j<4;j++){
     add(`<g transform="rotate(${j*90+34})">`)
     rect(-3,-155,6,155)
     rect(3,-155,28,119,paper)
     rect(6,-150,22,95,ink)
     for(let k=0;k<14;k++)line(2,-155+9*k,31,-155+9*k,1.35)
     for(let k=0;k<4;k++)line(6+k*8,-155,6+k*8,-37,1.4)
     add('</g>')
   }
   add(`<circle r="10" fill="${ink}" stroke="${paper}" stroke-width="2"/></g></g>`)
   shape('M58 386Q262 358 379 367Q580 319 900 353V393H58Z')
   for(let j=0;j<140;j++){
     const x=rnd()*720+180,y=381-rnd()*Math.max(1,(x-180)/22)
     line(x,y,x+12+rnd()*17,y,.76,paper)
   }
   for(const x of [477,774,821,853]){
     const y=355-Math.sin(x)*5
     line(x,y,x,y-80,3)
     for(let j=0;j<115;j++){
       const a=x+rnd()*48-24,b=y-56-Math.sqrt(24**2-(a-x)**2)*rnd()*2
       add(`<circle cx="${a}" cy="${b}" r="${2+rnd()*5}" fill="${ink}"/>`)
     }
     for(let j=0;j<9;j++)line(x,y-12,x+rnd()*40-20,y-66,1.7)
   }
 }
 function bridge(){
   shape('M55 386Q285 354 443 378T885 360V392H55Z','url(#etch)')
   for(let j=0;j<11;j++){
     const x=164+72*j
     rect(x,283,7,111)
     rect(x-4,382,15,12)
   }
   for(const x of [396,730]){
     for(const side of [-1,1]){
       for(let j=0;j<15;j++){
         line(x,67+j*8,x+side*(166-j*9),266,1.3)
       }
     }
   }
   add('<g class="train">')
   for(let j=0;j<3;j++){
     add(`<g transform="translate(${366+j*76} 246)">`)
     shape(j===2?'M0 0H55Q64 0 76 16H0Z':'M0 0H74V16H0Z',paper,ink,1.7)
     rect(0,12,72,3,night?'#ffc565':'#f85731')
     for(let k=0;k<(j===2?6:8);k++)rect(4+k*9,3,7,6,night?'#ffcd70':ink)
     add('</g>')
   }
   add('</g>')
   rect(10,265,886,10)
   rect(10,278,886,5)
   for(let i=0;i<122;i++)line(10+i*7,274,17+i*7,279,1.8)
   for(const x of [396,730]){
     shape(`M${x-13} 390l9 -342h9l8 342Z`,paper,ink,2)
     shape(`M${x} 48h5l8 342h-13Z`)
     rect(x-18,374,36,19)
     rect(x-3,40,6,6,'#ff6942')
   }
 }
 if(scene==='bridge')bridge()
 else if(scene==='mill')mill()
 else {
 add('<g opacity=".65">')
 for(let i=0;i<32;i++){
 const x=85+i*26,y=344-rnd()*42
 rect(x,y,27,370-y,'url(#etch)');shape(`M${x} ${y}l9 -12h13l6 12Z`)
 }
 tower(327,219,.58);tower(805,178,.76)
 add('</g>')
 tower(672,35,1.33);tower(487,162,.94)
 rect(80,354,800,29,paper)
 function house(x,w,h,style){
 const y=384-h,mid=x+w/2,peak=y-w*.47
 rect(x,y,w,h,paper);rect(x,y,w,h,style===0?ink:style===1?'url(#etch)':paper)
 rect(x+w-4,y,4,h);rect(x,y,1.5,h)
 shape(`M${x-1} ${y}L${mid} ${peak}L${x+w+1} ${y}Z`,style===0?ink:paper,ink,2)
 line(mid,peak+1,x+w+1,y+1,4)
 rect(mid-2,peak+w*.24,4,w*.16,style===0?paper:ink)
 if(style===1)rect(x+5,y-14,4,11)
 for(let j=0;j<3;j++)line(x,y+j*2,x+w,y+j*2,1,j===1?paper:ink)
 const cols=Math.floor(w/11),rows=Math.floor(h/16)
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 const a=x+(i+.5)*(w-3)/cols-2.6,b=y+9+j*(h-5)/rows
 rect(a-1,b-1,7,11,paper);if(night && (i+j)%3===0)add(`<rect class="light" style="animation-delay:-${i+j*2}s" x="${a}" y="${b}" width="5" height="9" fill="#ffce79"/>`)
 else rect(a,b,5,9)
 line(a+2.5,b,a+2.5,b+9,.7,paper);line(a,b+3,a+5,b+3,.8,paper)
 line(a-2,b+10,a+6,b+10,1.4)
 }
 }
 let x=202
 for(let i=0;x<880;i++){
 const w=Math.round(24+(x-200)*.052+rnd()*9)
 house(x,w,30+Math.round((x-200)*.107+rnd()*32),i%3)
 x+=w
 }
 rect(85,384,795,6)
 for(let i=0;i<46;i++){const a=213+15*i;rect(a,377,3,17);line(a,380,a+13,380)}
 }
 add('<g class="waves">')
 for(let i=0;i<710;i++){
 const x=rnd()*900,y=392+Math.pow(rnd(),2)*163
 if(y>540 && rnd()>.2)continue
 line(x,y,x+2+rnd()*46,y,.35+rnd()*1.25)
 }
 for(let i=0;i<13;i++){
 const x=272+i*53
 for(let j=0;j<26;j++){const a=x+rnd()*22,y=391+rnd()*65;line(a,y,a+4+rnd()*15,y,1.6)}
 }
 add('</g>')
 if(scene==='bridge')add('<g transform="translate(270 196) scale(.56)">')
 else if(scene==='mill')add('<g transform="translate(80 196) scale(.56)">')
 else add('<g>')
 add('<g class="boat">')
 line(408,237,408,432,3)
 shape('M403 250Q342 330 302 399L403 410Z',paper,ink,2)
 shape('M414 269L417 408L488 403Q447 363 414 269Z',paper,ink,2)
 for(let j=0;j<12;j++)line(403-j*1.5,267+j*4,403-j*1.5,406-j*.17,.65)
 shape('M415 277Q437 359 484 402L465 402Z','url(#etch)')
 line(403,251,280,424);line(409,240,512,425)
 shape('M408 238l-34 7 34 3Z','#ff542d')
 shape('M276 420Q388 430 522 419L498 441H309Z')
 line(301,429,509,429,2,paper);rect(370,414,68,9)
 for(let j=0;j<5;j++)rect(376+j*12,416,8,4,paper)
 for(let j=0;j<37;j++){let a=290+rnd()*180,y=443+rnd()*43;line(a,y,a+50*rnd(),y,1.7)}
 add('</g></g></g></svg>')
 return get()
}
export function plates(){
 return ['outcall','autoagents','autoskills'].map((name,i)=>{
 const {add,shape,get}=drawing()
 const color=['#163ac2','#a93212','#006550'][i]
 add(`<svg aria-hidden="true" viewBox="0 0 360 200"><style>
 @media(prefers-reduced-motion:no-preference){
 path{stroke-dasharray:1;animation:trace 1.65s cubic-bezier(.22,1,.36,1) backwards}
 @keyframes trace{from{stroke-dashoffset:.9}}
 }
 </style><g transform="translate(180 100)">`)
 for(let j=0;j<38;j++){
 const t=j/37
 let d=''
 for(let a=0;a<=120;a++){
 const u=a*Math.PI/60
 let x,y
 if(i===0){
 const r=62+18*Math.cos(3*u+t*4)
 x=r*Math.cos(u)+60*(t-.5);y=r*Math.sin(u)*.86-28*(t-.5)
 }else if(i===1){
 x=99*Math.cos(u);y=52*Math.sin(2*u+t*2)+50*(t-.5)
 }else{
 x=88*Math.cos(u)+30*Math.sin(u);y=39*Math.sin(u)+19*Math.sin(Math.cos(u)*4+t*3)+63*(t-.5)
 }
 d+=(a?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)
 }
 shape(d+'Z','none',color,1.05)
 }
 add('</g></svg>')
 return get().replaceAll('<path ', '<path pathLength="1" ')
 })
}
