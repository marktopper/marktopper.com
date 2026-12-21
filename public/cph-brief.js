;(()=>{
  const files=document.querySelector('.brief-files')
  if(!files)return
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const nav=files.querySelector('.file-nav')
  const cards=[...files.querySelectorAll('.file-note')]
  let card=0
  cards.forEach((note,i)=>note.hidden=i!==card)
  nav.hidden=false
  let cancelEntry,animation
  function stop(){
    cancelEntry?.()
    animation?.cancel()
  }
  reduce.addEventListener('change',stop)
  function turn(){
    stop()
    const note=cards[card]
    if(!window.onPortfolioEntry||reduce.matches||!note.animate)return
    cancelEntry=window.onPortfolioEntry(note,()=>{
      animation=note.animate([
        {opacity:.25,translate:'10% 12px',rotate:'6deg'},
        {opacity:1,translate:'0 0',rotate:'-1.5deg'}
      ],{duration:620,easing:'cubic-bezier(.16,1,.3,1)'})
    })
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

  turn()
})()
