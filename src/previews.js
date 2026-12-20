// Home only. The archive shares the layout code but never needs the previews.
const showProjectPreviews=(()=>{
  const section=document.querySelector('#work')
  const gallery=section.querySelector('.work-previews')
  const rail=section.querySelector('.work-index')
  const cards=[...gallery.children]
  const buttons=[...rail.children]
  const frames=cards.map(card=>card.querySelector('.preview-frame'))
  const touch=matchMedia('(hover: none), (pointer: coarse)')
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  let enabled=false,raf=0,selected=-1

  function pan(card,value){
    const progress=Math.min(1,Math.max(0,value))
    const next=progress.toFixed(3)
    if(card.style.getPropertyValue('--page')!==next)card.style.setProperty('--page',next)
  }
  function release(card){
    clearTimeout(card.openTimer)
    card.classList.remove('inspecting')
    pan(card,0)
  }
  function inspect(card){
    clearTimeout(card.openTimer)
    card.classList.add('inspecting')
  }
  cards.forEach((card,i)=>{
    const frame=frames[i]
    buttons[i].onclick=()=>{
      card.focus({preventScroll:true})
      card.scrollIntoView({block:'center',behavior:still.matches?'instant':'smooth'})
    }
    frame.onpointerenter=event=>{
      if(event.pointerType!=='mouse'||touch.matches||still.matches)return
      clearTimeout(card.openTimer)
      card.openTimer=setTimeout(()=>inspect(card),320)
    }
    frame.onpointermove=event=>{
      if(event.pointerType!=='mouse'||still.matches||!card.classList.contains('inspecting'))return
      const box=frame.getBoundingClientRect()
      pan(card,((event.clientY-box.top)/box.height-.22)/.7)
    }
    frame.onpointerleave=()=>{
      if(!card.matches(':focus-visible'))release(card)
    }
    card.onfocus=()=>{if(card.matches(':focus-visible'))inspect(card)}
    card.onblur=()=>release(card)
    card.onkeydown=event=>{
      if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
      if(event.key!=='ArrowDown'&&event.key!=='ArrowUp')return
      const box=frame.getBoundingClientRect()
      const current=Number(card.style.getPropertyValue('--page'))
      const down=event.key==='ArrowDown'
      if(box.bottom<=0||box.top>=innerHeight||(down?current>=1:current<=0))return
      event.preventDefault()
      inspect(card)
      pan(card,current+(down?.25:-.25))
    }
  })

  // Keep the index in sync. On touch the viewport replaces pointer hover.
  function update(){
    raf=0
    const center=innerHeight*.44
    let nearest=Infinity,index=0
    const boxes=frames.map(frame=>frame.getBoundingClientRect())
    boxes.forEach((box,i)=>{
      const distance=Math.abs(box.top+box.height/2-center)
      if(distance<nearest){nearest=distance;index=i}
    })
    if(index!==selected){
      selected=index
      buttons.forEach((button,i)=>button.setAttribute('aria-current',String(i===index)))
    }
    if(!touch.matches||still.matches)return
    boxes.forEach((box,i)=>{
      const card=cards[i]
      if(card.matches(':focus-visible'))return
      const expanded=box.top+box.height*.45<innerHeight*.54&&box.bottom>0
      card.classList.toggle('in-view',expanded)
      pan(card,expanded?(innerHeight*.08-box.top)/(box.height*.72):0)
    })
  }
  function schedule(){
    if(enabled&&!raf&&(!rail.hidden||touch.matches))raf=requestAnimationFrame(update)
  }
  function reset(){
    cards.forEach(card=>{
      release(card)
      card.classList.remove('in-view')
    })
    schedule()
  }
  const visible='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.classList.add('present')
        visible.unobserve(entry.target)
      }
    }
  },{threshold:.12}):null
  still.addEventListener('change',reset)
  touch.addEventListener('change',reset)
  return layout=>{
    enabled='fgh'.includes(layout)
    gallery.hidden=!enabled
    section.querySelector('.work').hidden=enabled
    rail.hidden=layout!=='f'
    cancelAnimationFrame(raf)
    raf=0
    visible?.disconnect()
    reset()
    for(const card of cards){
      card.classList.remove('present')
      if(!enabled)continue
      for(const img of card.querySelectorAll('[data-src]')){
        img.src=img.dataset.src
        delete img.dataset.src
      }
      visible?.observe(card)
    }
    for(const event of ['scroll','resize']){
      if(enabled)window.addEventListener(event,schedule,{passive:true})
      else window.removeEventListener(event,schedule)
    }
  }
})()
