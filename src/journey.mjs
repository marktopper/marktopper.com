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
export function journey(){
  const marks=Array.from({length:18},(_,i)=>{
    const a=Math.PI+(i-3)*Math.PI/9
    const x=(50+45*Math.cos(a)).toFixed(2)
    const y=(50+45*Math.sin(a)).toFixed(2)
    return `<svg viewBox="0 0 100 100" style="left:${x}%;top:${y}%;color:var(--tone${i%6})">${emblem(i)}</svg>`
  }).join('')
  const letters=[...'motion.'].map((char,i)=>`<span aria-hidden="true" style="--n:${i};--color:var(--tone${[1,5,0,3,2,4,1][i]});--turn:${[-12,8,-9,12,-7,8,-10][i]}deg;--jump:${[-.02,-.16,-.04,-.2,-.08,-.02,-.13][i]}em">${char}</span>`).join('')
  return `<section id="journey" data-layout="a" aria-labelledby="journey-heading">
    <div class="coast">
      <svg class="shore" viewBox="0 0 1200 230" preserveAspectRatio="none" aria-hidden="true">
        <path fill="var(--sea)" d="M0 55Q240 79 560 45T1200 10V230H0Z"/>
        <path fill="var(--bank)" d="M0 26C212 50 287 98 502 101S999 59 1200 93V230H0Z"/>
        <path fill="var(--sand)" d="M0 135Q215 77 474 115T908 122Q1132 73 1200 64V230H0Z"/>
        <path fill="var(--bank)" opacity=".55" d="M0 196Q118 137 344 127T745 152Q322 123 0 220Z"/>
        <path fill="var(--sea)" opacity=".17" d="M1200 113Q1051 115 922 168T666 230H1200Z"/>
      </svg>
      <div class="kinetic">
        <div class="orbit" aria-hidden="true">${marks}</div>
        <div class="ride-copy">
          <div class="ride-label"><svg width="35" height="23" viewBox="0 0 42 27" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="18" r="7.5"/><circle cx="33" cy="18" r="7.5"/><path d="M9 18L15 7H29L20 18H9M20 18L14 4M10 4H17M33 18L27 2H33"/></svg>Copenhagen by bike</div>
          <h2 id="journey-heading" aria-label="Code in motion.">Code in <button type="button" class="kinetic-word" disabled aria-label="Motion. Replay the lettering">${letters}</button></h2>
          <div class="ride-actions">
            <a href="https://journey-marktopper-com.vercel.app/">Take the ride @arrow</a>
            <a href="/career/">Career chapters <span aria-hidden="true">→</span></a>
          </div>
        </div>
        <button class="orbit-control" type="button" hidden aria-label="Pause shapes">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 2h3v12H4zm5 0h3v12H9z"/><path hidden d="M4 2l10 6-10 6z"/></svg>
        </button>
      </div>
    </div>
  </section>`
}
