// Original line drawings. Coordinates use a fixed print scale.

function drawing(ink='#1c45b1'){
 let out=''
 const add=s=>{out+=s}
 const line=(x,y,u,v,w=1,c=ink)=>add(`<path d="M${x} ${y}L${u} ${v}" stroke="${c}" stroke-width="${w}"/>`)
 const rect=(x,y,w,h,c=ink)=>add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`)
 const shape=(d,c=ink,s='none',w=1)=>add(`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`)
 return {add,line,rect,shape,get:()=>out}
}
export function harbor(night=false){
 const ink=night?'#89aeff':'#1c45b1'
 const paper=night?'#101929':'#faf9f4'
 const {add,line,rect,shape,get}=drawing(ink)
 let seed=127
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 add(`<svg class="harbor" aria-hidden="true" viewBox="0 0 880 560" xmlns="http://www.w3.org/2000/svg"><style>
 @media(prefers-reduced-motion:no-preference){
 .boat{animation:sail 4.8s ease-out both}
 .sky{animation:rise 1.6s cubic-bezier(.22,1,.36,1) both}
 .birds{animation:fly 4.5s ease-out both}
 .light{animation:light 3.2s ease-out both}
 @keyframes light{0%,30%{opacity:0}55%{opacity:.7}100%{opacity:1}}
 .waves{animation:ripple 2.2s ease-in-out 2 alternate}
 @keyframes sail{from{transform:translate(78px,2px)}35%{transform:translate(30px,-5px)}70%{transform:translate(9px,2px)}}
 @keyframes fly{from{transform:translate(-65px,18px)}}
 @keyframes rise{from{opacity:0;transform:translateY(100px)}}
 @keyframes ripple{to{transform:translateX(-11px);opacity:.62}}
 }
 </style><defs>
 <pattern id="etch" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3L3 0" stroke="${ink}" stroke-width="1"/></pattern>
 <linearGradient id="wash"><stop stop-color="white" stop-opacity="0"/><stop offset=".29" stop-color="white"/></linearGradient>
 <mask id="edge"><rect width="880" height="560" fill="url(#wash)"/></mask></defs><g mask="url(#edge)">
 <g class="sky"><circle cx="595" cy="205" r="104" fill="${night?'#ffda91':'#ff6842'}"/>`)
 for(let i=0;i<30;i++) {
 const y=228+i*2.7,x=Math.sqrt(104**2-(y-205)**2)
 line(595-x,y,595+x,y,.2+i*.065,paper)
 }
 if(night)for(let j=0;j<52;j++){
   const x=160+Math.abs(Math.sin(j*137.1))*700,y=18+Math.abs(Math.sin(j*9.38))*230
   if(Math.hypot(x-595,y-205)>110)add(`<circle cx="${x}" cy="${y}" r="${j%3===0?2:1}" fill="#ffecbe"/>`)
 }
 add('</g>')
 for(const [x,y,w] of [[150,255,190],[305,190,115],[666,140,130],[734,213,185],[345,274,100]]){
 for(let j=0;j<7;j++)line(x+rnd()*w*.45,y-j*3,x+w*(.5+rnd()*.5),y-j*3,.7)
 }
 add('<g class="birds">')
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
 rect(a-1,b-1,7,11,paper);if(night && (i+j)%3===0)add(`<rect class="light" x="${a}" y="${b}" width="5" height="9" fill="#ffce79"/>`)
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
 add('</g><g class="boat">')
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
 add('</g>')
 for(let j=0;j<37;j++){let a=290+rnd()*180,y=443+rnd()*43;line(a,y,a+50*rnd(),y,1.7)}
 add('</g></svg>')
 return get()
}
export function plates(){
 return ['outcall','autoagents','autoskills'].map((name,i)=>{
 const {add,shape,get}=drawing()
 const color=['#163ac2','#a93212','#006550'][i]
 add(`<svg aria-hidden="true" viewBox="0 0 360 200"><g transform="translate(180 100)">`)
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
 return get()
 })
}
