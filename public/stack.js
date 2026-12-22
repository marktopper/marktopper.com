for(const board of document.querySelectorAll('.stack-board')){
  const reset=board.querySelector('.stack-reset')
  const stickers=board.querySelectorAll('.stack-peel')
  const set=(button,open)=>button.setAttribute('aria-expanded',String(open))
  const more=board.querySelector('.stack-more')
  function expand(all){
    if(!more)return
    more.setAttribute('aria-expanded',String(all))
    more.textContent=all?'Show fewer':'Show all '+stickers.length
    stickers.forEach((button,i)=>button.parentElement.hidden=!all&&i>=5)
  }
  expand(false)
  more?.addEventListener('click',event=>{
    const all=more.getAttribute('aria-expanded')!=='true'
    expand(all)
    if(all&&!event.detail)stickers[5].focus()
  })
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return
    board.classList.add('arrive')
    observer.disconnect()
  })
  observer.observe(board)
  reset.addEventListener('click',()=>{
    expand(false)
    stickers.forEach(button=>set(button,false))
    board.classList.remove('arrive')
    requestAnimationFrame(()=>requestAnimationFrame(()=>board.classList.add('arrive')))
  })
  for(const button of stickers){
    const slot=button.parentElement
    let start,dragged=false
    const opened=()=>button.getAttribute('aria-expanded')==='true'
    button.addEventListener('pointerdown',event=>{
      if(!event.isPrimary||event.button!==0)return
      dragged=false
      start={x:event.clientX,y:event.clientY,open:opened()}
      button.setPointerCapture(event.pointerId)
    })
    button.addEventListener('pointermove',event=>{
      if(!start||!button.hasPointerCapture(event.pointerId))return
      const x=event.clientX-start.x,y=event.clientY-start.y
      if(!dragged&&Math.hypot(x,y)<7)return
      dragged=true
      slot.style.setProperty('--pull',Math.min(68,32+Math.hypot(x,y)/button.offsetWidth*80)+'cqw')
      set(button,true)
      slot.classList.add('dragging')
      const limit=button.offsetWidth*.65
      slot.style.setProperty('--dx',Math.max(-limit,Math.min(limit,x))+'px')
      slot.style.setProperty('--dy',Math.max(-limit,Math.min(limit,y))+'px')
    })
    function end(event){
      if(!start||!event.isPrimary)return
      if(event.type==='pointercancel')set(button,start.open)
      slot.classList.remove('dragging')
      slot.style.removeProperty('--pull')
      start=null
    }
    button.addEventListener('lostpointercapture',end)
    button.addEventListener('pointercancel',end)
    button.addEventListener('click',event=>{
      if(!dragged||!event.detail)set(button,!opened())
      dragged=false
    })
    button.addEventListener('keydown',event=>{
      if(event.key==='Escape')set(button,false)
    })
  }
}
