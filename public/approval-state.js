const approvalState=(()=>{
  const host=location.hostname.toLowerCase().replace(/\.$/,'')
  const queueEnabled=['localhost','127.0.0.1','[::1]'].includes(host)||host.endsWith('.vercel.app')
  // A new review round must ignore earlier choices without wiping other browser data.
  const storage=(page,item)=>(item.url?'project-asset:'+item.url+':'+item.hash:'project-feedback:'+page.code+':'+(item.identity||item.key))+(item.approved?':confirmed':'')+':round2'
  function reset(){
    for(const key of Object.keys(localStorage)){
      if(/^(project-asset:|project-feedback:|mt27\.)/.test(key))localStorage.removeItem(key)
    }
    sessionStorage.removeItem('project-view')
  }
  const options=item=>item.check?[['','Undecided'],['approve','Approve as is'],['revise','Needs changes']]:item.choices?[['','Undecided'],...item.choices.map(code=>[code,code])]:item.url?[['','Pending'],['approve','Approve'],['replace','Replace']]:[['','Undecided'],['keep','Keep'],['remove','Remove']]
  function read(page,item){
    const fallback=item.defaultChoice||(item.approved?(item.url?'approve':'keep'):'')
    try{
      const value=localStorage.getItem(storage(page,item))
      return options(item).some(([v])=>v===value)?value:fallback
    }catch{return fallback}
  }
  const valid=(item,value)=>options(item).some(([v])=>v===value)
  function save(page,item,value){
    if(!valid(item,value))return false
    try{
      if(value||item.approved)localStorage.setItem(storage(page,item),value)
      else localStorage.removeItem(storage(page,item))
      return true
    }catch{return false}
  }
  const done=(page,item)=>item.url||item.check?read(page,item)==='approve':!!read(page,item)
  const decisions=page=>[...page.list,...(page.checks||[]),...page.assets]
  const pending=page=>decisions(page).filter(item=>!done(page,item))
  function select(page,item,onchange){
    const input=document.createElement('select')
    input.setAttribute('aria-label','Decision for '+(item.url||page.code+' '+item.key))
    for(const [v,label] of options(item))input.add(new Option(label,v))
    input.value=read(page,item)
    input.onchange=()=>{
      if(!save(page,item,input.value)){
        input.value=read(page,item)
        alert('Could not save your decision. Check that site storage is enabled.')
        return
      }
      onchange()
    }
    return input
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
    card.append(select(page,item,refresh))
    return card
  }
  return {queueEnabled,reset,storage,read,save,valid,done,decisions,pending,select,tile}
})()
