// An arc of cycling motifs and geometric flowers, drawn at build time.
function emblem(index){
  const ring=(r,count,offset=0)=>Array.from({length:count},(_,i)=>{
    const a=2*Math.PI*i/count+offset
    return [50+r*Math.cos(a),50+r*Math.sin(a)].map(n=>n.toFixed(2)).join(',')
  })
  const star=(points,inner)=>'<polygon points="'+ring(48,points).map((p,i)=>p+' '+ring(inner,points,Math.PI/points)[i]).join(' ')+'"/>'
  switch(index%6){
    case 0: return star(16,35)
    case 1: return '<path d="M50 0Q52 47 100 50Q52 53 50 100Q48 53 0 50Q48 47 50 0"/>'
    case 2: return ring(29,8).map(point=>{
      const [x,y]=point.split(',')
      return `<circle cx="${x}" cy="${y}" r="16"/>`
    }).join('')+'<circle cx="50" cy="50" r="20"/>'
    case 3: return star(10,18)
    case 4: return '<g fill="none" stroke="currentColor" stroke-width="6"><circle cx="50" cy="50" r="43"/>'+ring(43,10).map(p=>`<path d="M50 50L${p}"/>`).join('')+'</g><circle cx="50" cy="50" r="10"/>'
    case 5: return '<path d="M15 5H85Q95 5 95 15V37Q95 47 84 47H62V67H85Q95 67 95 77V85Q95 95 85 95H15Q5 95 5 85V63Q5 53 15 53H38V33H15Q5 33 5 23V15Q5 5 15 5Z"/>'
  }
}
export function journey({intro,profile}={}){
  const open=intro==='open'
  const count=open?12:18
  const marks=Array.from({length:count},(_,i)=>{
    const a=Math.PI+(i-3)*Math.PI/(count/2)
    const x=(50+45*Math.cos(a)).toFixed(2)
    const y=(50+45*Math.sin(a)).toFixed(2)
    return `<svg viewBox="0 0 100 100" style="left:${x}%;top:${y}%;color:var(--tone${i%6})">${emblem(i)}</svg>`
  }).join('')
  const word=intro?'Diderichsen.':'motion.'
  const letters=[...word].map((char,i)=>`<span aria-hidden="true" style="--n:${i};--color:var(--tone${[1,5,0,3,2,4][i%6]});--turn:${[-12,8,-9,12,-7,8,-10][i%7]}deg;--jump:${[-.02,-.16,-.04,-.2,-.08,-.02,-.13][i%7]}em">${char}</span>`).join('')
  const copy=intro?`<div class="ride-label">${profile?.role??'Software engineer <span>/ Denmark</span>'}</div>
          <h1 id="journey-heading" aria-label="Mark Topper Diderichsen">Mark Topper <button type="button" class="kinetic-word" disabled aria-label="Diderichsen. Replay the lettering">${letters}</button></h1>${profile?`
          <p class="orbit-bio">${profile.bio}</p>`:''}
          <div class="ride-actions">
            <a href="#work">Explore work <span aria-hidden="true">↓</span></a>
            <a href="https://github.com/marktopper">GitHub @arrow</a>${profile?`
            <a href="/resume/">View résumé @arrow</a>`:''}
          </div>`:`<div class="ride-label"><svg width="35" height="23" viewBox="0 0 42 27" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="18" r="7.5"/><circle cx="33" cy="18" r="7.5"/><path d="M9 18L15 7H29L20 18H9M20 18L14 4M10 4H17M33 18L27 2H33"/></svg>Copenhagen by bike</div>
          <h2 id="journey-heading" aria-label="Code in motion.">Code in <button type="button" class="kinetic-word" disabled aria-label="Motion. Replay the lettering">${letters}</button></h2>
          <div class="ride-actions">
            <a href="https://journey-marktopper-com.vercel.app/">Take the ride @arrow</a>
            <a href="/career/">Career chapters <span aria-hidden="true">→</span></a>
          </div>`
  const section=profile?'id="intro" data-layout="j" class="motion-hero open-hero profile-hero"'
    :open?'id="intro" data-layout="i" class="motion-hero open-hero"'
    :intro?'id="intro" data-layout="h" class="motion-hero"':'id="journey" data-layout="a"'
  return `<section ${section} aria-labelledby="journey-heading">
    <div class="coast">
      ${open?'':`<svg class="shore" viewBox="0 0 1200 230" preserveAspectRatio="none" aria-hidden="true">
        <path fill="var(--sea)" d="M0 55Q240 79 560 45T1200 10V230H0Z"/>
        <path fill="var(--bank)" d="M0 26C212 50 287 98 502 101S999 59 1200 93V230H0Z"/>
        <path fill="var(--sand)" d="M0 135Q215 77 474 115T908 122Q1132 73 1200 64V230H0Z"/>
        <path fill="var(--bank)" opacity=".55" d="M0 196Q118 137 344 127T745 152Q322 123 0 220Z"/>
        <path fill="var(--sea)" opacity=".17" d="M1200 113Q1051 115 922 168T666 230H1200Z"/>
      </svg>`}
      <div class="kinetic">
        <div class="orbit" aria-hidden="true">${marks}</div>${profile?`
        <div class="orbit-photo"><img src="/work/mark-topper-avatar.jpg" alt="Mark Topper Diderichsen" width="256" height="256" fetchpriority="high"></div>`:''}
        <div class="ride-copy">
          ${copy}
        </div>
        <button class="orbit-control" type="button" hidden aria-label="Pause shapes">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 2h3v12H4zm5 0h3v12H9z"/><path hidden d="M4 2l10 6-10 6z"/></svg>
        </button>
      </div>
    </div>
  </section>`
}

