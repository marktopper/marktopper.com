// Carry the archive filters and any shared preview to the detail page.
function archiveQuery(url){
  const search=new URLSearchParams()
  for(const key of ['q','category','filter']){
    const value=url.searchParams.get(key)
    if(value)search.set(key,value)
  }
  previewQuery(search,url.searchParams)
  return search.toString()
}
const form=document.querySelector('.filters')
if(form){
  const entries=[...document.querySelectorAll('.entry')]
  const fields=['q','category','filter'].map(name=>form.elements.namedItem(name))
  const normalize=text=>text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  const labels=entries.map(e=>normalize(e.textContent+' '+(e.dataset.extra||'')))
  let feedback
  function filter(event){
    const [query,category,type]=fields.map(field=>field.value.trim())
    const words=normalize(query).split(/\s+/)
    let count=0
    entries.forEach((row,i)=>{
      row.hidden=Boolean((category && row.dataset.category!==category)||
        (type && !row.dataset.filter.split(' ').includes(type))||
        !words.every(word=>labels[i].includes(word)))
      // Restoring a filtered row must not restart its completed CSS entrance.
      if(row.hidden)row.classList.remove('arrive')
      else count++
    })
    form.querySelector('output').textContent=count?count+' of '+entries.length:'No matches. Try another search or reset.'
    const url=new URL(location.href)
    for(const field of fields){
      if(field.value)url.searchParams.set(field.name,field.value)
      else url.searchParams.delete(field.name)
    }
    const archiveSearch=archiveQuery(url)
    for(const entry of entries)entry.search=archiveSearch
    history.replaceState(null,'',url)
    document.querySelector('#link').hidden=true
    const results=form.nextElementSibling
    if(event&&results?.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      feedback?.cancel()
      feedback=results.animate([{opacity:.7},{opacity:1}],{duration:270,easing:'cubic-bezier(.33,0,.2,1)'})
    }
  }
  function restoreFilters(){
    const params=new URLSearchParams(location.search)
    for(const field of fields)field.value=params.get(field.name)||''
    filter()
  }
  // Browser history can restore old control values just after popstate.
  window.addEventListener('popstate',()=>setTimeout(restoreFilters,0))
  form.oninput=filter
  form.onsubmit=e=>e.preventDefault()
  form.onreset=event=>{
    event.preventDefault()
    for(const field of fields)field.value=''
    filter(event)
  }
  form.hidden=false
  restoreFilters()
}
