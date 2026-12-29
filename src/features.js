;(() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const clamp=x=>Math.max(0,Math.min(1,x))
  const step=(t,a,b)=>clamp((t-a)/(b-a))
  const smooth=(t,a,b)=>{
    const x=step(t,a,b)
    return x*x*(3-2*x)
  }
  const mix=(a,b,f)=>a+(b-a)*f
  const turn=Math.PI*2

  // One clock per scene. A scene runs once, sleeps outside the viewport and
  // immediately settles into its normal HTML layout when a link gets focus.
  function film(section,selector,title,length,makeScene){
    if(!section)return
    const box=section.querySelector(selector)
    const canvas=box.querySelector('canvas')
    const ctx=canvas?.getContext('2d')
    if((canvas&&!ctx)||!window.IntersectionObserver||!window.ResizeObserver)return
    const tools=box.querySelector('.film-tools')
    const toggle=tools.querySelector('.film-toggle')
    const skip=tools.querySelector('.film-skip')
    const replay=tools.querySelector('.film-replay')
    const scene=makeScene(box,ctx)
    let w,h,frame=0,last=0,time=0,visible=false,paused=false
    function paint(){
      ctx?.clearRect(0,0,w,h)
      scene.draw(time,w,h)
    }
    function measure(){
      w=box.clientWidth
      h=box.clientHeight
      if(canvas){
        const dpr=Math.min(devicePixelRatio,1.5)
        canvas.width=Math.round(w*dpr)
        canvas.height=Math.round(h*dpr)
        ctx.setTransform(dpr,0,0,dpr,0,0)
      }
      scene.measure?.(w,h)
      if(time>0)paint()
    }
    function tick(now){
      frame=0
      if(last)time=Math.min(length,time+Math.min(now-last,80)/1000)
      last=now
      paint()
      if(time<length)frame=requestAnimationFrame(tick)
      else update()
    }
    function update(){
      cancelAnimationFrame(frame)
      frame=last=0
      const done=time>=length
      tools.hidden=reduced.matches
      const orbit=done&&Boolean(scene.orbit)&&!reduced.matches
      if(done&&(document.activeElement===skip||(!orbit&&document.activeElement===toggle)))replay.focus({preventScroll:true})
      skip.hidden=done
      toggle.hidden=done&&!orbit
      box.classList.toggle('orbiting',orbit)
      box.classList.toggle('turning',orbit&&!paused&&visible&&!document.hidden)
      toggle.title=(paused?'Resume ':'Pause ')+(orbit?'orbit':title)
      toggle.setAttribute('aria-label',toggle.title)
      toggle.querySelectorAll('path').forEach((el,i)=>el.toggleAttribute('hidden',i!==Number(paused)))
      box.dataset.playback=done?'finished':paused?'paused':visible&&!document.hidden?'playing':'ready'
      if(!done&&!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick)
    }
    function finish(){
      time=length
      paint()
      update()
    }
    function restart(){
      time=0
      paused=false
      // Replay needs the original tile centers, independent of orbit progress.
      box.classList.remove('orbiting','turning')
      measure()
      paint()
      update()
    }
    measure()
    toggle.onclick=()=>{paused=!paused;update()}
    replay.onclick=restart
    skip.onclick=finish
    box.addEventListener('focusin',event=>{
      if(event.target.matches('a:focus-visible')&&time<length)finish()
    })
    document.addEventListener('visibilitychange',update)
    reduced.addEventListener('change',finish)
    new ResizeObserver(measure).observe(box)
    new MutationObserver(([change])=>{
      if(change.oldValue===section.dataset.layout)return
      if(visible&&!reduced.matches&&!box.querySelector('a:focus'))restart()
      else measure()
    }).observe(section,{attributeFilter:['data-layout'],attributeOldValue:true})
    new IntersectionObserver(entries=>{
      visible=entries.at(-1).intersectionRatio>=.38
      update()
    },{threshold:.38}).observe(box)
    if(reduced.matches)finish()
    else update()
  }

  function lettering(box,ctx){
    const find=s=>box.querySelector(s)
    const letters=[...box.querySelectorAll('.lead-letters span,.typed span')]
    const picked=find('.picked'), rainbow=find('.spectrum'), heading=find('h2')
    const chrome=[...heading.querySelectorAll('.chrome-type span')]
    const tumbling=find('.tumbling')
    const showMosaic=new URLSearchParams(location.search).get("writingMosaic")==="1"
    // A repeatable, irregular mosaic of graduated squares.
    const colors=['#ff295b','#ffab26','#534eff','#f449d4','#9addff','#00ceb4','#b67aff','#171234']
    const cells=[]
    let seed=41
    const random=()=>((seed=seed*16807%2147483647)/2147483647)
    function cut(x,y,size){
      if(size>1&&random()<.58){
        for(let i=0;i<4;i++)cut(x+(i%2)*size/2,y+Math.floor(i/2)*size/2,size/2)
      }else cells.push([x,y,size,Math.floor(random()*8),random()])
    }
    if(showMosaic)for(let x=0;x<48;x+=8)for(let y=0;y<40;y+=8)cut(x,y,8)
    function mosaic(t,w,h){
      const unit=w/48
      for(const [x,y,size,tone,r] of cells){
        const delay=x/70+y/90+r*.32
        const k=smooth(t,5.5+delay,5.92+delay)-smooth(t,7.36+delay*.35,7.85+delay*.35)
        if(k<=0)continue
        const a=unit*(x+size*(1-k)/2),b=h/40*(y+size*(1-k)/2)
        const height=h/40*size*k+1
        const gradient=ctx.createLinearGradient(0,b,0,b+height)
        gradient.addColorStop(0,colors[tone])
        gradient.addColorStop(1,colors[(tone+1+Math.floor(r*4))%8])
        ctx.fillStyle=gradient
        ctx.fillRect(a,b,unit*size*k+1,height)
      }
    }
    return {draw(t,w,h){
      const last=t>=8.45
      const grow=smooth(t,.54,1.36)-smooth(t,1.75,2.38)
      const bounce=smooth(t,3.55,4.35)-smooth(t,4.5,5.18)
      heading.style.transform=last?'':'scale('+(1+.11*grow+.07*bounce)+')'
      letters.forEach((letter,i)=>{
        const start=i===0?0:i<6?1.52+(i-1)*.07:i<10?2.75+(i-6)*.08:4.32+(i-10)*.075
        const x=step(t,start,start+.38)
        letter.style.opacity=x
        letter.style.transform=x===1?'':'translateY('+(1-x)*(.62-x)+'em) rotate('+((1-x)*-19)+'deg)'
      })
      picked.style.opacity=smooth(t,.22,.52)
      picked.style.clipPath=t>=1.55?'':'inset(-50% '+(100-145*smooth(t,.22,1.55))+'% -50% -10%)'
      rainbow.style.clipPath=t>=2.95?'':'inset(0 '+(100-100*smooth(t,1.98,2.95))+'% 0 0)'
      rainbow.style.backgroundPosition=last?'':(50+50*Math.cos(t*2.7))+'% 0'
      chrome.forEach((el,i)=>{
        const x=step(t,3.38+i*.16,3.98+i*.16)
        el.style.opacity=x*(1-smooth(t,5.53,5.82)+smooth(t,7.52,8.17))
        el.style.transform=last?'':'translateY('+((1-x)*.8-Math.sin(x*Math.PI)*.34)+'em) rotateX('+((1-x)*80)+'deg)'
      })
      if(showMosaic&&t>5.5&&t<8.4)mosaic(t,w,h)
      tumbling.style.display=t>5.5&&t<8.21?'block':'none'
      if(tumbling.style.display==='block'){
        Array.from(tumbling.children).forEach((el,i)=>{
          const u=step(t,5.5+i*.14,7.88+i*.14)
          const x=w*mix(-.38+i*.18,.55-i*.23,u)
          const y=h*(-.14+.11*i-1.42*u+2.42*u*u)
          el.style.transform='translate('+x+'px,'+y+'px) rotateZ('+(u*450-40)+'deg) rotateY('+(u*340)+'deg) scale(1.35)'
        })
      }
    }}
  }

  function explorer(box,ctx){
    const tiles=[...box.querySelectorAll('.project-tiles a')]
    const label=box.querySelector('.tile-label')
    const words=box.querySelector('.split-word').children
    const all=box.querySelector('.explore-all')
    const samples=[]
    const preload=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return
      preload.disconnect()
      const {icons,once}=box.querySelector('canvas').dataset
      const single=new Set(once.split(' '))
      const repeat=[]
      for(const src of icons.split(' ')){
        const image=new Image()
        image.src=src
        samples.push(image)
        if(!single.has(src))repeat.push(image)
      }
      // Fill the remaining letter cells without repeating shared package marks.
      for(let i=0;repeat.length&&samples.length<dots.length;i++)samples.push(repeat[i%repeat.length])
    },{rootMargin:'500px'})
    preload.observe(box)
    const home=[]
    let rx,ry
    // One project icon per filled cell keeps Mark legible at small sizes.
    const letters=[
      '##.....## ........ ...... ##.....',
      '###...### ........ ...... ##.....',
      '####.#### .#####.. ##.### ##..##.',
      '##.###.## .....##. ###... ##.##..',
      '##..#..## .######. ##.... ####...',
      '##.....## ##...##. ##.... #####..',
      '##.....## ##...##. ##.... ##.###.',
      '##.....## .####.## ##.... ##..###'
    ]
    const dots=[]
    letters.forEach((row,y)=>Array.from(row).forEach((cell,x)=>{
      if(cell==='#')dots.push([x-(row.length-1)/2,y-(letters.length-1)/2])
    }))
    function caption(){
      const link=tiles.find(el=>el.matches(':focus-visible'))||tiles.find(el=>el.matches(':hover'))
      label.textContent=link?.getAttribute('aria-label')||'Explore a project'
    }
    for(const a of tiles){
      for(const evt of ['pointerenter','pointerleave','focus','blur'])a.addEventListener(evt,caption)
    }
    function trail(t,w,h){
      const size=Math.min(w,h)
      const shrink=smooth(t,4.12,5.72)
      const zoom=smooth(t,2.9,4.35)
      const fade=1-smooth(t,6.14,6.65)
      dots.forEach(([x,y],i)=>{
        const layer=i%8
        const u=(i*.618+t*.055)*turn
        const r=(.18+layer*.106)*zoom
        const a=mix(Math.cos(u)*r,x*.014,shrink)
        const b=mix(Math.sin(u)*r,y*.014,shrink)
        const side=size*mix(.038+layer*.013,.013,shrink)*zoom
        if(side<.3)return
        const left=w/2+a*size-side/2,top=h/2+b*size-side/2
        ctx.globalAlpha=fade*(.65+.35*shrink)*zoom
        const img=samples[i]
        if(!img?.naturalWidth)return
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(left,top,side,side,side*.22)
        ctx.clip()
        ctx.drawImage(img,left,top,side,side)
        ctx.restore()
      })
      ctx.globalAlpha=1
    }
    return {
      orbit:true,
      measure(w,h){
        for(const [i,el] of tiles.entries()){
          el.style.transform=''
          home[i]=[el.offsetLeft-w/2,el.offsetTop-h/2,el.offsetWidth]
        }
        rx=Math.max(...home.map(p=>Math.abs(p[0])))
        ry=Math.abs(home[0][1])
      },
      draw(t,w,h){
        const spread=smooth(t,.24,1.16)
        const open=smooth(t,1.73,2.82)
        const collapse=smooth(t,3.08,4.65)-smooth(t,5.65,7.05)
        const final=t>=7.05
        const spacing=w*.086
        for(const [i,part] of Array.from(words).entries()){
          part.style.opacity=1-smooth(t,1.74,2.34)
          part.style.transform='translateX('+((i?1:-1)*spacing*(3.73*spread+2.6*open))+'px)'
        }
        all.style.opacity=smooth(t,2.28,2.82)-smooth(t,3.55,4.1)+smooth(t,6.26,7.05)
        all.style.pointerEvents=Number(all.style.opacity)>.8?'':'none'
        label.style.opacity=smooth(t,6.1,7)
        box.querySelector('.split-word').style.opacity=final?0:1
        for(const [i,el] of tiles.entries()){
          if(final){el.style.transform='';el.style.opacity='';el.style.pointerEvents='';continue}
          const [dx,dy,width]=home[i]
          const phase=turn*i/tiles.length-Math.PI/2-(1-smooth(t,2.05,6.98))*2.45
          const land=smooth(t,5.9,7.05)
          const x=mix((i-3)*spacing*spread,Math.cos(phase)*rx*(1-collapse*.84),open)
          const y=mix(0,Math.sin(phase)*ry*(1-collapse*.84),open)
          const scale=mix(spacing*.82/width,1,open)*(1-.8*collapse)*smooth(t,.3,.85)
          el.style.opacity=smooth(t,.32,.72)*(1-smooth(t,4.16,4.8)+smooth(t,6.18,6.55))
          el.style.pointerEvents=Number(el.style.opacity)>.75?'':'none'
          el.style.transform='translate('+((x-dx)*(1-land))+'px,'+((y-dy)*(1-land))+'px) scale('+scale+')'
        }
        if(t>2.9&&t<6.65)trail(t,w,h)
      }
    }
  }
  const writing=document.querySelector('#type')
  if(writing?.querySelector('.blueprint-screen')){
    film(writing,'.blueprint-screen','lettering',3.35,box=>{
      const tracks=[...box.querySelectorAll('[data-motion]')].map(blueprintTrack)
      const draw=t=>{for(const paint of tracks)paint(t)}
      // Prepare the opening frame before the observer starts playback.
      if(!reduced.matches)draw(0)
      return {draw}
    })
  }else film(writing,'.type-screen','lettering',8.45,lettering)
  film(document.querySelector('#explore'),'.project-field','projects',7.05,explorer)
})()
