;(()=>{
  const $=s=>document.querySelector(s)
  const root=document.documentElement
  const plane=$('.plane')
  const stages=[...document.querySelectorAll('.stage')]
  const paths=document.querySelectorAll('.wake path')
  const choices=[...document.querySelectorAll('[data-choice]')]
  const play=$('#play')
  const theme=$('#theme')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  // Keep the frame loop on the same state as the Play control and device poses.
  // Read the media query on changes, never partway through rendering a frame.
  let lowMotion=reduced.matches
  const dark=matchMedia('(prefers-color-scheme: dark)')
  const clamp=x=>Math.min(1,Math.max(0,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  const lerp=(a,b,t)=>a+(b-a)*t
  const tau=Math.PI*2
  let w,h,max,start,finish,gates,legs,planeWidth,narrow
  let directionOrigin=scrollY
  let route,night,playhead=0,frame=0,last=0,position=scrollY,heading=-12,reverse=false,auto=false
  const rect=el=>{
    const box=el.getBoundingClientRect()
    return {x:box.left+box.width/2,y:box.top+scrollY+box.height/2,width:box.width,height:box.height}
  }

  // The anchors are document coordinates. Native scrolling moves the landscape.
  function measure(){
    w=root.clientWidth
    h=innerHeight
    max=Math.max(1,root.scrollHeight-h)
    narrow=w<=760
    planeWidth=plane.offsetWidth
    const name=rect($('h1')),title=rect($('#selected')),end=rect($('.arrival'))
    start={x:w*.68,y:Math.max(82,(rect($('.identity')).y-$('.identity').offsetHeight/2+56)*.58)}
    const links=rect($('.links'))
    const contactBottom=end.y+end.height/2
    const linksTop=links.y-links.height/2
    const touchdown=lerp(contactBottom,linksTop,h<=560 ? .5 : .73)
    finish={x:w*(narrow ? .41 : .47),y:touchdown}
    gates=stages.map((el,i)=>({...rect(el),devices:[...el.children],sign:i%2?-1:1}))
    const margin=Math.max(28,w*(narrow ? .073 : .052))
    legs=[start,{x:w-margin,y:name.y},{x:w*.72,y:rect($('.go')).y+76},
      {x:margin,y:title.y}]
    for(const [i,g] of gates.entries()){
      legs.push({x:g.x,y:g.y-g.height/2},{x:g.x,y:g.y+g.height/2})
      if(narrow){
        const copy=rect(stages[i].nextElementSibling)
        // Reserve a straight flight lane along the entire mobile caption.
        legs.push({x:w-22,y:copy.y-copy.height/2},{x:w-22,y:copy.y+copy.height/2})
      }
    }
    legs.push({x:w-margin,y:end.y},{x:w*.24,y:lerp(contactBottom,touchdown,.45)},finish)
    legs.sort((a,b)=>a.y-b.y)
    directionOrigin=position=playhead=scrollY
    schedule()
  }

  // Each route has a different line through the phones, shared by plane and gap.
  function passage(g,t){
    const wave=Math.sin(tau*t)*Math.sin(Math.PI*t)
    const offset=route==='weave' ? .09*wave : route==='loop' ? .055*Math.sin(tau*t) : .022*wave
    return g.x+g.width*g.sign*offset
  }
  function point(y){
    if(y<=start.y){
      const size=Math.min(w*.55,h*.82)
      const t=(start.y-y)/size
      const curl=smooth((t-.26)*2.5)*tau
      if(route==='weave')return {x:start.x-t*size,y:start.y+size*.059*Math.sin(t*12)}
      return {x:start.x-t*size-Math.sin(curl)*size*.132,
        y:start.y+size*(.045*Math.sin(t*6)-(route==='loop' ? .091 : .064)*(1-Math.cos(curl)))}
    }
    for(const g of gates){
      const t=(y-g.y)/g.height+.5
      if(t>=0&&t<=1)return {x:passage(g,t),y}
    }
    const idx=legs.findIndex(p=>p.y>=y)
    if(idx<1)return finish
    const a=legs[idx-1],b=legs[idx]
    const len=b.y-a.y
    const t=(y-a.y)/len
    if(a.x===b.x)return {x:a.x,y}
    const x=lerp(a.x,b.x,smooth(t))
    if(route==='loop'&&idx===3){
      // A full turn between the clouds and the first project.
      const turn=clamp((t-.24)/.52)
      const u=(t-.52*turn)/.48
      const r=Math.min(w*.142,len*.153)
      return {x:lerp(a.x,b.x,smooth(u))-Math.sin(tau*turn)*r,
        y:a.y+len*u+r*(1-Math.cos(tau*turn))}
    }
    if(route==='weave'&&len>h*.23){
      return {x:Math.min(w-25,Math.max(25,x+Math.sin(tau*t)*Math.sin(Math.PI*t)*w*.092)),y}
    }
    return {x,y}
  }

  function pose(y){
    let size=lerp(planeWidth,Math.min(w*.075,100),smooth((y-start.y)/(h*.5)))
    size=Math.max(49,size)
    for(const g of gates){
      const t=(y-g.y)/g.height+.5
      const open=smooth((.69-Math.abs(t-.5))/.39)
      const unit=g.width
      size=lerp(size,Math.min(93,unit*.158),open)
      const channel=(passage(g,clamp(t))-g.x)*open
      g.devices.forEach((device,i)=>{
        const side=i?1:-1
        const slant=route==='weave'
        const depth=route==='loop'?open:0
        const gap=.151+open*(route==='glide' ? .111 : route==='weave' ? .105 : .144)
        const x=side*gap*unit+channel
        const dy=side*unit*(.028+open*(slant ? .023 : .012))
        const tilt=side*(3+open*(route==='glide'?7:route==='weave'?10:16))
        const turn=depth*side*43
        device.style.transform='perspective('+unit*2+'px) translate3d('+x+'px,'+dy+'px,'+(-depth*unit*.12)+'px) rotateY('+turn+'deg) rotateZ('+tilt+'deg)'
      })
    }
    return size
  }

  function draw(dt){
    root.classList.toggle('scrolled',scrollY>h*.54)
    const takeoff=smooth(position/(h*.73))
    const landing=smooth(1-(max-position)/(h*.8))
    const y=position+lerp(lerp(start.y,h*.44,takeoff),finish.y-max,landing)
    const at=point(y),before=point(y-3),after=point(y+3)
    const size=pose(y)*(h<=360?1-landing*.35:1)
    let target=Math.atan2(after.y-before.y,after.x-before.x)*180/Math.PI
    if(position<2)target=-12
    else if(max-position<2)target=4
    else if(reverse)target+=180
    const delta=((target-heading)%360+540)%360-180
    heading+=delta*(1-Math.exp(-dt/62))
    const bank=Math.min(53,Math.max(-53,delta*.7))
    plane.style.transform='translate3d('+at.x+'px,'+(at.y-scrollY)+'px,0) translate(-50%,-50%) rotate('+heading+'deg) rotateX('+bank+'deg) scale('+size/planeWidth+')'
    let d=''
    const length=Math.min(w*.69,550)
    const backwards=reverse&&position>2&&position<max-2
    for(let i=0;i<=80;i++){
      const p=point(y+(backwards?1:-1)*i*length/80)
      d+=(i?'L':'M')+p.x.toFixed(1)+' '+(p.y-scrollY).toFixed(1)
    }
    for(const path of paths)path.setAttribute('d',d)
    return Math.abs(delta)>.5
  }

  function tick(now){
    frame=0
    const dt=Math.min(48,Math.max(1,now-last))
    last=now
    if(auto){
      playhead=Math.min(max,playhead+dt*Math.max(530,h)/5100)
      scrollTo({top:playhead,behavior:'instant'})
      if(scrollY>=max-1)playing(false)
    }
    const lag=Math.min(120,h*.15)
    position=Math.max(scrollY-lag,Math.min(scrollY+lag,position))
    const diff=scrollY-position
    // A series of one-pixel trackpad steps should turn the plane, too.
    if(Math.abs(scrollY-directionOrigin)>=3){
      reverse=scrollY<directionOrigin
      directionOrigin=scrollY
    }
    position=Math.abs(diff)<.25?scrollY:position+diff*(1-Math.exp(-dt/54))
    const turning=draw(dt)
    const moving=auto||position!==scrollY||turning
    plane.toggleAttribute('data-moving',moving)
    if(moving)schedule()
  }
  function schedule(){
    if(!frame&&!lowMotion)frame=requestAnimationFrame(tick)
  }
  function playing(value){
    auto=value
    play.querySelector('span').textContent=value?'Pause flight':'Play flight'
    play.querySelectorAll('path').forEach((el,i)=>el.toggleAttribute('hidden',i===Number(value)))
    if(value){playhead=scrollY;schedule()}
  }
  function stop(){if(auto)playing(false)}
  function motion(){
    lowMotion=reduced.matches
    stop()
    cancelAnimationFrame(frame)
    frame=0
    root.classList.toggle('flying',!lowMotion)
    if(lowMotion){
      plane.removeAttribute('data-moving')
      plane.style.removeProperty('transform')
      for(const device of document.querySelectorAll('.device'))device.style.removeProperty('transform')
    }else measure()
  }
  function palette(){
    const active=night??dark.matches
    root.toggleAttribute('data-night',active)
    theme.setAttribute('aria-pressed',String(active))
  }
  function choose(key){
    route=choices.some(b=>b.dataset.choice===key)?key:'glide'
    root.dataset.route=route
    choices.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.choice===route)))
    schedule()
  }
  let params=new URLSearchParams(location.search)
  const selectorAvailable=portfolioReview.showSelector(params)
  let reviewing=params.get('edit')==='1'
  const reviewLinks=document.querySelectorAll('a[href^="/"]:not(#apply)')
  const flyer=portfolioReview.flyerPicker(()=>{
    const url=new URL(location.href)
    flyer.write(url)
    history.replaceState(null,'',url)
    updateReview()
  })
  $('#flyer-toggle').hidden=false
  function reviewLink(path){
    const url=new URL(path,location.origin)
    flyer.write(url)
    if(reviewing)url.searchParams.set('edit','1')
    else if(params.get('edit')==='0')url.searchParams.set('edit','0')
    for(const field of ['mix','fly','logo','case','brief','fall']){
      if(params.has(field))url.searchParams.set(field,params.get(field))
    }
    if(night!==undefined)url.searchParams.set('theme',night?'dark':'light')
    return url
  }
  function updateReview(){
    if(!selectorAvailable&&params.get('edit')!=='0')return
    for(const link of reviewLinks)link.href=reviewLink(link.pathname)
    const home=reviewLink('/')
    home.searchParams.set('fly',route)
    home.hash='apps'
    $('#apply').href=home
    $('#apply').textContent='16'+'ABC'[portfolioReview.routes.indexOf(route)]+' · Fly on home'
  }
  if(selectorAvailable){
    $('aside').hidden=false
    const pages=$('#pages')
    let loaded=false
    addEventListener('pageshow',()=>{pages.value=portfolioReview.currentPath})
    pages.onchange=()=>location.assign(reviewLink(pages.value))
    const stops=$('#stops')
    const stopIds=[...stops.options].map(option=>option.value)
    const selectStop=()=>{
      stops.value=stopIds.findLast(id=>$('#'+id).getBoundingClientRect().top<=innerHeight*.54)||'top'
    }
    stops.onchange=()=>{
      const dest=$('#'+stops.value)
      const link=dest.querySelector(':scope > .copy a')
      const style=getComputedStyle(root)
      const available=innerHeight-parseFloat(style.scrollPaddingTop)-parseFloat(style.scrollPaddingBottom)
      const alignLink=link&&dest.offsetHeight>available
      const block=alignLink?'end':stops.value==='top'?'start':'center'
      const anchor=alignLink?link:dest
      anchor.scrollIntoView({block,behavior:lowMotion?'instant':'smooth'})
    }
    addEventListener('scroll',selectStop,{passive:true})
    selectStop()
    function collapse(closed){
      if(!closed&&!loaded){
        loaded=true
        portfolioReview.populate(pages).catch(()=>{
          loaded=false
          if(pages.length===1)pages.add(new Option('P01 · Home','/'))
        })
      }
      const atEnd=scrollY+innerHeight>=root.scrollHeight-4
      $('aside').classList.toggle('collapsed',closed)
      if(atEnd)scrollTo({top:root.scrollHeight,behavior:'instant'})
      if(!lowMotion&&max!==undefined)measure()
      $('#collapse').setAttribute('aria-expanded',String(!closed))
      $('#collapse').textContent=closed?'P02 · Pages':'×'
      $('#collapse').setAttribute('aria-label',closed?'P02 · Pages':'Close page selector')
    }
    function toggleReview(){
      reviewing=$('aside').classList.contains('collapsed')
      const url=new URL(location.href)
      if(reviewing)url.searchParams.set('edit','1')
      else url.searchParams.delete('edit')
      history.replaceState(null,'',url)
      params=url.searchParams
      updateReview()
      collapse(!reviewing)
      if(reviewing)pages.focus({preventScroll:true})
    }
    $('#collapse').onclick=toggleReview
    addEventListener('keydown',event=>{
      if(event.key==='Escape'&&!auto&&!$('aside').classList.contains('collapsed')&&!$('#flyers').matches(':popover-open')){
        toggleReview()
        $('#collapse').focus({preventScroll:true})
      }
    })
    const short=matchMedia('(max-height:560px)')
    collapse(!reviewing||short.matches)
    short.addEventListener('change',()=>collapse(!reviewing||short.matches))
    addEventListener('popstate',()=>{
      const open=new URLSearchParams(location.search).get('edit')==='1'
      if(open!==reviewing)collapse(!open)
      reviewing=open
    })
  }
  choices.forEach(button=>button.onclick=()=>{
    choose(button.dataset.choice)
    const url=new URL(location.href)
    url.searchParams.set('route',route)
    history.replaceState(null,'',url)
    updateReview()
  })
  theme.onclick=()=>{
    night=!root.hasAttribute('data-night')
    palette()
    if(selectorAvailable||params.has('theme')){
      const url=new URL(location.href)
      url.searchParams.set('theme',night?'dark':'light')
      history.replaceState(null,'',url)
      updateReview()
    }
  }
  play.onclick=()=>{
    if(!auto&&scrollY>=max-1){scrollTo({top:0,behavior:'instant'});directionOrigin=position=0;heading=-12;reverse=false}
    playing(!auto)
  }
  addEventListener('wheel',stop,{passive:true})
  addEventListener('keydown',event=>{
    if(['Enter',' '].includes(event.key)&&event.target.closest?.('#play,#flyer-toggle,#flyers'))return
    if(['Escape','Tab','Shift'].includes(event.key)&&$('#flyers').matches(':popover-open'))return
    stop()
  })
  for(const name of ['touchstart','pointerdown']){
    addEventListener(name,event=>{if(!event.target.closest?.('#play,#flyer-toggle,#flyers'))stop()},{passive:true})
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  addEventListener('scroll',()=>{
    if(lowMotion)root.classList.toggle('scrolled',scrollY>innerHeight*.54)
    else schedule()
  },{passive:true})
  addEventListener('resize',measure)
  reduced.addEventListener('change',motion)
  dark.addEventListener('change',palette)
  $('.tools').hidden=false
  $('nav').hidden=false
  function restoreFlight(){
    params=new URLSearchParams(location.search)
    if(selectorAvailable||params.has('theme')){
      const themeName=params.get('theme')
      night=['light','dark'].includes(themeName) ? themeName==='dark' : undefined
    }
    flyer.select(params.get('flyer'))
    choose(params.get('route'))
    palette()
    updateReview()
  }
  addEventListener('popstate',restoreFlight)
  restoreFlight()
  motion()
})()
