;(() => {
  const section=document.querySelector('#apps')
  const stage=section.querySelector('.app-stage')
  const fan=stage.querySelector('.app-fan')
  const phones=[...fan.children]
  const dialog=section.querySelector('.app-view')
  const views=[...dialog.querySelectorAll('figure')]
  const pause=stage.querySelector('.app-pause')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  if(!dialog.showModal)return

  let start=0, current=0, timer, visible=false, paused=false, pointing=false
  const wrap=(i,n)=>(i+n)%n
  function rotate(step){
    // Keep an invisible phone at each end. Only move the offstage node so
    // the four visible phones keep their transitions and left-to-right Tab order.
    if(step===1)fan.append(fan.firstElementChild)
    else fan.prepend(fan.lastElementChild)
    start=wrap(start+step,phones.length)
    phones.forEach((phone,i)=>{
      const slot=wrap(i-start,phones.length)
      phone.dataset.slot=slot
      phone.inert=slot>3
    })
  }
  function playback(){
    clearTimeout(timer)
    const active=visible&&!document.hidden&&!dialog.open&&!reduced.matches&&!paused
    stage.classList.toggle('running',active)
    pause.hidden=reduced.matches
    pause.title=paused?'Play gallery motion':'Pause gallery motion'
    pause.setAttribute('aria-label',pause.title)
    pause.querySelectorAll('path').forEach((el,i)=>el.toggleAttribute('hidden',i!==Number(paused)))
    if(active&&!pointing&&!fan.contains(document.activeElement)&&!fan.hasAttribute('data-passing')){
      timer=setTimeout(()=>{rotate(1);playback()},2800)
    }
  }
  function show(index){
    const previousLink=views[current].querySelector('a:focus')
    current=wrap(index,views.length)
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
  for(const phone of phones){
    phone.hidden=false
    phone.onclick=()=>show(Number(phone.dataset.shot))
  }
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
  fan.onpointerenter=e=>{if(e.pointerType==='mouse'){pointing=true;playback()}}
  fan.onpointerleave=()=>{pointing=false;playback()}
  new MutationObserver(playback).observe(fan,{attributes:true,attributeFilter:['data-passing']})
  fan.onfocusin=playback
  fan.onfocusout=()=>queueMicrotask(playback)
  reduced.addEventListener('change',playback)
  document.addEventListener('visibilitychange',playback)
  rotate(0)
  playback()
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      visible=entries.at(-1).intersectionRatio>=.25
      if(visible)stage.classList.add('rise')
      playback()
    },{threshold:.25}).observe(stage)
  }
})()
