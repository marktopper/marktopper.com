;(()=>{
  const root=document.querySelector('.cph-brief')
  if(!root)return
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const scene=key=>root.querySelector('[data-scene="'+key+'"]')
  const board=scene('a'),trace=scene('b'),lens=scene('d'),files=scene('e')
  const runs=new Set()
  const pending=new Map()
  function stop(){
    for(const cancel of pending.values())cancel()
    pending.clear()
    for(const animation of runs)animation.cancel()
    runs.clear()
  }
  reduce.addEventListener('change',stop)
  function animate(el,frames,duration,delay=0){
    if(reduce.matches||!el.animate)return
    for(const previous of runs)if(previous.effect.target===el)previous.cancel()
    const animation=el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'})
    runs.add(animation)
    animation.onfinish=animation.oncancel=()=>runs.delete(animation)
  }
  // An interaction at the top of a phone screen can target a graphic below it.
  function visible(el,play){
    pending.get(el)?.()
    if(!window.onPortfolioEntry||reduce.matches)return
    pending.set(el,window.onPortfolioEntry(el,()=>{
      pending.delete(el)
      play()
    }))
  }
  function lift(el){
    visible(el,()=>animate(el,[{opacity:.45,translate:'0 13px'},{opacity:1,translate:'0 0'}],550))
  }
  const digits=board.querySelector('.split-digits')
  function flip(){
    visible(digits,()=>Array.from(digits.children).forEach((tile,i)=>{
      if(i!==2)animate(tile,[{transform:'rotateX(-86deg)'},{transform:'rotateX(8deg)',offset:.7},{transform:'rotateX(0)'}],630,i*55)
    }))
  }
  const slider=trace.querySelector('input')
  slider.parentElement.hidden=false
  function select(panel,change){
    const group=panel.querySelector('.brief-switch')
    const buttons=[...group.children]
    const panels=[...panel.querySelector('.brief-panels').children]
    group.hidden=false
    function activate(index){
      buttons.forEach((button,i)=>{
        button.setAttribute('aria-pressed',String(i===index))
        panels[i].hidden=i!==index
      })
      change(index,buttons[index].textContent,panels[index])
      lift(panels[index])
    }
    buttons.forEach((button,i)=>button.onclick=()=>activate(i))
    return activate
  }
  select(board,(_,label,panel)=>{
    const value=panel.dataset.time
    Array.from(digits.children).forEach((tile,i)=>tile.textContent=value[i])
    board.querySelector('.split-bottom span').textContent=label
    flip()
  })
  const follow=select(trace,(i,label)=>{
    slider.value=i
    slider.setAttribute('aria-valuetext',label)
    slider.parentElement.style.setProperty('--progress',i*50+'%')
    trace.querySelector('.trace-caption>span').textContent='0'+(i+1)
  })
  slider.oninput=()=>follow(slider.valueAsNumber)
  select(lens,i=>lens.dataset.focus=i)
  const shade=scene('c').querySelector('.window-shade')
  shade.hidden=false
  shade.setAttribute('aria-expanded','true')
  shade.onclick=()=>{
    const open=shade.getAttribute('aria-expanded')!=='true'
    shade.setAttribute('aria-expanded',String(open))
    shade.setAttribute('aria-label',open?'Close window shade':'Open window shade')
  }

  const nav=files.querySelector('.file-nav')
  const cards=[...files.querySelectorAll('.file-note')]
  let card=0
  nav.hidden=false
  function turn(){
    const note=cards[card]
    visible(note,()=>animate(note,[
      {opacity:.25,translate:'10% 12px',rotate:'6deg'},
      {opacity:1,translate:'0 0',rotate:'-1.5deg'}
    ],620))
  }
  function move(direction){
    cards[card].hidden=true
    card=(card+direction+cards.length)%cards.length
    cards[card].hidden=false
    nav.querySelector('span').textContent='0'+(card+1)+' / 0'+cards.length
    turn()
  }
  nav.firstElementChild.onclick=()=>move(-1)
  nav.lastElementChild.onclick=()=>move(1)

  function entrance(){
    stop()
    switch(root.dataset.brief){
      case 'a':flip();break
      case 'b':lift(trace.querySelector('.brief-track'));break
      case 'c':lift(scene('c').querySelector('.cabin'));break
      case 'd':lift(lens.querySelector('.lens-crop'));break
      case 'e':turn();break
    }
  }
  new MutationObserver(entrance).observe(root,{attributeFilter:['data-brief']})
  document.addEventListener('DOMContentLoaded',entrance)
})()
