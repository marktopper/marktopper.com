if(!portfolioReview.showLibrary){
  // Static previews may be served without Vercel's host rule. Never paint the library there.
  document.body.replaceChildren()
  location.replace('/')
}else{
  const $=s=>document.querySelector(s)
  const entries=componentCatalog(portfolioReview)
  const slug=item=>item.code.replaceAll(' ','-')
  const browser=$('#browse')
  const picker=$('#picker')
  const panel=$('#browser')
  const mobileMenu=matchMedia('(max-width:930px)')
  const search=$('#search')
  const group=$('#group')
  const nav=$('nav')
  const stage=$('#stage')
  const dark=matchMedia('(prefers-color-scheme: dark)')
  let theme=dark.matches?'dark':'light'
  let current,visible,notice
  const labels=[...new Set(entries.map(item=>item.group))]
  group.add(new Option('All groups ('+entries.length+')',''))
  for(const name of labels)group.add(new Option(name,name))
  const rows=new Map()
  for(const name of labels){
    const block=document.createElement('section')
    const heading=document.createElement('h3')
    heading.textContent=name
    block.append(heading)
    for(const entry of entries.filter(item=>item.group===name)){
      const link=document.createElement('a')
      link.href='#'+slug(entry)
      const code=document.createElement('small')
      code.textContent=entry.code
      link.append(code,entry.name==='Logo'?entry.style:entry.name+' · '+entry.style)
      if(name==='Logos'){
        const img=new Image()
        const key=entry.params.logo
        img.src=key==='k'?'/mark.svg':'/logos/'+key+'.webp'
        img.alt=''
        img.loading='lazy'
        link.append(img)
      }
      link.onclick=event=>{
        if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
        event.preventDefault()
        select(entry)
        const mobile=picker.open
        if(mobile){
          closePicker()
          window.scrollTo({top:0,behavior:'instant'})
        }
        if(mobile||event.detail===0)$('main h2').focus({preventScroll:true})
      }
      rows.set(entry,link)
      block.append(link)
    }
    nav.append(block)
  }

  // Share one search field and results list across the sidebar and native modal.
  // Leave search unfocused on touch so the keyboard doesn't cover the choices.
  browser.hidden=!mobileMenu.matches
  panel.hidden=mobileMenu.matches

  // Scroll anchoring can move the list during rotation without any user input.
  // Stop following the selected item only when the visitor browses the list.
  let followSelection=false
  for(const type of ['pointerdown','wheel','focusin']){
    nav.addEventListener(type,()=>{followSelection=false},{passive:true})
  }
  const pickerResize=new ResizeObserver(()=>{
    if(!picker.open)return
    if(nav.contains(document.activeElement))revealRow(document.activeElement)
    else if(followSelection)revealRow()
  })
  function sizePicker(){
    const view=window.visualViewport
    if(!view||view.scale!==1)return
    picker.style.setProperty('--visible-height',view.height+'px')
    picker.style.setProperty('--visible-top',view.offsetTop+'px')
  }
  function closePicker(){
    pickerResize.disconnect()
    picker.close()
    picker.before(panel)
    panel.hidden=mobileMenu.matches
    browser.setAttribute('aria-expanded','false')
    window.visualViewport?.removeEventListener('resize',sizePicker)
    window.visualViewport?.removeEventListener('scroll',sizePicker)
    if(mobileMenu.matches)browser.focus({preventScroll:true})
  }
  browser.onclick=event=>{
    picker.append(panel)
    panel.hidden=false
    sizePicker()
    picker.showModal()
    browser.setAttribute('aria-expanded','true')
    window.visualViewport?.addEventListener('resize',sizePicker)
    window.visualViewport?.addEventListener('scroll',sizePicker)
    if(event.detail===0)search.focus()
    revealRow()
    followSelection=true
    pickerResize.observe(nav)
  }
  $('#dismiss').onclick=closePicker
  picker.oncancel=event=>{event.preventDefault();closePicker()}
  mobileMenu.onchange=()=>{
    // Move focus before hiding its old container on a breakpoint change.
    if(mobileMenu.matches){
      browser.hidden=false
      if(panel.contains(document.activeElement))browser.focus({preventScroll:true})
      panel.hidden=true
    }else{
      const movingFocus=picker.open||document.activeElement===browser
      if(picker.open)closePicker()
      panel.hidden=false
      if(movingFocus)search.focus({preventScroll:true})
      browser.hidden=true
      revealRow()
    }
  }
  search.onkeydown=event=>{
    if(event.key==='Enter'&&!event.isComposing&&visible.length)rows.get(visible[0]).click()
  }
  const normalized=s=>s.toLowerCase().replace(/[\s-]/g,'')
  const reference=item=>item.code+' · '+item.name+' — '+item.style
  function filter(){
    const query=search.value.trim().toLowerCase()
      .replace(/^p([123])\b/,'p0$1').replace(/\b(\d)([a-z])\b/g,'0$1$2')
    const inGroup=item=>!group.value||group.value===item.group
    const exact=entries.find(item=>inGroup(item)&&
      (normalized(item.code)===normalized(query)||normalized(reference(item))===normalized(query)))
    const words=query.split(/[\s·—]+/)
    visible=Array.from(rows.keys()).filter(item=>{
      const text=normalized([item.group,item.code,item.name,item.style].join(' '))
      const match=exact?item===exact:inGroup(item)&&words.every(word=>text.includes(normalized(word)))
      rows.get(item).hidden=!match
      return match
    })
    for(const section of nav.children)section.hidden=!section.querySelector('a:not([hidden])')
    $('#empty').hidden=!!visible.length
    count()
  }
  search.oninput=group.onchange=()=>{filter();nav.scrollTop=0}
  function count(){
    const index=visible.indexOf(current)
    $('#count').textContent=index<0?visible.length+' found':(index+1)+' / '+visible.length
    $('#prev').disabled=$('#next').disabled=!visible.length
  }
  function step(delta){
    const i=visible.indexOf(current)
    const index=i<0?(delta===1?0:visible.length-1):(i+delta+visible.length)%visible.length
    select(visible[index])
  }
  $('#prev').onclick=()=>step(-1)
  $('#next').onclick=()=>step(1)
  function revealRow(row=rows.get(current)){
    if(row.hidden)return
    const box=row.getBoundingClientRect()
    const bounds=nav.getBoundingClientRect()
    if(box.top<bounds.top||box.bottom>bounds.bottom)nav.scrollTop+=box.top-bounds.top+(box.height-nav.clientHeight)/2
  }
  function preview(){
    const {example,target,params,code,name,style}=current
    const path='/components/examples/'+example+'.html'
    const url=new URL(path,location.origin)
    const {defaults,caseDefaults}=portfolioReview
    const initial=example.startsWith('flight')?{}:{mix:defaults,case:caseDefaults}
    url.search=new URLSearchParams({...initial,...params,theme})
    if(target.startsWith('#')&&target!=='#top')url.hash=target
    $('#open').href=url.href
    // A fresh frame avoids adding a nested history entry on each variant change.
    const frame=document.createElement('iframe')
    frame.tabIndex=-1
    $('#enter').disabled=true
    frame.title=code+' · '+name+' · '+style
    frame.setAttribute('data-component-preview','')
    frame.addEventListener('load',()=>{
      if(frame.contentDocument?.documentElement.dataset.example!==example){message('Example unavailable');return}
      const el=frame.contentDocument.querySelector(target)
      if(!el){message('Preview target unavailable');return}
      if(target!=='#top'){
        const rect=el.getBoundingClientRect()
        const inset=target==='#intro'?0:Math.min(80,Math.max(14,(frame.clientHeight-rect.height)/2))
        frame.contentWindow.scrollBy({top:rect.top-inset,behavior:'instant'})
      }
      // A regular Tab into an iframe would restart at its header and lose the example.
      $('#enter').disabled=false
      $('#enter').onclick=()=>{
        const doc=frame.contentDocument
        const el=doc?.querySelector(target)||doc?.querySelector('main')
        if(!el){frame.focus();return}
        if(el.tabIndex<0&&!el.hasAttribute('tabindex'))el.tabIndex=-1
        el.focus({preventScroll:true})
        const box=el.getBoundingClientRect()
        if(box.bottom<=0||box.top>=frame.clientHeight)frame.contentWindow.scrollBy({top:box.top-14,behavior:'instant'})
        frame.scrollIntoView({block:'nearest',behavior:'instant'})
      }
      frame.dataset.ready=code
    },{once:true})
    // A native fragment in an iframe also scrolls the parent document on mobile.
    // Wait for entry observers like a deep link, then scroll only the preview.
    url.hash=example==='airport-film'?'':'component-preview'
    if(example==='writing-studies'){
      frame.addEventListener('writing-study',event=>{
        const entry=entries.find(item=>item.example===example&&item.params.study===event.detail)
        if(entry&&frame.isConnected){
          select(entry,true,frame)
          frame.dataset.ready=entry.code
          frame.title=entry.code+' · '+entry.name+' · '+entry.style
          $('#open').href=frame.contentWindow.location.href.replace(/#.*$/,'#studies')
        }
      })
    }
    frame.src=url.href
    stage.replaceChildren(frame)
  }
  function select(entry,push=true,activeFrame=null){
    if(current)rows.get(current).removeAttribute('aria-current')
    current=entry
    if(!visible.includes(entry)){search.value=group.value='';filter()}
    const {code,group:label,name,style,hint}=current
    if(push&&location.hash!=='#'+slug(entry))history.pushState(null,'','#'+slug(entry))
    document.title=code+' · '+name+' · '+style+' — Component library'
    $('#code').textContent=code
    $('#section').textContent=label+' / '+name
    $('#selection').textContent=code
    $('main h2').textContent=style
    $('#hint').textContent=hint
    $('#manual').hidden=true
    rows.get(entry).setAttribute('aria-current','true')
    count()
    revealRow()
    if(!activeFrame)preview()
  }
  function restore(){
    const entry=entries.find(item=>slug(item)===location.hash.slice(1).toUpperCase())||entries[0]
    if(entry!==current)select(entry,false)
  }
  window.addEventListener('hashchange',()=>{
    if(picker.open)closePicker()
    restore()
  })
  $('#replay').onclick=preview
  $('#phone').onclick=()=>{
    $('#phone').setAttribute('aria-pressed',stage.classList.toggle('phone'))
    preview()
  }
  function palette(){
    document.documentElement.dataset.theme=theme
    $('#theme').setAttribute('aria-pressed',theme==='dark')
  }
  $('#theme').onclick=()=>{
    theme=theme==='dark'?'light':'dark'
    palette()
    preview()
  }
  function message(text){
    clearTimeout(notice)
    $('#notice').textContent=text
    notice=setTimeout(()=>$('#notice').textContent='',2000)
  }
  async function copy(text,label){
    try{
      await navigator.clipboard.writeText(text)
      message(label+' copied')
    }catch{
      const input=$('#manual')
      input.value=text
      input.hidden=false
      input.select()
      message('Select and copy the text')
    }
  }
  $('#copy').onclick=()=>copy(reference(current),'Reference')
  $('#link').onclick=()=>copy(location.origin+'/components/#'+slug(current),'Link')
  palette()
  filter()
  document.body.hidden=false
  restore()
}
