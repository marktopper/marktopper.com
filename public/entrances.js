// Observe the piece that moves. Its parent can be several screens tall.
;(() => {
  // A history traversal can go either way. Only reverse on Back.
  window.addEventListener('pagereveal',event=>{
    const activation=window.navigation?.activation
    if(activation?.navigationType==='traverse'&&activation.from?.index>window.navigation.currentEntry?.index){
      event.viewTransition?.types?.add('back')
    }
  })
  // Browsers without cross-document transitions still get a short arrival.
  if(!('onpagereveal' in window)&&document.referrer.startsWith(location.origin+'/')&&
      matchMedia('(prefers-reduced-motion: no-preference)').matches&&
      performance.getEntriesByType('navigation')[0]?.type==='navigate'){
    document.querySelector('main')?.animate?.([{opacity:.55},{opacity:1}],
      {duration:240,easing:'cubic-bezier(.22,1,.36,1)'})
  }

  // Start directly at deep links instead of spending every entrance on the way down.
  let waitingForAnchor=!!location.hash
  window.addEventListener('load',()=>requestAnimationFrame(()=>{
    document.documentElement.classList.add('scroll-ready')
  }))
  if(!window.IntersectionObserver)return
  // Each beam pauses independently when its control leaves the viewport.
  const beams=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.classList.toggle('in-view',entry.isIntersecting)
  })
  document.querySelectorAll('.border-beam').forEach(beam=>beams.observe(beam.parentElement))

  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const pending=new Map()
  const candidates=new Map()
  const deadlines=new Map()
  const delays=new WeakMap()
  function delayFor(el){
    const custom=delays.get(el)
    if(custom)return custom()
    const style=getComputedStyle(el)
    return Number(style.getPropertyValue('--entry-ms'))+Number(style.getPropertyValue('--row-ms'))
  }
  function drop(el){
    candidates.delete(el)
    deadlines.delete(el)
    el.classList.remove('entry-wait')
  }
  const reveal=el=>el.classList.add('revealed')
  const appear=el=>el.classList.add('arrive')
  let frame=0,lastY=0
  function enter(){
    frame=0
    if(document.hidden||!candidates.size)return
    // A fling or a long smooth anchor jump can cross a whole card in a few
    // frames. Let the observer drop those targets before spending their reveals.
    const travel=scrollY-lastY
    const fast=Math.abs(travel)>innerHeight*.04
    lastY=scrollY
    // Keep observing during the stagger. A jump can move a target out of
    // view between the first intersection and its scheduled start.
    const now=performance.now()
    const ready=[],waiting=[]
    for(const [el,firstSeen] of candidates){
      if(!reduced.matches){
        // Bypass fleeting targets without blanking a long, continuously scrolled list.
        if(fast&&now-firstSeen<80)continue
        if(!deadlines.has(el))deadlines.set(el,firstSeen+delayFor(el))
        if(deadlines.get(el)>now){
          waiting.push(el)
          continue
        }
      }
      const rect=el.getBoundingClientRect()
      // Reserve a few painted frames before the target scrolls past.
      if(fast&&(travel>0?rect.bottom<5*travel:rect.top>innerHeight+5*travel))continue
      if(rect.bottom>0&&rect.top<innerHeight&&rect.right>0&&rect.left<innerWidth)ready.push(el)
      else drop(el)
    }
    // During a fling show the resting content until its entrance can run.
    if(fast)for(const el of candidates.keys())el.classList.add('passing')
    for(const el of waiting)el.classList.add('entry-wait')
    for(const el of ready){
      drop(el)
      const callbacks=pending.get(el)
      if(!callbacks)continue
      observer.unobserve(el)
      pending.delete(el)
      delays.delete(el)
      el.classList.remove('before-entry')
      // Never replay previously read content when motion is enabled later.
      if(reduced.matches||el.matches(':focus-visible')||el.querySelector(':focus-visible'))continue
      for(const callback of callbacks)callback(el)
    }
    if(candidates.size)frame=requestAnimationFrame(enter)
  }
  const observer=new IntersectionObserver(entries=>{
    if(document.hidden)return
    for(const entry of entries){
      const el=entry.target
      // Keep the full word legible during its staggered letter entrance.
      const threshold=el.matches('.kinetic-word')?.7:.1
      if(entry.isIntersecting&&entry.intersectionRatio>=threshold){
        if(!candidates.has(el))candidates.set(el,entry.time)
      }else{
        drop(el)
        if(!entry.isIntersecting)el.classList.remove('passing')
      }
      // Only stage elements already measured outside the viewport. This avoids
      // flashing the resting state on a slow scroll without hiding initial HTML.
      if(!entry.isIntersecting&&!reduced.matches&&pending.get(el)?.has(reveal)){
        el.classList.add('before-entry')
      }
    }
    if(!frame&&candidates.size){
      lastY=scrollY
      frame=requestAnimationFrame(enter)
    }
  },{threshold:[.1,.7]})

  function once(el,callback,delay){
    if(delay)delays.set(el,delay)
    if(!pending.has(el)){
      pending.set(el,new Set())
      if(!waitingForAnchor&&!document.hidden)observer.observe(el)
    }
    const callbacks=pending.get(el)
    callbacks.add(callback)
    return ()=>{
      if(!callbacks.delete(callback)||callbacks.size||pending.get(el)!==callbacks)return
      observer.unobserve(el)
      drop(el)
      pending.delete(el)
      delays.delete(el)
    }
  }
  window.onPortfolioEntry=once
  function resume(){
    if(!waitingForAnchor&&!document.hidden)for(const el of pending.keys())observer.observe(el)
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      observer.disconnect()
      for(const el of candidates.keys())drop(el)
    }else resume()
  })

  reduced.addEventListener('change',()=>{
    if(reduced.matches)document.querySelectorAll('.arrive,.revealed,.before-entry,.entry-wait').forEach(el=>el.classList.remove('arrive','revealed','before-entry','entry-wait'))
  })

  // Wait for deferred page scripts to build the hero and restore the chosen layout.
  document.addEventListener('DOMContentLoaded',()=>{
    const staged=document.documentElement.classList.contains('preparing')
    const watch=(selectors,action)=>document.querySelectorAll(selectors).forEach(el=>{
      if(!reduced.matches){
        if(staged)el.classList.add('before-entry')
        else{
          // Never hide and replay content already shown on a slow connection.
          const rect=el.getBoundingClientRect()
          if(rect.top<innerHeight&&rect.bottom>0&&rect.width&&rect.height)return
        }
      }
      // An empty image box can intersect long before its pixels arrive.
      // Observe after load so the first measurement uses the current scroll position.
      const image=el.matches('img')?el:
        el.matches('.portrait,.portrait-hero .constellation,.preview-window,.handset,.app-fan .device')?el.querySelector('img'):
        el.matches('.computer')?el.querySelector('img.current'):null
      if(!image)return once(el,action)
      function loaded(){
        image.removeEventListener('load',loaded)
        image.removeEventListener('error',loaded)
        if(image.naturalWidth)once(el,action)
        else el.classList.remove('before-entry')
      }
      if(image.complete)loaded()
      else{
        image.addEventListener('load',loaded)
        image.addEventListener('error',loaded)
      }
    })
    document.documentElement.classList.remove('preparing')
    // Let the browser settle the fragment without waiting for unrelated images.
    if(waitingForAnchor)requestAnimationFrame(()=>requestAnimationFrame(()=>{
      waitingForAnchor=false
      resume()
    }))
    watch('header img',reveal)
    if(document.querySelector('.departure')){
      watch('.identity h1,.identity p,.go',reveal)
      return
    }
    watch(`
      header nav a,header .tools,.choices button,.intro>*,.intro h1 span,.scene img,
      .profile .portrait,.profile h3,.profile p,.profile .external,
      .portrait-hero #bio,.portrait-hero .actions,.portrait-hero .constellation,
      .preview-frame,.preview-window,.preview-copy,.computer,
      #experience li :is(.mono,div,p),.ride-label,.orbit-bio,.ride-actions,.story .arrow,
      #contact .base,#contact .social a,#directory .footer-art,.more a,.related a,.next a,
      details p,.mast>h1,.mast>p,.reader>h1,.gallery img,.reader .panorama,
      .hero-product .handset,.cph-hero .runway,.cph-copy>*,
      .case-journey h2 svg,.case-stages>div
    `,reveal)
    watch(`
      section:not(#journey,#type,#explore) h2,.story,.entry,.package,.prose h2,
      .prose h3,.step,#main>.line,.index-links a,#contact h2,#contact .email,
      #contact .postmark,#directory .brand,.next>.mono
    `,appear)
    // The fan can fill the whole stage while its phones are still below the fold.
    watch('.app-fan .device',phone=>{
      if(!phone.inert)reveal(phone.parentElement)
    })
    watch('.preview-mark',mark=>reveal(mark.closest('.preview-brand')))
  })
})()
