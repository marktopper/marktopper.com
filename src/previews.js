// Both lists use the same inspection, keyboard and touch behavior.
;(()=>{
  const list=document.querySelector('[data-project-list]')
  if(!list){
    bindPreviews(document.querySelector('#work .work-previews'))
    return
  }
  if(list.classList.contains('showcase')){
    bindPreviews(list)
    return
  }
  let reset
  list.showLayout=key=>{
    if(list.dataset.style===key)return
    list.dataset.style=key
    const active=key>'e'
    list.classList.toggle('showcase',active)
    // Keep the previews inert until the visitor chooses a showcase layout.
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
  const travel=new Map()
  // Compare untransformed sizes. Some archive frames are taller than their media.
  function measure(card){
    const frame=card.querySelector('.preview-frame')
    const scroll=frame.querySelector('.preview-scroll')
    const distance=scroll.offsetHeight-frame.clientHeight
    const moves=distance>1
    card.querySelector('.preview-track').hidden=!moves
    if(moves)travel.set(card,distance)
    else{
      stopPan(card)
      travel.delete(card)
      card.style.removeProperty('--page')
    }
    return moves
  }
  const sizes=new ResizeObserver(entries=>{
    const changed=new Set(entries.map(({target})=>target.closest('a')))
    for(const card of changed)measure(card)
    schedule()
  })
  let raf=0,pointer

  function pan(card,value){
    if(!travel.has(card))return
    const progress=Math.min(1,Math.max(0,value))
    const next=progress.toFixed(5)
    if(card.style.getPropertyValue('--page')!==next)card.style.setProperty('--page',next)
  }
  // Move in rendered pixels per second. CSS eases the image and track together.
  const maxSpeed=300
  function stopPan(card){
    cancelAnimationFrame(card.panFrame)
    card.panFrame=0
  }
  function drive(card,speed){
    if(Math.abs(speed)<5||!travel.has(card))return stopPan(card)
    card.panSpeed=speed
    if(card.panFrame)return
    let previous=performance.now()
    function tick(now){
      const seconds=Math.min(50,Math.max(0,now-previous))/1000
      previous=now
      const current=Number(card.style.getPropertyValue('--page'))
      const next=current+card.panSpeed*seconds/travel.get(card)
      pan(card,next)
      const done=card.panSpeed>0?next>=1:next<=0
      card.panFrame=done?0:requestAnimationFrame(tick)
    }
    card.panFrame=requestAnimationFrame(tick)
  }
  function release(card,reset=false){
    clearTimeout(card.openTimer)
    card.classList.remove('inspecting')
    if(reset||still.matches||touch.matches){
      stopPan(card)
      pan(card,0)
    }else drive(card,-maxSpeed)
  }
  function inspect(card){
    clearTimeout(card.openTimer)
    stopPan(card)
    card.classList.add('inspecting')
  }
  // Recheck the frame on scroll and resize even if the mouse stays still.
  function steer(){
    if(!pointer)return
    const {card,frame,y}=pointer
    if(!card.classList.contains('inspecting')||!travel.has(card))return
    const box=frame.getBoundingClientRect()
    // The middle 40% is a reading area. Steer faster toward either edge.
    const offset=(y-box.top)/box.height-.5
    const amount=Math.max(0,Math.min(1,(Math.abs(offset)-.2)/.25))
    drive(card,Math.sign(offset)*amount*maxSpeed)
  }
  cards.forEach((card,i)=>{
    const frame=frames[i]
    frame.onpointerenter=event=>{
      if(event.pointerType!=='mouse'||touch.matches||still.matches)return
      pointer={card,frame,y:event.clientY}
      clearTimeout(card.openTimer)
      card.openTimer=setTimeout(()=>{
        inspect(card)
        steer()
      },320)
    }
    frame.onpointermove=event=>{
      if(event.pointerType!=='mouse'||touch.matches||still.matches)return
      pointer={card,frame,y:event.clientY}
      schedule()
    }
    frame.onpointerleave=()=>{
      if(pointer?.card===card)pointer=null
      if(card.matches(':focus-visible'))stopPan(card)
      else release(card)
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
      if(pointer?.card===card)pointer=null
      inspect(card)
      pan(card,current+(down?.25:-.25))
    }
  })

  function update(){
    raf=0
    if(!touch.matches)return steer()
    // The viewport replaces pointer hover on touch devices.
    if(still.matches||!cards[0]?.classList.contains('work-preview'))return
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
    if(!raf&&(touch.matches||pointer))raf=requestAnimationFrame(update)
  }
  function reset(){
    pointer=null
    cards.forEach(card=>{
      release(card,true)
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
