for(const board of document.querySelectorAll('.stack-board')){
  const sheet=board.querySelector('.stack-sheet')
  const stickers=sheet.querySelectorAll('.stack-peel')
  const reset=board.querySelector('.stack-reset')
  const options=board.querySelector('.stack-options')
  if(!['marktopper.com','www.marktopper.com'].includes(location.hostname)){
    options.hidden=false
    function choose(style){
      board.dataset.style=style
      for(const option of options.children)option.setAttribute('aria-pressed',String(option.dataset.choice===style))
    }
    const url=new URL(location.href)
    choose(url.searchParams.get('stack')==='01'?'01':'02')
    for(const option of options.children)option.addEventListener('click',()=>{
      choose(option.dataset.choice)
      const current=new URL(location.href)
      current.searchParams.set('stack',board.dataset.style)
      history.replaceState(history.state,'',current)
    })
  }
  let layer=1
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return
    board.classList.add('arrive')
    observer.disconnect()
  })
  observer.observe(board)
  for(const button of stickers){
    const slot=button.parentElement
    // A vinyl decal has no paper border. Mirror its actual print for the fold.
    if(!button.querySelector('[data-cut=square] img[src$="/typescript.svg"]')){
      const liner=button.querySelector('.stack-front').cloneNode(true)
      liner.className='stack-back vinyl-liner'
      liner.setAttribute('aria-hidden','true')
      liner.querySelector('.stack-paper').remove()
      button.querySelector('.stack-face').append(liner)
    }
    let start,dragged=false
    const opened=()=>button.getAttribute('aria-expanded')==='true'
    function position(x,y){
      button.style.setProperty('--x',x+'px')
      button.style.setProperty('--y',y+'px')
    }
    function finish(cancel){
      if(!start)return
      if(cancel)position(start.x,start.y)
      slot.classList.remove('dragging')
      slot.style.removeProperty('--pull')
      start=null
    }
    function restore(){
      finish(true)
      button.setAttribute('aria-expanded','false')
      position(0,0)
      slot.style.removeProperty('z-index')
    }
    reset.addEventListener('click',restore)
    button.addEventListener('pointerdown',event=>{
      if(!event.isPrimary||event.button!==0)return
      dragged=false
      if(opened())return
      const rect=button.getBoundingClientRect(),home=slot.getBoundingClientRect()
      start={left:event.clientX,top:event.clientY,x:rect.left-home.left,y:rect.top-home.top}
      button.setPointerCapture(event.pointerId)
    })
    button.addEventListener('pointermove',event=>{
      if(!start||!button.hasPointerCapture(event.pointerId))return
      const dx=event.clientX-start.left,dy=event.clientY-start.top
      const distance=Math.hypot(dx,dy)
      if(!dragged&&distance<7)return
      if(!dragged)slot.style.zIndex=++layer
      dragged=true
      slot.style.setProperty('--pull',Math.min(58,32+distance/button.offsetWidth*80)+'cqw')
      slot.classList.add('dragging')
      const area=sheet.getBoundingClientRect(),home=slot.getBoundingClientRect()
      position(Math.max(area.left-home.left,Math.min(area.right-home.right,start.x+dx)),
        Math.max(area.top-home.top,Math.min(area.bottom-home.bottom,start.y+dy)))
    })
    button.addEventListener('lostpointercapture',()=>finish(false))
    button.addEventListener('pointercancel',()=>finish(true))
    button.addEventListener('click',event=>{
      if(dragged&&event.detail)return
      if(opened())return restore()
      const rect=button.getBoundingClientRect(),home=slot.getBoundingClientRect()
      slot.style.removeProperty('z-index')
      button.style.setProperty('--from-x',rect.left-home.left+'px')
      button.style.setProperty('--from-y',rect.top-home.top+'px')
      button.style.setProperty('--drop',board.getBoundingClientRect().bottom-home.top+rect.width+'px')
      position(0,0)
      button.setAttribute('aria-expanded','true')
    })
    button.addEventListener('keydown',event=>{
      if(event.key==='Escape')restore()
    })
  }
  reset.addEventListener('click',()=>{
    layer=1
    board.classList.remove('arrive')
    requestAnimationFrame(()=>requestAnimationFrame(()=>board.classList.add('arrive')))
  })
  // Old pixel offsets would strand stickers outside the sheet after a resize.
  let width=sheet.clientWidth
  new ResizeObserver(()=>{
    if(width===sheet.clientWidth)return
    width=sheet.clientWidth
    for(const button of stickers){
      button.style.removeProperty('--x')
      button.style.removeProperty('--y')
    }
  }).observe(sheet)
}
