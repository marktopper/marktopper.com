const approvalState=(()=>{
  const host=location.hostname.toLowerCase().replace(/\.$/,'')
  const queueEnabled=['localhost','127.0.0.1','[::1]'].includes(host)||host.endsWith('.vercel.app')
  const practice=new Map()
  // A new review round must ignore earlier choices without wiping other browser data.
  const storage=(page,item)=>(item.url?'project-asset:'+item.url+':'+item.hash:'project-feedback:'+page.code+':'+(item.identity||item.key))+(item.approved?':confirmed':'')+':round2'
  function reset(){
    for(const key of Object.keys(localStorage)){
      if(/^(project-asset:|project-feedback:|mt27\.)/.test(key))localStorage.removeItem(key)
    }
    sessionStorage.removeItem('project-view')
  }
  const options=item=>item.check?[['','Undecided'],['approve','Approve as is'],['revise','Needs changes']]:item.choices?[['','Undecided'],...item.choices.map(code=>[code,code])]:item.url?[['','Pending'],['approve','Approve'],['replace','Replace'],...(item.kind==='film'?[['none','No film']]:[])]:[['','Undecided'],['keep','Keep'],['remove','Remove']]
  const related=(page,item)=>item.media?page.assets.filter(a=>item.media.includes(a.url)):[]
  const blocked=(page,item)=>related(page,item).filter(a=>read(page,a)!=='approve')
  function read(page,item){
    if(item.media&&blocked(page,item).length&&stored(page,item)==='keep')return ''
    return stored(page,item)
  }
  function stored(page,item){
    if(page.code==='M12')return practice.get(storage(page,item))||''
    const fallback=item.defaultChoice||(item.approved?(item.url?'approve':'keep'):'')
    try{
      const value=localStorage.getItem(storage(page,item))
      return options(item).some(([v])=>v===value)?value:fallback
    }catch{return fallback}
  }
  const valid=(item,value)=>options(item).some(([v])=>v===value)
  function save(page,item,value){
    if(!valid(item,value)||value==='keep'&&blocked(page,item).length)return false
    if(page.code==='M12'){
      practice.set(storage(page,item),value)
      return true
    }
    try{
      if(value||item.approved||item.defaultChoice)localStorage.setItem(storage(page,item),value)
      else localStorage.removeItem(storage(page,item))
      return true
    }catch{return false}
  }
  const done=(page,item)=>item.kind==='film'?['approve','none'].includes(read(page,item)):item.url||item.check?read(page,item)==='approve':!!read(page,item)
  const decisions=page=>[...page.list,...(page.checks||[]),...page.assets]
  const pending=page=>decisions(page).filter(item=>!done(page,item))
  function sync(page,item,group){
    const value=read(page,item)
    for(const button of group.children){
      if(!button.value)button.hidden=!value
      else button.setAttribute('aria-pressed',String(value===button.value))
      if(button.value==='keep')button.disabled=blocked(page,item).length>0
    }
  }
  function relatedButton(page,item,refresh){
    const button=document.createElement('button')
    button.type='button'
    button.className='related-media'
    const assets=related(page,item)
    function label(){
      const missing=blocked(page,item)
      const none=missing.some(a=>read(page,a)==='none')
      button.textContent='Review media ('+assets.length+') · '+(none?'No film — change section':missing.length?missing.length+' blocking Keep':'Approved')
    }
    label()
    button.onclick=()=>{
      const dialog=document.createElement('dialog')
      dialog.className='media-dialog'
      const close=document.createElement('button')
      close.textContent='Back to '+item.key
      close.onclick=()=>dialog.close()
      const title=document.createElement('h2')
      title.textContent=page.code+' '+item.key+' · '+item.name
      const grid=document.createElement('div')
      grid.className='asset-grid'
      for(const asset of assets)grid.append(tile(page,asset,label))
      dialog.append(close,title,grid)
      dialog.onclose=()=>{dialog.remove();refresh()}
      document.body.append(dialog)
      dialog.showModal()
    }
    return button
  }
  function actions(page,item,onchange){
    const group=document.createElement('div')
    group.className='review-actions'
    group.setAttribute('role','group')
    group.setAttribute('aria-label','Decision for '+(item.url||page.code+' '+item.key))
    const [reset,...choices]=options(item)
    for(const [value,label] of [...choices,reset]){
      const button=document.createElement('button')
      button.type='button'
      button.value=value
      button.textContent=value?label:'Reset'
      if(!value)button.title='Return to pending'
      button.onclick=()=>{
        if(!save(page,item,value)){
          sync(page,item,group)
          alert('Could not save your decision. Check that site storage is enabled.')
          return
        }
        // Reset disappears when the decision becomes pending.
        if(!value&&document.activeElement===button){
          group.querySelector('button:enabled:not([value=""])').focus({preventScroll:true})
        }
        sync(page,item,group)
        onchange()
      }
      group.append(button)
    }
    sync(page,item,group)
    return group
  }
  function tile(page,item,refresh){
    const card=document.createElement('div')
    card.className='asset-tile'
    const link=document.createElement('a')
    link.href=item.url
    link.target='_blank'
    link.rel='noopener'
    const image=document.createElement('img')
    const film=item.kind==='film'
    image.alt=film?'Play '+page.title+' film':item.url
    image.loading='lazy'
    if(!film||item.poster){
      image.src=film?item.poster:item.url
      link.append(image)
    }
    if(film)link.append('▶ Play film →')
    const name=document.createElement('span')
    name.textContent=film?page.code+' · '+page.title:item.kind+' · '+item.url.split('/').pop()
    card.append(link,name)
    if(item.artwork){
      const label=document.createElement('small')
      label.textContent=item.artwork
      card.append(label)
    }
    if(item.origin){
      const source=document.createElement('small')
      source.textContent=item.origin+(item.verified?' · Verified':item.origin==='Illustration'?' · Fallback':' · Unverified')
      card.append(source)
    }
    card.append(actions(page,item,refresh))
    return card
  }
  return {blocked,sync,relatedButton,queueEnabled,reset,storage,read,save,valid,done,decisions,pending,actions,tile}
})()
