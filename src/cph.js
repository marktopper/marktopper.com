;(() => {
  const page=document.querySelector('.cph-reader')
  const get=selector=>page.querySelector(selector)
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const hero=get('.cph-hero')
  const shell=get('.hero-product .shell')
  if(hero)hero.onpointermove=e=>{
    if(e.pointerType!=='mouse'||reduced.matches)return
    const r=hero.getBoundingClientRect()
    const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
    shell.style.transform='rotateX('+(15-15*y)+'deg) rotateY('+(-37+22*x)+'deg) rotateZ('+(10+6*x)+'deg)'
  }
  if(hero)hero.onpointerleave=()=>shell.style.transform=''

  const dialog=get('.cph-reel')
  if(!dialog)return
  const watch=get('.watch')
  const inline=get('.reel-hero')
  const player=get('.reel-player')
  const camera=get('.film-camera')
  const phone=get('.film-camera .shell')
  const splash=get('.film-camera .splash')
  const word=get('.film-word')
  const fleet=get('.film-fleet')
  const info=get('.film-info')
  const outro=get('.film-outro')
  const glow=get('.film-set .runway div')
  const play=get('.reel-play')
  const range=get('.reel-controls input')
  const time=get('.reel-controls output')
  const duration=Number(range.max)
  const bound=x=>Math.max(0,Math.min(1,x))
  const ease=(t,a,b)=>{
    const x=bound((t-a)/(b-a))
    return x*x*(3-2*x)
  }
  let now=0,start=0,frame=0,playing=false
  let portrait=false
  function resize(){
    portrait=player.clientWidth<=player.clientHeight*.8
    render()
  }
  // The range and keyboard both seek the same five-shot timeline.
  function render(){
    const still=reduced.matches
    // Use the title shot as a poster while waiting for the first play.
    const poster=!playing&&now===0&&!dialog.open
    const cut=now<3.8?3.1:now<6?5:now<10?8:now<15?13:18
    const t=poster?5:still?cut:now
    const reveal=ease(t,0,3.05)
    const rotate=ease(t,9.82,11.86)
    const end=ease(t,14.4,15.25)
    const first=t<6
    const mask=ease(t,3.2,3.98)
    glow.style.opacity=first?.18+.8*mask:.48+.46*end
    glow.style.translate=(first?-17+reveal*6:-8+8*end)+'% '+(first?6:14)+'%'
    glow.style.rotate=(-30+t*2)+'deg'
    camera.style.opacity=1-mask+ease(t,9.84,10.48)-end
    const x=first?14*(1-reveal):portrait?0:24
    const y=first?14*(1-reveal):portrait?(dialog.open?10:16):0
    camera.style.translate=x+'% '+y+'%'
    camera.style.scale=first?1.06+3.45*(1-reveal)+mask*.48:1+.16*(1-rotate)+end*.6
    phone.style.transform=first?
      'rotateX('+(57-38*reveal)+'deg) rotateY('+(-79+59*reveal)+'deg) rotateZ('+(-26+15*reveal)+'deg)':
      'rotateX('+(18-9*rotate)+'deg) rotateY('+(90-111*rotate)+'deg) rotateZ('+(20-11*rotate)+'deg)'
    splash.style.opacity=first?1:0
    word.style.opacity=ease(t,3.5,4.14)-ease(t,5.25,5.95)
    word.style.scale=.68+.33*ease(t,3.5,4.4)+.44*ease(t,5.25,5.98)
    fleet.style.opacity=ease(t,5.48,6.12)-ease(t,9.55,10.14)
    Array.from(fleet.children).forEach((el,i)=>{
      const enter=ease(t,5.43+.15*i,7.24+.15*i)
      const exit=ease(t,8.66+i*.12,9.9+i*.12)
      const lane=i-2
      const angle=(1-enter)*74-exit*75
      const scroll=portrait&&!still?1.7-3.4*ease(t,6.85,9.55):0
      el.style.translate=(-50+(lane+scroll)*111+(1-enter)*215-exit*214)+'% '+(-50+Math.abs(lane)*3)+'%'
      el.style.transform='rotateY('+angle+'deg) rotateZ('+((enter-1)*23+lane*2)+'deg)'
    })
    info.style.opacity=ease(t,10.84,11.72)-end
    info.style.translate=(-12+12*rotate)+'% 0'
    outro.style.opacity=ease(t,14.94,15.78)
    outro.style.scale=.86+.14*ease(t,14.94,16)
    if(t<15.6&&outro.contains(document.activeElement))range.focus({preventScroll:true})
    outro.inert=t<15.6
    outro.style.pointerEvents=t>=15.6?'auto':'none'
    range.value=now
    time.textContent='0:'+String(Math.floor(now)).padStart(2,'0')+' / 0:18'
  }
  function tick(stamp){
    now=Math.min(duration,Math.max(0,(stamp-start)/1000))
    render()
    if(now>=duration)setPlaying(false)
    else frame=requestAnimationFrame(tick)
  }
  function setPlaying(active){
    cancelAnimationFrame(frame)
    playing=active
    play.title=active?'Pause film':now>=duration?'Replay film':'Play film'
    play.setAttribute('aria-label',play.title)
    play.querySelectorAll('path').forEach((el,i)=>el.toggleAttribute('hidden',i===Number(active)))
    if(active){
      if(now>=duration)now=0
      start=performance.now()-now*1000
      frame=requestAnimationFrame(tick)
    }
  }
  function seek(t){
    now=Math.max(0,Math.min(duration,t))
    setPlaying(playing&&now<duration)
    render()
  }
  // Share one timeline between the inline hero and the original full-screen film.
  if(watch&&dialog.showModal){
    watch.hidden=false
    watch.onclick=()=>{
      setPlaying(false)
      dialog.append(player)
      dialog.showModal()
      now=0
      setPlaying(true)
      resize()
    }
    get('.reel-close').onclick=()=>dialog.close()
    dialog.onclose=()=>{
      setPlaying(false)
      inline.append(player)
      resize()
      watch.focus({preventScroll:true})
    }
  }
  play.onclick=()=>setPlaying(!playing)
  range.oninput=()=>seek(Number(range.value))
  function shortcuts(e){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      seek(now+(e.key==='ArrowLeft'?-1:1))
    }else if(e.key===' '&&!e.target.closest('button,a')){
      e.preventDefault()
      setPlaying(!playing)
    }
  }
  dialog.onkeydown=inline.onkeydown=shortcuts
  function pause(){
    setPlaying(false)
    render()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  reduced.addEventListener('change',()=>{if(shell)shell.style.transform='';pause()})
  window.addEventListener('resize',resize)
  inline.hidden=false
  resize()
  setPlaying(false)
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting&&!dialog.open)pause()
    }).observe(inline)
  }
  // This is a silent DOM animation, so media autoplay restrictions aren't
  // automatically applied. Leave the play control available on opt-out.
  if(!document.hidden&&!location.hash&&!navigator.connection?.saveData&&
      matchMedia('(prefers-reduced-motion: no-preference)').matches&&
      navigator.getAutoplayPolicy?.('mediaelement')!=='disallowed'){
    frame=requestAnimationFrame(()=>{
      if(!document.hidden){setPlaying(true);render()}
    })
  }
})()
