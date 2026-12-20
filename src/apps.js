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

  // One field, clipped to the stage. Stagger travel independently of lane and
  // depth so every preview starts mid-fall, including the static motion setting.
  const field=stage.querySelector('.orbit-sky')
  const glyphs=[
    'M5 6l5 5-5 5m7 1h7',
    'M3 11l18-8-7 18-3-7-8-3zm8 3L21 3',
    'M4 13v-2a8 8 0 0116 0v2M4 12h4v7H6a2 2 0 01-2-2zm16 0h-4v7h2a2 2 0 002-2z',
    'M4 8l8-5 8 5-8 5zM4 12l8 5 8-5M4 16l8 5 8-5',
    'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z',
    'M3 12h4l3-8 4 16 3-8h4'
  ]
  function updateField(){
    const mode=section.dataset.layout==='a'?section.dataset.fall:''
    if(field.dataset.mode===mode)return
    field.dataset.mode=mode
    const count=({1:64,2:52,3:24,4:44,5:30})[mode]||0
    const particles=document.createDocumentFragment()
    for(let i=0;i<count;i++){
      const dot=document.createElement('span')
      // Evenly distributed prefixes keep the composition balanced on small screens.
      const x=2+((i*37+9)%97)
      const depth=((i*43+17)%71)/70
      const phase=((i*17+i*i*23+37)%101)/101
      dot.style.cssText=`left:${x}%;--depth:${depth.toFixed(2)};--phase:${phase.toFixed(3)};--wind:${i%2?1:-1}`
      if(mode==='3')dot.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[i%glyphs.length]}"/></svg>`
      particles.append(dot)
    }
    field.replaceChildren(particles)
  }
  updateField()
  new MutationObserver(updateField).observe(section,{attributeFilter:['data-layout','data-fall']})

  // Keep the logical order starting at the first visible device. In the DOM,
  // park two behind the left edge so neither end of a slide gets reinserted.
  const queue=[...fan.children]
  const buffer=2
  fan.prepend(...queue.slice(-buffer))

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

    const devices=queue.filter(device=>{
      device.hidden=section.dataset.layout!=='a'&&device.classList.contains('desktop')
      if(device.hidden){
        device.inert=true
        delete device.dataset.slot
      }
      return !device.hidden
    })
    // Slots 0–3 are visible. Keep the remaining devices at their nearest edge.
    const left=section.dataset.layout==='a'?buffer:1
    devices.forEach((device,i)=>{
      device.dataset.slot=i>=devices.length-left?5:Math.min(i,4)
      device.inert=computer.hidden?i>3:i!==1&&i!==2
    })
  }
  function rotate(step){
    // Only recycle an offstage node. Reparenting a sliding button cancels its
    // CSS transition, even when it goes straight back into the same container.
    let moved
    do{
      if(step>0){
        moved=queue.shift()
        queue.push(moved)
        fan.append(fan.firstElementChild)
      }else{
        moved=queue.pop()
        queue.unshift(moved)
        fan.prepend(fan.lastElementChild)
      }
    }while(moved.hidden)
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
    pending=0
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
  // A burst of swipes can reach the same edge again before its fade ends.
  // Wait only for that device. Opposite inputs cancel outstanding steps.
  let pending=0,waiting
  function slide(){
    while(pending){
      const step=Math.sign(pending)
      if(section.dataset.layout==='a'&&!reduced.matches){
        const edge=step>0?fan.firstElementChild:fan.lastElementChild
        const fade=edge.getAnimations().find(a=>a.transitionProperty==='opacity')
        if(fade){
          if(waiting!==fade){
            waiting=fade
            fade.finished.then(slide,slide)
          }
          return
        }
      }
      waiting=null
      pending-=step
      rotate(step)
    }
  }
  function advance(step){
    paused=true
    pending+=step
    slide()
    playback()
  }
  stage.querySelector('.app-fallback').hidden=true
  stage.querySelector('.app-controls').hidden=false
  stage.querySelector('.browse-apps').onclick=()=>show(0)
  computer.onclick=()=>show(mobileCount+screenIndex)
  new MutationObserver(()=>{pending=0;refresh();playback()}).observe(section,{attributeFilter:['data-layout']})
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
