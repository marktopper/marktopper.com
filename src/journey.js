;(() => {
  const coast=document.querySelector('.coast')
  const card=coast.querySelector('.kinetic')
  const word=card.querySelector('.kinetic-word')
  const control=card.querySelector('.orbit-control')
  const portrait=coast.matches('.portrait-hero')
  const staged=document.documentElement.classList.contains('preparing')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let seen=false, paused=false, hovering=false, timer
  word.disabled=false

  // Keep the decorative orbit asleep outside the viewport.
  function playback(){
    control.hidden=reduce.matches
    control.title=paused?'Resume shapes':'Pause shapes'
    control.setAttribute('aria-label',control.title)
    control.querySelectorAll('path').forEach((path,index)=>path.toggleAttribute('hidden',index!==Number(paused)))
    coast.classList.toggle('still',paused||reduce.matches||!seen||document.hidden)
  }
  control.onclick=()=>{
    paused=!paused
    playback()
  }
  function light(active,tilt=true){
    word.classList.toggle('is-color',active)
    card.classList.toggle('is-live',active&&tilt)
  }
  function replay(entrance=false){
    clearTimeout(timer)
    light(true,!entrance)
    if(!reduce.matches && word.animate){
      // A name that is already readable should keep its full opacity during the wave.
      const rise=entrance&&!portrait
      for(const [index,letter] of Array.from(word.children).entries()){
        letter.getAnimations().filter(a=>a.id==='ink').forEach(a=>a.cancel())
        letter.animate([
          {opacity:rise?0:1,translate:rise?'0 .32em':'0 0',scale:rise?'.58':'1'},
          {opacity:1,translate:'0 -.095em',scale:'1.1',offset:.48},
          {opacity:1,translate:'0 .016em',scale:'.98',offset:.76},
          {opacity:1,translate:'0 0',scale:'1'}
        ],{id:'ink',duration:590,delay:index*(portrait?40:entrance?72:45),fill:'backwards',easing:'cubic-bezier(.27,.65,.36,1)'})
      }
    }
    timer=setTimeout(()=>light(hovering),entrance?1080:1250)
  }
  word.onpointerenter=event=>{
    if(event.pointerType!=='mouse')return
    hovering=true
    light(true)
  }
  word.onpointerleave=event=>{
    if(event.pointerType!=='mouse')return
    hovering=false
    clearTimeout(timer)
    light(false)
  }
  word.onclick=()=>replay()
  // Crossing from one glyph to its neighbor gives just that letter a kick.
  for(const letter of word.children){
    letter.onpointerenter=event=>{
      if(!hovering||event.pointerType!=='mouse'||reduce.matches||!letter.animate)return
      letter.getAnimations().filter(a=>a.id==='kick').forEach(a=>a.cancel())
      letter.animate([{translate:'0 0'},{translate:'0 -.12em',offset:.28},{translate:'0 0'}],
        {id:'kick',duration:440,easing:'cubic-bezier(.32,.68,.32,1)'})
    }
  }
  function visibility(visible){
    seen=visible
    if(visible)coast.classList.add('running')
    playback()
  }
  function enter(){
    coast.classList.add('entered')
    if(!reduce.matches&&(!portrait||staged))replay(true)
  }
  document.addEventListener('visibilitychange',playback)
  reduce.addEventListener('change',()=>{
    clearTimeout(timer)
    if(reduce.matches)for(const letter of word.children)letter.getAnimations?.().forEach(a=>a.cancel())
    light(false)
    playback()
  })
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)visibility(entry.isIntersecting&&entry.intersectionRatio>=.18)
    },{threshold:[0,.18]})
    observer.observe(card)
    // A slow scroll may expose the frame long before the lettering.
    window.onPortfolioEntry?.(word,enter)
  }else visibility(true)
})()
