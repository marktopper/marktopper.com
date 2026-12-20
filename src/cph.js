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
  const watch=get('.watch')
  const inline=get('.reel-hero')
  const player=get('.reel-player')
  if(!player)return
  const camera=get('.film-camera')
  const phone=get('.film-camera .shell')
  const splash=get('.film-camera .splash')
  const word=get('.film-word')
  const art=get('.film-art')
  const original=word.cloneNode(true)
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
  let playbackReduced=reduced.matches
  let portrait=false,style='a'
  // Camera position, lens scale and three-axis rotation at the opening frame.
  const openings={
    b:[0,-80,.8,-64,0,0], c:[-58,30,.65,20,30,-44],
    d:[50,5,1.8,0,86,7], e:[0,0,.2,45,0,115],
    f:[-40,48,3,0,-12,-50], g:[0,45,.4,8,-20,15],
    h:[74,0,1.1,0,0,0], i:[0,-10,.06,58,0,0],
    j:[0,90,1,0,12,0], k:[0,0,1.58,18,270,0]
  }
  // Poses use the image's own width and height as units. Each screen keeps
  // its source aspect ratio, including when a portrait view narrows the stage.
  function formation(i,t,enter,exit,still){
    const lane=i-2
    const radius=Math.abs(lane)
    const open=1-enter
    const phase=still?0:ease(t,6.6,9.6)-.5
    const spread=portrait?.68:1
    const angle=lane*1.257+phase*1.8
    const depth=Math.cos(angle)
    switch(style){
      case 'b':return [lane*106*spread,(i%2?1:-1)*(110*open-110*exit),0,0,1,82*(open-exit)]
      case 'c':return [lane*105*spread-270*open+250*exit,5*lane*lane-10-12*phase*lane,lane*9-phase*12,18*open,1]
      case 'd':return [lane*74*enter*spread,5*radius+60*exit,lane*14*enter-12*exit,86*open,1-.06*radius]
      case 'e':return [Math.sin(angle)*164*spread,-33*depth,angle*18,0,.75+.2*depth]
      case 'f':return [lane*82*spread+180*open,9*lane-160*exit,-13,28*open,1]
      case 'g':return [lane*88*spread+90*phase,(-1)**i*(10+phase*12)+100*(open-exit),lane*3,0,.92]
      case 'h':return [lane*109-((still||!portrait)?180:420)*phase+250*(open-exit),0,0,0,1]
      case 'i':return [lane*94*enter*spread,12-11*radius-65*open,0,-12*lane,(1-.16*radius)*(.12+.88*enter)]
      case 'j':return [lane*104*spread+380*(open-exit),i%2?6:-6,0,0,1]
      case 'k':return [Math.sin(angle)*172*spread,12*depth-80*open,0,-34*Math.sin(angle),.77+.27*depth]
    }
  }
  function resize(){
    portrait=player.clientWidth<=player.clientHeight*.8
    render()
  }
  // The range and keyboard both seek the same five-shot timeline.
  function render(){
    const still=reduced.matches
    // Use the title shot as a poster while waiting for the first play.
    const poster=!playing&&now===0&&!dialog?.open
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
    let x=first?14*(1-reveal):portrait?0:24
    let y=first?14*(1-reveal):portrait?(dialog?.open?10:16):0
    const custom=style!=='a'
    if(custom){
      // These variables are driven by film time, so pause, seek and replay
      // also stop and rewind the scenery and the title transition.
      player.style.setProperty('--progress',t/duration)
      player.style.setProperty('--title',ease(t,3.54,4.55))
      player.style.setProperty('--leave',ease(t,5.25,5.98))
      if(first){
        x=openings[style][0]*(1-reveal)
        y=openings[style][1]*(1-reveal)
      }
    }
    camera.style.translate=x+'% '+y+'%'
    camera.style.scale=first?1.06+3.45*(1-reveal)+mask*.48:1+.16*(1-rotate)+end*.6
    phone.style.transform=first?
      'rotateX('+(57-38*reveal)+'deg) rotateY('+(-79+59*reveal)+'deg) rotateZ('+(-26+15*reveal)+'deg)':
      'rotateX('+(18-9*rotate)+'deg) rotateY('+(90-111*rotate)+'deg) rotateZ('+(20-11*rotate)+'deg)'
    if(custom&&first){
      const [,,scale,rx,ry,rz]=openings[style]
      const rest=1-reveal
      camera.style.scale=1+(scale-1)*rest-.12*mask
      phone.style.transform=`rotateX(${rx*rest}deg) rotateY(${ry*rest}deg) rotateZ(${rz*rest}deg)`
    }
    splash.style.opacity=first?1:0
    word.style.opacity=ease(t,3.5,4.14)-ease(t,5.25,5.95)
    word.style.scale=custom?'':.68+.33*ease(t,3.5,4.4)+.44*ease(t,5.25,5.98)
    fleet.style.opacity=ease(t,5.48,6.12)-ease(t,9.55,10.14)
    Array.from(fleet.children).forEach((el,i)=>{
      const enter=ease(t,5.43+.15*i,7.24+.15*i)
      const exit=ease(t,8.66+i*.12,9.9+i*.12)
      if(custom){
        const [x,y,roll,yaw,scale,pitch=0]=formation(i,t,enter,exit,still)
        el.style.translate=`${x-50}% ${y-50}%`
        el.style.transform=`rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg) scale(${scale})`
        el.style.zIndex=Math.round(scale*100)
        return
      }
      el.style.zIndex=''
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
    // A media change can arrive while a frame is already queued.
    if(!playing)return
    if(reduced.matches!==playbackReduced)return pause()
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
      playbackReduced=reduced.matches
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
  if(watch&&dialog?.showModal){
    watch.hidden=false
    if('IntersectionObserver' in window){
      new IntersectionObserver(([entry])=>{
        watch.classList.toggle('in-view',entry.isIntersecting)
      }).observe(watch)
    }
    watch.onclick=()=>{
      setPlaying(false)
      if(inline)dialog.append(player)
      dialog.showModal()
      now=0
      setPlaying(true)
      resize()
    }
    get('.reel-close').onclick=()=>dialog.close()
    dialog.onclose=()=>{
      setPlaying(false)
      if(inline){
        inline.append(player)
        resize()
      }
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
  if(dialog)dialog.onkeydown=shortcuts
  function pause(){
    setPlaying(false)
    render()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  if(shell)reduced.addEventListener('change',()=>{shell.style.transform=''})
  reduced.addEventListener('change',pause)
  new ResizeObserver(resize).observe(player)
  if(!inline)return
  inline.onkeydown=shortcuts
  inline.hidden=false
  resize()
  setPlaying(false)
  const allowsAutoplay=()=>!document.hidden&&!navigator.connection?.saveData&&
    matchMedia('(prefers-reduced-motion: no-preference)').matches&&
    navigator.getAutoplayPolicy?.('mediaelement')!=='disallowed'
  let visible=false
  let pending=(!location.hash||location.hash==='#film')&&allowsAutoplay()
  function startVisible(){
    if(!pending||!visible||dialog?.open)return
    pending=false
    if(allowsAutoplay()){setPlaying(true);render()}
  }
  inline.selectCut=(key,replay)=>{
    if(style===key&&!replay)return
    const sample=inline.querySelector('template[data-cut="'+key+'"]')?.content
    style=key
    inline.dataset.layout=player.dataset.cut=key
    art.replaceChildren()
    if(sample)art.append(sample.firstElementChild.cloneNode(true))
    word.innerHTML=(sample?.lastElementChild||original).innerHTML
    now=0
    pause()
    pending=(!location.hash||location.hash==='#film'||replay)&&allowsAutoplay()
    startVisible()
  }
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      if(!visible&&!dialog?.open)pause()
      else startVisible()
    }).observe(inline)
  }
})()
