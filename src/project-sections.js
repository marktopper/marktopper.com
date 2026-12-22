document.querySelectorAll('.cph-tour').forEach(tour=>{
  const get=selector=>tour.querySelector(selector)
  const deck=get('.cph-deck')
  const shots=[...deck.querySelectorAll('.capture')]
  const controls=get('.tour-controls')
  const dots=[...controls.querySelectorAll('.tour-dots button')]
  const status=tour.querySelector('[role=status]')
  const labels=shots.map(shot=>shot.getAttribute('aria-label'))
  // Fill the five visual slots without inventing captions, dots or tab stops.
  const half=Math.floor(shots.length/2)
  const edges=[]
  for(let offset=-2;offset<=2;offset++){
    if(offset>=-half&&offset<shots.length-half)continue
    const edge=document.createElement('span')
    edge.className='capture tour-repeat'
    edge.setAttribute('aria-hidden','true')
    edge.style.setProperty('--slot',offset)
    edge.style.setProperty('--level',Math.abs(offset))
    edge.onclick=()=>select(current+offset)
    deck.insertBefore(edge,controls)
    edges.push({edge,offset})
  }
  let current=0,cancelCaption
  function select(index,announce=true){
    cancelCaption?.()
    shots[current].nextElementSibling.classList.remove('revealed')
    const previous=current
    current=(index%shots.length+shots.length)%shots.length
    for(const {edge,offset} of edges){
      const source=shots[(current+offset+shots.length)%shots.length]
      edge.replaceChildren(source.firstElementChild.cloneNode(true))
    }
    shots.forEach((shot,i)=>{
      const offset=(i-current+shots.length+half)%shots.length-half
      shot.style.setProperty('--slot',offset)
      shot.style.setProperty('--level',Math.abs(offset))
      shot.setAttribute('aria-current',String(i===current))
      shot.setAttribute('aria-label',i===current?labels[i]:'Show '+dots[i].getAttribute('aria-label'))
      shot.tabIndex=i===current?0:-1
      dots[i].setAttribute('aria-current',String(i===current))
    })
    // Keep the five frames in place during wraparound. Move the artwork
    // inside them so a back cover never crosses behind the center one.
    if(edges.length&&announce&&previous!==current&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      const direction=Math.sign(index-previous)
      for(const frame of deck.querySelectorAll('.capture')){
        frame.firstElementChild.animate([
          {opacity:.65,translate:direction*7+'% 0'},
          {opacity:1,translate:'0 0'}
        ],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'})
      }
    }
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
  const first={a:0,b:2,c:4}[tour.dataset.layout]
  select(Math.min(first,shots.length-1),false)
  controls.hidden=false
  tour.classList.add('enhanced')
})

// Animate the artwork and each badge only when its own entrance is visible.
;(() => {
  const role=document.querySelector('.case-role')
  if(!role||!window.onPortfolioEntry)return
  const elements=role.querySelectorAll('img,.case-badges span')
  let pending=[]
  function prepare(){
    pending.forEach(cancel=>cancel())
    pending=[]
    for(const element of elements){
      element.classList.remove('in-view')
      if(!['d','e','f'].includes(role.dataset.layout))continue
      const observe=()=>pending.push(window.onPortfolioEntry(element,node=>node.classList.add('in-view')))
      if(element.matches('img')&&!element.complete){
        element.addEventListener('load',observe,{once:true})
        pending.push(()=>element.removeEventListener('load',observe))
      }else observe()
    }
  }
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',event=>{
    if(event.matches)elements.forEach(element=>element.classList.remove('in-view'))
  })
  new MutationObserver(prepare).observe(role,{attributeFilter:['data-layout']})
  prepare()
})()

