;(()=>{
  const demo=document.documentElement.dataset.example==='swipe'
  if(!demo&&!approvalState.queueEnabled)return
  document.body.hidden=false
  const $=s=>document.querySelector(s)
  const {pending,decisions,done,valid,storage,actions,tile}=approvalState
  const {read,save}=approvalState
  const results=$('#results'),search=$('input[type=search]'),status=$('#status'),family=$('#family')
  const variants=componentCatalog(portfolioReview)
  const node=(type,value,cls='')=>{
    const el=document.createElement(type)
    el.className=cls
    el.textContent=value
    return el
  }
  function link(label,url){
    const a=node('a',label)
    a.href=url
    return a
  }
  const variant=v=>link(v.code+' · '+v.name+' — '+v.style,'/components/#'+v.code.replaceAll(' ','-'))
  const media=new Map(),items=new Map()
  const group=p=>p.code==='E404'?'Error pages':p.path==='/'?'Home':p.path.split('/')[1]
  const matches=str=>{
    const term=search.value.trim().toLowerCase()
    return term==='verified'||term==='unverified'
      ?str.toLowerCase().split(/\s+/).includes(term)
      :str.toLowerCase().includes(term)
  }
  const included=p=>!family.value||group(p)===family.value
  const accepts=finished=>status.value==='all'||finished===(status.value==='done')
  let pages,tab='Pages'
  const expanded=new Set()
  function designPicker(row,page,item){
    const label=node('div','Choose one design')
    const choice=actions(page,item,refresh)
    for(const option of choice.children){
      if(option.value)option.textContent+=' · '+variants.find(v=>v.code===option.value).style
    }
    label.append(choice)
    row.append(label,link('View saved choice →',page.path))
    const grid=node('div','','asset-grid')
    for(const code of item.choices){
      const entry=variants.find(v=>v.code===code)
      const card=node('div','','asset-tile')
      const a=link(code+' · '+entry.style+' →','/components/examples/'+entry.example+'.html')
      a.target='_blank'
      a.rel='noopener'
      const preview=node('div','','mini')
      const frame=document.createElement('iframe')
      frame.title=entry.style
      frame.inert=true
      frame.src=a.href
      preview.append(frame)
      a.prepend(preview)
      card.append(a)
      grid.append(card)
    }
    row.append(grid)
  }
  const description=item=>[item.key,item.name,item.reason,item.url,item.artwork,item.origin,item.verified?'verified':item.origin?'unverified':'',item.origin==='Illustration'?'fallback':'',...(item.choices||[])].join(' ')
  const pageText=p=>[p.code,p.title,p.path].join(' ')
  const category=item=>item.check?'Content':item.choices?'Design':item.url?item.kind:item.added?'Add':item.reason?'Remove':'Keep'
  function matchingSource(page,item){
    const uses=item.url?media.get(item.url).uses:[page]
    const matching=uses.filter(p=>included(p)&&matches(pageText(p)+' '+p.code+' '+description(item)+' '+category(item)))
    return matching.find(p=>p.path.startsWith('/projects/')&&p.path!=='/projects/')||matching[0]
  }
  const filter=$('#kind')
  let limit=40
  function decisionLine(page,item){
    const line=node('div','','decision')
    const action=category(item)
    const target=item.check?page.path+'?review=review':page.path+'?review=review#review-'+item.key
    line.append(node('strong',action,action==='Remove'?'cut':''),link(item.key+' · '+item.name,target),actions(page,item,refresh))
    if(item.media)line.append(approvalState.relatedButton(page,item,refresh))
    if(item.reason)line.append(node('small',item.reason))
    return line
  }
  // Only undecided binary choices belong in the deck. Replace and Revise
  // stay in the regular queue until a new version is available.
  const deck=$('#deck'),stage=$('#stage'),back=$('#undo')
  const historyStack=[],skipped=new Set()
  let current
  function focusSection(frame,item){
    const doc=frame.contentDocument
    if(!doc)return
    const win=frame.contentWindow
    const style=doc.createElement('style')
    style.textContent='body>header,.plan-bar,.plan-tag,.asset-review,.story-review,.launch,#mixer{display:none!important}'
    doc.head.append(style)
    if(item.check)return
    const nodes=demo?[doc.getElementById('work')]:[...doc.querySelectorAll('[data-review-section]')].filter(el=>el.dataset.reviewSection===item.key)
    const preview=frame.closest('.swipe-preview')
    const viewport=frame.parentElement
    const outline=node('div','','section-outline')
    const label=node('b',item.key,'section-code')
    preview.append(label)
    viewport.append(outline)
    function align(){
      if(!frame.isConnected)return
      const rects=nodes.flatMap(el=>[...el.getClientRects()]).filter(r=>r.height&&r.width)
      if(!rects.length){
        outline.hidden=true
        preview.dataset.focus='missing'
        return
      }
      const top=Math.min(...rects.map(r=>r.top))
      const bottom=Math.max(...rects.map(r=>r.bottom))
      const height=win.innerHeight
      const margin=Math.max(52,(height-(bottom-top))/2)
      const before=win.scrollY
      win.scrollTo({top:before+top-margin,behavior:'instant'})
      const offset=before-win.scrollY
      const scale=viewport.clientWidth/frame.offsetWidth
      const left=Math.max(3,Math.min(...rects.map(r=>r.left))*scale-4)
      const right=Math.max(3,(win.innerWidth-Math.max(...rects.map(r=>r.right)))*scale-4)
      const y=Math.max(3,(top+offset)*scale-4)
      const end=(bottom+offset)*scale+4
      const more=end>viewport.clientHeight-3
      outline.hidden=false
      preview.dataset.focus='ready'
      label.textContent=item.key+(more?' ↓ More':'')
      outline.classList.toggle('continues',more)
      Object.assign(outline.style,{left:left+'px',right:right+'px',top:y+'px',bottom:Math.max(3,viewport.clientHeight-end)+'px'})
    }
    const observer=new win.ResizeObserver(align)
    for(const el of [...nodes,doc.body])observer.observe(el)
    win.addEventListener('resize',align)
    align()
  }
  function renderDeck(tasks){
    const cards=tasks.filter(({page,item})=>!item.choices&&!read(page,item)&&
      (!filter.value||category(item)===filter.value)&&matchingSource(page,item))
    const next=cards.find(({page,item})=>!skipped.has(storage(page,item)))
    current=next
    stage.replaceChildren()
    back.disabled=!historyStack.length
    $('#actions').hidden=!next
    $('#again').hidden=!!next||!cards.length
    $('#left-count').textContent=cards.length+' undecided'
    if(!next){
      stage.append(node('h2',cards.length?'End of this round':'No undecided cards'),
        node('p',cards.length?'Skipped cards still need a decision.':'Check your filters or open Decisions for flagged items and design choices.'))
      return
    }
    const {page,item}=next,source=matchingSource(page,item)
    const film=item.kind==='film'
    const target=demo?source.path+'#work':source.path+'?review=review'+(item.url||item.check?'':'#review-'+item.key)
    const open=(label,url)=>{
      const a=link(label,url)
      a.target='_blank'
      a.rel='noopener'
      return a
    }
    const card=node('article','','swipe-card')
    const negative=item.url?'Replace':item.check?'Revise':'Remove'
    const positive=item.url||item.check?'Approve':'Keep'
    $('#negative').textContent='← '+negative
    $('#positive').textContent=positive+' →'
    card.append(node('small',source.code+' · '+(item.key||item.kind)+' · '+source.title),
      node('h2',item.name|| (film?'Project film':item.url.split('/').pop())))
    const preview=open('',item.url||target)
    preview.className='swipe-preview'
    const src=film?item.poster:item.url
    if(src){
      const image=document.createElement('img')
      image.alt=''
      image.draggable=false
      image.src=src
      preview.append(image)
    }else if(!film){
      const frame=document.createElement('iframe')
      frame.title='Section preview'
      frame.inert=true
      if(!item.check)preview.dataset.focus='loading'
      frame.onload=()=>focusSection(frame,item)
      frame.src=target.split('#')[0]
      if(item.check)preview.append(frame)
      else{
        const viewport=node('div','','focus-viewport')
        viewport.append(frame)
        preview.append(viewport)
      }
    }
    preview.append(node('span',film?'▶ Play film →':item.url?'Full image →':item.check?'Open page →':'Open section →'))
    card.append(preview)
    const note=item.reason||item.artwork||item.origin
    if(note)card.append(node('p',note))
    if(item.url)card.append(open('View on page →',target))
    const badge=node('b','','verdict')
    card.append(badge)
    stage.append(card)
    const locked=approvalState.blocked(page,item).length>0
    $('#positive').disabled=locked
    if(item.media)stage.append(approvalState.relatedButton(page,item,refresh))
    if(film){
      const none=node('button','No film')
      none.onclick=()=>act(2)
      stage.append(none)
    }
    let drag,blockClick=false
    const reset=()=>{
      drag=null
      card.style.transform=''
      card.removeAttribute('data-side')
      badge.textContent=''
    }
    card.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      blockClick=false
      drag={x:e.clientX,y:e.clientY,id:e.pointerId}
    }
    card.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return
      const x=e.clientX-drag.x,y=e.clientY-drag.y
      if(!blockClick){
        if(Math.max(Math.abs(x),Math.abs(y))<9)return
        if(Math.abs(x)<Math.abs(y)*1.25)return reset()
        blockClick=true
        card.setPointerCapture(e.pointerId)
      }
      drag.side=Math.abs(x)>=Math.min(96,card.clientWidth*.25)?Math.sign(x):0
      card.dataset.side=drag.side>0&&!locked?'yes':drag.side<0?'no':'moving'
      badge.textContent=drag.side?(x>0?(locked?'Review media':positive):negative):''
      card.style.transform='translateX('+Math.max(-125,Math.min(125,x*.6))+'px) rotate('+Math.max(-6,Math.min(6,x/26))+'deg)'
    }
    card.onpointercancel=reset
    card.onlostpointercapture=e=>{if(e.target===card)reset()}
    card.onpointerup=e=>{
      if(!drag||drag.id!==e.pointerId)return
      const side=drag.side
      reset()
      if(side&&current===next)act(side)
    }
    card.addEventListener('click',e=>{if(blockClick&&e.detail)e.preventDefault()},true)
    card.ondragstart=()=>false
  }
  function act(direction){
    if(!current)return
    const {page,item}=current,key=storage(page,item)
    if(read(page,item))return refresh()
    if(direction===1&&approvalState.blocked(page,item).length)return stage.querySelector('.related-media').click()
    const value=direction===2?'none':direction===0?'':direction>0?(item.url||item.check?'approve':'keep'):
      item.url?'replace':item.check?'revise':'remove'
    if(value&&!save(page,item,value))return alert('Could not save your decision.')
    if(!value)skipped.add(key)
    historyStack.push({page,item,key,value})
    $('#notice').textContent=(value||'Skipped')+' · '+(item.key||item.kind)
    refresh()
  }
  $('#negative').onclick=()=>act(-1)
  $('#positive').onclick=()=>act(1)
  $('#skip').onclick=()=>act(0)
  $('#again').onclick=()=>{skipped.clear();historyStack.length=0;refresh()}
  back.onclick=()=>{
    const last=historyStack.at(-1)
    if(!last)return
    const {page,item,key,value}=last
    if(read(page,item)!==value){
      historyStack.pop()
      $('#notice').textContent='Changed elsewhere. Undo skipped.'
    }else{
      if(value&&!save(page,item,''))return alert('Could not undo.')
      historyStack.pop()
      skipped.delete(key)
      $('#notice').textContent='Undone'
    }
    refresh()
  }
  function resetRound(){
    skipped.clear()
    historyStack.length=0
    $('#notice').textContent=''
  }
  function refresh(){
    const swiping=tab==='Swipe'
    document.body.classList.toggle('swiping',swiping)
    deck.hidden=!swiping
    $('#mode').textContent=swiping?'← List':'Swipe review →'
    $('#mode').href=swiping?'#pages':'#swipe'
    for(const option of filter.options)option.hidden=swiping&&['Design','changes'].includes(option.value)
    filter.hidden=!swiping&&tab!=='Decisions'
    status.hidden=swiping||tab==='Variants'
    family.hidden=tab==='Variants'
    if(swiping){
      results.replaceChildren()
      return renderDeck([...items.values()])
    }
    const remaining=new Map(pages.map(page=>[page,pending(page)]))
    const count=pages.filter(page=>!remaining.get(page).length).length
    $('progress').max=pages.length
    $('progress').value=count
    $('#progress').textContent=count+' of '+pages.length+' pages complete · '+(pages.length-count)+' unfinished'
    const entries=[...media.values()]
    const open=kind=>entries.filter(({page,item})=>item.kind===kind&&!done(page,item)).length
    const tasks=[...items.values()]
    const outstanding=tasks.filter(({page,item})=>!done(page,item)).length
    const totals={Pages:pages.length-count,Decisions:outstanding,Images:open('image'),Icons:open('icon'),Films:open('film'),Variants:variants.length}
    for(const button of $('nav').children){
      button.textContent=button.name+' '+totals[button.name]
      button.setAttribute('aria-pressed',String(tab===button.name))
    }
    const fragment=document.createDocumentFragment()
    let shown=0
    if(tab==='Decisions'){
      const chosen=tasks.filter(({page,item})=>{
        const value=read(page,item)
        const kind=category(item)
        if(filter.value==='changes'?!['replace','revise'].includes(value):filter.value&&kind!==filter.value)return false
        return accepts(done(page,item))&&matchingSource(page,item)
      })
      shown=chosen.length
      for(const {page,item} of chosen.slice(0,limit)){
        const row=node('section','','task')
        const source=matchingSource(page,item)
        row.append(node('small',source.code+' · '+source.title))
        if(item.choices)designPicker(row,page,item)
        else if(item.url){
          row.append(tile(page,item,refresh),link('Review page →',source.path+'?review=review'))
        }else row.append(decisionLine(page,item))
        fragment.append(row)
      }
      if(shown>limit){
        const more=node('button','Show more · '+(shown-limit)+' remaining')
        more.onclick=()=>{limit+=40;refresh()}
        fragment.append(more)
      }
    }else if(tab==='Pages'){
      for(const page of pages){
        const {code,title,path,list,assets}=page
        const todo=remaining.get(page)
        if(!included(page)||!matches(pageText(page))&&!decisions(page).some(i=>matches(code+' '+description(i)))||!accepts(!todo.length))continue
        shown++
        const row=document.createElement('details')
        row.id=code
        const heading=document.createElement('summary')
        const sections=todo.filter(x=>!x.url).length
        const films=todo.filter(x=>x.kind==='film').length
        const images=todo.filter(x=>x.kind==='image').length
        heading.append(node('small',code),document.createTextNode(title),node('span',todo.length?
          sections+' decisions · '+images+' images · '+(todo.length-sections-images-films)+' icons'+(films?' · 1 film':'')+' pending':'Complete · Reset a decision to reopen'))
        if(page.list[0]?.choices)heading.lastChild.textContent=read(page,page.list[0])||'Choose one of five designs'
        row.append(heading)
        const fill=()=>{
          if(row.children.length>1)return
          if(list[0]?.choices)return designPicker(row,page,list[0])
          const links=node('div','','links')
          links.append(link('Open page →',path+'?review=review'),link('Preview decisions →',path+'?review=proposed'))
          row.append(links)
          for(const item of [...(page.checks||[]),...list]){
            if(status.value!=='open'||todo.includes(item))row.append(decisionLine(page,item))
          }
          const visibleAssets=status.value==='open'?assets.filter(item=>todo.includes(item)):assets
          if(visibleAssets.length){
            const grid=node('div','','asset-grid')
            for(const item of visibleAssets)grid.append(tile(page,item,refresh))
            row.append(grid)
          }
          const related=variants.filter(v=>{
            if(v.code.startsWith('CS '))return list.some(x=>x.key===v.code.slice(3))
            if(code==='P01')return v.code.startsWith('P01 ')
            if(path.startsWith('/projects/')&&path!=='/projects/'){
              if(v.code.startsWith('P03 BG'))return code==='P03'
              if(!v.code.startsWith('P03 ')&&!v.code.startsWith(code+' '))return false
              return list.some(x=>x.id&&v.target==='#'+x.id)
            }
            return v.example==='archive-heading'||v.example===(path.split('/').length>3?'archive-reading':'archive-catalog')||v.code.startsWith(code+' ')
          })
          const options=node('div','','links')
          for(const v of related)options.append(variant(v))
          row.append(node('h3','Available variants'),options)
        }
        if(expanded.has(code)){row.open=true;fill()}
        row.ontoggle=()=>{
          if(!row.isConnected)return
          if(row.open){expanded.add(code);fill()}else expanded.delete(code)
        }
        fragment.append(row)
      }
    }else if(tab==='Variants'){
      for(const v of variants.filter(v=>matches([v.name,v.style,v.group,v.code].join(' ')))){
        const line=node('div','','decision')
        line.append(node('strong',v.group),variant(v),node('small',v.hint))
        fragment.append(line)
        shown++
      }
    }else{
      const grid=node('div','','asset-grid')
      for(const {page,item,uses} of entries){
        if(item.kind!==tab.slice(0,-1).toLowerCase()||!accepts(done(page,item)))continue
        const source=matchingSource(page,item)
        if(!source)continue
        const card=tile(page,item,refresh)
        if(item.kind!=='film')card.append(link(source.title,source.path+'?review=review'),node('small',uses.map(p=>p.code).join(' · ')))
        grid.append(card)
        shown++
      }
      fragment.append(grid)
    }
    $('#help').textContent=shown+' results · '+(tab==='Decisions'?'Each shared asset counts once. Needs changes and Replace stay open.':tab==='Variants'?'Open a live example in the component library.':tab==='Pages'?'Expand a page to review individual decisions and variants.':tab==='Films'?'No film resolves the film and blocks Keep on the current Play film section. Replace requests a new cut.':'Open an image at full size. Replace keeps it in the queue.')
    // Preserve keyboard position when a decision rebuilds the filtered list.
    const active=document.activeElement
    const group=active.closest('.review-actions')
    const index=group?[...results.querySelectorAll('.review-actions')].indexOf(group):-1
    results.replaceChildren(fragment)
    if(index>=0){
      const groups=results.querySelectorAll('.review-actions')
      const next=groups[Math.min(index,groups.length-1)]
      const same=next?.getAttribute('aria-label')===group.getAttribute('aria-label')
      const button=same&&[...next.children].find(b=>b.value===active.value&&!b.hidden&&!b.disabled)
      const target=button||next?.querySelector('button:enabled:not([hidden])')||status
      target.focus({preventScroll:true})
    }
  }
  const source=demo?Promise.resolve([{
    title:'Practice cards',code:'M12',path:'/components/examples/home-work.html',list:[{key:'03G',name:'Selected work',media:['/showcase/cph/0.webp']}],
    assets:['/showcase/cph/0.webp','/project-icons/getpatched.webp','/showcase/letterstack/home.webp']
      .map(url=>({url,kind:url.includes('icons')?'icon':'image',hash:'sample'})).concat({kind:'film',hash:'sample',poster:'/showcase/cph/0.webp',url:'/components/examples/airport-film.html'})
  }]):fetch('/todo/index.json').then(r=>r.json())
  source.then(data=>{
    pages=data
    for(const page of pages){
      for(const item of decisions(page)){
        items.set(storage(page,item),{page,item})
        if(!item.url)continue
        if(!media.has(item.url))media.set(item.url,{item,page,uses:[]})
        media.get(item.url).uses.push(page)
      }
    }
    for(const value of new Set(pages.map(group)))family.add(new Option(value,value))
    for(const name of ['Pages','Decisions','Images','Icons','Films','Variants']){
      const button=node('button',name)
      button.name=name
      button.onclick=()=>{tab=name;limit=40;filter.value='';status.value='open';family.value='';search.value='';refresh()}
      $('nav').append(button)
    }
    for(const el of [search,status,family,filter])el.oninput=()=>{resetRound();refresh()}
    function route(){
      const code=location.hash.slice(1)
      const pageLink=pages.find(p=>p.code===code)
      if(pageLink)expanded.add(code)
      tab=demo||code==='swipe'?'Swipe':code==='films'?'Films':code==='decisions'?'Decisions':'Pages'
      filter.value=family.value=search.value=''
      status.value=pageLink&&!pending(pageLink).length?'done':'open'
      resetRound()
      refresh()
      if(pageLink)document.getElementById(code)?.scrollIntoView()
      else if(!demo)window.scrollTo(0,0)
    }
    route()
    if(demo)return
    window.addEventListener('hashchange',route)
    window.addEventListener('storage',event=>{
      if(event.key===null||items.has(event.key))refresh()
    })
    window.addEventListener('pageshow',refresh)
    $('#reset-browser').onclick=()=>{
      if(!confirm('Reset this browser’s portfolio decisions, theme and layout preferences? Saved site approvals will be restored. Export first to keep a copy of your changes.'))return
      try{
        approvalState.reset()
        location.replace('/todo/')
      }catch{alert('Could not reset browser storage. Check your browser settings.')}
    }
    $('#backup').onclick=()=>{
      const values={}
      for(const [key,{page,item}] of items)if(read(page,item)||item.approved||item.defaultChoice)values[key]=read(page,item)
      const url=URL.createObjectURL(new Blob([JSON.stringify(values,null,2)],{type:'application/json'}))
      const a=link('Download',url)
      a.download='portfolio-decisions.json'
      a.click()
      setTimeout(()=>URL.revokeObjectURL(url),2000)
    }
    $('#restore').onchange=async e=>{
      const file=e.target.files[0]
      if(!file)return
      try{
        const data=JSON.parse(await file.text())
        if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid file')
        const changes=Object.entries(data).filter(([key])=>items.has(key))
        if(!changes.length||changes.some(([key,value])=>(!value&&!items.get(key).item.approved&&!items.get(key).item.defaultChoice)||!valid(items.get(key).item,value)))throw Error('Invalid decisions')
        if(!confirm('Merge '+changes.length+' saved decisions? Imported choices will overwrite matching decisions.'))return
        // Restore assets before their dependent section decisions.
        let blocked=0
        changes.sort(([a],[b])=>Number(!!items.get(b).item.url)-Number(!!items.get(a).item.url))
        for(const [key,value] of changes){
          const {page,item}=items.get(key)
          if(value==='keep'&&approvalState.blocked(page,item).length){blocked++;continue}
          if(!save(page,item,value))throw Error('Storage unavailable')
        }
        if(blocked)alert(blocked+' sections still need media approval.')
      }catch{alert('Could not import all decisions. Check the backup and browser storage.')}
      finally{resetRound();refresh()}
      e.target.value=''
    }
  }).catch(err=>{$('#progress').textContent='Queue unavailable. '+err.message})
})()
