// Both lists use the same inspection, keyboard and touch behavior.
;(()=>{
  const list=document.querySelector('[data-project-list]')
  if(!list){
    bindPreviews(document.querySelector('#work .work-previews'))
    return
  }
  let reset
  list.showLayout=key=>{
    if(list.dataset.style===key)return
    list.dataset.style=key
    const active=key>'e'
    list.classList.toggle('showcase',active)
    // Keep the 48 previews inert until the visitor chooses a showcase layout.
    if(!active&&!reset)return
    for(const card of list.children){
      if(!reset){
        const template=card.querySelector('template')
        template.replaceWith(template.content)
      }
      card.classList.toggle('work-preview',active)
    }
    reset??=bindPreviews(list)
    reset()
  }
})()

function bindPreviews(gallery){
  const cards=[...gallery.children]
  const frames=cards.map(card=>card.querySelector('.preview-frame'))
  const touch=matchMedia('(hover: none), (pointer: coarse)')
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  const pannable=new Set()
  // Compare untransformed sizes. Some archive frames are taller than their media.
  function measure(card){
    const frame=card.querySelector('.preview-frame')
    const scroll=frame.querySelector('.preview-scroll')
    const moves=scroll.offsetHeight>frame.clientHeight+1
    card.querySelector('.preview-track').hidden=!moves
    if(moves)pannable.add(card)
    else{
      pannable.delete(card)
      card.style.removeProperty('--page')
    }
    return moves
  }
  const sizes=new ResizeObserver(entries=>{
    const changed=new Set(entries.map(({target})=>target.closest('a')))
    for(const card of changed)measure(card)
    schedule()
  })
  let raf=0

  function pan(card,value){
    if(!pannable.has(card))return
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
    card.onfocus=()=>{if(card.matches('.work-preview:focus-visible'))inspect(card)}
    card.onblur=()=>release(card)
    if(!card.querySelector('.preview-track'))return
    sizes.observe(frame)
    sizes.observe(frame.querySelector('.preview-scroll'))
    card.onkeydown=event=>{
      if(!card.classList.contains('work-preview'))return
      if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
      if(event.key!=='ArrowDown'&&event.key!=='ArrowUp')return
      const box=frame.getBoundingClientRect()
      const current=Number(card.style.getPropertyValue('--page'))
      const down=event.key==='ArrowDown'
      if(!measure(card)||box.bottom<=0||box.top>=innerHeight||(down?current>=1:current<=0))return
      event.preventDefault()
      inspect(card)
      pan(card,current+(down?.25:-.25))
    }
  })

  // The viewport replaces pointer hover on touch devices.
  function update(){
    raf=0
    if(!touch.matches||still.matches||!cards[0]?.classList.contains('work-preview'))return
    const boxes=frames.map(frame=>frame.getBoundingClientRect())
    boxes.forEach((box,i)=>{
      const card=cards[i]
      if(card.matches(':focus-visible'))return
      const expanded=box.top+box.height*.45<innerHeight*.54&&box.bottom>0
      card.classList.toggle('in-view',expanded)
      pan(card,expanded?(innerHeight*.08-box.top)/(box.height*.72):0)
    })
  }
  function schedule(){
    if(!raf&&touch.matches)raf=requestAnimationFrame(update)
  }
  function reset(){
    cards.forEach(card=>{
      release(card)
      card.classList.remove('in-view')
    })
    schedule()
  }
  still.addEventListener('change',reset)
  touch.addEventListener('change',reset)
  for(const event of ['scroll','resize'])window.addEventListener(event,schedule,{passive:true})
  if(gallery.hasAttribute('data-project-list')){
    new MutationObserver(schedule).observe(gallery,{subtree:true,attributes:true,attributeFilter:['hidden']})
  }
  schedule()
  return reset
}
