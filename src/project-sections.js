;(() => {
  const tour=document.querySelector('.cph-tour')
  if(!tour)return
  const get=selector=>tour.querySelector(selector)
  const deck=get('.cph-deck')
  const shots=[...deck.querySelectorAll('.capture')]
  const controls=get('.tour-controls')
  const dots=[...controls.querySelectorAll('.tour-dots button')]
  const status=tour.querySelector('[role=status]')
  const labels=shots.map(shot=>shot.getAttribute('aria-label'))
  let current=0,cancelCaption
  function select(index,announce=true){
    cancelCaption?.()
    shots[current].nextElementSibling.classList.remove('revealed')
    current=(index+shots.length)%shots.length
    shots.forEach((shot,i)=>{
      const half=Math.floor(shots.length/2)
      const offset=(i-current+shots.length+half)%shots.length-half
      shot.style.setProperty('--slot',offset)
      shot.style.setProperty('--level',Math.abs(offset))
      shot.setAttribute('aria-current',String(i===current))
      shot.setAttribute('aria-label',i===current?labels[i]:'Show '+dots[i].getAttribute('aria-label'))
      shot.tabIndex=i===current?0:-1
      dots[i].setAttribute('aria-current',String(i===current))
    })
    const caption=shots[current].nextElementSibling
    cancelCaption=window.onPortfolioEntry?.(caption,el=>el.classList.add('revealed'))
    if(announce)status.textContent=dots[current].getAttribute('aria-label')+'. '+shots[current].nextElementSibling.querySelector('p').textContent
  }
  controls.firstElementChild.onclick=()=>select(current-1)
  controls.lastElementChild.onclick=()=>select(current+1)
  dots.forEach((dot,i)=>dot.onclick=()=>select(i))
  shots.forEach((shot,i)=>shot.onclick=e=>{
    if(i===current||e.metaKey||e.ctrlKey||e.shiftKey)return
    e.preventDefault()
    select(i)
  })
  deck.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault()
    select(current+(e.key==='ArrowRight'?1:-1))
    if(e.target.closest('.tour-dots'))dots[current].focus({preventScroll:true})
    else if(e.target.closest('.original-shot'))shots[current].closest('figure').querySelector('.original-shot').focus()
    else if(e.target.closest('.capture'))shots[current].focus()
  })
  let touch
  deck.addEventListener('touchstart',e=>touch=e.touches.length===1?e.touches[0]:null,{passive:true})
  deck.addEventListener('touchend',e=>{
    if(!touch)return
    const x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY
    if(Math.abs(x)>46&&Math.abs(x)>1.5*Math.abs(y))select(current+(x<0?1:-1))
    touch=null
  },{passive:true})
  select(0,false)
  controls.hidden=false
  tour.classList.add('enhanced')
})()

;(() => {
  const panel=document.querySelector('.case-systems')
  if(!panel)return
  const topics=[...panel.querySelectorAll('.case-tiles button')]
  const caption=panel.querySelector('.case-caption')
  const pause=panel.querySelector('.spin-toggle')
  let cancelCaption
  function choose(topic){
    for(const button of topics)button.setAttribute('aria-pressed',String(button===topic))
    caption.querySelector('strong').textContent=topic.textContent
    caption.querySelector('p').textContent=topic.nextElementSibling.textContent
    cancelCaption?.()
    cancelCaption=window.onPortfolioEntry?.(caption.querySelector('p'),text=>text.animate(
      [{opacity:.4,translate:'0 8px'},{opacity:1,translate:'none'}],
      {duration:380,easing:'cubic-bezier(.16,1,.3,1)'}))
  }
  topics.forEach(button=>{
    button.disabled=false
    button.onclick=()=>choose(button)
  })
  choose(topics[0])
  caption.hidden=false
  pause.hidden=false
  pause.onclick=()=>{
    const paused=panel.classList.toggle('paused')
    pause.setAttribute('aria-pressed',String(paused))
    pause.textContent=paused?'Resume orbit':'Pause orbit'
  }
  panel.classList.add('interactive')
  if(window.IntersectionObserver){
    const tiles=panel.querySelector('.case-tiles')
    let visible=false
    function playback(){
      const playing=visible&&!document.hidden
      if(playing)panel.classList.add('orbit-started')
      panel.classList.toggle('orbit-visible',playing)
    }
    document.addEventListener('visibilitychange',playback)
    new IntersectionObserver(entries=>{
      visible=entries.at(-1).isIntersecting
      playback()
    }).observe(tiles)
  }
})()
