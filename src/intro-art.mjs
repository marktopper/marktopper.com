export function introArt(night){
  const ink=night?'#a8c4ff':'#173e9d'
  const paper=night?'#101929':'#faf9f4'
  const shade=night?'#273d60':'#d7e3fd'
  const accent=night?'#ffcd81':'#f36437'
  const frame=(css,art)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 560" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><style>@media(prefers-reduced-motion:no-preference){${css}}</style>${art}</svg>`
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')

  // Row-major key positions in typing order, timed to the downward glance.
  const taps=[16,32,21,6,36,17,29,23,5,33]
  const key=(r,c)=>{
    const beat=taps.indexOf(r*13+c)
    const press=beat<0?'':` class="key" style="animation-delay:${beat*165}ms"`
    return `<path${press} d="M${369-r*8+c*(21.9+r*1.25)} ${442+r*9}h${16+r}" stroke-width="4"/>`
  }

  return frame(`
    svg{--loop:10s;--soft:cubic-bezier(.42,0,.32,1)}
    .steam{animation:steam 3.8s cubic-bezier(.4,0,.45,1) infinite}
    .second{animation-delay:-1.9s}
    .glow{animation:light 4s ease-in-out infinite alternate}
    .leaves{transform-origin:256px 367px;animation:sway 4.8s ease-in-out infinite alternate}
    @keyframes steam{0%{opacity:0;transform:translateY(12px)}40%{opacity:1;transform:translate(-5px,-3px)}100%{opacity:0;transform:translate(7px,-24px)}}
    @keyframes light{from{opacity:.68;transform:translateY(6px)}to{opacity:1;transform:translateY(-8px)}}
    @keyframes sway{from{transform:skewX(4deg)}to{transform:skewX(-2deg)}}

    .monitor{transform-origin:520px 417px;animation:nod var(--loop) var(--soft) infinite}
    .face{animation:look var(--loop) var(--soft) infinite}
    .eye{transform-origin:500px 216px;animation:blink var(--loop) ease-in-out infinite}
    .smile{transform-origin:500px 257px;animation:grin var(--loop) var(--soft) infinite}
    .key{animation:tap var(--loop) ease-out infinite}
    @keyframes nod{
      0%,8%,55%,88%,100%{transform:none}
      14%,28%{transform:translateY(4px) rotate(1deg)}
      35%{transform:translateY(-5px) rotate(-2deg)}
      40%,48%{transform:rotate(-1deg)}
      69%,75%{transform:rotate(1.7deg)}
    }
    @keyframes look{
      0%,7%,56%,89%,100%{transform:none}
      13%,27%{transform:translate(-5px,12px)}
      34%,48%{transform:translate(-27px,-13px)}
      66%,75%{transform:translate(32px,9px)}
    }
    @keyframes blink{
      0%,7%,10%,29%,32%,76%,79%,100%{transform:scaleY(1)}
      8.5%,30.5%,77.5%{transform:scaleY(.08)}
    }
    @keyframes grin{0%,30%,55%,100%{transform:none}38%,47%{transform:scale(1.19,1.35)}}
    @keyframes tap{
      0%,12%,15%,100%{transform:none;stroke:${ink}}
      13%{transform:translateY(3px);stroke:${accent}}
    }

    .bubble{transform-origin:331px 166px;animation:pop var(--loop) var(--soft) infinite}
    .code{stroke-dasharray:1;animation:write var(--loop) ease-out infinite}
    .slash{animation-delay:80ms}
    .close{animation-delay:160ms}
    @keyframes pop{
      0%,31%,55%,100%{opacity:0;transform:scale(.3) rotate(10deg)}
      35%{opacity:1;transform:scale(1.06) rotate(-2deg)}
      38%,50%{opacity:1;transform:scale(1)}
    }
    @keyframes write{0%,34%{stroke-dashoffset:1}37%,100%{stroke-dashoffset:0}}
  `,`
  <defs>
   <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" stroke="none" fill="${ink}"/></pattern>
   <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke-width="1.5"/></pattern>
  </defs>
  <circle cx="548" cy="258" r="219" fill="url(#dots)" stroke="none"/>
  <circle class="glow" cx="694" cy="129" r="78" fill="${accent}" stroke="none"/>
  <g fill="${paper}">
    <path d="M110 439H807M67 461H355M716 461H840M184 497H791M306 518H558"/>
    <g class="leaves">
      <path d="M244 369Q241 282 178 252Q239 247 253 324Q241 238 285 190Q311 260 271 333Q298 256 355 269Q317 286 279 373Z" fill="${ink}"/>
      <path d="M252 362Q232 281 143 308Q179 363 252 362M257 368Q278 299 337 319Q320 365 257 368Z" fill="${shade}"/>
      <path d="M252 364L165 315M263 363L319 326M259 354L280 218" stroke="${paper}"/>
    </g>
    <path d="M204 370H305L295 439H215Z"/><path d="M265 370H305L295 439H270Z" fill="url(#hatch)"/>
    <rect x="198" y="361" width="113" height="15" rx="4" fill="${shade}"/>
    <path d="M392 402V435H680V392Z" fill="${ink}"/>
    <g class="monitor">
      <path d="M370 116L420 89H669Q698 89 698 116V382Q698 396 680 401L631 418L370 359Z" fill="${shade}"/>
      <path d="M639 121L686 99M652 140L696 120M650 320L698 301M652 405L694 388" stroke-width="2"/>
      ${repeat(10,i=>`<path d="M661 ${159+i*10}l25-11" stroke-width="4"/>`)}
      <rect x="354" y="110" width="296" height="311" rx="23"/>
      <rect x="378" y="132" width="249" height="177" rx="20" fill="${shade}"/>
      <rect x="388" y="143" width="228" height="155" rx="22" fill="${ink}"/>
      <g class="face" stroke="${paper}" stroke-width="6">
        <path d="M478 191V245H499"/>
        <path class="smile" d="M457 257Q502 282 541 249"/>
        <path class="eye" d="M454 209V224M533 207V222" stroke-width="9"/>
      </g>
      <path d="M359 334H648" stroke-width="1.4"/>
      <rect x="387" y="360" width="21" height="21" rx="4" fill="${accent}"/>
      <path d="M491 369H614" stroke-width="8"/>
    </g>
    <path d="M366 435H658L712 480H314Z" fill="${shade}"/>
    <path d="M314 480H712V492H314Z"/>
    ${repeat(4,r=>repeat(13,c=>key(r,c)))}
    <path d="M790 379C842 365 844 419 786 416" stroke-width="11"/>
    <path d="M723 369H802L793 436Q764 449 731 436Z" fill="${accent}"/>
    <ellipse cx="762.5" cy="369" rx="39.5" ry="7" fill="${ink}"/>
    <path class="steam" d="M751 349Q766 337 750 326T749 299" fill="none"/>
    <path class="steam second" d="M774 350Q789 337 774 325T775 302" fill="none"/>
    <g class="bubble" opacity="0">
      <path d="M221 66H307Q331 66 331 90V124Q331 140 315 146L331 166L289 147H221Q197 147 197 123V90Q197 66 221 66Z"/>
      <g fill="none" stroke-width="6">
        <path class="code" pathLength="1" d="M241 93L225 106L241 119"/>
        <path class="code slash" pathLength="1" d="M272 85L256 127" stroke="${accent}"/>
        <path class="code close" pathLength="1" d="M287 93L303 106L287 119"/>
      </g>
    </g>
  </g>`)
}
