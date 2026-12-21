;(()=>{
  if(['marktopper.com','www.marktopper.com'].includes(location.hostname.replace(/\.$/,'')))return
  const template=document.querySelector('#project-plan')
  if(!template)return
  const root=template.parentElement
  const code=root.dataset.projectSections
  const bar=template.content.querySelector('.plan-bar')
  const view=bar.querySelector('select')
  const items=JSON.parse(template.dataset.plan)
  const records=[]
  template.before(bar)
  for(const sample of template.content.querySelectorAll('template')){
    const after=sample.dataset.after
    const anchor=document.getElementById(after)
    if(!anchor)continue
    const section=sample.content.firstElementChild
    const last=after==='heading'?root.querySelector(':scope > .story-credit')||root.querySelector('.cph-credit'):anchor
    last.after(section)
    items.push([section.id,sample.dataset.number,sample.dataset.reason,true])
  }
  for(const [id,key,reason,added] of items){
    const target=document.getElementById(id)
    if(!target)continue
    const action=added?'Add':reason?'Remove':'Keep'
    const tag=document.createElement('div')
    tag.className='plan-tag'
    tag.dataset.action=action
    const title=document.createElement('b')
    title.textContent=code+' '+key+' · '+action
    tag.append(title)
    if(reason){
      const why=document.createElement('span')
      why.textContent=reason
      tag.append(why)
    }
    const choice=document.createElement('select')
    choice.setAttribute('aria-label','Decision for '+code+' '+key)
    choice.add(new Option('Undecided',''))
    choice.add(new Option('Keep','keep'))
    choice.add(new Option('Remove','remove'))
    const storage='project-feedback:'+code+':'+key
    try{choice.value=localStorage.getItem(storage)||''}catch{}
    choice.onchange=()=>{
      try{localStorage.setItem(storage,choice.value)}catch{}
      update()
    }
    tag.append(choice)
    target.before(tag)
    records.push({target,tag,choice,action,key,added})
  }
  const jump=root.querySelector('.cph-actions a')
  const original=jump?.getAttribute('href')
  records.sort((a,b)=>a.target.compareDocumentPosition(b.target)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1)
  const output=bar.querySelector('textarea')
  function update(){
    output.hidden=true
    const preview=view.value==='proposed'
    const review=view.value==='review'
    for(const {target,tag,choice,action,added} of records){
      const remove=choice.value?choice.value==='remove':action==='Remove'
      target.classList.toggle('plan-hidden',preview?remove:!review&&!!added)
      if(target.id==='heading'){
        for(const credit of root.querySelectorAll(':scope > .cph-credit,:scope > .story-credit')){
          credit.classList.toggle('plan-hidden',preview&&remove)
        }
      }
      target.dataset.planGrid=review?action:''
      tag.hidden=!review
    }
    if(jump&&original?.startsWith('#')){
      const first=records.filter(r=>r.target.id!=='heading'&&!r.target.classList.contains('plan-hidden'))
      const next=first.find(r=>r.target.id.startsWith('screens')||r.target.id==='still'||r.target.id==='releases')||first[0]
      jump.hidden=preview&&!next
      jump.setAttribute('href',preview&&next?'#'+next.target.id:original)
    }
    try{sessionStorage.setItem('project-view',view.value)}catch{}
  }
  try{
    const mode=new URLSearchParams(location.search).get('review')||sessionStorage.getItem('project-view')
    if(['current','proposed','review'].includes(mode))view.value=mode
  }catch{}
  view.onchange=update
  bar.querySelector('button').onclick=async()=>{
    output.value=records.map(({key,action,choice})=>code+' '+key+' — '+(choice.value||'undecided (suggest '+action+')')).join('\n')
    output.hidden=false
    output.select()
    try{await navigator.clipboard.writeText(output.value)}catch{}
  }
  update()
})()