;(() => {
  const panel=document.querySelector('.case-systems')
  if(!panel)return
  const topics=[...panel.querySelectorAll('.case-tiles button')]
  const captions=panel.querySelector('.case-notes')
  // Stack the notes in a single cell. The tallest one reserves space even
  // during a rapid reversal, and only the active copy is accessible.
  const notes=topics.map(button=>{
    const note=document.createElement('div')
    note.className='case-note'
    const title=document.createElement('strong')
    title.textContent=button.textContent
    note.append(title,button.nextElementSibling.cloneNode(true))
    captions.append(note)
    return note
  })
  const pause=panel.querySelector('.spin-toggle')
  const tiles=panel.querySelector('.case-tiles')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const orbit=()=>['a','d','e','f'].includes(panel.dataset.layout)
  let current=0,step=0,timer,pausedBy=null,visible=false,cancelCaption

  function choose(index){
    const count=topics.length
    const distance=(index-current+count)%count
    step+=distance>count/2?distance-count:distance
    if(distance)panel.classList.add('stepping')
    current=index
    tiles.style.setProperty('--turn',-step/topics.length+'turn')
    topics.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
    notes.forEach((note,i)=>{
      note.classList.toggle('case-caption',i===index)
      note.setAttribute('aria-hidden',String(i!==index))
    })
    const caption=notes[index]
    cancelCaption?.()
    if(panel.dataset.layout==='a')return
    cancelCaption=window.onPortfolioEntry?.(caption,el=>{
      const layout=panel.dataset.layout
      const start=layout==='d'?{translate:'0 -16px'}:layout==='e'?{translate:'18px 0'}:
        layout==='f'?{scale:.86}:{translate:'0 9px'}
      el.animate([{opacity:.3,...start},{opacity:1,translate:'none',scale:1}],
        {duration:420,easing:'cubic-bezier(.16,1,.3,1)'})
    })
  }
  function playback(){
    clearTimeout(timer)
    panel.classList.toggle('is-orbit',orbit())
    const enabled=orbit()&&!reduce.matches&&!!window.IntersectionObserver
    const paused=pausedBy!==null
    const running=enabled&&visible&&!document.hidden&&!paused
    pause.hidden=!enabled
    pause.textContent=paused?'Resume orbit':'Pause orbit'
    pause.setAttribute('aria-pressed',String(paused))
    captions.setAttribute('aria-live',running?'off':'polite')
    panel.classList.toggle('track-visible',visible&&!document.hidden)
    panel.classList.toggle('orbit-visible',running)
    if(!running)return
    panel.classList.add('orbit-started')
    timer=setTimeout(()=>{
      choose((current+1)%topics.length)
      playback()
    },10_000)
  }
  topics.forEach((button,i)=>{
    button.disabled=false
    button.onclick=event=>{
      // A keyboard activation can follow a click without another focusin.
      if(orbit()&&pausedBy!=='control'){
        const keyboard=event.isTrusted&&!event.pointerType&&event.detail===0
        pausedBy=keyboard?'keyboard':null
      }
      playback()
      choose(i)
    }
  })
  tiles.addEventListener('focusin',event=>{
    if(orbit()&&!pausedBy&&event.target.matches(':focus-visible')){
      pausedBy='keyboard'
      playback()
    }
  })
  pause.onclick=()=>{pausedBy=pausedBy?null:'control';playback()}
  choose(0)
  captions.hidden=false
  panel.classList.add('interactive')
  document.addEventListener('visibilitychange',playback)
  reduce.addEventListener('change',playback)
  new MutationObserver(()=>{
    // A new dial starts at the selected topic, without replaying previous turns.
    panel.classList.remove('stepping')
    step=current
    tiles.style.setProperty('--turn',-step/topics.length+'turn')
    playback()
  }).observe(panel,{attributeFilter:['data-layout']})
  if(window.IntersectionObserver){
    // Observe the stationary footprint, excluding the mobile caption below it.
    new IntersectionObserver(entries=>{
      const entry=entries.at(-1)
      visible=entry.isIntersecting&&entry.intersectionRatio>=.25
      playback()
    },{threshold:.25}).observe(panel.querySelector('.case-track'))
  }
  playback()
})()

document.querySelectorAll('.provider-strip').forEach(strip=>{
  const button=strip.querySelector('button')
  button.hidden=false
  button.onclick=()=>{
    const paused=strip.toggleAttribute('data-paused')
    button.textContent=paused?'Resume':'Pause'
  }
})
