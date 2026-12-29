;(()=>{
  if(document.documentElement.hidden)return
  const $=s=>document.querySelector(s)
  const params=new URLSearchParams(location.search)
  const theme=params.get('theme')
  if(['light','dark'].includes(theme))document.documentElement.dataset.theme=theme
  const number=i=>String(i+1).padStart(2,'0')
  const buttons=[...document.querySelectorAll('nav button')]
  const screen=$('#screen'),slider=$('input'),play=$('#play')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const end=Number(slider.max)
  const clamp=x=>Math.max(0,Math.min(1,x))
  let frame,start,time,index,tracks

  // Each track is a pure function of the playhead, including when seeking backwards.
  function track(el){
    const [kind,delay,length]=el.dataset.motion.split(' ')
    if(['drop','rise','draw'].includes(kind))return blueprintTrack(el)
    const transform=value=>el.setAttribute('transform',value)
    const translate=(x,y)=>transform('translate('+x+' '+y+')')
    const opacity=value=>el.style.opacity=value
    const box=el.getBBox()
    const cx=box.x+box.width/2,cy=box.y+box.height/2
    const scale=(x,y=x)=>transform(`translate(${cx} ${cy}) scale(${x} ${y}) translate(${-cx} ${-cy})`)
    const label=kind==='type'?el.firstElementChild.textContent:null

    const full=Math.PI*2
    return seconds=>{
      const t=clamp((seconds-delay)/length)
      const ease=1-(1-t)**3
      const pulse=Math.sin(t*Math.PI)
      switch(kind){
        case 'fade': opacity(ease);break
        case 'slide': translate(-800*(1-ease),0);opacity(ease);break
        case 'stamp': scale(ease+.14*pulse*Math.sin(t*Math.PI*2));opacity(ease);break
        case 'type': el.firstElementChild.textContent=label.slice(0,Math.floor(t*label.length));break
        case 'blink': opacity(t>0&&Math.sin(t*full*2)>=0?1:0);break
        case 'shine': scale(.65+.9*pulse);opacity(.55+.45*pulse);break
        case 'sun': translate(0,255*(1-ease));break
        case 'ridge': translate(-65*(1-ease),0);break
        case 'flip': scale(1,Math.abs(Math.cos(t*Math.PI*2)));opacity(ease);break
        case 'orbit': {
          const theta=(t-.5)*Math.PI*1.35+Number(delay)*5
          const x=Number(el.firstElementChild.getAttribute('cx'))
          translate(x*(Math.cos(theta)-1),(194+(x-425)*9/19)*Math.sin(theta))
          break
        }
        case 'spin': transform('rotate('+(ease*360)+')');break
        case 'wave': translate(0,47*Math.sin(t*full*1.5)*pulse);opacity(.68*ease);break
        case 'turn': scale(Math.cos((1-ease)*Math.PI*1.5),1);opacity(ease);break
        case 'glint': translate(-670*(1-t),-45*pulse);opacity(pulse);break
      }
    }
  }
  function seek(ms){
    time=Math.min(end,Math.max(0,ms))
    for(const paint of tracks)paint(time/1000)
    slider.value=time
    $('output').textContent=(time/1000).toFixed(1)+' / 6s'
  }
  function tick(now){
    seek(now-start)
    if(time>=end)pause()
    else frame=requestAnimationFrame(tick)
  }
  function icon(playing){
    play.setAttribute('aria-label',playing?'Pause':'Play')
    play.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="'+
      (playing?'M4 3h4v14H4zM12 3h4v14h-4z':'M4 2v16l14-8z')+'"/></svg>'
  }
  function pause(){
    cancelAnimationFrame(frame)
    frame=null
    icon(false)
  }
  function run(from){
    cancelAnimationFrame(frame)
    seek(from===end?0:from)
    start=performance.now()-time
    frame=requestAnimationFrame(tick)
    icon(true)
  }
  function select(i,share=true){
    index=(i+buttons.length)%buttons.length
    const id=number(index)
    for(const button of buttons)button.removeAttribute('aria-current')
    buttons[index].setAttribute('aria-current','true')
    $('h2').innerHTML='<span>W'+id+'</span>'+writingStudyNames[index]
    // Keep gradient and pattern references local to the enlarged copy.
    screen.innerHTML=buttons[index].querySelector('svg').outerHTML
      .replaceAll('id="','id="large-').replaceAll('url(#','url(#large-')
    tracks=[...screen.querySelectorAll('[data-motion]')].map(track)
    pause()
    if(reduced.matches)seek(end)
    else run(0)
    if(share){
      const url=new URL(location.href)
      url.searchParams.set('study',id)
      history.replaceState(null,'',url)
      window.frameElement?.dispatchEvent(new CustomEvent('writing-study',{detail:id}))
    }
  }
  buttons.forEach((button,i)=>{
    button.querySelector('span').append('  '+writingStudyNames[i])
    button.onclick=()=>{
      select(i)
      if(screen.getBoundingClientRect().top<0)screen.scrollIntoView({block:'start'})
    }
  })
  play.onclick=()=>frame?pause():run(time)
  $('#replay').onclick=()=>run(0)
  $('#next').onclick=()=>select(index+1)
  $('#prev').onclick=()=>select(index-1)
  slider.oninput=()=>{pause();seek(Number(slider.value))}
  document.addEventListener('keydown',e=>{
    if(e.target===slider||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='ArrowRight')select(index+1)
    if(e.key==='ArrowLeft')select(index-1)
  })
  let down
  screen.onpointerdown=e=>{down=e.clientX}
  screen.onpointercancel=()=>{down=null}
  screen.onpointerup=e=>{
    if(down!=null&&Math.abs(e.clientX-down)>45)select(index+(e.clientX<down?1:-1))
    down=null
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  reduced.addEventListener('change',()=>{if(reduced.matches){pause();seek(end)}})
  select(Math.max(0,buttons.findIndex((_,i)=>number(i)===params.get('study'))),false)
})()
