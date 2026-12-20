;(() => {
  const section=document.querySelector('#source')
  const panel=section.querySelector('.folio')
  const copy=panel.querySelector('.anecdote')
  const year=copy.querySelector('.year')
  const note=copy.querySelector('#year-note')
  const spark=panel.querySelector('.spark')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const badges=[...panel.querySelectorAll('.rack a')]
  const words=[...copy.querySelectorAll('p span,button,a')]
  let leaveTimer, pinned=false, over=false, dismissed=false
  let animations=[], frame=0, visible=false, entered=false
  year.disabled=false

  function place(){
    const x=year.offsetLeft+year.offsetWidth/2
    const y=year.offsetTop+year.offsetHeight/2
    panel.style.transformOrigin=(copy.offsetLeft+x)+'px '+(copy.offsetTop+y)+'px'
    copy.style.transformOrigin=x+'px '+y+'px'
    note.style.left=Math.max(0,Math.min(x-note.offsetWidth/2,copy.offsetWidth-note.offsetWidth))+'px'
    note.style.setProperty('--gap',(year.offsetTop+11)+'px')
    // Leave room for the enlarged label when the trigger is near the viewport edge.
    const below=year.getBoundingClientRect().top<(year.offsetTop+note.offsetHeight+12)*1.3+12
    note.classList.toggle('below',below)
    note.style.bottom=below?'auto':(copy.offsetHeight+10)+'px'
    note.style.top=below?(year.offsetTop+year.offsetHeight+10)+'px':'auto'
  }
  function detail(){
    const open=!dismissed&&(over||pinned)
    note.hidden=!open
    year.setAttribute('aria-expanded',String(open))
    panel.classList.toggle('closeup',open)
    if(open){
      place()
      finish()
    }
  }
  year.onpointerenter=note.onpointerenter=e=>{
    clearTimeout(leaveTimer)
    if(e.pointerType!=='mouse')return
    dismissed=false
    over=true
    detail()
  }
  year.onpointerleave=note.onpointerleave=()=>{
    over=false
    leaveTimer=setTimeout(detail,140)
  }
  year.onblur=()=>{pinned=false;detail()}
  year.onclick=()=>{
    dismissed=pinned
    pinned=!pinned
    detail()
  }
  function dismiss(){
    dismissed=true
    pinned=false
    detail()
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()})
  document.addEventListener('click',e=>{if(!note.hidden&&!year.contains(e.target)&&!note.contains(e.target))dismiss()})
  panel.addEventListener('focusin',finish)

  function finish(){
    for(const animation of animations)animation.cancel()
    animations=[]
  }
  function reveal(){
    entered=true
    finish()
    if(reduced.matches||!panel.animate||!note.hidden)return
    for(const [index,el] of words.entries()){
      animations.push(el.animate([{opacity:.06},{opacity:1}],{
        duration:440,delay:index*32,easing:'cubic-bezier(.36,.1,.28,1)',fill:'backwards'
      }))
    }
    for(const el of badges){
      animations.push(el.animate([
        {opacity:0,translate:'0 38px',scale:.68},
        {opacity:1,translate:'0 -6px',scale:1.04,offset:.7},
        {opacity:1,translate:'0 0',scale:1}
      ],{duration:760,delay:parseFloat(el.style.getPropertyValue('--delay')),easing:'cubic-bezier(.22,.62,.34,1)',fill:'backwards'}))
    }
    animations.push(panel.querySelector('.floret').animate([
      {transform:'translateY(45%) rotate(-32deg)'},{transform:'translateY(-110%) rotate(18deg)'}
    ],{duration:1100,easing:'cubic-bezier(.42,0,.2,1)'}))
  }
  // Native page scrolling carries the portrait out through the top of the panel.
  function draw(){
    frame=0
    if(!visible||reduced.matches)return
    const rect=section.getBoundingClientRect()
    const progress=Math.min(1,Math.max(0,(innerHeight*.28-rect.top)/(innerHeight*.28+rect.height*.62)))
    const lift=progress*(panel.offsetHeight+spark.offsetHeight*1.1)
    spark.style.transform='translateY(calc(40% - '+lift+'px)) rotate('+(-12+progress*84)+'deg)'
    const drift=rect.width>1060 && section.dataset.layout!=='c'?progress*7:0
    badges.forEach((el,i)=>el.style.translate='0 '+((i%3-1)*drift)+'px')
  }
  function request(){
    if(!frame&&visible&&!reduced.matches)frame=requestAnimationFrame(draw)
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      visible=entries.at(-1).isIntersecting
      if(visible)request()
      else finish()
    }).observe(section)
    new IntersectionObserver(entries=>{
      if(!entered&&entries.some(e=>e.intersectionRatio>=.38))reveal()
    },{threshold:.38}).observe(copy)
  }
  window.addEventListener('scroll',request,{passive:true})
  if('ResizeObserver' in window)new ResizeObserver(()=>{
    if(!note.hidden)place()
    request()
  }).observe(panel)
  reduced.addEventListener('change',()=>{
    finish()
    spark.style.transform=''
    badges.forEach(el=>el.style.translate='')
    request()
  })
  new MutationObserver(()=>{
    if(entered&&visible)reveal()
    if(!note.hidden)place()
    request()
  }).observe(section,{attributeFilter:['data-layout']})
})()
