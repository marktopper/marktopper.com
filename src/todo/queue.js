;(()=>{
  if(!approvalState.queueEnabled)return
  document.body.hidden=false
  const $=s=>document.querySelector(s)
  const {pending,decisions,done,read,save,valid,storage,select,tile}=approvalState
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
    const label=node('label','Choose one design · ')
    const choice=select(page,item,refresh)
    for(const option of choice.options){
      if(option.value)option.textContent+=' · '+variants.find(v=>v.code===option.value).style
    }
    label.append(choice)
    row.append(label,link('View saved choice ↗',page.path))
    const grid=node('div','','asset-grid')
    for(const code of item.choices){
      const entry=variants.find(v=>v.code===code)
      const card=node('div','','asset-tile')
      const a=link(code+' · '+entry.style+' ↗','/components/examples/'+entry.example+'.html')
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
    line.append(node('strong',action,action==='Remove'?'cut':''),link(item.key+' · '+item.name,target),select(page,item,refresh))
    if(item.reason)line.append(node('small',item.reason))
    return line
  }
  function refresh(){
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
    filter.hidden=tab!=='Decisions'
    status.hidden=tab==='Variants'
    family.hidden=tab==='Variants'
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
          row.append(tile(page,item,refresh),link('Review page ↗',source.path+'?review=review'))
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
          sections+' decisions · '+images+' images · '+(todo.length-sections-images-films)+' icons'+(films?' · 1 film':'')+' pending':'Complete · Set any decision to Undecided to reopen'))
        if(page.list[0]?.choices)heading.lastChild.textContent=read(page,page.list[0])||'Choose one of five designs'
        row.append(heading)
        const fill=()=>{
          if(row.children.length>1)return
          if(list[0]?.choices)return designPicker(row,page,list[0])
          const links=node('div','','links')
          links.append(link('Open page ↗',path+'?review=review'),link('Preview decisions ↗',path+'?review=proposed'))
          row.append(links)
          for(const item of [...(page.checks||[]),...list])row.append(decisionLine(page,item))
          if(assets.length){
            const grid=node('div','','asset-grid')
            for(const item of assets)grid.append(tile(page,item,refresh))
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
    $('#help').textContent=shown+' results · '+(tab==='Decisions'?'Each shared asset counts once. Needs changes and Replace stay open.':tab==='Variants'?'Open a live example in the component library.':tab==='Pages'?'Expand a page to review individual decisions and variants.':tab==='Films'?'Play a film in a new tab. Replace keeps it in the queue.':'Open an image at full size. Replace keeps it in the queue.')
    results.replaceChildren(fragment)
  }
  fetch('/todo/index.json').then(r=>r.json()).then(data=>{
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
    for(const el of [search,status,family,filter])el.oninput=refresh
    const code=location.hash.slice(1)
    if(pages.some(p=>p.code===code)){expanded.add(code);status.value='all'}
    if(code==='films')tab='Films'
    if(code==='decisions')tab='Decisions'
    refresh()
    document.getElementById(code)?.scrollIntoView()
    window.addEventListener('storage',refresh)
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
      for(const [key,{page,item}] of items)if(read(page,item)||item.approved)values[key]=read(page,item)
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
        if(!changes.length||changes.some(([key,value])=>(!value&&!items.get(key).item.approved)||!valid(items.get(key).item,value)))throw Error('Invalid decisions')
        if(!confirm('Merge '+changes.length+' saved decisions? Imported choices will overwrite matching decisions.'))return
        for(const [key,value] of changes){
          const {page,item}=items.get(key)
          if(!save(page,item,value))throw Error('Storage unavailable')
        }
      }catch{alert('Could not import all decisions. Check the backup and browser storage.')}
      finally{refresh()}
      e.target.value=''
    }
  }).catch(err=>{$('#progress').textContent='Queue unavailable. '+err.message})
})()
