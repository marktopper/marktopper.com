;(()=>{
  if(['marktopper.com','www.marktopper.com'].includes(location.hostname.replace(/\.$/,'')))return
  const state=approvalState
  const page=JSON.parse(document.querySelector('#approval-data').textContent)
  const {code}=page
  const template=document.querySelector('#project-plan')
  const root=template?.parentElement||document.querySelector('main')
  const params=new URLSearchParams(location.search)
  const records=page.list.map(item=>{
    const {parent,start,count,id,selector}=item
    const nodes=item.added?[]:parent?[...document.querySelector(parent).children].slice(start,start+count):
      [selector?root.querySelector(selector):document.getElementById(id)]
    return {item,nodes}
  })
  const bar=template?.content.querySelector('.plan-bar')||document.createElement('div')
  if(!template){
    bar.className='plan-bar'
    bar.innerHTML='<b></b><label>View <select aria-label="Page view"><option value="review">Review</option><option value="proposed">Proposed</option><option value="current">Current</option></select></label><button type="button">Copy feedback</button><textarea hidden readonly aria-label="Page feedback"></textarea>'
  }
  const view=bar.querySelector('select')
  const output=bar.querySelector('textarea')
  const jump=root.querySelector('.cph-actions a[href^="#"]')
  const original=jump?.getAttribute('href')
  const homeLinks=page.path==='/'?[...document.querySelectorAll('a[href="#experience"],a[href="#work"]')].map(a=>[a,a.hash]):[]
  if(template){
    template.before(bar)
    for(const sample of template.content.querySelectorAll('template')){
      const after=sample.dataset.after
      const anchor=after==='heading'?root.querySelector(':scope > .story-credit')||root.querySelector('.cph-credit'):document.getElementById(after)
      anchor?.after(sample.content.firstElementChild)
    }
  }else{
    root.prepend(bar)
    const container=root.querySelector('article .prose')||root
    for(const section of [...document.querySelector('#page-options').content.children]){
      if(section.id==='outline')container.prepend(section)
      else container.append(section)
    }
  }
  if(state.queueEnabled){
    const todo=document.createElement('a')
    todo.href='/todo/#'+code
    todo.textContent='Review queue →'
    bar.querySelector('button').after(todo)
  }
  for(const a of root.querySelectorAll('#outline a[data-destination]'))a.href=a.dataset.destination
  for(const record of records){
    const {item,nodes}=record
    if(item.added)nodes.push(document.getElementById(item.id))
    if(state.queueEnabled&&window!==window.top){
      for(const node of nodes)node.dataset.reviewSection=item.key
    }
    const target=nodes[0]
    if(!target)throw Error('Missing approval target '+code+' '+item.key)
    const tag=document.createElement('div')
    const action=item.added?'Add':item.reason?'Remove':'Keep'
    tag.className='plan-tag'
    tag.dataset.action=action
    tag.id='review-'+item.key
    const title=document.createElement('b')
    title.textContent=code+' '+item.key+' · '+action
    tag.append(title)
    if(item.reason){
      const why=document.createElement('span')
      why.textContent=item.reason
      tag.append(why)
    }
    tag.append(state.actions(page,item,update))
    target.before(tag)
    if(item.key.startsWith('09A-')&&!target.id)target.id='part-'+item.key
    Object.assign(record,{target,tag,action})
  }
  records.sort((a,b)=>a.target.compareDocumentPosition(b.target)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1)
  const checks=(page.checks||[]).map(item=>{
    const label=document.createElement('div')
    label.textContent=item.name+' '
    const input=state.actions(page,item,update)
    label.append(input)
    bar.after(label)
    return {item,label,input}
  })
  let gallery
  if(page.assets.length){
    gallery=document.createElement('details')
    gallery.className='asset-review'
    const grid=document.createElement('div')
    grid.className='asset-grid'
    gallery.append(document.createElement('summary'),grid)
    gallery.ontoggle=()=>{
      if(gallery.open&&!grid.children.length)for(const item of page.assets)grid.append(state.tile(page,item,update))
    }
    bar.after(gallery)
  }
  function update(){
    const remaining=state.pending(page)
    const complete=!remaining.length
    const preview=complete||view.value==='proposed'
    const review=!complete&&view.value==='review'
    const film=page.assets.find(a=>a.kind==='film')
    root.querySelector('.watch')?.classList.toggle('plan-hidden',!!(preview&&film&&state.read(page,film)==='none'))
    const hidden=new Set()
    bar.hidden=complete
    output.hidden=true
    bar.querySelector('b').textContent=code+' · '+remaining.length+' pending'
    for(const {item,label,input} of checks){
      label.hidden=!review
      state.sync(page,item,input)
    }
    if(gallery){
      gallery.hidden=!review
      for(const [i,input] of [...gallery.querySelectorAll('.review-actions')].entries())state.sync(page,page.assets[i],input)
      gallery.firstChild.textContent=(page.assets.some(item=>item.kind==='film')?'Film, images & icons · ':'Images & icons · ')+remaining.filter(item=>item.url).length+' of '+page.assets.length+' pending'
    }
    for(const {item,target,nodes,tag,action} of records){
      const value=state.read(page,item)
      state.sync(page,item,tag.querySelector('.review-actions'))
      if(item.media){
        tag.querySelector('.related-media')?.remove()
        tag.append(state.relatedButton(page,item,update))
      }
      const remove=value?value==='remove':action==='Remove'
      const hide=preview?remove:!review&&!!item.added
      if(hide)hidden.add(target.id)
      for(const node of nodes)node.classList.toggle('plan-hidden',hide)
      if(item.id==='heading'&&template){
        for(const credit of root.querySelectorAll(':scope > .cph-credit,:scope > .story-credit'))credit.classList.toggle('plan-hidden',hide)
      }
      target.dataset.planGrid=review&&!item.approved?action:''
      tag.hidden=!review||(item.approved&&value==='keep')
    }
    for(const link of root.querySelectorAll('#outline li a')){
      link.parentElement.hidden=hidden.has(link.hash.slice(1))
    }
    for(const [a,hash] of homeLinks){
      const fallback=hash==='#work'?'/projects/':'/resume/eupry/'
      a.setAttribute('href',hidden.has(hash.slice(1))?fallback:hash)
    }
    for(const a of root.querySelectorAll('.story-review a'))a.hidden=hidden.has(a.hash.slice(1))
    if(jump&&original?.startsWith('#')){
      const first=records.filter(r=>r.target.id&&r.target.id!=='heading'&&!hidden.has(r.target.id))
      const next=first.find(r=>r.target.id.startsWith('screens')||r.target.id==='still'||r.target.id==='releases'||r.target.id==='providers'||r.target.id==='systems')||first[0]
      jump.hidden=preview&&!next
      jump.setAttribute('href',preview&&next?'#'+next.target.id:original)
    }
    if(complete&&document.documentElement.classList.contains('editing'))document.querySelector('#close')?.click()
    document.documentElement.classList.toggle('review-complete',complete)
    try{sessionStorage.setItem('project-view',view.value)}catch{}
  }
  try{
    const mode=params.get('review')||sessionStorage.getItem('project-view')
    if(['current','proposed','review'].includes(mode))view.value=mode
  }catch{}
  view.onchange=update
  bar.querySelector('button').onclick=async()=>{
    output.value=[...records.map(({item,action})=>code+' '+item.key+' — '+(state.read(page,item)||'undecided (suggest '+action+')')),
      ...checks.map(({item})=>item.name+' — '+(state.read(page,item)||'pending')),
      ...page.assets.map(item=>item.url+' — '+(state.read(page,item)||'pending'))].join('\n')
    output.hidden=false
    output.select()
    try{await navigator.clipboard.writeText(output.value)}catch{}
  }
  window.addEventListener('storage',update)
  window.addEventListener('pageshow',update)
  update()
  if(params.get('film')==='play'&&!root.querySelector('[data-original-film]')){
    window.addEventListener('load',()=>root.querySelector('.watch')?.click(),{once:true})
  }
})()