// 01G shares the kinetic lettering and pause controls with the journey panel.
export function portraitHero(bio){
  const symbol=path=>`<path fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="${path}"/>`
  const shapes=[
    emblem(1),symbol('M35 24 11 50l24 26m30-52 24 26-24 26M58 14 42 86'),
    emblem(3),symbol('M16 24l23 24-23 23m34 0h31'),
    emblem(2),symbol('M5 41h28l13-27 13 70 13-43h23'),
    emblem(1),symbol('M42 12q-14 0-14 11v16q0 11-14 11 14 0 14 11v16q0 11 14 11M58 12q14 0 14 11v16q0 11 14 11-14 0-14 11v16q0 11-14 11'),
    emblem(0),symbol('M24 13v59m0-14q48 0 48-30M16 82a8 8 0 1 1 16 0 8 8 0 1 1-16 0M64 20a8 8 0 1 1 16 0 8 8 0 1 1-16 0')
  ]
  const orbit=shapes.map((shape,i)=>{
    const angle=(i*36-7)*Math.PI/180
    const x=(50+45*Math.cos(angle)).toFixed(2),y=(50+45*Math.sin(angle)).toFixed(2)
    return `<svg viewBox="0 0 100 100" style="left:${x}%;top:${y}%;color:var(--tone${[4,0,3,2,5,4,0,3,1,2][i]})"><g>${shape}</g></svg>`
  }).join('')
  const name=[...'Diderichsen.'].map((char,i)=>
    `<span aria-hidden="true" style="--n:${i};--color:var(--tone${[0,2,4,3,5,1][i%6]})">${char}</span>`).join('')
  return `<div id="intro" data-layout="g" class="portrait-hero coast">
    <div class="kinetic">
      <div class="identity-copy">
        <div class="ride-label"><i aria-hidden="true"></i>Software engineer <span>/</span> Denmark</div>
        <h1 aria-label="Mark Topper Diderichsen">Mark Topper
          <button type="button" class="kinetic-word" disabled aria-label="Diderichsen. Replay the lettering">${name}</button>
        </h1>
        ${bio.replace('At <a','At&nbsp;<a')}
      </div>
      <div class="constellation">
        <div class="sun-disc"></div>
        <div class="orbit" aria-hidden="true">${orbit}</div>
        <img src="/work/mark-at-work.webp" fetchpriority="high" width="1254" height="1254" alt="Illustration of Mark at his laptop">
      </div>
      <button class="orbit-control" type="button" hidden aria-label="Pause shapes">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 2h3v12H4zm5 0h3v12H9z"/><path hidden d="M4 2l10 6-10 6z"/></svg>
      </button>
    </div>
  </div>`
}
