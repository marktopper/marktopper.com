;(() => {
  const section=document.querySelector('#apps')
  const stage=section.querySelector('.app-stage')
  const fan=stage.querySelector('.app-fan')
  const sky=stage.querySelector('.app-sky')
  const computer=stage.querySelector('.computer')
  const screens=[...computer.querySelectorAll('img')]
  const dialog=section.querySelector('.app-view')
  const views=[...dialog.querySelectorAll('figure')]
  const mobileCount=views.length-screens.length
  const pause=stage.querySelector('.app-pause')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  if(!dialog.showModal)return

  let screenIndex=0, current=0, timer, visible=false, paused=false, pointing=false
  const wrap=(i,n)=>(i+n)%n
  function screenCount(){
    return (section.dataset.layout==='a'||!computer.hidden)?views.length:mobileCount
  }
  function refresh(){
    computer.hidden=!['f','g','h'].includes(section.dataset.layout)
    const count=screenCount()
    stage.querySelector('.browse-apps').textContent='Browse '+count+' screens'
    for(const [i,view] of views.entries())view.querySelector('small').textContent=String(i+1).padStart(2,'0')+' / '+count
    for(const [i,screen] of screens.entries())screen.classList.toggle('current',i===screenIndex)
    computer.setAttribute('aria-label','View '+views[mobileCount+screenIndex].querySelector('strong').textContent)

    const devices=[...fan.children].filter(device=>{
      device.hidden=section.dataset.layout!=='a'&&device.classList.contains('desktop')
      if(device.hidden){
        device.inert=true
        delete device.dataset.slot
      }
      return !device.hidden
    })
    // Slots 0–3 are visible. Queue the rest on the right, with one ready on the left.
    devices.forEach((device,i)=>{
      device.dataset.slot=i===devices.length-1?5:Math.min(i,4)
      device.inert=computer.hidden?i>3:i!==1&&i!==2
    })
  }
  function rotate(step){
    // Move only the wrapping nodes. DOM order stays in sync with visual and Tab order.
    const queue=[...fan.children]
    if(step<0)queue.reverse()
    for(const device of queue){
      if(step>0)fan.append(device)
      else fan.prepend(device)
      if(!device.hidden)break
    }
    screenIndex=wrap(screenIndex+step,screens.length)
    refresh()
  }
  function playback(){
    clearTimeout(timer)
    const active=visible&&!document.hidden&&!dialog.open&&!reduced.matches&&!paused
    stage.classList.toggle('running',active)
    pause.hidden=reduced.matches
    pause.title=paused?'Play gallery motion':'Pause gallery motion'
    pause.setAttribute('aria-label',pause.title)
    pause.querySelectorAll('path').forEach((el,i)=>el.toggleAttribute('hidden',i!==Number(paused)))
    if(active&&!pointing&&!sky.contains(document.activeElement)&&!fan.hasAttribute('data-passing')){
      timer=setTimeout(()=>{rotate(1);playback()},computer.hidden?2800:4800)
    }
  }
  function show(index){
    const previousLink=views[current].querySelector('a:focus')
    current=wrap(index,screenCount())
    views.forEach((view,i)=>view.hidden=i!==current)
    if(!dialog.open)dialog.showModal()
    if(previousLink){
      const links=views[current].querySelectorAll('a')
      links[previousLink.target?1:0].focus()
    }else dialog.scrollTop=0
    playback()
  }
  function swipe(el,move){
    let origin
    el.addEventListener('touchstart',e=>origin=e.touches.length===1?e.touches[0]:null,{passive:true})
    el.addEventListener('touchend',e=>{
      if(!origin)return
      const end=e.changedTouches[0]
      const x=end.clientX-origin.clientX
      if(Math.abs(x)>46&&Math.abs(x)>1.5*Math.abs(end.clientY-origin.clientY))move(x<0?1:-1)
      origin=null
    },{passive:true})
  }
  function advance(step){
    paused=true
    rotate(step)
    playback()
  }
  stage.querySelector('.app-fallback').hidden=true
  stage.querySelector('.app-controls').hidden=false
  stage.querySelector('.browse-apps').onclick=()=>show(0)
  computer.onclick=()=>show(mobileCount+screenIndex)
  new MutationObserver(()=>{refresh();playback()}).observe(section,{attributeFilter:['data-layout']})
  for(const device of fan.children)device.onclick=()=>show(Number(device.dataset.shot))
  for(const button of stage.querySelectorAll('[data-step]'))button.onclick=()=>advance(Number(button.dataset.step))
  for(const button of dialog.querySelectorAll('[data-step]'))button.onclick=()=>show(current+Number(button.dataset.step))
  dialog.querySelector('.app-close').onclick=()=>dialog.close()
  dialog.addEventListener('close',playback)
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      show(current+(e.key==='ArrowRight'?1:-1))
    }
  })
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return
    const box=dialog.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
  })
  swipe(dialog,step=>show(current+step))
  swipe(stage.querySelector('.app-sky'),advance)
  pause.onclick=()=>{paused=!paused;playback()}
  sky.onpointerenter=e=>{if(e.pointerType==='mouse'){pointing=true;playback()}}
  sky.onpointerleave=()=>{pointing=false;playback()}
  new MutationObserver(playback).observe(fan,{attributes:true,attributeFilter:['data-passing']})
  sky.onfocusin=playback
  sky.onfocusout=()=>queueMicrotask(playback)
  reduced.addEventListener('change',playback)
  document.addEventListener('visibilitychange',playback)
  refresh()
  playback()
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      visible=entries.at(-1).intersectionRatio>=.25
      if(visible)stage.classList.add('rise')
      playback()
    },{threshold:.25}).observe(sky)
  }
})()
