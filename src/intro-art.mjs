// Alternate intro prints. Each SVG keeps its animation inside a single scene
// so the same static export works for pause, reduced motion and first paint.
export function introArt(scene,night){
  const ink=night?'#a8c4ff':'#173e9d'
  const paper=night?'#101929':'#faf9f4'
  const shade=night?'#273d60':'#d7e3fd'
  const accent=night?'#ffcd81':'#f36437'
  const frame=(css,art)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${scene==='wave'?'0 180 880 350':'0 0 880 560'}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><style>@media(prefers-reduced-motion:no-preference){${css}}</style>${art}</svg>`
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
  if(scene==='wave'){
    const strands=(inverted)=>repeat(37,i=>{
      const y=390+i*3.1
      return `<path d="M-10 ${y-34}C170 ${y-280+i*5} 265 ${y+125-i*4} 430 ${y-28}S707 ${y-230+i*6} 900 ${y-68}" stroke="${inverted?accent:ink}" stroke-width="1.25"/>`
    })
    return frame(`
      .tide{animation:swell 8s cubic-bezier(.45,0,.55,1) infinite alternate}
      .surf{animation:swell 10s -4s cubic-bezier(.45,0,.55,1) infinite alternate-reverse}
      @keyframes swell{from{transform:translate(-5px,5px) scale(1.02,1)}to{transform:translate(-125px,25px) scale(1.19,.96)}}
      `,`<g transform="translate(880 8) scale(-1 1)" opacity=".8"><g class="surf">${strands(true)}</g></g><g class="tide">${strands(false)}</g>`)
  }
  return frame(`
    .steam{animation:steam 3.8s cubic-bezier(.4,0,.45,1) infinite}
    .second{animation-delay:-1.9s}
    .face{animation:float 5.2s cubic-bezier(.45,0,.55,1) infinite alternate}
    .eye{transform-origin:507px 217px;animation:blink 5s ease-in-out infinite}
    .glow{animation:light 4s ease-in-out infinite alternate}
    @keyframes steam{0%{opacity:0;transform:translateY(12px)}40%{opacity:1}100%{opacity:0;transform:translate(5px,-20px)}}
    @keyframes float{to{transform:translateX(12px)}}
    @keyframes blink{0%,43%,49%,100%{transform:scaleY(1)}46%{transform:scaleY(.08)}}
    @keyframes light{from{opacity:.6}to{opacity:1}}
  `,`
  <defs>
   <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" stroke="none" fill="${ink}"/></pattern>
   <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke-width="1.5"/></pattern>
  </defs>
  <circle cx="548" cy="258" r="219" fill="url(#dots)" stroke="none"/>
  <circle class="glow" cx="694" cy="129" r="78" fill="${accent}" stroke="none"/>
  <g fill="${paper}">
    <path d="M110 439H807M67 461H355M716 461H840M184 497H791M306 518H558"/>
    <path d="M244 369Q241 282 178 252Q239 247 253 324Q241 238 285 190Q311 260 271 333Q298 256 355 269Q317 286 279 373Z" fill="${ink}"/>
    <path d="M252 362Q232 281 143 308Q179 363 252 362M257 368Q278 299 337 319Q320 365 257 368Z" fill="${shade}"/>
    <path d="M252 364L165 315M263 363L319 326M259 354L280 218" stroke="${paper}"/>
    <path d="M204 370H305L295 439H215Z"/><path d="M265 370H305L295 439H270Z" fill="url(#hatch)"/>
    <rect x="198" y="361" width="113" height="15" rx="4" fill="${shade}"/>
    <path d="M392 402V435H680V392Z" fill="${ink}"/>
    <path d="M370 116L420 89H669Q698 89 698 116V382Q698 396 680 401L631 418L370 359Z" fill="${shade}"/>
    <path d="M639 121L686 99M652 140L696 120M650 320L698 301M652 405L694 388" stroke-width="2"/>
    ${repeat(10,i=>`<path d="M661 ${159+i*10}l25-11" stroke-width="4"/>`)}
    <rect x="354" y="110" width="296" height="311" rx="23"/>
    <rect x="378" y="132" width="249" height="177" rx="20" fill="${shade}"/>
    <rect x="388" y="143" width="228" height="155" rx="22" fill="${ink}"/>
    <g class="face" stroke="${paper}" stroke-width="6">
      <path d="M478 191V245H499M457 257Q502 282 541 249"/>
      <path class="eye" d="M454 209V224M533 207V222" stroke-width="9"/>
    </g>
    <path d="M359 334H648" stroke-width="1.4"/>
    <rect x="387" y="360" width="21" height="21" rx="4" fill="${accent}"/>
    <path d="M491 369H614" stroke-width="8"/>
    <path d="M366 435H658L712 480H314Z" fill="${shade}"/>
    <path d="M314 480H712V492H314Z"/>
    ${repeat(4,r=>repeat(13,c=>`<path d="M${369-r*8+c*(21.9+r*1.25)} ${442+r*9}h${16+r}" stroke-width="4"/>`))}
    <path d="M790 379C842 365 844 419 786 416" stroke-width="11"/>
    <path d="M723 369H802L793 436Q764 449 731 436Z" fill="${accent}"/>
    <ellipse cx="762.5" cy="369" rx="39.5" ry="7" fill="${ink}"/>
    <path class="steam" d="M751 349Q766 337 750 326T749 299" fill="none"/>
    <path class="steam second" d="M774 350Q789 337 774 325T775 302" fill="none"/>
  </g>`)
}
